# Farmdirect

A hyperlocal farmer-to-consumer e-commerce platform. Farmers list fresh produce; consumers browse, pre-order, and pay online (Razorpay INR).

## Tech Stack

- **Frontend:** React, Tailwind CSS, Vite, React Router
- **Backend:** Node.js, Express
- **Database:** MongoDB
- **Auth:** JWT
- **Payments:** Razorpay (test mode)
- **Images:** URL (Cloudinary optional)

## Quick Start

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Razorpay test keys (optional for payment)

### 1. Backend

```bash
cd server
cp .env.example .env
# Edit .env: set MONGODB_URI, JWT_SECRET, RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET
npm install
npm run seed    # optional: seed demo farmers and produce
npm run dev     # runs on http://localhost:5000
```

### 2. Frontend

```bash
cd client
npm install
npm run dev     # runs on http://localhost:5173, proxies /api to backend
```

### 3. Use the app

- **Landing:** Choose "I am a Farmer" or "I am a Consumer" and sign up.
- **Consumer:** Browse produce, add to cart, checkout with Razorpay (test mode).
- **Farmer:** Dashboard, add/manage produce, accept/reject orders and update status.

### Seed data

After `npm run seed` in `server`:

- **Farmers:** farmer1@directharvest.com, farmer2@directharvest.com, farmer3@directharvest.com (password: `farmer123`)
- **Produce:** Tomatoes ₹50/kg, Onions ₹40/kg, Bananas ₹70/dozen, Mangoes ₹80/kg, etc.

## Environment

### Server (`server/.env`)

| Variable | Description |
|----------|-------------|
| PORT | Server port (default 5000) |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | Secret for JWT signing |
| RAZORPAY_KEY_ID | Razorpay key (test: rzp_test_...) |
| RAZORPAY_KEY_SECRET | Razorpay secret |
| CLIENT_URL | Frontend URL for CORS (e.g. http://localhost:5173) |

### Client

The client uses Vite proxy: `/api` is forwarded to `http://localhost:5000`. For production, set `VITE_API_URL` or build with the same origin.

## Deployment

- **Backend:** Deploy to Railway, Render, or any Node host. Set env vars and MONGODB_URI (e.g. MongoDB Atlas).
- **Frontend:** `cd client && npm run build`. Serve `dist/` with Nginx/Netlify/Vercel. Set API base URL if not same origin.
- **Razorpay:** Use live keys in production and complete KYC.

## Security

- JWT for auth; role-based access (farmer/consumer).
- Input validation (express-validator).
- Razorpay signature verification on payment.

## License

MIT.
