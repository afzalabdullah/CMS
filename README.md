# Corporate CMS & Portal MVP

A comprehensive, full-stack Next.js Content Management System (CMS) designed for corporate entities. This application features a premium public-facing dynamic website alongside a role-restricted administrative portal for full content configuration, media management, career tracking, and contact submissions.

---

## 🚀 Technology Stack
* **Framework**: Next.js (App Router with TypeScript)
* **Database Client**: Prisma 7 ORM with PostgreSQL driver adapter (`pg.Pool`)
* **Database**: PostgreSQL (Supabase Pooled connection server)
* **Styling**: Vanilla CSS Modules & Global Stylesheets (Slate / Teal premium aesthetic)
* **Authentication**: Cookie-based JWT Session Management with custom role-guards

---

## 📦 Features & MVP Specifications

### 1. Public Dynamic Website Pages
* **Homepage**: Fully CMS-managed. Configurable layout sections (Hero, About, Stats, Partners) built dynamically from homepage builders.
* **About Page**: Renders history milestones, vision, values, CEO declarations, and corporate timeline.
* **Services Directory**:
  - Listing page displaying all active capabilities.
  - Detail page (`/services/[slug]`) rendering benefits list, feature lists, processes steps, and quotation buttons.
* **Industries Verticals**: Sector pages outlining challenges, solutions, and target services.
* **Products Catalog**: Grouped category inventory listing and specifications sheets (`/products/[slug]`).
* **Blogs & News**: Filterable categories feed and full article rich-text view (`/blogs/[slug]`).
* **Contact Portal**: Google Map embeds, contact forms, whatsapp integrations, and office hours directory.
* **Custom Dynamic Pages wildcard router**: Catches slugs (e.g., `/sustainability`) and renders custom rich-text HTML pages directly.

### 2. Protected Role-Based CMS Admin Panel
Access restricted by JWT tokens. Renders conditional links based on roles:
* **Super Admin / Content Editor** (`superadmin@cms.com` / `admin@cms.com`):
  - **Dashboard**: Global counters.
  - **Menu Management**: Hierarchical parent/child navigation link builder.
  - **Page Builder**: Create, update, or preview draft pages.
  - **Homepage Section Controller**: Configure banners, text blocks, numbers counters, and partner logos.
  - **Core CRUDs**: Manage Services, Industries, Products, and Blogs.
  - **Media Library**: File storage explorer for copying upload paths and deleting uploads.
  - **Global Settings**: Configure default SEO headers, phone, address, and social links.
* **Human Resources (HR)** (`hr@cms.com`):
  - Dashboard overview.
  - **Careers & Applications**: Open new job listings and transition applicants (`NEW`, `SHORTLISTED`, `INTERVIEW`, `HIRED`, `REJECTED`).
* **Sales / Coordinator** (`sales@cms.com`):
  - Dashboard overview.
  - **Inquiries Manager**: Review contact submissions and update ticket statuses.

---

## 🔑 Administrative Seed Credentials
All administrative accounts are seeded with password `admin123`:
* **Super Admin**: `superadmin@cms.com`
* **Content Editor**: `admin@cms.com`
* **Human Resource**: `hr@cms.com`
* **Sales Coordinator**: `sales@cms.com`

---

## 🛠️ Installation & Getting Started

### 1. Clone the project and install dependencies
```bash
npm install
```

### 2. Set environment variables
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://postgres.ivyzbrgnoeaqghzrbmqw:Abdullah_cms_2026@aws-1-ap-south-1.pooler.supabase.com:5432/postgres"
JWT_SECRET="YOUR_SUPER_SECRET_JWT_KEY_MIN_32_CHARS"
```

### 3. Sync database & Run seed
```bash
npx prisma db push
# Seed the initial admin accounts, pages, menus, settings, and home elements
node prisma/seed.js
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the public site.
Log in to the admin dashboard at [http://localhost:3000/admin/login](http://localhost:3000/admin/login).
