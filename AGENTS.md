<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# SalonBook — AI Agent & Engineering Guide

> **Document Purpose:** Permanent engineering and security specification for all AI agents working on **SalonBook**, a full-stack salon appointment booking platform. Every statement about existing code reflects verified inspection of `salon-book-client`.

---

## 1. Project Overview & Assignment Scope

**SalonBook** is a full-stack salon service discovery and appointment booking platform with two strict roles:

- **Customer (`role: "user"`):** Browse active services, search by name, filter by category, sort by price, view service details, submit appointment requests, track statuses, cancel pending requests, pay for confirmed appointments via Stripe, view payment status, and manage profile details.
- **Admin (`role: "admin"`):** Manage salon services (create, update, delete, activate/deactivate with ImgBB uploads), manage appointment requests (confirm/cancel), manage registered customers (block/unblock), monitor transactions, and view platform statistics.

The assignment specification is the **single source of truth**. Never weaken, bypass, or silently omit required features or security rules.

---

## 2. Actual Repository Structure (`salon-book-client`)

A sibling directory `../salon-book-server` exists on disk (containing `index.js` and `package.json`), but it is **outside this workspace and not accessible for inspection**. Never invent or assume its internal routes, schemas, or middleware until it is inspected directly.

```
src/
  proxy.ts                                  # Next.js 16 edge-style route guard (/signin, /signup, /dashboard/:path*)
  app/
    layout.tsx                              # Root HTML/Playfair Display font + <Toaster />
    globals.css                             # Tailwind CSS v4 (@theme inline + neutral shadcn tokens)
    not-found.tsx                           # Branded 404 page
    error.tsx                               # Global client error boundary
    api/auth/[...all]/route.ts              # Better Auth Next.js catch-all handler (GET, POST)
    (root)/
      layout.tsx                            # Shared <Navbar /> + <Footer />
      page.tsx                              # Home page (Banner, ServiceCategories, About, PersonalTouch, CtaBanner)
      about/page.tsx                        # /about page
    (auth)/
      layout.tsx                            # Split-screen auth shell (hero image + form column)
      signin/page.tsx                       # Email/password + Google OAuth sign-in
      signup/page.tsx                       # Email/password + Google OAuth sign-up + image tab UI
    (dashboard)/
      layout.tsx                            # Server session guard (redirects guests -> /signin)
      dashboard/
        page.tsx                            # Server role router (admin -> /dashboard/admin, user -> /dashboard/user)
        user/
          layout.tsx                        # Customer guard (blocks admin) + <DashboardShell />
          page.tsx                          # Customer Overview (KPIs + recent appointments)
          appointments/page.tsx             # Customer My Appointments (filter, details, cancel, pay)
          profile/page.tsx                  # Customer My Profile (Better Auth updateUser)
        admin/
          layout.tsx                        # Admin guard (blocks non-admin) + <AdminShell />
          page.tsx                          # Admin Overview UI (zeroed KPIs + empty table/bars)
          services/page.tsx                 # Placeholder
          services/new/page.tsx             # Placeholder
          appointments/page.tsx             # Placeholder
          users/page.tsx                    # Placeholder
          transactions/page.tsx             # Placeholder
          profile/page.tsx                  # Admin My Profile (Better Auth updateUser)
  assets/                                   # Statically imported images (blur placeholders)
  components/
    admin/                                  # AdminShell.tsx, AdminSectionPlaceholder.tsx
    dashboard/                              # DashboardShell.tsx, AppointmentsProvider.tsx, StatusBadges.tsx
    shared/                                 # Navbar, Footer, Banner, About, ServiceCategories, PersonalTouch, CtaBanner, SectionLabel, GoogleIcon
    ui/                                     # shadcn/ui (base-nova / @base-ui/react) primitives (63 files)
  hooks/                                    # use-mobile.ts, use-highlighted-code.ts
  lib/
    auth.ts                                 # Better Auth server instance + MongoDB adapter
    auth-client.ts                          # Better Auth React client + inferAdditionalFields
    email-validation.ts                     # Disposable email blocklist + HTTPS URL validator
    api/appointments.ts                     # API client scaffold (NEXT_PUBLIC_API_BASE_URL)
    utils.ts                                # Re-exports cn
```

Path alias: `@/*` → `./src/*`.

---

## 3. Technology Stack

| Layer | Installed / Required | Status in `salon-book-client` |
| :--- | :--- | :--- |
| Framework | Next.js `16.5.1` (App Router, Turbopack) | **Implemented** |
| UI Runtime | React `19.3.1` + `reactCompiler: true` | **Implemented** |
| Language | TypeScript `^5` (`strict: true`) | **Implemented** |
| Styling | Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`) | **Implemented** |
| Component Library | `shadcn` (`base-nova`, `@base-ui/react` `^1.9.0`) | **Implemented** |
| Icons | `lucide-react` `^1.89.0` | **Implemented** |
| Authentication | `better-auth` `^1.7.30` + `@better-auth/mongo-adapter` | **Implemented** (Email/Password + Google OAuth) |
| Database Driver | `mongodb` `^7.10.0` (database `"salon-book"`) | **Implemented** for Better Auth |
| Backend Server | Node.js + Express.js | **Separate repo (`salon-book-server`) — Pending / Not accessible** |
| API Auth | JWT verification on Express | **Not yet implemented** |
| Payments | Stripe Checkout + Webhooks | **Not yet implemented** |
| Image Hosting | ImgBB API | **Not yet implemented** |

### Commands
- `npm run dev` — Start development server (Turbopack)
- `npm run build` — Production build + TypeScript check
- `npm run lint` — ESLint (`eslint-config-next/core-web-vitals` + `typescript`)
- `npx tsc --noEmit` — TypeScript check only

No automated test runner is configured yet.

---

## 4. Application Architecture & Repo Separation

SalonBook uses **two separate repositories**:

- **`salon-book-client` (Next.js App Router):** Owns UI/UX, routing, Better Auth UI & Next.js `/api/auth/[...all]` handler, client form validation, loading/error states, and `fetch` calls to `NEXT_PUBLIC_API_BASE_URL`. **Never duplicate backend business rules as the sole source of truth in the client.**
- **`salon-book-server` (Express.js REST API):** Owns all business REST APIs (`/services`, `/appointments`, `/users`, `/transactions`, `/payments`), MongoDB CRUD & transactions, JWT verification, role/blocked enforcement, Stripe Checkout & webhook handling, and ImgBB upload proxying.

All client-to-server requests must target `process.env.NEXT_PUBLIC_API_BASE_URL` (as started in `src/lib/api/appointments.ts`).

---

## Backend Repository Reference

The SalonBook backend is maintained in a separate project folder and GitHub repository.

**Backend project location:**  
`D:\Projects\salon-book-server`

### Important Backend Files

The backend project contains its own implementation and configuration files. Important files may include:

- `index.js` – Main Express server entry point.
- `package.json` – Backend dependencies and scripts.
- `.env` – Backend environment variables (never read, expose, or modify secrets unnecessarily).
- Database connection files.
- API routes and middleware files, if available.

### Instructions for Frontend AI Agents

1. When a task requires backend changes or API integration, inspect the backend project if it is accessible.
2. Check the existing `index.js` and related files before assuming how an API works.
3. Do not invent API endpoints, request bodies, or response structures.
4. Follow the actual backend API implementation.
5. If a required endpoint does not exist, explain that it needs backend implementation.
6. Keep frontend and backend authentication, user roles, and data structures consistent.
7. Do not modify backend files without explaining the required changes first.
8. Do not expose backend secrets or copy `.env` values into frontend code.

**Important:** The frontend and backend are separate repositories. Changes to one repository must not be assumed to update the other automatically.

---

## 5. Frontend Conventions & Implementation Status

- **Next.js 16 Rules:** Always check `node_modules/next/dist/docs/` before using new Next.js APIs. Use `LayoutProps` / `PageProps` where appropriate. Note `src/proxy.ts` replaces `middleware.ts` in Next.js 16.
- **React Compiler:** `reactCompiler: true` is enabled in `next.config.ts` — avoid manual `useMemo`/`useCallback` unless demonstrably needed.
- **Server vs. Client Components:** Default to Server Components. Add `"use client"` only for hooks, browser APIs, or interactive state.
- **Base UI (`shadcn` `base-nova`):** Compose triggers/links using `render={<Link href="..." />}` (and `nativeButton={false}` on `Button`/`SheetClose` when rendering `<Link>`). **Never use `asChild`.**

### Feature Status Matrix

| Feature / Route | Status | Notes |
| :--- | :--- | :--- |
| Home (`/`), About (`/about`), 404, Error | **Implemented (UI)** | Home currently lacks the **6 dynamic featured active services** required by the assignment. |
| Auth Pages (`/signin`, `/signup`) | **Implemented** | Email/password + Google OAuth redirect to `/`. Signup local file upload is preview-only; Forgot Password is a toast stub. |
| Browse Services (`/services`) & Details (`/services/[id]`) | **Not implemented** | Linked from `Navbar` and `ServiceCategories` (currently 404). |
| Customer Dashboard (`/dashboard/user/*`) | **Implemented (UI + API scaffold)** | Wired to `NEXT_PUBLIC_API_BASE_URL` in `src/lib/api/appointments.ts`; Profile `updateUser` works via Better Auth. |
| Admin Dashboard (`/dashboard/admin/*`) | **Implemented (Overview UI + Placeholders)** | Overview shows `0` KPIs / empty table; 6 sub-pages are placeholders awaiting backend APIs. |

---

## 6. Backend Conventions (For `salon-book-server`)

When building `salon-book-server`:
- Follow REST conventions (`/api/services`, `/api/appointments`, `/api/users`, `/api/transactions`, `/api/payments`).
- Validate every request param and body server-side.
- Enforce authentication, `role`, and `isBlocked` on every protected endpoint via Express middleware.
- Never trust client-submitted `userId`, `role`, `isBlocked`, `price`, or `paymentStatus`.
- Use centralized error handling with consistent JSON responses and proper HTTP status codes (`400`, `401`, `403`, `404`, `409`, `500`), without leaking stack traces or DB internals.

---

## 7. Better Auth + JWT Integration Strategy

### Current State in `salon-book-client`
- **[src/lib/auth.ts](file:///d:/Projects/salon-book-client/src/lib/auth.ts):** Configures `betterAuth` with `mongodbAdapter(db, { client })` on database `"salon-book"`, `emailAndPassword: { enabled: true }`, `socialProviders.google` (`prompt: "select_account"`), and `user.additionalFields.role` (`type: ["admin", "user"]`, `input: false`, `defaultValue: "user"`).
- **[src/lib/auth-client.ts](file:///d:/Projects/salon-book-client/src/lib/auth-client.ts):** Uses `createAuthClient` with `inferAdditionalFields<typeof auth>()` and exports `signIn`, `signUp`, `signOut`, `useSession`.
- **[src/proxy.ts](file:///d:/Projects/salon-book-client/src/proxy.ts):** Uses `getSessionCookie(request)` to protect `/dashboard/:path*` and redirect signed-in users off `/signin` and `/signup`.

### Identified Architectural Gaps (To Address Next)
1. **MongoClient HMR Leak:** `src/lib/auth.ts` creates `new MongoClient(...)` at module top-level without `globalThis` caching or pool limits.
2. **Server-Side Validation Gap:** `src/lib/email-validation.ts` blocks disposable emails on the client only; `auth.ts` does not yet enforce `isDisposableEmail` or HTTPS `image` validation in `databaseHooks.user.create.before`.
3. **Missing `isBlocked` Field:** `user.additionalFields` in `auth.ts` does not yet define `isBlocked` (`boolean`, `input: false`, `defaultValue: false`).
4. **Express JWT Bridge Not Yet Configured:** Better Auth issues opaque/cookie sessions by default—**not** a standalone Express-verifiable JWT.

### Recommended Better Auth ↔ Express JWT Architecture
Do **not** replace Better Auth. Use one of these two verified patterns:
- **Option A (Recommended — Better Auth `jwt()` + JWKS):** Enable Better Auth's `jwt` plugin in `src/lib/auth.ts` so authenticated clients can obtain a signed short-lived JWT (`authClient.token()` or `set-auth-jwt` header). Express verifies the `Authorization: Bearer <token>` using `jose` (`createRemoteJWKSet` pointing to `<CLIENT_URL>/api/auth/jwks`), then looks up the user's live `role` and `isBlocked` status in MongoDB (never trusting stale claims alone).
- **Option B (Shared Session Introspection / Shared Secret):** Keep `BETTER_AUTH_SECRET` consistent or expose a verified session endpoint, though JWKS (`jwt()` plugin) is cleaner for decoupled client/server repos.

### Persistence, Refresh & Logout
- Sessions persist across refreshes via Better Auth HTTP-only cookies and `useSession()` / `auth.api.getSession()`.
- `src/proxy.ts` checks cookie presence for fast redirects; server layouts (`(dashboard)/layout.tsx`, `user/layout.tsx`, `admin/layout.tsx`) perform authoritative `auth.api.getSession()` checks.
- On logout (`signOut()`), clear session state, toast feedback, and `router.refresh()`. Handle expired tokens (`401`) on API calls by prompting re-authentication.

---

## 8. Role-Based Authorization Rules

- **Roles:** `"user"` (Customer) and `"admin"`.
- Public signup **must always** assign `"user"`; `input: false` on `role` (and future `isBlocked`) prevents privilege escalation via signup/profile payloads.
- Admins are promoted directly in MongoDB or via secure seed/admin tooling — never via public registration.
- Users cannot modify their own `role` or `isBlocked` status.
- Customers can only read/cancel/pay for appointments where `appointment.customerId === session.user.id`.
- Admins cannot submit customer booking requests; customers cannot call admin endpoints.
- Blocked users (`isBlocked === true`) must be denied access to all protected Express APIs (`403 Forbidden`) and booking actions.

---

## 9. MongoDB Architecture

Better Auth manages its own auth collections (`user`, `session`, `account`, `verification`) in the `"salon-book"` database. Application collections on the backend server must follow the assignment schema without duplicating auth tables:

- **`users` (Better Auth `user` collection):** `name`, `email`, `image`, `role` (`"admin" | "user"`), `isBlocked` (`boolean`, default `false`).
- **`services`:** `serviceName`, `category`, `description`, `price`, `duration`, `image`, `status` (`"active" | "inactive"`), `createdAt`.
- **`appointments`:** `serviceId` (ref `services`), `customerId` (ref `user`), `appointmentDate`, `timeSlot`, `message`, `servicePrice` (snapshot at booking time), `paymentStatus` (`"unpaid" | "paid"`), `status` (`"pending" | "confirmed" | "cancelled"`), `createdAt`.
- **`transactions`:** `appointmentId` (ref `appointments`), `customerId` (ref `user`), `amount`, `currency`, `stripeSessionId`, `status`, `createdAt`.

**Integrity Rules:** Always snapshot `servicePrice` from the server-side `services` document on booking creation; never trust client-submitted prices. Add indexes on `services(status, category)`, `appointments(customerId, createdAt)`, `transactions(stripeSessionId)` (unique), and a partial unique index on `appointments(serviceId, appointmentDate, timeSlot)` where `status` is in `["pending", "confirmed"]` to prevent race-condition double bookings.

---

## 10. Appointment Business Rules

- Defaults on creation: `status: "pending"`, `paymentStatus: "unpaid"`.
- Only authenticated, non-blocked customers (`role === "user"`) can book; inactive services cannot be booked.
- Reject duplicate active bookings (`pending` or `confirmed`) for the same service/date/time slot (`409 Conflict`).
- **Cancel:** Customers can cancel only their own `pending` appointments. Admins can cancel `pending` or `confirmed` appointments.
- **Confirm:** Admins can confirm only `pending` appointments.
- **Pay:** Customers can pay only for their own `confirmed` + `unpaid` appointments.

---

## 11. Stripe Payment Architecture

1. Customer requests appointment (`pending`, `unpaid`).
2. Admin confirms appointment (`confirmed`).
3. Customer clicks **Pay Now** → backend verifies ownership, `status === "confirmed"`, and `paymentStatus === "unpaid"`.
4. Backend creates a Stripe Checkout Session using the **server-side `servicePrice`** and passes metadata (`appointmentId`, `customerId`).
5. Stripe redirects to `/dashboard/user/appointments` (or dedicated success/cancel state). **Never mark paid from a redirect URL.**
6. Stripe sends `checkout.session.completed` to the Express webhook endpoint.
7. Express verifies the raw body with `stripe.webhooks.constructEvent(rawBody, sig, STRIPE_WEBHOOK_SECRET)`.
8. Using idempotency (check existing `stripeSessionId` in `transactions`), update `appointments.paymentStatus = "paid"` and insert the `transactions` record atomically.

---

## 12. Image Upload Rules (ImgBB)

- Admin service creation/editing **must** support real file upload via ImgBB (never just a plain text URL input).
- Proxy ImgBB uploads through the Express backend (or a server-only route) so `IMGBB_API_KEY` stays secret in environment variables.
- Store only the resulting HTTPS image URL in MongoDB, and handle upload failures gracefully in the UI.
- Profile image updates (`My Profile`) may also integrate ImgBB file upload alongside HTTPS URL validation (`isSafeImageUrl`).

---

## 13. UI/UX Preservation Rules

**Do not redesign existing pages or invent a new visual theme.** Reuse the established SalonBook aesthetic:

- **Palette:** Terracotta accent `#B85C38` (hover `#A04E2E`), cream background `#FAF6F1`, warm card/surface borders `#EAE0D6` / `#E3DAD0`, espresso sidebar `#3A2218`, dark brown text `#2B2420`, muted `#8A7E75`.
- **Typography:** Root `<html>` loads **Playfair Display** (`next/font/google`) for headings and the `SalonBook` scissors logo. UI controls, tables, and body copy use `[font-family:ui-sans-serif,system-ui,sans-serif]`.
- **Components:** Rounded-full pill CTAs, `rounded-2xl`/`rounded-3xl` cards, `StatusBadges` (`Confirmed`/`Paid` green, `Pending`/`Unpaid` amber, `Cancelled` red), and shared `Navbar`, `Footer`, `DashboardShell`, and `AdminShell`.

---

## 14. Coding & API Standards

- Write clear, readable TypeScript; prefer existing dependencies (`lucide-react`, `@base-ui/react`, `better-auth`) over adding new libraries.
- Avoid duplicating logic across components; extract shared helpers (e.g., `GoogleIcon`, `SectionLabel`, `StatusBadges`).
- Always include loading (`Skeleton`/`Loader2`), empty, and error states (`role="alert"` + toast).
- Never hardcode secrets or log session tokens/passwords to `console`.

---

## 15. Environment Variables

Detected in `salon-book-client/.env` (values omitted):
- `BETTER_AUTH_SECRET` — Better Auth signing secret
- `BETTER_AUTH_URL` — Client/Auth base URL
- `DB_URI` — MongoDB connection string
- `GOOGLE_CLIENT_ID` — Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` — Google OAuth client secret

Expected future client/server variables (never commit `.env*` files):
- Client: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_BETTER_AUTH_URL`
- Server: `PORT`, `DB_URI`, `CLIENT_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `IMGBB_API_KEY`, `BETTER_AUTH_URL` / JWKS URL

---

## 16. Testing & Deployment Standards

Before considering any task complete:
1. Run `npm run lint` (0 errors, 0 warnings).
2. Run `npx tsc --noEmit` and `npm run build` (must succeed cleanly).
3. Verify auth persistence across page refresh, role redirects (`/dashboard/user` vs `/dashboard/admin`), responsive layouts, and loading/error states.
4. Before production deployment: configure production `BETTER_AUTH_URL`, Google OAuth callback URLs, `NEXT_PUBLIC_API_BASE_URL`, CORS (`credentials: true`), MongoDB Atlas network access/indexes, and Stripe live/test webhook endpoints.

---

## 17. Mandatory AI Agent Workflow

For every new task:
1. **Read `AGENTS.md`** and understand the rules and current status.
2. **Inspect existing code** before editing.
3. **Understand architecture** (frontend, auth, backend contract, UI system).
4. **Plan** affected files and explain significant changes before editing.
5. **Implement** minimal, focused changes without breaking existing UI or auth.
6. **Verify** with `npm run lint` and `npm run build` (never claim a pass without running them).
7. **Report** files changed, why, test results, and remaining gaps.
