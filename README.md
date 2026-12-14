# SalonBook — Full-Stack Salon Appointment Booking Platform (Client)

**Live Website:** https://salon-book-client-rho.vercel.app  
**Live Backend API:** https://salon-book-server-henna.vercel.app  
**Backend Repository:** https://github.com/ShahariarPranto11/salon-book-server

SalonBook is a modern full-stack salon service discovery and appointment booking platform built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Better Auth (JWT + Google OAuth + Email/Password)**, **Stripe Checkout**, and **ImgBB** image uploads.

---

## Key Features

### Public Experience
- **Home Page (`/`):** Hero banner, curated service categories, **6 dynamic featured active services**, salon story, and call-to-action sections.
- **Browse Services (`/services`):** Live search by service name, category filtering, price sorting (Newest, Low to High, High to Low), and pagination.
- **Service Details & Booking (`/services/[id]`):** Detailed service showcase with date picker, time slot selector, optional notes, and role-aware booking controls.
- **Navigation & UX:** Services category dropdown, quick Search modal, responsive mobile drawer, branded 404 page, and global error boundary.

### Customer Dashboard (`/dashboard/user`)
- **Overview:** Summary KPIs and recent appointment activity.
- **My Appointments (`/dashboard/user/appointments`):** Clean tab separation (**Active**, **Paid**, **Pending**, **Confirmed**, **Cancelled**, **All**), view details modal, cancel pending requests, and **Pay Now** for confirmed bookings.
- **Stripe Payment Flow:** Dedicated **Payment Success** (`/dashboard/user/payment/success`) receipt page with server-side Stripe verification and **Payment Cancel** (`/dashboard/user/payment/cancel`) page.
- **My Profile (`/dashboard/user/profile`):** Update full name and upload a profile photo directly via **ImgBB** (or HTTPS URL).

### Admin Dashboard (`/dashboard/admin`)
- **Overview:** Live MongoDB KPIs (Registered Customers, Active Services, Appointment Requests, Pending, Confirmed, Successful Payments & Verified Revenue), recent bookings table, and status breakdown bars.
- **Manage Services & Add Service:** Full service CRUD (create, edit, activate/deactivate, delete) with **ImgBB** image file upload.
- **Manage Appointments:** Filter by status, view customer details, confirm pending bookings, and cancel eligible appointments.
- **Manage Users:** Search registered accounts, filter Active/Blocked users, and block/unblock customers.
- **Transactions:** Verified Stripe Checkout payment history and revenue summary.
- **Admin Profile:** Manage administrator details and upload profile photo via ImgBB.

---

## Tech Stack

- **Framework:** Next.js `16.5.1` (App Router, Turbopack)
- **UI & Styling:** React `19.3.1` (React Compiler), TypeScript, Tailwind CSS `4`, `shadcn` (`@base-ui/react`), `lucide-react`
- **Authentication:** Better Auth (`better-auth` + `@better-auth/mongo-adapter` + `jwt()` plugin)
- **Payments:** Stripe Checkout (via Express backend + webhooks)
- **Image Hosting:** ImgBB (proxied securely via Express backend)
- **Deployment:** Vercel

---

## Project Structure

```text
src/
├── proxy.ts                              # Next.js 16 route protection (/signin, /signup, /dashboard/*)
├── app/
│   ├── (root)/                           # Home, About, /services, /services/[id]
│   ├── (auth)/                           # /signin, /signup
│   ├── (dashboard)/dashboard/
│   │   ├── user/                         # Customer overview, appointments, payment/success, payment/cancel, profile
│   │   └── admin/                        # Admin overview, services, services/new, appointments, users, transactions, profile
│   ├── api/auth/[...all]/route.ts        # Better Auth handler (/api/auth/jwks, /api/auth/token, OAuth)
│   ├── error.tsx                         # Branded global error boundary
│   └── not-found.tsx                     # Branded 404 page
├── components/                           # Shared, Dashboard, Admin, and shadcn/ui components
└── lib/
    ├── auth.ts                           # Better Auth server configuration + JWT plugin
    ├── auth-client.ts                    # Better Auth React client + jwtClient()
    └── api/                              # Typed API clients (client, users, services, appointments, admin, uploads)
```

---

## Environment Variables

Create a `.env` file in the root of `salon-book-client` (never commit `.env`):

```env
BETTER_AUTH_SECRET=your_better_auth_secret
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000
DB_URI=your_mongodb_connection_string
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
```

---

## Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (make sure `salon-book-server` is running on `http://localhost:5000`).

### Scripts
- `npm run dev` — Start Next.js dev server
- `npm run build` — Production build + TypeScript check
- `npm run lint` — ESLint check
- `npm start` — Run production build
