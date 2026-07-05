from django.conf import settings
from django.contrib import messages
from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.contrib.auth.decorators import user_passes_test
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.shortcuts import get_object_or_404, redirect, render
from store.models import Product, Order, OrderItem, VendorApplication, VendorProfile, PasswordResetOTP
from store.services import approve_vendor_application, VendorApprovalError


def staff_required(view_func):
    return user_passes_test(lambda u: u.is_authenticated and u.is_staff, login_url='adminpanel:login')(view_func)


def admin_login(request):
    if request.user.is_authenticated and request.user.is_staff:
        return redirect('adminpanel:dashboard')
    if request.method == 'POST':
        username = request.POST.get('username', '').strip()
        password = request.POST.get('password', '')
        user = authenticate(request, username=username, password=password)
        if user and user.is_staff:
            auth_login(request, user)
            return redirect('adminpanel:dashboard')
        messages.error(request, 'Invalid admin username or password.')
    return render(request, 'adminpanel/login.html')


def admin_logout(request):
    auth_logout(request)
    return redirect('adminpanel:login')


def _send_admin_otp_email(user, otp):
    send_mail(
        subject='Your Admin Password Reset OTP',
        message=(
            f"Hi {user.get_full_name() or user.username},\n\n"
            f"Your OTP to reset your FandomFits admin password is: {otp}\n\n"
            f"This OTP is valid for {PasswordResetOTP.OTP_VALID_MINUTES} minutes. "
            f"If you didn't request this, ignore this email.\n\n"
            f"Thanks,\nFandomFits"
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


def admin_forgot_password(request):
    if request.method == 'POST':
        email = request.POST.get('email', '').strip()
        try:
            user = User.objects.get(email__iexact=email, is_staff=True)
        except User.DoesNotExist:
            messages.error(request, 'No admin account found with this email.')
            return render(request, 'adminpanel/forgot_password.html')
        except User.MultipleObjectsReturned:
            messages.error(request, 'Multiple accounts share this email. Please contact support.')
            return render(request, 'adminpanel/forgot_password.html')

        PasswordResetOTP.objects.filter(user=user, is_used=False).update(is_used=True)
        otp_record = PasswordResetOTP.objects.create(user=user, otp=PasswordResetOTP.generate_code())
        try:
            _send_admin_otp_email(user, otp_record.otp)
        except Exception as exc:
            messages.warning(request, f'Could not send OTP email: {exc}')
            return render(request, 'adminpanel/forgot_password.html')

        request.session['admin_reset_email'] = email
        messages.success(request, f'OTP sent to {email}. It is valid for {PasswordResetOTP.OTP_VALID_MINUTES} minutes.')
        return redirect('adminpanel:reset_password')
    return render(request, 'adminpanel/forgot_password.html')


def admin_reset_password(request):
    email = request.session.get('admin_reset_email')
    if not email:
        messages.error(request, 'Please request an OTP first.')
        return redirect('adminpanel:forgot_password')

    if request.method == 'POST':
        otp = request.POST.get('otp', '').strip()
        new_password = request.POST.get('new_password', '')
        confirm_password = request.POST.get('confirm_password', '')

        if new_password != confirm_password:
            messages.error(request, 'Passwords do not match.')
            return render(request, 'adminpanel/reset_password.html', {'email': email})
        if len(new_password) < 6:
            messages.error(request, 'Password must be at least 6 characters.')
            return render(request, 'adminpanel/reset_password.html', {'email': email})

        try:
            user = User.objects.get(email__iexact=email, is_staff=True)
        except (User.DoesNotExist, User.MultipleObjectsReturned):
            messages.error(request, 'Invalid request, please start again.')
            return redirect('adminpanel:forgot_password')

        record = PasswordResetOTP.objects.filter(user=user, otp=otp, is_used=False).order_by('-created_at').first()
        if not record:
            messages.error(request, 'Invalid or already used OTP.')
            return render(request, 'adminpanel/reset_password.html', {'email': email})
        if record.is_expired():
            messages.error(request, 'OTP expired. Please request a new one.')
            return redirect('adminpanel:forgot_password')

        record.attempts += 1
        record.save(update_fields=['attempts'])
        if not record.is_valid():
            messages.error(request, 'Too many attempts. Please request a new OTP.')
            return redirect('adminpanel:forgot_password')

        user.set_password(new_password)
        user.save()
        record.is_used = True
        record.save(update_fields=['is_used'])
        request.session.pop('admin_reset_email', None)
        messages.success(request, 'Password reset successful. Please login with your new password.')
        return redirect('adminpanel:login')

    return render(request, 'adminpanel/reset_password.html', {'email': email})


@staff_required
def dashboard(request):
    paid_items = OrderItem.objects.filter(order__payment_status='PAID')
    context = {
        'pending_requests': VendorApplication.objects.filter(status='PENDING').count(),
        'vendors': VendorProfile.objects.filter(status='APPROVED').count(),
        'products': Product.objects.count(),
        'orders': Order.objects.count(),
        'customers': User.objects.filter(is_staff=False, vendor_profile__isnull=True).count(),
        'revenue': sum(item.line_total for item in paid_items),
        'recent_requests': VendorApplication.objects.order_by('-created_at')[:5],
        'recent_orders': Order.objects.order_by('-created_at')[:5],
    }
    return render(request, 'adminpanel/dashboard.html', context)


@staff_required
def vendor_requests(request):
    status_filter = request.GET.get('status', 'PENDING')
    qs = VendorApplication.objects.select_related('vendor').order_by('-created_at')
    if status_filter and status_filter != 'ALL':
        qs = qs.filter(status=status_filter)
    return render(request, 'adminpanel/vendor_requests.html', {'requests': qs, 'status_filter': status_filter})


@staff_required
def approve_vendor_request(request, pk):
    application = get_object_or_404(VendorApplication, pk=pk)
    admin_note = request.POST.get('admin_note', '')
    try:
        vendor, user, created = approve_vendor_application(application, admin_note)
        messages.success(request, f'{application.shop_name} approved. Login details sent to {application.email}.')
    except VendorApprovalError as exc:
        messages.info(request, str(exc))
    except Exception as exc:
        messages.warning(request, f'Vendor approved, but confirmation email failed to send: {exc}')
    return redirect('adminpanel:vendor_requests')


@staff_required
def reject_vendor_request(request, pk):
    application = get_object_or_404(VendorApplication, pk=pk)
    application.status = 'REJECTED'
    application.admin_note = request.POST.get('admin_note', '')
    application.save(update_fields=['status', 'admin_note', 'updated_at'])
    messages.success(request, f'{application.shop_name} rejected.')
    return redirect('adminpanel:vendor_requests')


@staff_required
def vendors(request):
    qs = VendorProfile.objects.select_related('user').order_by('-created_at')
    return render(request, 'adminpanel/vendors.html', {'vendors': qs})


@staff_required
def products(request):
    qs = Product.objects.select_related('vendor').order_by('-created_at')
    return render(request, 'adminpanel/products.html', {'products': qs})


@staff_required
def orders(request):
    qs = Order.objects.select_related('user', 'address').prefetch_related('items').order_by('-created_at')
    return render(request, 'adminpanel/orders.html', {'orders': qs})


@staff_required
def customers(request):
    qs = User.objects.filter(is_staff=False, vendor_profile__isnull=True).order_by('-date_joined')
    return render(request, 'adminpanel/customers.html', {'customers': qs})
