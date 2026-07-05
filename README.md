# Fandom Fits React Store

This is an upgraded React/Vite version of the uploaded static clothing website.

## Added

- React component structure
- React Router pages
- Home, Shop, Men, Women, Product Detail, Cart, Wishlist, Login/Signup, About, Contact and 404 pages
- Responsive premium fashion UI
- Animated hero, cards, floating badges, marquee, hover motion and page reveal effects
- Product data file for easy editing
- Search, category filter and sorting on collection pages
- LocalStorage cart and wishlist
- Backward redirects for old static URLs like `/home.html`, `/men.html`, `/women.html`, `/login.html`

## Run

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Build

```bash
npm run build
npm run preview
```

## Edit Products

Change products in:

```txt
src/data/products.js
```


## Full Stack Backend Added

This ZIP now includes a Django backend in the `backend/` folder.

Frontend flow:

```txt
Login / Sign Up → Cart → Checkout → Address Details → Payment Method → Razorpay/COD → Orders Page
```

Run backend first:

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py seed_products
python manage.py runserver
```

Run frontend:

```bash
npm install
npm run dev
```

Order tracking page is available at `/orders`.
