# ESM Pro Lite - Product Requirements Document (MVP)

> [!NOTE]
> **Architectural Pivot:** This PRD builds upon the original ESM Pro Lite MVP Document. We have pivoted the technical architecture to a **Full-Stack Next.js 14** approach (replacing the standalone Node/Express backend), utilizing **Supabase** for the PostgreSQL database, and architecting the database for **Multi-tenant SaaS** from Day 1 using `aggregator_id` as the primary tenant identifier.

---

## 1. Executive Summary
**Problem:** Estate managers lack centralized tools to manage payments, monitor visitors, and communicate with residents. Existing solutions are either too expensive, not localized, or require building everything from scratch.

**Solution:** ESM Pro MVP leverages an existing Flutter mobile app (`vis_pass`) and adds a manager web dashboard + backend system to create a complete estate management platform.

**Core Value Proposition:**
- **For Estate Managers:** "Manage your estate from one dashboard: track visitors in real-time, collect payments online, and communicate instantly with residents."
- **For Residents:** "Pay dues, pre-register visitors, and stay informed—all from your phone."

---

## 2. Technical Architecture & Tech Stack

> [!IMPORTANT]  
> We utilize **Next.js 16** as a unified full-stack framework. The project handles the Web UI for all users and exposes API routes (`/api/*`) for the Flutter mobile app.
>
> **Authentication & Routing Strategy:**
> We use a **Unified Auth Engine** (Auth.js v5 / next-auth) to handle security logic. As required by **Next.js 16**, the routing and protection logic is implemented in **`src/proxy.ts`** (replacing the deprecated `middleware.ts` convention).
>
> We implement **Separated Routes** and dedicated login experiences for three distinct portals:
> - `/admin/*`: Dedicated portal and login (`/admin/login`) for Platform Super-Admins.
> - `/aggregator/*`: Dedicated portal and login (`/aggregator/login`) for Aggregators.
> - `/portal/*`: Dedicated portal and login (`/portal/login`) for Estate Managers.
> - `/api/*`: REST API for Resident/Guard Mobile apps.

### 2.1 Tech Stack
- **Mobile (Existing):** Flutter (Visitor pre-registration, QR generation, Guard scanning)
- **Web App & API:** Next.js 14 (App Router), React, Tailwind CSS, TypeScript
- **Database:** Supabase (Hosted PostgreSQL)
- **ORM:** Prisma
- **Payments:** Paystack
- **Notifications:** Firebase Cloud Messaging (FCM)
- **Hosting:** Vercel (Frontend + API Routes)

### 2.2 System Overview
```mermaid
graph TD;
    A[Flutter App - Residents & Guards] -->|REST API Requests| B(Next.js Full-Stack App)
    C[Web Browser - Estate Managers] -->|UI / Server Actions| B
    B -->|Prisma| D[(Supabase PostgreSQL)]
    B -->|Webhooks & Init| E[Paystack API]
    B -->|Push Notifications| F[Firebase FCM]
```

### 2.3 Middleware & Proxy Routing (Next.js 16 Standard)

Next.js 16 replaces the legacy `middleware.ts` convention with `src/proxy.ts` for intercepting requests and managing routing boundaries at the server level. To prevent server crashes, `middleware.ts` must not coexist with `proxy.ts`.

**Core Operations in `src/proxy.ts`:**
- **Unified Authentication Interception:** Integrates with the Auth.js v5 (`next-auth`) engine to extract session token data and user roles (`SUPER_ADMIN`, `AGGREGATOR_ADMIN`, `ESTATE_MANAGER`).
- **Dynamic Login Redirects:** If a user is unauthenticated, they are intercepted and redirected to their portal's dedicated login layout (`/admin/login`, `/aggregator/login`, or `/portal/login`).
- **Cross-Portal Role Enforcement:** Restricts authenticated sessions to their authorized route boundaries. Prevents an `ESTATE_MANAGER` from viewing `/admin/*` or `/aggregator/*` routes, and vice-versa, redirecting mismatched roles back to their dedicated home dashboards.
- **Auto-Forwarding:** If an authenticated user lands on their designated login page, they are automatically forwarded to their corresponding active dashboard home, preventing duplicate logins.
- **Path Matching Optimizations:** Bypasses `_next` system requests, API routes (`/api/*`), and static files to ensure high performance and zero routing overhead.

---

## 3. Database Schema (Multi-Tenant SaaS Model)

> [!TIP]
> **Multi-Tenancy:** The schema is designed for multi-tenancy from Day 1. The `Aggregator` represents the top-level SaaS client (which can own multiple `Estates`). All queries and data isolation will be scoped by `aggregatorId`.

- **`Aggregator`:** `id`, `name`, `email`
- **`Estate`:** `id`, `aggregatorId`, `name`, `address`
- **`Manager`:** `id`, `aggregatorId` (optional), `estateId` (optional), `name`, `email`, `passwordHash`, `role`
- **`User Roles`:** `SUPER_ADMIN`, `AGGREGATOR_ADMIN`, `ESTATE_MANAGER`
- **`Resident`:** `id`, `estateId`, `name`, `email`, `phone`, `unitNumber`
- **`Visitor`:** `id`, `residentId`, `name`, `phone`, `qrCode`, `visitDate`, `checkedInAt`, `checkedOutAt`
- **`Invoice`:** `id`, `residentId`, `amount`, `description`, `category`, `dueDate`, `status`, `paidAt`, `paymentReference`
- **`Announcement`:** `id`, `estateId`, `title`, `body`, `imageUrl`, `priority`, `scheduledFor`

---

## 4. MVP Scope Definition

### 4.1 Must-Have Features
| Feature | Users | Description |
|---|---|---|
| **API System** | Mobile, Web | Next.js API Routes powering mobile + web |
| **Visitor Sync** | Resident, Guard, Manager | Sync existing Flutter visitor data to Supabase |
| **Manager Dashboard** | Manager | Next.js Web interface for operations |
| **Payment System** | Resident, Manager | Invoice creation + Paystack integration |
| **Announcements** | Manager, Resident | Post updates + FCM push notifications |
| **Resident Management**| Manager | Add, edit, view residents, CSV import |

### 4.2 Excluded (Post-MVP)
- Service apartment features (bookings, guest check-in/out)
- Work orders/maintenance tracking
- Vendor management
- Community forum

---

## 5. Development Roadmap (4 Weeks)

### Week 1: Foundation + Flutter Integration
- Initialize Next.js 14 project.
- Setup Prisma with Supabase PostgreSQL.
- Create Database Schema with multi-tenancy (`aggregator_id`).
- Build Auth API routes and JWT routing protection using Next.js 16 `src/proxy.ts`.
- Build Visitor API endpoints and integrate with the existing Flutter app for cloud syncing.

### Week 2: Manager Web Dashboard
- Build login page and authentication flow for Managers.
- Build Dashboard Home with stats cards.
- Implement Resident CRUD and Bulk CSV Import UI/API.
- Implement real-time visitor monitoring on the dashboard.

### Week 3: Payment System
- Implement Invoice CRUD API and creation forms.
- Integrate Paystack (payment initialization and webhook handler).
- Update Flutter app to display invoices and handle Paystack webview.
- Add receipt PDF generation.

### Week 4: Announcements + Launch Prep
- Build Announcement API and UI forms.
- Integrate Firebase Cloud Messaging for urgent push notifications.
- QA, testing, and Vercel deployment.
- Pilot estate onboarding.

---

## 6. Non-Functional Requirements
- **Performance:** API Response Time < 200ms; Dashboard Page Load < 2 sec.
- **Security:** JWT authentication, bcrypt for passwords, strict `aggregator_id` scoping for tenant data isolation.
- **Reliability:** Supabase handles database backups; Vercel handles API scaling.
- **Testing:** Unit tests (Jest), End-to-End tests (Cypress/Flutter Driver).
