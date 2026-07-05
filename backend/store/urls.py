from django.urls import path
from . import views

urlpatterns = [
    path('auth/register/', views.register),
    path('auth/login/', views.login),
    path('auth/me/', views.me),
    path('auth/password/otp/request/', views.request_password_otp),
    path('auth/password/otp/reset/', views.reset_password_with_otp),
    path('products/', views.ProductListView.as_view()),
    path('products/<str:code>/', views.product_detail),
    path('addresses/', views.AddressListCreateView.as_view()),
    path('orders/create/', views.create_order),
    path('orders/', views.OrderListView.as_view()),
    path('orders/<int:pk>/', views.order_detail),
    path('payments/verify/', views.verify_payment),
    path('vendor/apply/', views.vendor_apply),
    path('vendor/profile/', views.vendor_profile),
    path('vendor/dashboard/', views.vendor_dashboard),
    path('vendor/products/', views.VendorProductListCreateView.as_view()),
    path('vendor/products/<str:code>/', views.VendorProductDetailView.as_view()),
    path('vendor/orders/', views.vendor_orders),
]
