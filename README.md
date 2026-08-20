# ShopNest — Simple E-commerce Store

A basic full-stack e-commerce website built for the CodeAlpha internship task.

## Features

- Product listing with search and category filters
- Product details page
- Shopping cart with quantity controls
- User registration and login
- Password hashing with bcryptjs
- JWT authentication
- Checkout and shipping information
- Order processing and stock reduction
- Order confirmation page
- My Orders / order history
- SQLite database for users, products, orders and order items
- Responsive HTML/CSS/JavaScript frontend

## Technology Stack

- Frontend: HTML5, CSS3, JavaScript
- Backend: Node.js + Express.js
- Database: SQLite with better-sqlite3
- Authentication: bcryptjs + JSON Web Tokens

## Requirements

- Node.js 18+ (Node.js 20/22/24 recommended)
- npm

## Installation

1. Open a terminal in the project folder.
2. Install dependencies:

```bash
npm install
```

3. Create `.env` from `.env.example` and set a strong `JWT_SECRET`.

4. Add the sample products:

```bash
npm run seed
```

5. Start the server:

```bash
npm start
```

6. Open:

`http://localhost:3000`

## Main API Endpoints

- `GET /api/products` — list products
- `GET /api/products/:id` — product details
- `POST /api/auth/register` — register a user
- `POST /api/auth/login` — login and receive JWT
- `POST /api/orders` — create an authenticated order
- `GET /api/orders/my-orders` — get the logged-in user's orders

## Project Structure

```text
E-commerce Store/
├── backend/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   └── server.js
├── frontend/
│   ├── css/
│   ├── js/
│   ├── index.html
│   ├── product.html
│   ├── cart.html
│   ├── register.html
│   ├── login.html
│   ├── checkout.html
│   ├── order-success.html
│   └── orders.html
├── .env.example
├── .gitignore
├── package.json
└── package-lock.json
```

## Notes for Submission

Do not submit `.env`, `node_modules/`, or the local SQLite database. The database is created automatically and sample products can be inserted with `npm run seed`.
