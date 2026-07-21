# Zaynco Solutions — Website

Marketing site and custom Bossman CMS dashboard for Zaynco Solutions, a full-stack digital agency.

## 🚀 Technology Stack

### Frontend

- **Core**: React 18, Vite 6, TypeScript
- **Styling**: Vanilla CSS with modern tokens & Tailwind v4
- **Animations**: Framer Motion
- **Deployment**: Cloudflare Pages

### Backend

- **Server**: Node.js, Express
- **Database**: MySQL, Drizzle ORM
- **Image Processing**: Sharp (high-performance WebP compression & format conversion)

---

## ✨ Features Implemented

### 1. 🔍 Comprehensive CMS SEO Management

Every public-facing page, service, case study, and article includes a dedicated SEO edit section containing:

- **SEO Meta Title** (Outputs proper `<title>` tags)
- **Meta Description** (Custom output per page)
- **URL Slug** (Clean, SEO-friendly custom URL slug)
- **Canonical URL** (Prevents duplicate content issues)
- **Open Graph Tags** (Custom OG Title, OG Description, and OG Image for Facebook, LinkedIn, WhatsApp, etc.)
- **Image ALT Text** & **Robots Meta Option**
- **Focus Keyword / Internal SEO Note**

### 2. 🖼️ Media Optimization Engine

- **Format Badges**: Small, glassmorphic badges dynamically indicating the format (`WebP`, `PNG`, `JPEG`, etc.) over each image thumbnail.
- **Bulk WebP Optimization**: Instantly scans the library, converts all unoptimized raster images (PNG, JPG, JPEG) to compressed WebP formats on disk, and updates database records.
- **Inline Format Conversion**: Actions to convert individual files to `webp`, `jpeg`, or `png` with a single click.

### 3. 🎨 Premium Custom Dialog UX

- Replaced all outdated, native browser `alert()` and `confirm()` prompts with highly customized, animated glassmorphic modal dialogs integrated directly into the React state across all sections (Pages, Services, Inquiries, Careers, Products, Settings, Media).

---

## 🛠️ Setup & Local Development

### Prerequisites

- **Node.js** (v18+)
- **MySQL** running locally with a database named `zaynco_db`

### Installation & Configuration

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Configure environment files:
   ```bash
   cp .env.example .env            # Client-side configuration (VITE_*)
   cp .dev.vars.example .dev.vars  # Server-side environment variables
   ```
3. Set up the database schema and seed the initial SEO records:
   ```bash
   npm run db:push                 # Push drizzle schema to local MySQL
   npm run db:seed                 # Seed default page SEO metadata
   ```

### Execution Scripts

- `npm run dev:all` — Launches **both** the Vite client development server (port `5173`) and the Express CMS backend server (port `3001`) concurrently.
- `npm run server` — Runs the Express backend server with nodemon.
- `npm run dev` — Runs the Vite development server only.
- `npm run build` — Compiles TypeScript (`tsc --noEmit`), runs sitemap generators, and builds the production bundles.
- `npm run typecheck` — Runs TypeScript compile checks.
