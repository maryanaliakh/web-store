# Full-Stack E-Commerce Project

A modern online clothing store built with **React, TypeScript, Node.js and PostgreSQL**.

The project includes an online store for customers and an administration panel for managing the store.

## Online Store

Features:

- product catalog, search and filters;
- categories, collections and discounts;
- product details, sizes and colors;
- favorites and shopping bag;
- customer accounts and Google authentication;
- checkout, order history and return requests.

## Administration Panel

Features:

- dashboard and store statistics;
- product, category and collection management;
- order and customer management;
- scheduled discounts and inventory tracking;
- shipping, payment and return settings;
- storefront content management;
- administrator accounts, roles and activity logs.

# Technologies

## Frontend

- React
- TypeScript
- Redux Toolkit
- React Router
- Bootstrap 5
- CSS3
- Vite

## Backend

- Node.js
- Express.js
- TypeScript
- REST API
- JWT and Google OAuth
- Amazon S3

## Database

- PostgreSQL
- Prisma ORM

# Screenshots

## Online Store

![Homepage](docs/screenshots/homepage.webp)

![Featured products](docs/screenshots/homepage-products.webp)

![Product catalog](docs/screenshots/catalog.webp)

![Product details](docs/screenshots/product-details.webp)

![Favorites](docs/screenshots/favorites.webp)

![Shopping bag](docs/screenshots/shopping-bag.webp)

## Administration Panel

![Dashboard](docs/screenshots/admin-dashboard.webp)

![Products](docs/screenshots/admin-products.webp)

![Product variants and images](docs/screenshots/admin-edit-product.webp)

![Orders](docs/screenshots/admin-orders.webp)

![Inventory](docs/screenshots/admin-inventory.webp)

## Image Credits

- Banner and lifestyle photographs are sourced from Pexels.
- Product images are AI-generated.

This project is intended for educational and portfolio purposes.

# Installation

## Step 1

Open the project folder and install backend dependencies.

```bash
cd backend
npm install
```

## Step 2

Create a separate local PostgreSQL database named `webstore_demo` and configure the backend `.env` file with its `DATABASE_URL`, a private `JWT_SECRET` and any required external service credentials. Do not use production credentials.

For a new development database, run:

```bash
npx prisma db push --config db/prisma.config.ts
npx prisma generate --config db/prisma.config.ts
npm run migrate:admin
npx tsx db/prisma/seed-demo.ts
```

## Step 3

```bash
npm run dev
```

## Step 4

Open another terminal in the project root.

```bash
cd frontend
npm install
npm run dev
```

## Step 5

Open in browser:

- Online store: http://localhost:5173
- Administration panel: http://localhost:5173/admin

## Demo Account

- Email: `admin@example.com`
- Password: `DemoAdmin123`

Sign in through the store and open the administration panel. The seed creates sample products and an order with a pending payment. Demo credentials are for local development only. Google OAuth, S3 uploads and email require separate configuration. Real payment processing is not implemented.

