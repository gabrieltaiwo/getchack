# GetChack Platform - Step-by-Step Launch Guide

This guide provides step-by-step instructions to get the unified GetChack platform up and running in a development or production environment.

The system consists of:
1. **Next.js Web Portal & API Server** (`getchack/`): Handles management interfaces, resident invitations, invoicing, webhook events, and security guard validation.
2. **Supabase (PostgreSQL) Database**: Holds user, resident, visitor, invoice, and configuration data, hardened with Row Level Security (RLS).
3. **Flutter Mobile Client** (`chack_pass/`): Used by residents (to request gate passes) and security guards (to scan and verify passes).

---

## Prerequisites

Before starting, ensure you have the following installed on your machine:
* **Node.js** (v18.0.0 or higher) and npm/pnpm/yarn.
* **Flutter SDK** (v3.19.0 or higher) and Dart SDK.
* **Java Development Kit (JDK)** and Android Studio / Xcode (for running the mobile client).
* A running **PostgreSQL** instance (e.g. hosted on Supabase).

---

## Step 1: PostgreSQL & Supabase Database Configuration

The system relies on a PostgreSQL database with **Row Level Security (RLS)** active. 

1. Create a database instance on [Supabase](https://supabase.com/).
2. Retrieve your database **Connection String (Transaction Pooler)** and **Direct Connection String** from the Supabase Project Settings.

---

## Step 2: Next.js Backend Setup (`getchack/`)

1. Navigate to the `getchack` directory:
   ```bash
   cd getchack
   ```

2. Create a `.env` file in the root of the `getchack/` directory and configure the environment variables:
   ```env
   # Database connection parameters
   DATABASE_URL="postgresql://postgres.xxx:password@aws-0-eu-west-1.pooler.supabase.com:5432/postgres?pgbouncer=true"
   DIRECT_URL="postgresql://postgres.xxx:password@aws-0-eu-west-1.pooler.supabase.com:5432/postgres"

   # Secret keys (used for token signature)
   AUTH_SECRET="your-next-auth-secret-key"
   NEXTAUTH_URL="http://localhost:3000"

   # Paystack payment credentials
   PAYSTACK_SECRET_KEY="sk_test_..."
   ```

3. Install the dependencies:
   ```bash
   npm install
   ```

4. Run the database migrations to apply the schema and custom Row Level Security (RLS) policies:
   ```bash
   npx prisma migrate dev
   ```

5. Seed the database with the initial aggregator and super-admin credentials:
   ```bash
   npx prisma db seed
   ```
   * **Default Super Admin Credentials:** `admin@esmpro.com` / `Password123!`

6. Run the Next.js development server:
   ```bash
   npm run dev
   ```
   * The web portal is now running at [http://localhost:3000](http://localhost:3000).

---

## Step 3: Flutter Mobile Client Setup (`chack_pass/`)

1. Navigate to the `chack_pass` directory:
   ```bash
   cd ../chack_pass
   ```

2. Install the Flutter packages:
   ```bash
   flutter pub get
   ```

3. Configure the backend API Base URL:
   * Open [lib/data/api_client.dart](file:///Users/abioduntaiwo/development/gmi/esm/chack_pass/lib/data/api_client.dart)
   * Locate the `baseUrl` configuration and update it to point to your Next.js server (e.g., `http://localhost:3000/api` or your local machine's IP address when running on physical devices/emulators).

4. Compile and launch the app in your target emulator/simulator:
   * **iOS Simulator:**
     ```bash
     flutter run -d iPhone
     ```
   * **Android Emulator:**
     ```bash
     flutter run -d emulator
     ```

---

## Step 4: Verification and Testing

To ensure the entire security architecture (hashing, webhook verification, RLS) is functioning properly:

1. **Verify Backend APIs & RLS Integration:**
   Run the Jest test suite inside `getchack/`:
   ```bash
   npm run test
   # or
   npx jest
   ```
   All tests should pass, including the custom RLS tenant isolation validations.

2. **Verify Mobile Encryption & Logic:**
   Run the Flutter tests inside `chack_pass/`:
   ```bash
   flutter test
   ```
   All widget and security repository tests should pass.
