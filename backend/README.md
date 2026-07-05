# Fandom Fits Django Backend

Backend features added:

- Signup / login with JWT token
- Product API
- Address API
- Create order from React cart
- Razorpay order creation
- Razorpay payment verification
- My Orders API with expected delivery date
- Django admin for products and order status updates

## Run backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py seed_products
python manage.py createsuperuser
python manage.py runserver
```

Backend runs at:

```txt
http://127.0.0.1:8000/api/
```

## Important APIs

```txt
POST /api/auth/register/
POST /api/auth/login/
GET  /api/auth/me/
GET  /api/products/
POST /api/addresses/
POST /api/orders/create/
GET  /api/orders/
POST /api/payments/verify/
```

## Razorpay setup

Put your real test keys in `backend/.env`:

```txt
RAZORPAY_KEY_ID=rzp_test_xxxxx
RAZORPAY_KEY_SECRET=xxxxx
```

Also create frontend `.env`:

```txt
VITE_API_BASE_URL=http://127.0.0.1:8000/api
VITE_RAZORPAY_KEY_ID=rzp_test_xxxxx
```

Then restart both backend and frontend.
