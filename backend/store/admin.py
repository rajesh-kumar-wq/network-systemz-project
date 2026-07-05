from django.contrib import admin, messages
from .models import Product, Address, Order, OrderItem, VendorApplication, VendorProfile, PasswordResetOTP
from .services import approve_vendor_application, VendorApprovalError


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(VendorApplication)
class VendorApplicationAdmin(admin.ModelAdmin):
    list_display = ('shop_name', 'owner_name', 'email', 'phone', 'city', 'status', 'created_at')
    list_filter = ('status', 'city', 'state')
    search_fields = ('shop_name', 'owner_name', 'email', 'phone', 'gst_number')
    readonly_fields = ('created_at', 'updated_at', 'vendor')
    actions = ['approve_vendor_requests', 'reject_vendor_requests']

    @admin.action(description='Approve vendor and send login credentials')
    def approve_vendor_requests(self, request, queryset):
        # NOTE: previously this created a brand-new User for every
        # approval, even if a User with the same email already existed
        # (e.g. someone who applied using their existing customer email).
        # Django's User.email is NOT unique, so that silently created a
        # second account with a duplicate email, which then broke
        # /api/auth/login/ for that email (it does User.objects.get(email=...)
        # and crashes with MultipleObjectsReturned once duplicates exist).
        # Now it reuses the shared, duplicate-safe approval logic.
        approved_count = 0
        skipped = []
        for application in queryset:
            try:
                approve_vendor_application(application)
                approved_count += 1
            except VendorApprovalError:
                skipped.append(application.shop_name)
            except Exception as exc:
                self.message_user(request, f'{application.shop_name}: approval failed - {exc}', messages.ERROR)
        if approved_count:
            self.message_user(request, f'{approved_count} vendor request(s) approved and credentials sent.', messages.SUCCESS)
        if skipped:
            self.message_user(request, f'Already approved, skipped: {", ".join(skipped)}', messages.WARNING)

    @admin.action(description='Reject selected vendor requests')
    def reject_vendor_requests(self, request, queryset):
        count = queryset.filter(status='PENDING').update(status='REJECTED')
        self.message_user(request, f'{count} vendor request(s) rejected.', messages.WARNING)


@admin.register(VendorProfile)
class VendorProfileAdmin(admin.ModelAdmin):
    list_display = ('shop_name', 'owner_name', 'email', 'phone', 'city', 'status', 'created_at')
    list_filter = ('status', 'city', 'state')
    search_fields = ('shop_name', 'owner_name', 'email', 'phone', 'gst_number')


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ('title', 'vendor', 'category', 'price', 'stock', 'is_active')
    list_filter = ('category', 'gender', 'is_active', 'vendor')
    search_fields = ('title', 'product_code', 'category', 'vendor__shop_name')


@admin.register(Address)
class AddressAdmin(admin.ModelAdmin):
    list_display = ('full_name', 'phone', 'city', 'pincode', 'user')
    search_fields = ('full_name', 'phone', 'city', 'pincode')


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'status', 'payment_method', 'payment_status', 'total', 'expected_delivery')
    list_filter = ('status', 'payment_status', 'payment_method')
    search_fields = ('order_number', 'user__username', 'user__email')
    inlines = [OrderItemInline]


@admin.register(PasswordResetOTP)
class PasswordResetOTPAdmin(admin.ModelAdmin):
    list_display = ('user', 'otp', 'is_used', 'attempts', 'created_at')
    list_filter = ('is_used',)
    search_fields = ('user__email', 'user__username', 'otp')
    readonly_fields = ('created_at',)
