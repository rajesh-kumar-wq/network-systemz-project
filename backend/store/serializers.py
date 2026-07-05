from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Product, Address, Order, OrderItem, VendorApplication, VendorProfile


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    full_name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'full_name', 'password']

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('Email already registered.')
        return value

    def create(self, validated_data):
        full_name = validated_data.pop('full_name', '')
        user = User.objects.create_user(**validated_data)
        if full_name:
            parts = full_name.split(' ', 1)
            user.first_name = parts[0]
            user.last_name = parts[1] if len(parts) > 1 else ''
            user.save()
        return user


class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'full_name', 'role']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username

    def get_role(self, obj):
        if obj.is_staff or obj.is_superuser:
            return 'admin'
        if hasattr(obj, 'vendor_profile') and obj.vendor_profile.status == 'APPROVED':
            return 'vendor'
        return 'customer'


class VendorApplicationSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorApplication
        fields = ['id', 'shop_name', 'owner_name', 'email', 'phone', 'business_address', 'city', 'state', 'pincode', 'gst_number', 'message', 'status', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']


class VendorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = VendorProfile
        fields = ['id', 'shop_name', 'owner_name', 'email', 'phone', 'business_address', 'city', 'state', 'pincode', 'gst_number', 'status']


class ProductSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='product_code')
    oldPrice = serializers.IntegerField(source='old_price', allow_null=True, required=False)
    type = serializers.CharField(source='product_type', required=False, allow_blank=True)
    vendor_name = serializers.CharField(source='vendor.shop_name', read_only=True)

    class Meta:
        model = Product
        fields = ['id','title','category','gender','type','price','oldPrice','tag','image','rating','gradient','badge','description','details','sizes','stock','vendor_name']


class VendorProductSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='product_code', required=False)
    oldPrice = serializers.IntegerField(source='old_price', allow_null=True, required=False)
    type = serializers.CharField(source='product_type', required=False, allow_blank=True)

    class Meta:
        model = Product
        fields = ['id','title','category','gender','type','price','oldPrice','tag','image','rating','gradient','badge','description','details','sizes','stock','is_active']

    def create(self, validated_data):
        if not validated_data.get('product_code'):
            import uuid
            validated_data['product_code'] = f'VEN-{uuid.uuid4().hex[:8].upper()}'
        validated_data['vendor'] = self.context['request'].user.vendor_profile
        return super().create(validated_data)


class AddressSerializer(serializers.ModelSerializer):
    fullName = serializers.CharField(source='full_name')
    addressLine = serializers.CharField(source='address_line')

    class Meta:
        model = Address
        fields = ['id','fullName','phone','email','addressLine','city','state','pincode','is_default']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)


class OrderItemSerializer(serializers.ModelSerializer):
    product_id = serializers.CharField(source='product.product_code', read_only=True)
    vendor_name = serializers.CharField(source='vendor.shop_name', read_only=True)
    line_total = serializers.IntegerField(read_only=True)

    class Meta:
        model = OrderItem
        fields = ['product_id','vendor_name','title','size','quantity','price','line_total']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    address = AddressSerializer(read_only=True)

    class Meta:
        model = Order
        fields = ['id','order_number','status','payment_method','payment_status','subtotal','discount','shipping','total','expected_delivery','created_at','razorpay_order_id','items','address']
