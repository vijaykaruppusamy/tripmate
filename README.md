# TripMate — All-in-One MERN Trip Planner

TripMate is a full-stack MERN travel planning application featuring budget-grounded day-wise itinerary generation, interactive OpenStreetMap routes, bus/train/flight sample fares, group expense splitting, Razorpay test-mode checkout, live Open-Meteo weather, direct AWS S3 presigned photo uploads, and a server-side Gemini AI assistant with Tamil (`ta-IN`), English (`en-IN`), and Hindi (`hi-IN`) voice support.

---

## Tech Stack

- **Frontend (`client/`):** React 19, Vite, Tailwind CSS (warm travel theme + dark mode), React Router v7, Leaflet + OpenStreetMap, Web Speech API (STT/TTS with text fallback)
- **Backend (`server/`):** Node.js (22+ / 26 LTS), Express, MongoDB Atlas with Mongoose, JWT + bcryptjs auth, Zod validation, Helmet, CORS, `express-rate-limit`
- **External Integrations:**
  - **Gemini API (`@google/genai`)** — strictly server-side with MongoDB function calling (never invents prices)
  - **Open-Meteo** — free current & 5-day destination weather forecasts
  - **Razorpay Test Mode** — test orders & HMAC-SHA256 signature verification
  - **AWS S3** — direct browser PUT uploads via presigned URLs (no local disk storage)
  - **Vercel** — serverless-ready Express API + Vite SPA

---

## Architecture Diagram

```mermaid
flowchart TD
    Browser["React + Vite Client (Leaflet, Web Speech API)"] -->|"/api/* REST JSON"| API["Express API (Vercel Function / Node)"]
    Browser -->|"Presigned PUT (Direct Upload)"| S3["AWS S3 Bucket"]
    API -->|"Mongoose Cached Pool"| Atlas["MongoDB Atlas"]
    API -->|"Tool Calling (DB Grounded)"| Gemini["Google Gemini API"]
    API -->|"Forecasts"| Weather["Open-Meteo API"]
    API -->|"Test Orders + HMAC Verify"| Razorpay["Razorpay Test Mode"]
    API -->|"Presigned URLs"| S3
```

---

## Key Features

- **Home & Trip Search:** Origin, destination, travel dates, travellers count, budget presets, dark/light theme, loading/empty/error states.
- **Results Page:** Filterable & sortable Bus, Train, and Flight options (explicitly labelled **Sample price**), Stays (`hostel`, `homestay`, `hotel`, `resort`), sightseeing Spots, Traveler Reviews, Wishlist toggle, and live Open-Meteo Weather.
- **Budget Itinerary Generator & Map:** Server-computed day-wise schedule (`budget`, `mid`, `luxury` tiers), interactive Leaflet + OpenStreetMap route map with day-color-coded pins, drag-free reorder/add/remove spots, and live server budget recalculation.
- **My Trips & Expense Split:** Save trips, generate public read-only share links (`/trips/shared/:shareToken`), log group expenses, and compute minimum settlement transfers (*"Who Pays Whom"*).
- **Razorpay Test Mode & Admin Dashboard:** Mock booking order + HMAC verification; role-protected Admin CRUD for destinations, stays, sample transit fares, spots, and bookings overview.
- **Server-Side AI & Voice Assistant:** Rate-limited `/api/ai/chat` endpoint with 4 MongoDB-backed tools (`search_destinations`, `search_transport_and_stays`, `build_or_edit_itinerary`, `calculate_budget`) and floating voice drawer in `ta-IN`, `en-IN`, and `hi-IN`.

---

## Local Setup

### 1. Clone & Install Dependencies

```bash
git clone <your-github-repo-url>
cd tripmate
npm install
npm --prefix server install
npm --prefix client install
```

### 2. Configure Environment Variables

Copy the example environment files (never commit real `.env` files):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `server/.env`:
- `MONGODB_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: 64-character random string
- `CLIENT_URL`: `http://localhost:5173` (or comma-separated origins in production)
- `GEMINI_API_KEY`: Google AI Studio key *(Phase 5 AI chat)*
- `RAZORPAY_KEY_ID` & `RAZORPAY_KEY_SECRET`: Razorpay Test Mode keys *(mock booking)*
- `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`: *(direct S3 uploads)*

> **AWS S3 Bucket CORS Rule:** Add a CORS rule allowing `PUT` and `GET` from `http://localhost:5173` and your Vercel domain so browser presigned uploads succeed.

### 3. Seed Sample Indian Destinations & Accounts

```bash
npm --prefix server run seed
```

Seeds 6 destinations (Munnar, Goa, Jaipur, Coorg, Pondicherry, Madurai), 36 spots, 24 stays, and 29 sample-price transit options, plus test user (`demo@tripmate.in`) and admin (`admin@tripmate.in`) accounts.

### 4. Run Locally

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`

### 5. Run Tests

```bash
npm test
```

Covers auth & role guards, budget & expense-split calculations, itinerary generation, search/weather validation, AI tool grounding, and S3 upload validation.

---

## API Reference

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API & MongoDB Atlas connection status |
| `POST` | `/api/auth/register` | Public | Register standard user (`bcrypt` + JWT) |
| `POST` | `/api/auth/login` | Public | Authenticate user & issue JWT |
| `GET` | `/api/auth/me` | JWT | Return authenticated user profile |
| `GET` | `/api/destinations/featured` | Public | Featured destinations from Atlas |
| `GET` | `/api/destinations` | Public | Filter & sort destination catalog |
| `GET` | `/api/destinations/:slugOrId` | Public | Destination details, spots & stays |
| `GET` | `/api/search` | Public | Unified search for transit (sample prices), stays & spots |
| `GET` | `/api/weather` | Public | Open-Meteo current + 5-day forecast |
| `POST` | `/api/itineraries/generate` | Public | Generate DB-grounded day-wise itinerary |
| `POST` | `/api/itineraries/recalculate` | Public | Recompute totals after timeline/stay edits |
| `GET/POST` | `/api/trips` | JWT | List saved trips / save new trip |
| `GET` | `/api/trips/shared/:shareToken` | Public | Read-only shared trip view |
| `GET/PATCH/DELETE` | `/api/trips/:id` | JWT | View, edit, or delete own trip |
| `POST` | `/api/trips/:id/share` | JWT | Toggle public share token |
| `POST/DELETE` | `/api/trips/:id/expenses` | JWT | Add/remove shared bills & compute split |
| `POST/DELETE` | `/api/trips/:id/photos` | JWT | Attach/remove S3 trip photo metadata |
| `PATCH` | `/api/users/me` | JWT | Update name, language, or avatar URL |
| `GET/POST` | `/api/users/wishlist/:destinationId` | JWT | List or toggle wishlist destination |
| `GET/POST/DELETE` | `/api/reviews` | Mixed | Public list; JWT create/upsert & delete |
| `GET/POST` | `/api/bookings/config`, `/create-order`, `/verify` | JWT | Razorpay test-mode order & HMAC verification |
| `GET/POST/DELETE` | `/api/admin/*` | Admin | Manage destinations, stays, sample transit & spots |
| `GET/POST` | `/api/ai/status`, `/api/ai/chat` | Rate-limited | Server-side Gemini tool-calling agent |
| `GET/POST` | `/api/uploads/status`, `/api/uploads/presign` | JWT | Generate AWS S3 presigned `PUT` URLs |

---

## Deploying to Vercel

1. Push the repository to GitHub (`server/.env` and `client/.env` are excluded via `.gitignore`).
2. **Option A — Unified Project (Vercel Services, Beta):** Import the root repo in Vercel (uses root [vercel.json](vercel.json)), add all server environment variables (`MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `GEMINI_API_KEY`, `RAZORPAY_*`, `AWS_*`) in Project Settings → Environment Variables, and deploy.
3. **Option B — Separate Client & Server Projects:** Create one Vercel project pointing to `client/` (uses [client/vercel.json](client/vercel.json) with `VITE_API_URL=https://<api-domain>/api`) and a second Vercel project pointing to `server/` (uses [server/vercel.json](server/vercel.json)).

---

## Screenshots

> Add captured screenshots after deployment:

- `docs/screenshots/home-dark.png` — Home search & featured destinations (Dark Mode)
- `docs/screenshots/results-weather.png` — Transit sample prices, stays, filters & Open-Meteo weather
- `docs/screenshots/itinerary-map.png` — Day-wise timeline, Leaflet OpenStreetMap & budget breakdown
- `docs/screenshots/my-trips-split.png` — Saved trips & group expense settlement plan
- `docs/screenshots/ai-voice.png` — Multilingual Tamil/English/Hindi AI voice assistant
