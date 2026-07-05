import secrets
import string

from django.conf import settings
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.db import transaction
from django.utils.text import slugify

from .models import VendorApplication, VendorProfile


def generate_password(length=10):
    alphabet = string.ascii_letters + string.digits
    return ''.join(secrets.choice(alphabet) for _ in range(length))


def generate_username(application):
    base = slugify(application.shop_name) or application.email.split('@')[0]
    base = base[:24] or 'vendor'
    username = base
    counter = 1
    while User.objects.filter(username=username).exists():
        username = f'{base[:20]}{counter}'
        counter += 1
    return username


def send_vendor_credentials_email(application, username, password):
    login_url = getattr(settings, 'FRONTEND_VENDOR_LOGIN_URL', 'http://localhost:5173/vendor/login')
    subject = 'Your FandomFits Vendor Account is Approved'
    message = (
        f"Hi {application.owner_name},\n\n"
        f"Your vendor request for {application.shop_name} has been approved.\n\n"
        f"Login URL: {login_url}\n"
        f"Email: {application.email}\n"
        f"Username: {username}\n"
        f"Password: {password}\n\n"
        f"Please login and add your products from the vendor dashboard.\n\n"
        f"Thanks,\nFandomFits Admin"
    )
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, [application.email], fail_silently=False)


class VendorApprovalError(Exception):
    pass


@transaction.atomic
def approve_vendor_application(application: VendorApplication, admin_note: str = ''):
    """
    Safely approve a vendor application.

    - Reuses an existing User with the same email instead of creating a
      duplicate (duplicate emails on the User model break login, which used
      to happen when this application was approved from the default Django
      admin action instead of the custom dashboard).
    - Is idempotent: calling it again on an already-approved application
      is a no-op and raises VendorApprovalError so the caller can show a
      friendly message instead of silently creating a second account.
    """
    if application.status == 'APPROVED':
        raise VendorApprovalError('This vendor request is already approved.')

    password = generate_password()
    user = User.objects.filter(email__iexact=application.email).first()
    created = False
    if user is None:
        user = User.objects.create(
            username=generate_username(application),
            email=application.email,
            first_name=application.owner_name.split(' ', 1)[0],
            last_name=application.owner_name.split(' ', 1)[1] if ' ' in application.owner_name else '',
        )
        created = True
    if not user.username:
        user.username = generate_username(application)

    user.set_password(password)
    user.is_staff = False
    user.save()

    vendor, _ = VendorProfile.objects.update_or_create(
        user=user,
        defaults={
            'shop_name': application.shop_name,
            'owner_name': application.owner_name,
            'phone': application.phone,
            'email': application.email,
            'business_address': application.business_address,
            'city': application.city,
            'state': application.state,
            'pincode': application.pincode,
            'gst_number': application.gst_number,
            'status': 'APPROVED',
        },
    )
    application.status = 'APPROVED'
    application.vendor = vendor
    application.admin_note = admin_note
    application.save()

    send_vendor_credentials_email(application, user.username, password)
    return vendor, user, created
