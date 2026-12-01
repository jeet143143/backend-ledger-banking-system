# LedgerWallet Frontend

React + Vite + Tailwind CSS frontend for the **Backend-ledger** double-entry digital wallet.

## Tech Stack
- React (JavaScript) + Vite
- React Router
- Axios (`withCredentials: true` for `httpOnly` JWT cookie auth)
- Tailwind CSS (with Dark Mode toggle)

## Features
- **Auth (`/login`, `/register`)**: Session persistence via `GET /api/auth/me`, logout via `POST /api/auth/logout`, protected routes.
- **Dashboard (`/`)**: Total balance summary, account cards with copyable account IDs, and new account creation (`USD`, `EUR`, `GBP`, `JPY`, `INR`).
- **Send Money (`/send`)**: Double-entry transfers with `crypto.randomUUID()` idempotency keys, pending spinner, and server error feedback.
- **History (`/history`)**: Newest-first transaction table with credit/debit direction and colored status badges.
- **Admin (`/admin`)**: Initial funds form visible only to `systemUser` accounts.

## Running Locally

### 1. Start the Backend (`Backend-ledger`)
```bash
cd Backend-ledger
npm install
npm run dev
```
Runs on `http://localhost:3000`.

### 2. Start the Frontend (`ledger-frontend`)
```bash
cd ledger-frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.
