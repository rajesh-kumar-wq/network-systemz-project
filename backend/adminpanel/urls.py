from django.urls import path
from . import views

app_name = 'adminpanel'

urlpatterns = [
    path('', views.dashboard, name='dashboard'),
    path('login/', views.admin_login, name='login'),
    path('forgot-password/', views.admin_forgot_password, name='forgot_password'),
    path('reset-password/', views.admin_reset_password, name='reset_password'),
    path('logout/', views.admin_logout, name='logout'),
    path('vendor-requests/', views.vendor_requests, name='vendor_requests'),
    path('vendor-requests/<int:pk>/approve/', views.approve_vendor_request, name='approve_vendor_request'),
    path('vendor-requests/<int:pk>/reject/', views.reject_vendor_request, name='reject_vendor_request'),
    path('vendors/', views.vendors, name='vendors'),
    path('products/', views.products, name='products'),
    path('orders/', views.orders, name='orders'),
    path('customers/', views.customers, name='customers'),
]
