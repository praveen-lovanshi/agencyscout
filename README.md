# 🛒 AgencyScout — Smart Wholesale Comparison Platform

AgencyScout is a full-stack B2B wholesale platform built for Indian shopkeepers and suppliers. It helps retailers discover wholesale products, compare supplier prices, calculate resale profit, place bulk orders, and request custom quotations from suppliers.

Suppliers receive a dedicated dashboard to manage their catalogue, inventory, orders, quotations, and profile details.

## ✨ Features

### Shopkeeper features

- Register, verify email OTP, and sign in securely
- Browse products by category, company, price, or keyword
- Compare wholesale cost, MRP, per-piece price, profit, and profit percentage
- Find best-deal products based on margin
- Place box-based bulk orders with MOQ validation
- Save products to a wishlist and receive price-drop notifications
- Create RFQs and award the most suitable supplier quotation
- Track pending, accepted, declined, and delivered orders

### Supplier features

- Register and verify a supplier/company account
- Create, update, and delete products
- Maintain product stock, minimum order quantity, price tiers, and GST details
- View and manage incoming orders
- Accept, decline, or mark orders as delivered
- Respond to incoming RFQs with price, delivery ETA, and credit terms
- Manage company profile, GSTIN, serviceable pincodes, and credit days

### Business features

- Box-level wholesale pricing and per-piece profit calculation
- Wholesale quantity price tiers
- Credit terms: 0, 7, 15, or 30 days
- Order IDs and invoices for delivered orders
- Notifications for orders, RFQs, low stock, and price changes
- Realistic Indian B2B demo seed data

## 🧰 Tech stack

### Frontend

- HTML5
- CSS3
- JavaScript (ES6+)
- Live Server for local development

### Backend

- Node.js
- Express.js
- MongoDB and Mongoose
- JWT authentication
- bcryptjs password hashing
- Nodemailer OTP emails
- express-validator and express-rate-limit

## 📁 Project structure

```text
AGENCSCOUT/
├── backend/
│   ├── config/           # MongoDB connection
│   ├── controllers/      # API business logic
│   ├── middleware/       # JWT and role-based access control
│   ├── models/           # Mongoose schemas
│   ├── routes/           # REST API routes
│   ├── seed/             # Database seed scripts
│   │   └── seed.js   # Rich realistic demo-data seed
│   ├── tools/            # Utility scripts
│   ├── utils/            # Email utility
│   ├── package.json
│   └── server.js
├── frontend/             
│   ├── index.html
│   ├── login.html
│   ├── dashboard.html
│   ├── company.html
│   ├── script.js
│   └── style.css
├── .env.example
├── .gitignore
└── README.md
```

## ⚙️ Environment variables

Create `backend/.env`. Never commit this file.

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string 
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES=7d
FRONTEND_URL=http://localhost:5500
SMTP_USER=your_email@example.com
SMTP_PASS=your_email_app_password
```

Use [`.env.example`](.env.example) as a safe template. For Gmail, use an App Password instead of your normal Gmail password.

## 🚀 Installation and local run

### 1. Clone the repository

```bash
git clone https://github.com/praveen-lovanshi/agencyscout.git
cd agencyscout
```

### 2. Install backend dependencies

```bash
cd backend
npm install
```

### 3. Add your environment file

Create `backend/.env` and add the variables shown above.

### 4. Generate realistic demo data

```bash
npm run seed
```
The seed script generates realistic demo data including suppliers, shopkeepers, products, orders, RFQs, wishlists, and notifications.

### 5. Start the backend

```bash
npm run dev
```

The API starts at `http://localhost:5000`.

### 6. Start the frontend

Open the `frontend` folder in VS Code and launch `index.html` using the Live Server extension. It normally runs at `http://localhost:5500`.

## 📜 Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the backend with nodemon |
| `npm start` | Start the backend with Node.js |
| `npm run seed` | Run the original lightweight seed |
| `node seed/seed_new.js` | Run the rich AgencyScout demo seed |

## 🔌 API overview

Base URL: `http://localhost:5000/api`

| Module | Main endpoints |
| --- | --- |
| Authentication | `/auth/shopkeeper/*`, `/auth/company/*` |
| Products | `/products`, `/products/categories`, `/products/best-deals`, `/products/companies` |
| Orders | `/orders`, `/orders/my`, `/orders/incoming` |
| RFQs | `/rfqs`, `/rfqs/my`, `/rfqs/incoming`, `/rfqs/:id/replies` |
| Wishlists | `/wishlists`, `/wishlists/:productId/toggle` |
| Notifications | `/notifications`, `/notifications/read-all` |
| Profile | `/profile/me`, `/profile/change-password` |

Protected endpoints require this request header:

```text
Authorization: Bearer <JWT_TOKEN>
```

## 🗃️ Database models

- `Shopkeeper`
- `Company`
- `Product`
- `Order`
- `RFQ`
- `RFQReply`
- `Wishlist`
- `Notification`
- `Counter`

## 🎓 Learning outcomes

This project demonstrates practical full-stack development concepts:

- Role-based authentication with JWT and OTP verification
- REST API design using Express controllers, routes, and middleware
- MongoDB schema design and Mongoose relationships
- Wholesale pricing, margin calculation, and order workflows
- Secure configuration management with environment variables and Git ignore rules

## 👥 Contributors

-Praveen Kumar Lovanshi
-Praveg Chourasiya 
-Naman Gaur
