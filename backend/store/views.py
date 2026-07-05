import hmac
import hashlib
import razorpay
from django.conf import settings
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework import generics, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from .models import Product, Address, Order, OrderItem, VendorApplication, VendorProfile, PasswordResetOTP
from .serializers import RegisterSerializer, UserSerializer, ProductSerializer, AddressSerializer, OrderSerializer, VendorApplicationSerializer, VendorProductSerializer, VendorProfileSerializer


def token_response(user):
    refresh = RefreshToken.for_user(user)
    return {'user': UserSerializer(user).data, 'access': str(refresh.access_token), 'refresh': str(refresh)}

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    data = request.data.copy()
    if not data.get('username'):
        data['username'] = data.get('email', '').split('@')[0]
    serializer = RegisterSerializer(data=data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    return Response(token_response(user), status=status.HTTP_201_CREATED)

@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    email = request.data.get('email', '').strip()
    password = request.data.get('password', '')
    try:
        user_obj = User.objects.get(email__iexact=email)
        username = user_obj.username
    except User.DoesNotExist:
        username = email
    user = authenticate(username=username, password=password)
    if not user:
        return Response({'detail': 'Invalid email or password.'}, status=status.HTTP_400_BAD_REQUEST)
    return Response(token_response(user))

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def me(request):
    return Response(UserSerializer(request.user).data)

def _send_otp_email(user, otp):
    subject = 'Your FandomFits Password Reset OTP'
    message = (
        f"Hi {user.get_full_name() or user.username},\n\n"
        f"Your OTP to reset your FandomFits password is: {otp}\n\n"
        f"This OTP is valid for {PasswordResetOTP.OTP_VALID_MINUTES} minutes. "
        f"If you didn't request this, you can safely ignore this email.\n\n"
        f"Thanks,\nFandomFits Team"
    )
    from django.conf import settings as dj_settings
    from django.core.mail import send_mail
    send_mail(subject, message, dj_settings.DEFAULT_FROM_EMAIL, [user.email], fail_silently=False)


@api_view(['POST'])
@permission_classes([AllowAny])
def request_password_otp(request):
    email = request.data.get('email', '').strip()
    if not email:
        return Response({'detail': 'Email is required.'}, status=400)
    try:
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return Response({'detail': 'No account found with this email.'}, status=404)
    except User.MultipleObjectsReturned:
        return Response({'detail': 'Multiple accounts share this email. Please contact support.'}, status=400)

    # Invalidate any older unused OTPs for this user before issuing a new one.
    PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)
    otp_record = PasswordResetOTP.objects.create(user=user, otp=PasswordResetOTP.generate_code())

    try:
        _send_otp_email(user, otp_record.otp)
    except Exception as exc:
        return Response({'detail': f'Could not send OTP email: {exc}'}, status=500)

    return Response({'detail': f'An OTP has been sent to {email}. It is valid for {PasswordResetOTP.OTP_VALID_MINUTES} minutes.'})


@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password_with_otp(request):
    email = request.data.get('email', '').strip()
    otp = request.data.get('otp', '').strip()
    new_password = request.data.get('new_password', '')

    if not email or not otp or not new_password:
        return Response({'detail': 'Email, OTP and new password are all required.'}, status=400)
    if len(new_password) < 6:
        return Response({'detail': 'Password must be at least 6 characters.'}, status=400)

    try:
        user = User.objects.get(email__iexact=email)
    except (User.DoesNotExist, User.MultipleObjectsReturned):
        return Response({'detail': 'Invalid email or OTP.'}, status=400)

    otp_record = PasswordResetOTP.objects.filter(user=user, otp=otp, is_used=False).order_by('-created_at').first()
    if not otp_record:
        return Response({'detail': 'Invalid or already used OTP.'}, status=400)
    if otp_record.is_expired():
        return Response({'detail': 'This OTP has expired. Please request a new one.'}, status=400)
    if otp_record.attempts >= PasswordResetOTP.MAX_ATTEMPTS:
        return Response({'detail': 'Too many attempts. Please request a new OTP.'}, status=400)

    otp_record.attempts += 1
    otp_record.save(update_fields=['attempts'])

    if not otp_record.is_valid():
        return Response({'detail': 'Invalid or expired OTP.'}, status=400)

    user.set_password(new_password)
    user.save()
    otp_record.is_used = True
    otp_record.save(update_fields=['is_used'])

    return Response({'detail': 'Password reset successful. You can now login with your new password.'})


class ProductListView(generics.ListAPIView):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    def get_queryset(self):
        qs = Product.objects.filter(is_active=True).order_by('-created_at')
        category = self.request.query_params.get('category')
        gender = self.request.query_params.get('gender')
        if category and category != 'All': qs = qs.filter(category=category)
        if gender: qs = qs.filter(gender=gender)
        return qs

@api_view(['GET'])
@permission_classes([AllowAny])
def product_detail(request, code):
    try:
        product = Product.objects.get(product_code=code, is_active=True)
    except Product.DoesNotExist:
        return Response({'detail': 'Product not found.'}, status=404)
    return Response(ProductSerializer(product).data)

class AddressListCreateView(generics.ListCreateAPIView):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        return Address.objects.filter(user=self.request.user).order_by('-created_at')


def calculate_totals(items):
    subtotal = sum(int(item['price']) * int(item['quantity']) for item in items)
    discount = 300 if subtotal > 3000 else 0
    shipping = 0 if subtotal > 1999 else 99
    return subtotal, discount, shipping, subtotal - discount + shipping

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_order(request):
    cart = request.data.get('cart', [])
    address_data = request.data.get('address')
    payment_method = request.data.get('payment_method', 'RAZORPAY').upper()
    if not cart:
        return Response({'detail': 'Cart is empty.'}, status=400)
    if not address_data:
        return Response({'detail': 'Address is required.'}, status=400)

    address = Address.objects.create(
        user=request.user,
        full_name=address_data.get('fullName') or address_data.get('full_name', ''),
        phone=address_data.get('phone', ''),
        email=address_data.get('email', request.user.email),
        address_line=address_data.get('addressLine') or address_data.get('address_line', ''),
        city=address_data.get('city', ''),
        state=address_data.get('state', ''),
        pincode=address_data.get('pincode', ''),
    )
    subtotal, discount, shipping, total = calculate_totals(cart)
    order = Order.objects.create(user=request.user, address=address, payment_method=payment_method, subtotal=subtotal, discount=discount, shipping=shipping, total=total, payment_status='PENDING' if payment_method == 'RAZORPAY' else 'PENDING')

    for item in cart:
        product = Product.objects.filter(product_code=item.get('id')).first()
        if not product:
            product = Product.objects.create(product_code=item.get('id'), title=item.get('title', 'Product'), category=item.get('category', ''), price=int(item.get('price', 0)), gradient=item.get('gradient',''), badge=item.get('badge',''))
        OrderItem.objects.create(order=order, product=product, vendor=product.vendor, title=item.get('title', product.title), size=item.get('size','M'), quantity=int(item.get('quantity',1)), price=int(item.get('price', product.price)))

    if payment_method == 'RAZORPAY' and settings.RAZORPAY_KEY_ID and settings.RAZORPAY_KEY_SECRET:
        client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))
        rp_order = client.order.create({'amount': total * 100, 'currency': 'INR', 'receipt': order.order_number, 'payment_capture': 1})
        order.razorpay_order_id = rp_order.get('id', '')
        order.save(update_fields=['razorpay_order_id'])

    return Response(OrderSerializer(order).data, status=201)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_payment(request):
    order_id = request.data.get('order_id')
    try:
        order = Order.objects.get(id=order_id, user=request.user)
    except Order.DoesNotExist:
        return Response({'detail': 'Order not found.'}, status=404)
    payment_id = request.data.get('razorpay_payment_id', '')
    razorpay_order_id = request.data.get('razorpay_order_id', order.razorpay_order_id)
    signature = request.data.get('razorpay_signature', '')

    if settings.RAZORPAY_KEY_SECRET and razorpay_order_id and payment_id and signature:
        generated = hmac.new(settings.RAZORPAY_KEY_SECRET.encode(), f'{razorpay_order_id}|{payment_id}'.encode(), hashlib.sha256).hexdigest()
        if generated != signature:
            order.payment_status = 'FAILED'; order.save(update_fields=['payment_status'])
            return Response({'detail': 'Payment verification failed.'}, status=400)

    order.razorpay_payment_id = payment_id
    order.razorpay_order_id = razorpay_order_id
    order.razorpay_signature = signature
    order.payment_status = 'PAID'
    order.status = 'CONFIRMED'
    order.save()
    return Response(OrderSerializer(order).data)

class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]
    def get_queryset(self):
        return Order.objects.filter(user=self.request.user).prefetch_related('items').order_by('-created_at')

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail(request, pk):
    try:
        order = Order.objects.prefetch_related('items').get(pk=pk, user=request.user)
    except Order.DoesNotExist:
        return Response({'detail': 'Order not found.'}, status=404)
    return Response(OrderSerializer(order).data)


@api_view(['POST'])
@permission_classes([AllowAny])
def vendor_apply(request):
    email = request.data.get('email', '').strip()
    if email and VendorProfile.objects.filter(email__iexact=email, status='APPROVED').exists():
        return Response({'detail': 'This email is already an approved vendor. Please use the vendor login page.'}, status=400)
    if email and VendorApplication.objects.filter(email__iexact=email, status='PENDING').exists():
        return Response({'detail': 'You already have a pending vendor application. Please wait for admin approval.'}, status=400)

    serializer = VendorApplicationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    serializer.save()
    return Response({'detail': 'Vendor request sent successfully. Admin will verify and contact you by email.', 'application': serializer.data}, status=status.HTTP_201_CREATED)


def is_approved_vendor(user):
    return user.is_authenticated and hasattr(user, 'vendor_profile') and user.vendor_profile.status == 'APPROVED'


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def vendor_profile(request):
    if not is_approved_vendor(request.user):
        return Response({'detail': 'Vendor access only.'}, status=403)
    return Response(VendorProfileSerializer(request.user.vendor_profile).data)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def vendor_dashboard(request):
    if not is_approved_vendor(request.user):
        return Response({'detail': 'Vendor access only.'}, status=403)
    vendor = request.user.vendor_profile
    products = Product.objects.filter(vendor=vendor)
    items = OrderItem.objects.filter(vendor=vendor).select_related('order')
    total_sales = sum(item.line_total for item in items if item.order.payment_status == 'PAID')
    pending_orders = items.exclude(order__status__in=['DELIVERED', 'CANCELLED']).values('order_id').distinct().count()
    return Response({
        'vendor': VendorProfileSerializer(vendor).data,
        'total_products': products.count(),
        'active_products': products.filter(is_active=True).count(),
        'total_orders': items.values('order_id').distinct().count(),
        'pending_orders': pending_orders,
        'total_sales': total_sales,
    })


class VendorProductListCreateView(generics.ListCreateAPIView):
    serializer_class = VendorProductSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        if not is_approved_vendor(self.request.user):
            return Product.objects.none()
        return Product.objects.filter(vendor=self.request.user.vendor_profile).order_by('-created_at')

    def perform_create(self, serializer):
        if not is_approved_vendor(self.request.user):
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Vendor access only.')
        serializer.save()


class VendorProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = VendorProductSerializer
    permission_classes = [IsAuthenticated]
    lookup_field = 'product_code'
    lookup_url_kwarg = 'code'

    def get_queryset(self):
        if not is_approved_vendor(self.request.user):
            return Product.objects.none()
        return Product.objects.filter(vendor=self.request.user.vendor_profile)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def vendor_orders(request):
    if not is_approved_vendor(request.user):
        return Response({'detail': 'Vendor access only.'}, status=403)
    vendor = request.user.vendor_profile
    orders = Order.objects.filter(items__vendor=vendor).distinct().prefetch_related('items').order_by('-created_at')
    return Response(OrderSerializer(orders, many=True).data)
