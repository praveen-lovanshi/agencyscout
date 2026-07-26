# AgencyScout

AgencyScout is a B2B wholesale comparison platform for Indian shopkeepers. It lets shopkeepers compare supplier catalogues, estimate resale profit, place wholesale orders, request quotations (RFQs), and track order updates. Supplier accounts can manage products, inventory, orders, and RFQ responses.

## Highlights

- Separate shopkeeper and supplier authentication
- Wholesale box pricing, MOQ, pricing tiers, GSTIN, credit terms, and delivery ETA
- Product search, filters, supplier comparison, and profit calculations
- Orders with pending, accepted, declined, and delivered states
- RFQs, supplier quotations, awards, wishlists, and notifications
- Realistic Indian B2B demo data generator

## Tech stack

- Frontend: HTML, CSS, and JavaScript
- Backend: Node.js, Express, and Mongoose
- Database: MongoDB
- Authentication: JWT and bcryptjs

## Project structure

```text
AGENCSCOUT/
├── backend/               # Express API and MongoDB models
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── seed/
│   │   └── seed_new.js    # Rich demo-data generator
│   └── server.js
├── frontend/              # Static client application
├── .env.example
└── README.md
```

## Run locally

### 1. Clone and install

```bash
git clone https://github.com/YOUR-USERNAME/agencyscout.git
cd agencyscout/backend
npm install
```

### 2. Configure the backend

Create `backend/.env` (do not commit it) with your MongoDB and application settings:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/agencyscout
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES=7d
FRONTEND_URL=http://localhost:5500
SMTP_USER=your-email@example.com
SMTP_PASS=your-email-app-password
```

### 3. Generate demo data

```bash
node seed/seed_new.js
```

This clears the app's existing demo collections and generates 40 companies, 75 shopkeepers, 1,408 products across 32 categories, 480 orders, RFQs, notifications, wishlists, GSTINs, pricing tiers, and delivery history.

All seeded accounts use the password `Demo@123`.

Example verified accounts:

| Type | Email |
| --- | --- |
| Supplier | `supplier01@agencyscout.demo` |
| Supplier | `supplier02@agencyscout.demo` |
| Shopkeeper | `shopkeeper02@agencyscout.demo` |
| Shopkeeper | `shopkeeper03@agencyscout.demo` |

### 4. Start the backend

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 5. Start the frontend

Open the frontend folder in VS Code and run `index.html` with the Live Server extension. The expected URL is normally `http://localhost:5500`.

## Available backend scripts

```bash
npm run dev     # Start with nodemon
npm start       # Start with Node.js
npm run seed    # Run the original lightweight seed
```

## Security note

Never commit `.env`, MongoDB connection strings, email app passwords, or JWT secrets. Use `.env.example` as the template for configuration.

## Team

AgencyScout project team, Department of Computer Science & Engineering, Medicaps University.

## API endpoints

### Auth
| Method | Path                                    | Body                                   | Description |
|--------|-----------------------------------------|----------------------------------------|-------------|
| POST   | `/api/auth/shopkeeper/register`         | shopName, ownerName, email, password, mobile, address?, city?, pincode? | Creates account & sends OTP |
| POST   | `/api/auth/shopkeeper/verify-otp`       | email, otp                             | Verifies OTP, returns JWT |
| POST   | `/api/auth/shopkeeper/resend-otp`       | email                                  | Resend OTP |
| POST   | `/api/auth/shopkeeper/login`            | email, password                        | Returns JWT (requires verified) |
| POST   | `/api/auth/company/register`            | companyName, ownerName, email, password, mobile, address? | Creates & sends OTP |
| POST   | `/api/auth/company/verify-otp`          | email, otp                             | Verifies |
| POST   | `/api/auth/company/resend-otp`          | email                                  | Resend OTP |
| POST   | `/api/auth/company/login`               | email, password                        | Login |

### Products (public read, company write)
| Method | Path                                          | Auth     | Description |
|--------|-----------------------------------------------|----------|-------------|
| GET    | `/api/products?q=&category=&company=&minPrice=&maxPrice=&sort=&groupBy=company` | — | Search + filters |
| GET    | `/api/products/categories`                    | —        | Distinct category list |
| GET    | `/api/products/best-deals?limit=12`           | —        | Top-profit products |
| GET    | `/api/products/companies`                     | —        | All companies + product counts |
| GET    | `/api/products/mine`                          | company  | My products |
| POST   | `/api/products`                               | company  | Create product |
| PATCH  | `/api/products/:id`                           | company  | Update product |
| DELETE | `/api/products/:id`                           | company  | Delete product |

### Orders
| Method | Path                          | Auth       | Description |
|--------|-------------------------------|------------|-------------|
| POST   | `/api/orders`                 | shopkeeper | Create order (also notifies company) |
| GET    | `/api/orders/my`              | shopkeeper | Shopkeeper's own orders |
| GET    | `/api/orders/incoming`        | company    | Orders received by this company |
| PATCH  | `/api/orders/:id/status`      | company    | Accept / decline / deliver |

### Notifications
| Method | Path                               | Auth | Description |
|--------|------------------------------------|------|-------------|
| GET    | `/api/notifications`               | any  | Current user's notifications + unread count |
| PATCH  | `/api/notifications/:id/read`      | any  | Mark one as read |
| PATCH  | `/api/notifications/read-all`      | any  | Mark all as read |

### Profile
| Method | Path                          | Auth | Description |
|--------|-------------------------------|------|-------------|
| GET    | `/api/profile/me`             | any  | Current user |
| PATCH  | `/api/profile/me`             | any  | Update profile |
| POST   | `/api/profile/change-password`| any  | Change password |
