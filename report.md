# CampusKart: Comprehensive Project Report

This is an extensive, detailed technical report and documentation for the **CampusKart - Student Essentials Store** project. It covers everything from project setup and technical architecture to detailed database diagrams, API endpoints, and end-to-end application workflows.

---

## 1. Project Overview

**CampusKart** is a minor-project level e-commerce web application specifically designed for college dorms and campuses. It provides a platform for students to purchase campus essentials (stationery, electronics, snacks, hostel needs, etc.) and get them delivered to their dorms rapidly. 

The application is built using a lightweight but robust stack (**Node.js, Express, SQLite, and Vanilla JS/HTML/CSS**) allowing it to run efficiently with minimal dependencies.

---

## 2. System Architecture

The project follows a standard **Client-Server Architecture** utilizing a Monolith pattern where the Node.js backend serves both the REST API and the static frontend HTML/JS files.

```mermaid
graph TD
    Client[Web Browser Client] -->|HTTP/REST APIs| Express[Express.js Server]
    Client -->|Static Files Request| Express
    
    subgraph Backend [Node.js Backend]
        Express -->|Routes| API_Routes[API Routing Layer]
        API_Routes -->|Business Logic| Controllers[Controllers Layer]
        Controllers -->|SQLite Driver| DB_Connection[DB Connection]
    end
    
    subgraph Database [SQLite Database]
        DB_Connection --> SQLite[(campuskart.sqlite)]
    end
```

### Technology Stack
- **Frontend**: HTML5, Vanilla JavaScript ([app.js](file:///f:/college%20projects/sanjayproject/campuskart/client/js/app.js)), CSS / Bootstrap (presumed via CDN). It uses an MPA (Multi-Page Application) approach with a single massive JS controller file.
- **Backend**: Node.js, Express.js.
- **Database**: SQLite3, using the [sqlite](file:///f:/college%20projects/sanjayproject/campuskart/campuskart.sqlite) driver for asynchronous database operations.
- **Authentication**: JWT (JSON Web Tokens) paired with `bcryptjs` for secure password hashing.

---

## 3. Database Schema & Diagrams

The system uses an embedded SQLite database configured in [server/db.js](file:///f:/college%20projects/sanjayproject/campuskart/server/db.js). There are 5 primary tables that orchestrate the application's data layer.

### Entity-Relationship (ER) Diagram

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    USERS ||--o{ CART : builds
    USERS {
        int id PK
        string name
        string email UK
        string password
        string role "user | admin"
        datetime created_at
    }
    
    PRODUCTS ||--o{ CART : contains
    PRODUCTS ||--o{ ORDER_ITEMS : added_as
    PRODUCTS {
        int id PK
        string name
        string category
        float price
        text description
        int stock
        string image
        datetime created_at
    }

    CART {
        int id PK
        int user_id FK
        int product_id FK
        int quantity
        datetime created_at
    }

    ORDERS ||--o{ ORDER_ITEMS : includes
    ORDERS {
        int id PK
        int user_id FK
        float total_price
        string delivery_address
        int eta_minutes "Default 15"
        datetime order_date
    }

    ORDER_ITEMS {
        int id PK
        int order_id FK
        int product_id FK
        string name
        float price
        int quantity
    }
```

### Table Details

1. **`users`**: Stores user and admin credentials. Distinguishes admins via the `role` enum string.
2. **`products`**: Catalog of items containing metadata such as stock counts and pricing.
3. **`cart`**: A transient junction table handling active shopping sessions per user. It uses a unique constraint `UNIQUE(user_id, product_id)` to prevent dual-entry.
4. **`orders`**: Permanent records of successful checkouts, noting delivery location, total cost, and Estimated Time of Arrival (ETA).
5. **`order_items`**: A snapshot table. Products are copied here during order placement so that subsequent price changes in `products` don't retrospectively alter old receipts.

---

## 4. End-to-End Application Workflows

### A. First-time Setup & Seeding Workflow
When the server starts ([server.js](file:///f:/college%20projects/sanjayproject/campuskart/server.js)), it executes [initDb()](file:///f:/college%20projects/sanjayproject/campuskart/server/db.js#12-95) within [db.js](file:///f:/college%20projects/sanjayproject/campuskart/server/db.js).
1. Creates the [campuskart.sqlite](file:///f:/college%20projects/sanjayproject/campuskart/campuskart.sqlite) file if it does not exist.
2. Triggers the table creation scripts (users, products, cart, etc.).
3. Executes `seedInitialData()` (from [server/seedData.js](file:///f:/college%20projects/sanjayproject/campuskart/server/seedData.js)) which populates the database with an initial `admin` account and dummy products, allowing the app to be fully functional instantly upon startup.

### B. User Registration & Authentication Flow
1. **Registration**: User fills the form on [register.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/register.html). [app.js](file:///f:/college%20projects/sanjayproject/campuskart/client/js/app.js) triggers `POST /api/auth/register`. The backend bcrypts the password and assigns the `user` role.
2. **Login**: User accesses [login.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/login.html). [app.js](file:///f:/college%20projects/sanjayproject/campuskart/client/js/app.js) executes `POST /api/auth/login`. The backend verifies the hash and issues a JWT token.
3. **Session State**: The JWT token and User Object are stored in the browser's `localStorage`. [app.js](file:///f:/college%20projects/sanjayproject/campuskart/client/js/app.js) automatically attaches `Authorization: Bearer <token>` to all protected API calls.

### C. Shopping & Checkout Flow (Student View)
1. **Catalog Browsing**: [index.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/index.html) and [product-listing.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/product-listing.html) fetch `GET /api/products`. The frontend renders the catalogue dynamically based on the JSON response.
2. **Add to Cart**: Clicking the button fires `POST /api/cart/add`. The backend verifies the user JWT, checks product stock, and upserts the item into the SQLite `cart` table.
3. **Review Cart**: [cart.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/cart.html) triggers `GET /api/cart`. Users can adjust quantities (`PUT`) or remove items (`DELETE`).
4. **Checkout Processing**: [checkout.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/checkout.html) collects the user's dorm/hostel address. `POST /api/orders/checkout` initiates an atomic-like operation:
    - Calculates the total dynamically from the Cart records.
    - Creates an `orders` entry.
    - Creates `order_items` entries.
    - Empties the user's `cart`.
5. **Confirmation**: Redirects to [order-confirmation.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/order-confirmation.html) showing a default ETA of 10-15 minutes.

### D. Administrative Flow (Admin View)
1. **Authentication**: Admin logs in utilizing the "Role: Admin" dropdown path on the login page (`POST /api/auth/admin-login`).
2. **Dashboard Overview**: Accesses [admin-dashboard.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/admin-dashboard.html). The page queries `/api/orders/all` and `/api/products` to calculate total revenue, active orders, and low-stock alerts.
3. **Product Management**: 
    - Admins can create new products ([add-product.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/add-product.html) -> `POST /api/products`).
    - Edit existing ones ([edit-product.html](file:///f:/college%20projects/sanjayproject/campuskart/client/pages/edit-product.html) -> `PUT /api/products/:id`).
    - Delete products (`DELETE /api/products/:id`).
4. **Restriction**: The UI and APIs explicitly block the Admin from using the consumer "Cart" feature. Admin tokens are validated via an `adminOnly` middleware on backend routes.

---

## 5. API Routing Reference

The middleware maps the RESTful architecture to specific controllers.

| Endpoint Path | HTTP Method | Auth Required | Admin Only | Description |
|---|---|---|---|---|
| `/api/auth/register` | `POST` | No | No | Creates a new student user account |
| `/api/auth/login` | `POST` | No | No | Authenticates a student |
| `/api/auth/admin-login` | `POST` | No | No | Authenticates an admin account |
| `/api/products` | `GET` | No | No | Fetches product catalogue (accepts search queries) |
| `/api/products/:id` | `GET` | No | No | Fetches details of a specific product |
| `/api/products` | `POST` | Yes | Yes | Admin creates a new product |
| `/api/products/:id` | `PUT` | Yes | Yes | Admin updates an existing product |
| `/api/products/:id` | `DELETE` | Yes | Yes | Admin removes a product |
| `/api/cart/` | `GET` | Yes | No | Retrieve personal cart items |
| `/api/cart/add` | `POST` | Yes | No | Add item to cart |
| `/api/cart/update` | `PUT` | Yes | No | Modify quantity of a cart item |
| `/api/cart/remove/:id`| `DELETE` | Yes | No | Remove item from cart |
| `/api/orders/checkout`| `POST` | Yes | No | Initiates cart checkout and places an order |
| `/api/orders/my` | `GET` | Yes | No | User's order history |
| `/api/orders/all` | `GET` | Yes | Yes | Admin aggregated view of all orders |

---

## 6. Setup & Execution Instructions

To get the CampusKart application running locally on your machine, fundamentally no complex databases like MySQL/MongoDB are needed as everything is self-contained.

### Prerequisites
- Node.js installed (v16.x or newer is recommended).
- NPM (Node Package Manager).

### Installation Steps

1. **Navigate to the Project Directory**:
   Open a terminal/command prompt and navigate to the project root:
   ```bash
   cd "f:\college projects\sanjayproject\campuskart"
   ```

2. **Install Dependencies**:
   Install all necessary Node modules via NPM.
   ```bash
   npm install
   ```

3. **Start the Application**:
   You can run the application in Production or Development mode.
   
   To run standard mode:
   ```bash
   npm start
   ```
   
   To run with automatic reloading (Nodemon):
   ```bash
   npm run dev
   ```

4. **Access the Web Player**:
   The web server will spin up on Port `5000`.
   Open your browser and navigate to: [http://localhost:5000](http://localhost:5000)

### Initial Admin Credentials
The seeding script automatically injects a default admin account into the SQLite Database when the server successfully bounds for the first time.
- **Admin Email**: `admin@campuskart.com` (Check [server/seedData.js](file:///f:/college%20projects/sanjayproject/campuskart/server/seedData.js) to confirm exact seeded email if different)
- **Admin Password**: `admin123`

Everything from frontend UI layout generation, search logic, cart tracking, and routing is dynamically handled natively. No heavy frontend bundlers like Webpack or Vite are configured, making it exceptionally fast to boot.
