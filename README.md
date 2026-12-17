# SnoutCloud 🐕

> Side project from January 2026. A prototype, not maintained.

A multi-tenant dog hotel management and booking system built with Next.js, Supabase, and deployed on Railway.

## Features

- **Multi-tenant architecture**: Each hotel gets their own branded booking page, pricing rules, and isolated data
- **Public booking pages**: Beautiful, customizable public pages for each hotel (`/h/[slug]`)
- **Admin dashboard**: Complete booking management, calendar view, customer management
- **Flexible pricing**: Custom weight brackets, add-ons, seasonal surcharges, and long-stay discounts
- **Availability engine**: Real-time availability tracking with overbooking prevention
- **Row-level security**: Data isolation at the database level via Supabase RLS

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Supabase (PostgreSQL, Auth, Storage)
- **Validation**: Zod
- **Deployment**: Railway (Next.js) + Supabase Cloud

## Getting Started

### Prerequisites

- Node.js 18+
- Yarn package manager
- A Supabase project

### 1. Clone and Install

```bash
git clone <repo-url>
cd snoutclout
yarn install
```

### 2. Set up Supabase

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the migration files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_rls_policies.sql`
   - `supabase/migrations/003_seed_demo_data.sql` (optional - creates demo hotels)

### 3. Configure Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

You can find these values in your Supabase project settings under **API**.

### 4. Create a Staff User

1. In Supabase Dashboard, go to **Authentication** > **Users** > **Add user**
2. Create a user with email/password
3. Copy the user's UUID
4. In SQL Editor, run:

```sql
INSERT INTO staff_profiles (user_id, tenant_id, role, first_name, last_name)
VALUES (
  'YOUR-USER-UUID',
  'a0000000-0000-0000-0000-000000000001', -- Pawsome Palace
  'owner',
  'Admin',
  'User'
);
```

### 5. Run Development Server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Demo Hotels

If you ran the seed migration, two demo hotels are available:

- **Pawsome Palace**: [/h/pawsome-palace](http://localhost:3000/h/pawsome-palace)
  - San Francisco, CA
  - 4 weight tiers (0-10, 10-25, 25-45, 45+ kg)
  - Premium add-ons including webcam access

- **Woof & Wag Inn**: [/h/woof-wag-inn](http://localhost:3000/h/woof-wag-inn)
  - Austin, TX
  - 5 weight tiers including toy breeds (0-5 kg)
  - Country-style amenities with swimming pond

## Deploying to Railway

### 1. Create Railway Project

1. Go to [railway.app](https://railway.app) and create a new project
2. Connect your GitHub repository

### 2. Configure Environment Variables

In Railway, add the following environment variables:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
NEXT_PUBLIC_APP_URL=https://your-app.railway.app
```

### 3. Deploy

Railway will automatically build and deploy when you push to your repository.

## Project Structure

```
src/
├── app/
│   ├── actions/          # Server actions (auth, bookings, etc.)
│   ├── app/              # Admin dashboard pages
│   │   ├── bookings/
│   │   ├── calendar/
│   │   ├── customers/
│   │   └── settings/
│   ├── h/[slug]/         # Public hotel pages
│   └── login/            # Staff login
├── components/
│   └── ui/               # Reusable UI components
├── lib/
│   ├── supabase/         # Supabase client setup
│   ├── availability.ts   # Availability engine
│   ├── pricing.ts        # Pricing engine
│   ├── utils.ts          # Utility functions
│   └── validations.ts    # Zod schemas
└── types/
    └── database.ts       # TypeScript types
```

## Database Schema

### Core Tables

- `tenants` - Dog hotels with branding and contact info
- `staff_profiles` - Maps Supabase auth users to tenants with roles
- `kennels` - Capacity units per tenant
- `pricing_brackets` - Weight-based pricing tiers
- `addons` - Optional services (grooming, pickup, etc.)
- `pricing_adjustments` - Surcharges and discounts
- `owners` - Dog owners/customers
- `dogs` - Pet profiles
- `bookings` - Reservations
- `booking_addons` - Selected add-ons per booking
- `booking_adjustments` - Applied surcharges/discounts
- `availability_blocks` - Manual blocks for maintenance

### Row Level Security

All tables have RLS policies that:
- Allow public read access to tenant info, pricing, and add-ons (for booking pages)
- Restrict staff to only access their tenant's data
- Support role-based access (owner > admin > staff)

## API Routes / Server Actions

All backend logic uses Next.js Server Actions:

- `auth.ts` - Login, logout, session management
- `tenants.ts` - Get tenant info, pricing, availability
- `bookings.ts` - Create, update, delete bookings
- `customers.ts` - Manage owners and dogs
- `admin.ts` - Kennels, pricing, settings, dashboard stats

## Pricing Engine

The pricing system supports:
- **Weight brackets**: Each hotel defines their own weight tiers
- **Add-ons**: Flat fee, per-day, or per-stay pricing
- **Adjustments**: 
  - Discounts (e.g., 10% off for 7+ days)
  - Surcharges (e.g., holiday pricing)
- **Best discount only**: Only the most favorable discount is applied

## License

MIT
