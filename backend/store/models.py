import random

from django.conf import settings
from django.db import models
from django.utils import timezone
from datetime import timedelta


class VendorProfile(models.Model):
    STATUS_CHOICES = [('PENDING', 'Pending'), ('APPROVED', 'Approved'), ('REJECTED', 'Rejected')]

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='vendor_profile')
    shop_name = models.CharField(max_length=160)
    owner_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    business_address = models.TextField()
    city = models.CharField(max_length=80, blank=True)
    state = models.CharField(max_length=80, blank=True)
    pincode = models.CharField(max_length=12, blank=True)
    gst_number = models.CharField(max_length=40, blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='APPROVED')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.shop_name


class VendorApplication(models.Model):
    STATUS_CHOICES = [('PENDING', 'Pending'), ('APPROVED', 'Approved'), ('REJECTED', 'Rejected')]

    shop_name = models.CharField(max_length=160)
    owner_name = models.CharField(max_length=120)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    business_address = models.TextField()
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)
    pincode = models.CharField(max_length=12)
    gst_number = models.CharField(max_length=40, blank=True)
    message = models.TextField(blank=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='PENDING')
    vendor = models.OneToOneField(VendorProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='application')
    admin_note = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f'{self.shop_name} - {self.status}'


class Product(models.Model):
    vendor = models.ForeignKey(VendorProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='products')
    product_code = models.CharField(max_length=120, unique=True)
    title = models.CharField(max_length=220)
    category = models.CharField(max_length=100)
    gender = models.CharField(max_length=30, blank=True)
    product_type = models.CharField(max_length=100, blank=True)
    price = models.PositiveIntegerField()
    old_price = models.PositiveIntegerField(null=True, blank=True)
    tag = models.CharField(max_length=80, blank=True)
    image = models.TextField(blank=True)
    rating = models.DecimalField(max_digits=3, decimal_places=1, default=4.5)
    gradient = models.CharField(max_length=80, blank=True)
    badge = models.CharField(max_length=80, blank=True)
    description = models.TextField(blank=True)
    details = models.JSONField(default=list, blank=True)
    sizes = models.JSONField(default=list, blank=True)
    stock = models.PositiveIntegerField(default=50)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class Address(models.Model):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='addresses')
    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=20)
    email = models.EmailField()
    address_line = models.TextField()
    city = models.CharField(max_length=80)
    state = models.CharField(max_length=80)
    pincode = models.CharField(max_length=12)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.full_name} - {self.city}'


class Order(models.Model):
    STATUS_CHOICES = [
        ('PLACED', 'Placed'), ('CONFIRMED', 'Confirmed'), ('PACKED', 'Packed'),
        ('SHIPPED', 'Shipped'), ('OUT_FOR_DELIVERY', 'Out for delivery'),
        ('DELIVERED', 'Delivered'), ('CANCELLED', 'Cancelled'),
    ]
    PAYMENT_CHOICES = [('RAZORPAY', 'Razorpay'), ('COD', 'Cash on Delivery')]
    PAYMENT_STATUS_CHOICES = [('PENDING', 'Pending'), ('PAID', 'Paid'), ('FAILED', 'Failed')]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='orders')
    order_number = models.CharField(max_length=30, unique=True, blank=True)
    address = models.ForeignKey(Address, on_delete=models.PROTECT, related_name='orders')
    payment_method = models.CharField(max_length=20, choices=PAYMENT_CHOICES, default='RAZORPAY')
    payment_status = models.CharField(max_length=20, choices=PAYMENT_STATUS_CHOICES, default='PENDING')
    status = models.CharField(max_length=25, choices=STATUS_CHOICES, default='PLACED')
    subtotal = models.PositiveIntegerField(default=0)
    discount = models.PositiveIntegerField(default=0)
    shipping = models.PositiveIntegerField(default=0)
    total = models.PositiveIntegerField(default=0)
    razorpay_order_id = models.CharField(max_length=120, blank=True)
    razorpay_payment_id = models.CharField(max_length=120, blank=True)
    razorpay_signature = models.CharField(max_length=255, blank=True)
    expected_delivery = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):
        if not self.order_number:
            stamp = timezone.now().strftime('%y%m%d%H%M%S')
            self.order_number = f'FF{stamp}{self.user_id or 0}'
        if not self.expected_delivery:
            self.expected_delivery = timezone.now().date() + timezone.timedelta(days=5)
        super().save(*args, **kwargs)

    def __str__(self):
        return self.order_number


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name='items')
    product = models.ForeignKey(Product, on_delete=models.PROTECT)
    vendor = models.ForeignKey(VendorProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='order_items')
    title = models.CharField(max_length=220)
    size = models.CharField(max_length=20, default='M')
    quantity = models.PositiveIntegerField(default=1)
    price = models.PositiveIntegerField()

    @property
    def line_total(self):
        return self.quantity * self.price

    def __str__(self):
        return f'{self.title} x {self.quantity}'


class PasswordResetOTP(models.Model):
    """OTP-based forgot password. Works for customers, vendors, and admin
    since they are all Django `User` accounts - one flow covers all three
    login pages."""

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='reset_otps')
    otp = models.CharField(max_length=6)
    is_used = models.BooleanField(default=False)
    attempts = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    OTP_VALID_MINUTES = 10
    MAX_ATTEMPTS = 5

    @staticmethod
    def generate_code():
        return f'{random.randint(0, 999999):06d}'

    def is_expired(self):
        return timezone.now() > self.created_at + timedelta(minutes=self.OTP_VALID_MINUTES)

    def is_valid(self):
        return not self.is_used and not self.is_expired() and self.attempts < self.MAX_ATTEMPTS

    def __str__(self):
        return f'OTP for {self.user.email} ({"used" if self.is_used else "active"})'
