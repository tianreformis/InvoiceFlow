# InvoiceFlow

A modern, production-ready SaaS invoicing application built with Next.js 14, TypeScript, TailwindCSS, and Prisma.

## Features

- **Dashboard** - Overview of invoices, revenue, and key metrics
- **Client Management** - Add, edit, and delete clients
- **Invoice System** - Create invoices with multiple line items, auto-calculated totals, and auto-generated invoice numbers (INV-YYYY-XXXX)
- **Status Tracking** - Track invoices as Paid, Unpaid, or Pending
- **PDF Export** - Generate professional PDF invoices with a single click
- **Authentication** - Secure login and registration with NextAuth
- **Responsive Design** - Works seamlessly on desktop and mobile

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS + ShadCN/UI
- **Database**: SQLite (via Prisma ORM)
- **Auth**: NextAuth.js (Credentials)
- **PDF**: pdf-lib

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd invoiceflow

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env and set a secure NEXTAUTH_SECRET

# Push database schema
npm run db:push

# (Optional) Seed with demo data
npm run db:seed

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Demo Credentials

If you ran the seed script, use:
- **Email**: demo@invoiceflow.com
- **Password**: password123

## Project Structure

```
├── app/
│   ├── (auth)/          # Login and register pages
│   ├── (dashboard)/     # Dashboard, clients, invoices pages
│   ├── api/             # API routes (auth, clients, invoices, pdf)
│   ├── layout.tsx       # Root layout
│   └── page.tsx         # Root redirect
├── components/
│   ├── ui/              # ShadCN UI components
│   └── providers.tsx    # NextAuth SessionProvider
├── lib/
│   ├── auth.ts          # NextAuth configuration
│   ├── prisma.ts        # Prisma client
│   └── utils.ts         # Utility functions
├── prisma/
│   ├── schema.prisma    # Database schema
│   └── seed.ts          # Demo data seeder
├── middleware.ts         # Route protection
└── package.json
```

## Deployment

This app is fully compatible with Vercel:

1. Push to a GitHub repository
2. Import project in Vercel
3. Set environment variables
4. Deploy

For production, consider switching to PostgreSQL by updating `prisma/schema.prisma`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

## License

MIT
