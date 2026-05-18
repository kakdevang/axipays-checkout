# AXIPAYS Payment Checkout

React payment gateway for AXIPAYS frontend assignment.

## Project Structure
```
src/
├── components/
│   ├── CheckoutPage.jsx   # Payment form + card preview + API integration
│   ├── Dashboard.jsx      # Charts + transaction history table
│   ├── Modal.jsx          # Animated status modal (Success/Failed/Pending)
│   └── Navbar.jsx         # Navigation
├── utils/
│   ├── luhn.js            # Luhn algorithm card validation
│   └── hash.js            # HMAC-SHA256 via Web Crypto API
├── App.jsx                # React Router setup
└── index.css              # All styles
```

## Tech Stack
- React 18 + Vite
- React Router v6
- Recharts (charts)
- Web Crypto API (HMAC-SHA256, no extra library)

## Security
- HMAC-SHA256 hash: reverse(email) + "AXIPAYS" + reverse(first6+last4) → uppercase → signed with AXI2026
- Card masking: shows first 6 + last 4 only everywhere
- CVV: always masked, toggle to reveal
- Luhn check before any API call

## Run Locally
```bash
npm install
npm run dev
```

## Deploy (Vercel)
```bash
npm run build
```
Add vercel.json for SPA routing:
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

## Key Decisions
- Hash generated client-side using native Web Crypto API (no npm crypto library needed)
- iframe + window.open both used for bonus redirection handling
- Dashboard fetches 100 transactions, paginates 10 per page client-side
