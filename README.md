# CAMPUSKART - Student Essentials Store

A minor-project level e-commerce website built using **Node.js, Express, SQLite, HTML, CSS, JavaScript, and Bootstrap**.

## Features

### User Features
- View homepage with product listings
- Browse products by category
- Search products
- View product details
- Add to cart
- Update/remove cart items
- Checkout simulation
- View order confirmation

### Admin Features
- Admin login
- Add/Edit/Delete products
- Manage stock inventory
- View all orders

## Project Structure

```text
campuskart/
+-- server/
¦   +-- controllers/
¦   ¦   +-- authController.js
¦   ¦   +-- cartController.js
¦   ¦   +-- orderController.js
¦   ¦   +-- productController.js
¦   +-- middleware/
¦   ¦   +-- auth.js
¦   +-- models/
¦   +-- routes/
¦   ¦   +-- authRoutes.js
¦   ¦   +-- cartRoutes.js
¦   ¦   +-- orderRoutes.js
¦   ¦   +-- productRoutes.js
¦   +-- db.js
¦   +-- seedData.js
¦   +-- server.js
+-- client/
¦   +-- css/
¦   ¦   +-- style.css
¦   +-- images/
¦   +-- js/
¦   ¦   +-- app.js
¦   +-- pages/
¦       +-- index.html
¦       +-- product-listing.html
¦       +-- product-details.html
¦       +-- cart.html
¦       +-- checkout.html
¦       +-- order-confirmation.html
¦       +-- login.html
¦       +-- register.html
¦       +-- admin-dashboard.html
¦       +-- add-product.html
¦       +-- edit-product.html
+-- package.json
+-- server.js
+-- .env.example
+-- README.md
```

## Data Storage (SQLite)
Data is stored in a local file: `campuskart.sqlite`.

Tables used:
- `users`
- `products`
- `cart`
- `orders`
- `order_items`

## REST API Endpoints

### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/admin-login`

### Products
- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products` (admin)
- `PUT /api/products/:id` (admin)
- `DELETE /api/products/:id` (admin)

### Cart (logged in user)
- `GET /api/cart`
- `POST /api/cart/add`
- `PUT /api/cart/update`
- `DELETE /api/cart/remove/:product_id`

### Orders
- `POST /api/orders/checkout`
- `GET /api/orders/my`
- `GET /api/orders/all` (admin)

## Setup Instructions

1. Open terminal in `campuskart`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start server:
   ```bash
   node server.js
   ```
4. Open browser:
   - Home: `http://localhost:5000/`
   - Products: `http://localhost:5000/pages/product-listing.html`

## Default Admin Login
- Email: `admin@campuskart.com`
- Password: `admin123`

On first run, sample products and default admin are inserted automatically.