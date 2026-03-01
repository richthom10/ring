# RingCentral Secure Voicemail Portal

A pixel-perfect clone of the RingCentral Security Verification page with full email + OTP authentication, JWT sessions, and secure PDF document delivery from Cloudflare R2.

## Architecture

```
Frontend (React/Vite)  →  Backend (Express)  →  Redis (Railway)     – OTP storage
                                              →  Resend              – OTP email delivery
                                              →  Cloudflare R2       – PDF storage
                                              →  JWT                 – Session management
```

## Features

- **Email + OTP auth** – 6-digit OTP sent via Resend, stored in Redis with 10-min TTL
- **Brute-force protection** – 5 failed attempts locks the account for 15 minutes
- **Rate limiting** – OTP sends capped at 3/minute, global 100 req/15min
- **JWT sessions** – 7-day tokens, verified on every protected route
- **Presigned URLs** – PDF served via time-limited R2 presigned URLs (1hr expiry)
- **Pixel-perfect UI** – Matches the original RingCentral login page exactly

---

## Quick Start

### 1. Clone & Install

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 2. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your credentials:

```env
PORT=3001
NODE_ENV=production
FRONTEND_URL=http://localhost:3000

# Generate a strong secret: openssl rand -hex 64
JWT_SECRET=your-super-secret-jwt-key

# Railway Redis connection string
REDIS_URL=redis://default:PASSWORD@HOST.railway.app:PORT

# Resend
RESEND_API_KEY=re_your_api_key
EMAIL_FROM=noreply@yourdomain.com

# Cloudflare R2
R2_ACCOUNT_ID=your_account_id
R2_ACCESS_KEY_ID=your_r2_key_id
R2_SECRET_ACCESS_KEY=your_r2_secret
R2_BUCKET_NAME=your-bucket
PDF_DOCUMENT_KEY=document.pdf
```

### 3. Upload PDF to R2

Upload your PDF to your R2 bucket. Set `PDF_DOCUMENT_KEY` to the file key (path).

Make sure the bucket does NOT have public access — all access goes through presigned URLs.

### 4. Configure Frontend

Create `frontend/.env`:
```env
VITE_API_URL=http://localhost:3001
```

### 5. Run

```bash
# Terminal 1 - Backend
cd backend && npm run dev

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Open http://localhost:3000

---

## Resend Setup

1. Sign up at [resend.com](https://resend.com)
2. Add and verify your sending domain
3. Create an API key
4. Set `RESEND_API_KEY` and `EMAIL_FROM` in your `.env`

---

## Railway Redis Setup

1. Create a project on [railway.app](https://railway.app)
2. Add a Redis service
3. Copy the `REDIS_URL` from the Redis service's "Connect" tab
4. Set `REDIS_URL` in your `.env`

---

## Cloudflare R2 Setup

1. Go to Cloudflare Dashboard → R2 Object Storage
2. Create a bucket (keep it private)
3. Upload your PDF
4. Go to "R2 API Tokens" → Create Token with **Object Read & Write** on your bucket
5. Copy the Account ID, Access Key ID, Secret Access Key
6. Note your bucket name and PDF file key

---

## Production Deployment

### Backend (Railway / Render / Fly.io)

```bash
cd backend
npm start
```

Set all environment variables in your hosting platform's dashboard.
Set `FRONTEND_URL` to your frontend's production URL for CORS.

### Frontend (Vercel / Netlify / Cloudflare Pages)

```bash
cd frontend
npm run build
# Deploy the 'dist' folder
```

Set `VITE_API_URL` to your backend's production URL.

In `frontend/vite.config.js`, update the proxy or use the env variable for the API base URL in production.

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/send-otp` | None | Send OTP to email |
| POST | `/api/auth/verify-otp` | None | Verify OTP, receive JWT |
| GET | `/api/auth/me` | JWT | Validate token |
| GET | `/api/document/url` | JWT | Get presigned R2 URL |
| GET | `/health` | None | Health check |

---

## Security Notes

- OTPs are single-use and deleted after successful verification
- Accounts are locked for 15 minutes after 5 failed attempts
- JWT tokens expire after 7 days
- PDF URLs expire after 1 hour
- All API routes have rate limiting
- CORS is restricted to the configured frontend URL
- Helmet.js adds security headers
