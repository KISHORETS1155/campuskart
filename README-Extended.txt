================================================================================
                    CAMPUSKART: COMPREHENSIVE PROJECT REPORT
================================================================================

This is an extensive technical report and README for the CampusKart - Student 
Essentials Store project. It covers the setup, architecture, database schemas, 
API endpoints, and end-to-end workflows.

--------------------------------------------------------------------------------
1. PROJECT OVERVIEW
--------------------------------------------------------------------------------
CampusKart is a minor-project level e-commerce web application designed for 
college dorms and campuses. It provides a platform for students to purchase 
essentials (stationery, electronics, snacks, hostel needs) and get them 
delivered to their dorms rapidly.

The application uses a lightweight stack to run efficiently with minimal 
dependencies:
- Frontend: HTML5, Vanilla JavaScript (app.js), CSS / Bootstrap
- Backend: Node.js, Express.js
- Database: Embedded SQLite3
- Authentication: JWT (JSON Web Tokens) with bcrypt for password hashing

--------------------------------------------------------------------------------
2. SYSTEM ARCHITECTURE
--------------------------------------------------------------------------------

[Web Browser Client] (Frontend UI: HTML/Vanilla JS)
        |
        | (HTTP / REST APIs / Static File Requests)
        v
[Express.js Node Server] (Backend)
        |
        +-- [Router Layer] (Routes API requests)
        |
        +-- [Controller Layer] (Business Logic)
        |
        +-- [Database Driver] (sqlite3)
                   |
                   v
[SQLite Database FILE] (campuskart.sqlite)

Architecture Pattern: Monolith Client-Server Architecture.
The Node.js backend serves both the REST API data and the static frontend HTML 
files to the browser.

--------------------------------------------------------------------------------
3. DATABASE SCHEMA & ER DIAGRAM
--------------------------------------------------------------------------------
The database uses 5 main tables to track users, products, and checkout sessions.

                     USERS
                   /       \
               (1:N)      (1:N)
               /             \
            CART            ORDERS
               \             /
               (N:1)      (1:N)
                 \         /
                  PRODUCTS 
                     |
                   (1:N)
                     |
                ORDER_ITEMS

TABLE DETAILS:

1. USERS
   - id (Primary Key)
   - name (Text)
   - email (Text, Unique)
   - password (Text, Hashed)
   - role (Text: "user" | "admin")
   - created_at, updated_at (Datetime)

2. PRODUCTS
   - id (Primary Key)
   - name, category, description (Text)
   - price (Real/Float)
   - stock (Integer)
   - image (Text - URL/Path)
   - created_at, updated_at (Datetime)

3. CART (Junction Table for active shopping sessions)
   - id (Primary Key)
   - user_id (Foreign Key -> USERS)
   - product_id (Foreign Key -> PRODUCTS)
   - quantity (Integer)
   * Enforces UNIQUE(user_id, product_id) to block duplicate entries.

4. ORDERS (Permanent record of checkouts)
   - id (Primary Key)
   - user_id (Foreign Key -> USERS)
   - total_price (Real/Float)
   - delivery_address (Text)
   - eta_minutes (Integer, default 15)
   - order_date (Datetime)

5. ORDER_ITEMS (Snapshot of products bought in an order)
   - id (Primary Key)
   - order_id (Foreign Key -> ORDERS)
   - product_id (Foreign Key -> PRODUCTS)
   - name (Text - stored so future product name changes don't alter history)
   - price (Real/Float - stored so future price changes don't alter history)
   - quantity (Integer)

--------------------------------------------------------------------------------
4. END-TO-END APPLICATION WORKFLOWS
--------------------------------------------------------------------------------

A. FIRST-TIME SETUP & SEEDING Workflow
   1. Server starts (server.js) and calls initDb() in db.js.
   2. Automatically creates the campuskart.sqlite database file.
   3. Creates all necessary tables if they don't exist.
   4. Executes seedInitialData() to insert a default Admin account and dummy 
      products so the app is immediately usable.

B. USER AUTHENTICATION Workflow
   1. Register: Submitting the register.html form sends POST /api/auth/register.
      Password is hashed via bcrypt.
   2. Login: Submitting login.html sends POST /api/auth/login or admin-login.
   3. Session: Backend returns a JWT token. The browser's app.js saves this to 
      LocalStorage and manually attaches it as an "Authorization: Bearer <token>" 
      header to all future secured requests.

C. SHOPPING & CHECKOUT Workflow (Student View)
   1. Dynamic Catalog: Users browse index.html which makes GET /api/products 
      and injects the JSON into HTML cards.
   2. Cart Addition: Clicking "Add to Cart" sends POST /api/cart/add.
   3. Cart Review: cart.html fetches GET /api/cart to display the session.
   4. Checkout: Sending the dorm address to POST /api/orders/checkout calculates 
      the cart total dynamically, moves items to "orders" and "order_items", 
      and clears the cart table.
   5. Confirmation: Shows the Order ID and ETA.

D. ADMIN DASHBOARD Workflow (Admin View)
   1. Admins reach admin-dashboard.html which pulls from /api/orders/all and 
      /api/products to compute total revenue and list Active/Low-Stock items.
   2. Product Management: Admin can ADD, EDIT, or DELETE products via standard 
      POST/PUT/DELETE API endpoints.
   3. Security: Consumer routes like Cart Addition are blocked for Admin roles.

--------------------------------------------------------------------------------
5. API ROUTING REFERENCE
--------------------------------------------------------------------------------

| Endpoint Path          | Method | Auth? | Admin?  | Description
|------------------------|--------|-------|---------|---------------------------
| /api/auth/register     | POST   | No    | No      | Register student account
| /api/auth/login        | POST   | No    | No      | Login student
| /api/auth/admin-login  | POST   | No    | No      | Login admin
| /api/products          | GET    | No    | No      | Fetch all products 
| /api/products/:id      | GET    | No    | No      | Fetch one product
| /api/products          | POST   | Yes   | Yes     | Add new product
| /api/products/:id      | PUT    | Yes   | Yes     | Edit product
| /api/products/:id      | DELETE | Yes   | Yes     | Remove product
| /api/cart/             | GET    | Yes   | No      | View user cart
| /api/cart/add          | POST   | Yes   | No      | Add to cart
| /api/cart/update       | PUT    | Yes   | No      | Update cart item quantity
| /api/cart/remove/:id   | DELETE | Yes   | No      | Remove item from cart
| /api/orders/checkout   | POST   | Yes   | No      | Place order from cart
| /api/orders/my         | GET    | Yes   | No      | View order history
| /api/orders/all        | GET    | Yes   | Yes     | Admin view of all orders

--------------------------------------------------------------------------------
6. SETUP & EXECUTION INSTRUCTIONS
--------------------------------------------------------------------------------

Prerequisites:
- Node.js installed (v16+ recommended).

1. Open your terminal and navigate to the project directory:
   cd "f:\college projects\sanjayproject\campuskart"

2. Install the necessary Node packages:
   npm install

3. Start the Server:
   npm start
   (Alternatively, use 'npm run dev' for nodemon auto-reloading if modifying code)

4. Access the Application:
   Open your browser to: http://localhost:5000

The seeding script generates an admin account upon first successful boot:
- Admin Role Login: Use the Admin Login portal
- Default Admin Password: admin123 
(Check the exact seeded email in server/seedData.js if it fails, normally 
admin@campuskart.com).
