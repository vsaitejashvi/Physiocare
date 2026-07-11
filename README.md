# GCV PhysioCare - Clinic Queue & EMR Management System

GCV PhysioCare is a modern, mobile-first Electronic Medical Records (EMR) and patient queue management system built for clinics. It handles arrival/walk-in registrations, digital pain charting (visual body mapping), multi-day care packages, session timers, PDF clinical summaries, and SMS/WhatsApp notifications.

## Tech Stack
- **Framework**: Next.js (App Router, Server Actions)
- **Database**: SQLite (local dev) / PostgreSQL (production scalable)
- **ORM**: Prisma
- **Authentication**: NextAuth.js
- **Styling**: Tailwind CSS & Vanilla CSS (calming professional healthcare palette)
- **Icons**: Lucide React
- **Notifications**: Centralized SMS/WhatsApp API Gateway

---

## Local Setup & Development

### 1. Installation
Clone the repository and install dependencies:
```bash
npm install
```

### 2. Environment Configuration
Create a `.env.local` file in the root directory:
```env
# Database Connection
DATABASE_URL="file:./dev.db"

# NextAuth Secrets (Generate a secure key using `openssl rand -base64 32`)
NEXTAUTH_SECRET="your-nextauth-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Optional: WhatsApp Cloud API Gateway Credentials
# WHATSAPP_API_KEY="your-meta-developer-token"
# WHATSAPP_PHONE_NUMBER_ID="your-whatsapp-business-phone-id"
```

### 3. Initialize Database & Seed
Run Prisma migrations to build the tables, and seed the default therapists and logins:
```bash
# Push database schema updates
npx prisma db push

# Generate Prisma Client types
npx prisma generate

# Seed clinic logins and 13 directories
npm run seed
```

### 4. Running the Dev Server
Start the development server with Turbopack:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## Default Login Credentials (Seeded)

The system is configured with three distinct access roles:

| Account / Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Super Admin** | `superadmin@gcuclinic.com` | `password123` | Full access: Clinic oversight, directory, package settings |
| **Admin** | `admin@gcuclinic.com` | `password123` | Manager access: View/download all patient PDFs, therapist logs |
| **Physio** (Shared) | `physio@gcuclinic.com` | `password123` | Clinical access: Select profile, accept patients, timers, notes |

---

## Production Deployment Guides

Choose a deployment platform based on your database requirements:

### Option A: Railway or Render (Recommended for SQLite)
Both Railway and Render support persistent volume mounts, meaning you can run the SQLite database (`dev.db`) in production without losing data when container instances restart.

1. **Create a Web Service** on Render or Railway.
2. **Mount a Disk/Volume**:
   - Set the mount path to `/data`.
   - Update your environment variable `DATABASE_URL="file:/data/prod.db"`.
3. **Configure Build Command**:
   ```bash
   npx prisma generate && npx prisma db push && npm run build
   ```
4. **Configure Start Command**:
   ```bash
   npm run start
   ```

---

### Option B: Vercel (Requires Serverless PostgreSQL)
Vercel's serverless functions are read-only and ephemeral, which means local SQLite databases will get reset. To deploy on Vercel:

1. **Provision a PostgreSQL database** (e.g. Neon, Supabase, or Vercel Postgres).
2. **Modify `prisma/schema.prisma`**:
   Change the datasource provider to `postgresql`:
   ```prisma
   datasource db {
     provider = "postgresql"
     url      = env("DATABASE_URL")
   }
   ```
3. **Regenerate Client**:
   Run `npx prisma generate` locally.
4. **Deploy to Vercel**:
   - Push your project to GitHub and connect it to Vercel.
   - Add environment variables:
     - `DATABASE_URL`: Connection string from Neon/Supabase.
     - `NEXTAUTH_SECRET`: Random secure string.
     - `NEXTAUTH_URL`: Your Vercel deployment domain (e.g., `https://gcv-physiocare.vercel.app`).
   - Vercel will automatically run the build script and deploy.
