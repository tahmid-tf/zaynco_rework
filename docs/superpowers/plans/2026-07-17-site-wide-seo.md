# Site-Wide SEO Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Bring every page, service, product, case study, article, and job listing on the Zaynco site to complete, correct SEO metadata — real title/description/keyword content (no placeholders, no invented facts), structured data with keywords, and the DB schema/columns needed to support it.

**Architecture:** One schema migration (products table gets 5 new SEO columns, matching the pattern already used on `pages`/`services`/`works`/`articles`/`jobs`), then content-writing tasks per table (pages, services, products, works, articles, jobs) that read real source data and write SEO fields directly to the DB, then a code task wiring `focus_keyword`/`schema_json` keywords into the JSON-LD structured data that 4 page components already build in-component.

**Tech Stack:** MySQL (`mysql` CLI) for migration + content writes, Drizzle ORM (`src/db/schema.ts`) for the products table type update, React/TypeScript for the JSON-LD wiring.

**Source of truth:** `docs/content-audits/*.md` already contain written "SEO Metadata" recommendations (Improved Title, Improved Description, Primary/Secondary/Long-tail/Semantic Keywords) for all 12 `pages` rows — Task 2 applies these directly rather than re-deriving them. Services/products/works/articles/jobs need fresh SEO writing (Tasks 3-7) since they weren't individually audited at that depth.

**Universal SEO writing rules for every task in this plan:**

- `seo_title`: 50-60 characters including the brand suffix concept (the site's `SEO.tsx` component appends `| Zaynco` automatically unless the title already ends in a brand variant — write titles WITHOUT a trailing "| Zaynco" of any kind; the component handles it).
- `seo_desc`/`og_desc`: 150-160 characters, written as genuine ad copy (a reason to click), never truncated mid-word, never the placeholder template "Explore [X] at Zaynco...".
- `focus_keyword`: one specific, realistic search phrase a real customer would type — not a single generic word like "home" or "services".
- Keywords stored in `schema_json`/structured data: a `keywords` array of 3-6 secondary/long-tail phrases, comma-separated string or JSON array per schema.org convention — grounded in real product/service capabilities from the actual DB row, never invented.
- No two items across the whole site should share an identical `seo_title` or `seo_desc` — check for duplication within each task and across tasks.
- Never invent client names, stats, or achievements not already present in the row's own data.
- Brand name: use "Zaynco" only — do not introduce "Zaynco Solutions"/"Zaynco Digital Solutions"/"Zaynco LLC" into any new field written by this plan (that drift is a separate, already-tracked cleanup).

---

## Task 1: Migrate products table to add missing SEO columns

**Files:**

- Create: `migrate_products_seo.sql` (repo root, following the exact pattern of the existing `migrate_seo.sql`)
- Modify: `src/db/schema.ts:222-233` (products table definition)

**Background:** `products` currently only has `seo_title`, `seo_desc`, `og_image`, `robots` — missing `og_title`, `og_desc`, `canonical_url`, `focus_keyword`, `schema_json` that every other content table (`pages`, `services`, `works`, `articles`, `jobs`) already has (jobs lacks `schema_json` too, but has everything else). This blocks Task 5 (Products SEO content) from having anywhere to put keywords/structured data.

- [ ] **Step 1: Read the existing migration pattern**

Run: `cat migrate_seo.sql` — note the idempotent `SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='X' AND COLUMN_NAME='Y'); SET @sql = IF(@col = 0, 'ALTER TABLE X ADD COLUMN Y ...', 'SELECT 1'); PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;` pattern used for every column addition — this makes the script safe to re-run without erroring on existing columns.

- [ ] **Step 2: Write `migrate_products_seo.sql`**

```sql
-- Products SEO Migration Script
-- MySQL 8.x compatible (no IF NOT EXISTS for ADD COLUMN)

USE zaynco_db;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='canonical_url');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN canonical_url VARCHAR(500)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='og_title');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN og_title VARCHAR(255)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='og_desc');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN og_desc TEXT', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='focus_keyword');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN focus_keyword VARCHAR(255)', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;

SET @col = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA='zaynco_db' AND TABLE_NAME='products' AND COLUMN_NAME='schema_json');
SET @sql = IF(@col = 0, 'ALTER TABLE products ADD COLUMN schema_json JSON', 'SELECT 1');
PREPARE stmt FROM @sql; EXECUTE stmt; DEALLOCATE PREPARE stmt;
```

- [ ] **Step 3: Run the migration**

Run: `mysql -h 127.0.0.1 -u root zaynco_db < migrate_products_seo.sql`
Expected: no errors.

- [ ] **Step 4: Verify the migration**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "DESCRIBE products;"`
Expected: shows `canonical_url`, `og_title`, `og_desc`, `focus_keyword`, `schema_json` alongside the existing columns.

- [ ] **Step 5: Update the Drizzle schema definition**

In `src/db/schema.ts`, find the `products` table definition (currently lines 222-233):

```ts
export const products = mysqlTable('products', {
  id: varchar('id', { length: 36 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  price: int('price').notNull(),
  features_json: json('features_json').notNull(),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  og_image: varchar('og_image', { length: 500 }),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  is_active: boolean('is_active').notNull().default(true),
});
```

Add the 5 new columns, matching the exact style/types used for the same columns on the `services` table definition elsewhere in this file (check that definition for the precise Drizzle column-builder calls to copy):

```ts
export const products = mysqlTable('products', {
  id: varchar('id', { length: 36 }).primaryKey(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  price: int('price').notNull(),
  features_json: json('features_json').notNull(),
  seo_title: varchar('seo_title', { length: 255 }),
  seo_desc: text('seo_desc'),
  canonical_url: varchar('canonical_url', { length: 500 }),
  og_title: varchar('og_title', { length: 255 }),
  og_desc: text('og_desc'),
  og_image: varchar('og_image', { length: 500 }),
  focus_keyword: varchar('focus_keyword', { length: 255 }),
  schema_json: json('schema_json'),
  robots: varchar('robots', { length: 100 }).notNull().default('index, follow'),
  is_active: boolean('is_active').notNull().default(true),
});
```

- [ ] **Step 6: Verify TypeScript compiles**

Run: `npx tsc --noEmit`
Expected: no new errors.

- [ ] **Step 7: Commit**

```bash
git add migrate_products_seo.sql src/db/schema.ts
git commit -m "feat: add SEO columns (canonical_url, og_title, og_desc, focus_keyword, schema_json) to products table"
```

---

## Task 2: Apply audit-recommended SEO metadata to the `pages` table (12 rows)

**Files:** None (DB content only)

**Background:** The 13-page content audit (`docs/content-audits/01-home.md` through `13-brief.md`) already wrote an "SEO Metadata" section for each of the 12 `pages` table rows (Service Detail, doc 04, is a template audit with no corresponding `pages` row — skip it here). Apply those recommendations directly.

- [ ] **Step 1: Extract each page's SEO Metadata section**

For each of these 12 audit docs, read the "## SEO Metadata" section: `01-home.md`, `02-about.md`, `03-services.md`, `05-products.md`, `06-our-works.md`, `07-articles.md`, `08-company-profile.md`, `09-career.md`, `10-contact.md`, `11-terms.md`, `12-privacy.md`, `13-brief.md`. Note the corresponding `pages.slug` for each (home, about, services, products, works, articles, profile, career, contact, terms, privacy, brief).

- [ ] **Step 2: For each page, write the improved `seo_title`, `seo_desc`, `focus_keyword`, `og_title`, `og_desc`**

Use the audit's own recommended values as the primary source. Apply the universal SEO writing rules from this plan's header (50-60 char titles with no manual brand suffix, 150-160 char descriptions, no placeholder templates, no duplicate titles/descriptions across the 12 pages). Where the audit's suggested title/description doesn't quite fit the character-count target, tighten it — but don't invent new claims not already in the audit or the page's own `content_json`.

For each page, build and run an UPDATE like:

```sql
UPDATE pages SET
  seo_title = 'New Title Here',
  seo_desc = 'New 150-160 char description here.',
  focus_keyword = 'specific search phrase',
  og_title = 'New OG Title Here',
  og_desc = 'New OG description here.'
WHERE slug = 'home';
```

Use parameterized values carefully — write the SQL to a `.sql` file first (e.g. a temp file) and review it before running, to avoid quoting/escaping mistakes with apostrophes in the copy (use `mysql`'s standard SQL string escaping — double any literal single quotes inside the text as `''`, or use a script/language with a proper DB driver instead of raw shell string interpolation if the copy contains apostrophes, to avoid SQL injection/syntax errors from unescaped quotes).

- [ ] **Step 3: Also populate `schema_json` for each of the 12 pages with a keywords array**

For each page, construct a JSON object (or extend if `schema_json` should hold a full structured-data object — check what, if anything, the frontend currently expects in `pages.schema_json`; it's currently NULL everywhere, so there's no existing consumer to break) containing at minimum:

```json
{ "keywords": ["secondary keyword 1", "secondary keyword 2", "long-tail phrase 3"] }
```

sourced from each page's audit doc's "Secondary Keywords"/"Long-tail Keywords"/"Semantic Keywords" recommendations. Use `JSON_OBJECT()` or a pre-built JSON string in the UPDATE statement.

- [ ] **Step 4: Verify**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, seo_title, CHAR_LENGTH(seo_title) AS tlen, CHAR_LENGTH(seo_desc) AS dlen, focus_keyword, schema_json FROM pages;"`
Expected: all 12 rows show real values, `tlen` roughly 40-60, `dlen` roughly 140-160, `focus_keyword` a specific phrase (not a single generic word), `schema_json` a non-null object with a `keywords` array. Check for any duplicate `seo_title`/`seo_desc` across rows.

- [ ] **Step 5: No commit needed** (this task only changes DB content, not source files) — but note in your final report exactly which 12 rows were updated and confirm no duplicates exist.

---

## Task 3: Write SEO metadata for the `services` table (8 rows)

**Files:** None (DB content only)

**Background:** Services already have `seo_title`/`seo_desc` populated but with brand-name drift (already tracked separately) and formulaic phrasing (`"[Service] Services | Zaynco LLC"` pattern). This task rewrites them properly, plus adds `schema_json` keywords, using each service's real `tagline`, `short_desc`, `features_json`, `technologies_json` as source material.

- [ ] **Step 1: Pull real data for all 8 services**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, tagline, short_desc, category, JSON_PRETTY(features_json), JSON_PRETTY(technologies_json) FROM services WHERE is_active=1 ORDER BY order_index;"`

- [ ] **Step 2: For each of the 8 services, write `seo_title`, `seo_desc`, `focus_keyword`, `og_title`, `og_desc`, `schema_json`**

Follow the universal SEO writing rules. `focus_keyword` should reflect what a real prospective client searches for that service (e.g. for `web-development`: "custom web development Bangladesh" or similar, grounded in the real `category`/`tagline` — don't invent a location/market claim not already established; use "Bangladesh"/"Dhaka" only if that's consistent with the site's established 2-office ground truth and makes sense for the keyword). `schema_json` should include a `keywords` array of 3-6 phrases drawn from `technologies_json`/`features_json` (e.g. real tech names like "React", "Laravel" are legitimate long-tail keyword material).

- [ ] **Step 3: Write and run the UPDATE statements**

One per service, matching by `slug`. Write to a `.sql` file first, review for quote-escaping correctness, then run: `mysql -h 127.0.0.1 -u root zaynco_db < <your-file>.sql`

- [ ] **Step 4: Verify**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, seo_title, CHAR_LENGTH(seo_desc) AS dlen, focus_keyword, schema_json FROM services WHERE is_active=1;"`
Expected: all 8 rows updated, no duplicate titles/descriptions, `schema_json` populated with real keyword arrays.

---

## Task 4: Write SEO metadata for the `works` table (3 rows)

**Files:** None (DB content only)

**Background:** `works` has `seo_title`/`seo_desc`/`focus_keyword` columns but no `schema_json` column (that gap is addressed in Task 8's code wiring instead, using `focus_keyword`). Check current quality and rewrite using each case study's real `client`, `category`, `tagline`, `challenge`, `solution`, `outcomes_json`, `metrics_json`.

**Known caveat to flag, not fix here:** per `docs/content-audits/06-our-works.md`, the per-work `seo_title`/`og_title` fields are not currently read by `OurWorksPage.tsx` at all (the page uses the `pages` table's page-level SEO for both the listing and `/works/:slug` routes). Writing good values here is still correct practice and unlocks future work, but note in your report that this content won't be visibly rendered until a separate code change wires per-work SEO fields into the page — that's out of scope for this task.

- [ ] **Step 1: Pull real data for the 3 works**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, client, category, tagline, challenge, solution, JSON_PRETTY(outcomes_json), JSON_PRETTY(metrics_json) FROM works WHERE is_active=1 ORDER BY order_index;"`

- [ ] **Step 2: Write `seo_title`, `seo_desc`, `focus_keyword`, `og_title`, `og_desc` for each**

Follow universal rules. `focus_keyword` should reflect a real case-study search intent (e.g. "[category] case study Zaynco" or similar, grounded in the real `category`/`client`/outcome data — never invent a result metric not already in `metrics_json`).

- [ ] **Step 3: Write and run the UPDATE statements**, reviewing for quote-escaping first.

- [ ] **Step 4: Verify**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, seo_title, CHAR_LENGTH(seo_desc) AS dlen, focus_keyword FROM works WHERE is_active=1;"`
Expected: all 3 rows updated, no duplicates.

---

## Task 5: Write SEO metadata for the `products` table (8 rows)

**Depends on:** Task 1 (products table must have the new columns first).

**Files:** None (DB content only)

**Background:** Products currently have NO seo_title/seo_desc at all (confirmed NULL on all 8 rows). Write from scratch using each product's real `title`, `description`, `price`, `features_json`.

- [ ] **Step 1: Confirm Task 1 has landed**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "DESCRIBE products;"` — confirm `canonical_url`, `og_title`, `og_desc`, `focus_keyword`, `schema_json` columns exist. If not, STOP and complete Task 1 first.

- [ ] **Step 2: Pull real data for all 8 products**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT id, title, description, price, JSON_PRETTY(features_json) FROM products WHERE is_active=1;"`

- [ ] **Step 3: Write `seo_title`, `seo_desc`, `focus_keyword`, `og_title`, `og_desc`, `schema_json` for each of the 8 products**

Follow universal rules. Since pricing is real and customer-facing, don't restate the price incorrectly in the description — it's fine to omit exact price from meta copy (prices change) but never state a different number than the DB's `price` field if you do reference it. `schema_json` keywords should draw from `features_json`'s real capability names.

- [ ] **Step 4: Write and run the UPDATE statements**, reviewing for quote-escaping first (product `id` is the match key, not a `slug` column — confirm via `DESCRIBE products` that `id` is the right WHERE-clause key).

- [ ] **Step 5: Verify**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT id, seo_title, CHAR_LENGTH(seo_desc) AS dlen, focus_keyword, schema_json FROM products WHERE is_active=1;"`
Expected: all 8 rows now populated (previously all NULL), no duplicates.

---

## Task 6: Write SEO metadata for the `articles` table (26 rows)

**Files:** None (DB content only)

**Background:** All 26 articles already have `seo_title`/`seo_desc`/`focus_keyword` populated (unlike products/jobs). Spot-check quality first — if they're already substantively good (specific, non-duplicate, correct length), only fix the ones that need it rather than rewriting all 26 from scratch. `articles` has no `schema_json` column (Task 8 wires `focus_keyword` into the code-built JSON-LD instead).

- [ ] **Step 1: Pull all 26 articles' current SEO fields for a quality pass**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, category, seo_title, CHAR_LENGTH(seo_title) AS tlen, seo_desc, CHAR_LENGTH(seo_desc) AS dlen, focus_keyword FROM articles WHERE is_active=1 ORDER BY order_index;"`

- [ ] **Step 2: Identify which rows need fixing**

Check each row against the universal SEO writing rules: title 50-60 chars, description 150-160 chars, `focus_keyword` a specific phrase (not the article's plain title or a single word), no two articles sharing an identical title/description, no placeholder-template text. List which of the 26 fail these checks.

- [ ] **Step 3: For each failing row, pull the article's real `excerpt`/`content_json` and rewrite `seo_title`/`seo_desc`/`focus_keyword`**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, excerpt FROM articles WHERE slug='<slug>';"` for source material per article needing a fix. Ground the new copy in the real excerpt/topic — never invent a stat or claim not in the article's own content.

- [ ] **Step 4: Write and run the UPDATE statements** for only the rows that needed fixing, reviewing for quote-escaping first.

- [ ] **Step 5: Verify**

Re-run the Step 1 query. Expected: every row now passes the length/specificity/duplication checks.

---

## Task 7: Write SEO metadata for the `jobs` table (3 rows)

**Files:** None (DB content only)

**Background:** All 3 jobs have NO seo_title/seo_desc (confirmed NULL). Write from scratch using each job's real `title`, `department`, `location`, `salary`, `summary`, `requirements_json`.

- [ ] **Step 1: Pull real data for all 3 jobs**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, department, location, salary, summary FROM jobs WHERE is_active=1 ORDER BY order_index;"`

- [ ] **Step 2: Write `seo_title`, `seo_desc`, `focus_keyword`, `og_title`, `og_desc` for each**

Follow universal rules. `focus_keyword` should be a realistic job-search phrase (e.g. "senior full-stack engineer Dhaka" grounded in the real `title`/`location`). Salary can appear in the meta description if it's a genuine draw (it's a real, disclosed figure per the site's own career-page transparency) — reproduce the exact salary string, don't round or alter it.

- [ ] **Step 3: Write and run the UPDATE statements**, reviewing for quote-escaping first.

- [ ] **Step 4: Verify**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, seo_title, CHAR_LENGTH(seo_desc) AS dlen, focus_keyword FROM jobs WHERE is_active=1;"`
Expected: all 3 rows now populated, no duplicates.

---

## Task 8: Wire `focus_keyword` into the JSON-LD structured data for Works, Articles, Career, and Products pages

**Depends on:** Tasks 4, 5, 6, 7 (content should exist before wiring, though the code change itself is independent — do this task last so there's real data to verify against).

**Files:**

- Modify: `src/app/pages/OurWorksPage.tsx` (JSON-LD builder — locate the schema object construction, likely near where `works` case-study data is mapped into structured data)
- Modify: `src/app/pages/ArticlesPage.tsx:915` (the `blogSchema.blogPost` mapping fixed in an earlier plan — add `keywords` per post)
- Modify: `src/app/pages/CareerPage.tsx` (the `JobPosting` schema `'@graph'` mapping, near where `datePosted`/`hiringOrganization` are set)
- Modify: `src/app/pages/ProductsPage.tsx:176` (the `offers` schema object fixed in an earlier plan — add `keywords` per product, using the new `focus_keyword`/`schema_json` columns from Task 1/5)

**Background:** These 4 pages build JSON-LD structured data directly in the React component from DB fields, rather than storing a pre-built `schema_json` blob (that column doesn't exist on `works`/`articles`/`jobs`, and `products` only just gained it in Task 1). Since `focus_keyword` (a single string) already exists as a column on `works`/`articles`/`jobs`, and `schema_json` now exists on `products`, wire these into each page's existing schema construction so keywords actually reach search engines.

- [ ] **Step 1: For `OurWorksPage.tsx`, find where the works' JSON-LD is built**

Run: `grep -n "schema\|@type.*CreativeWork\|@type.*Article" src/app/pages/OurWorksPage.tsx` to locate it. Add a `keywords: work.focus_keyword` (or the correct field name/casing as returned by the API — check the actual `works` query/API shape) to each work's schema entry, only if `focus_keyword` is present (guard with `?.` or a conditional spread, don't emit `keywords: null`).

- [ ] **Step 2: For `ArticlesPage.tsx:915`, add keywords to `blogSchema.blogPost`**

The current mapping (from an earlier plan's fix) is `blogPost: dbArticles.map((art) => ({...}))` — add `keywords: art.focus_keyword` to each mapped object, guarded against null/undefined.

- [ ] **Step 3: For `CareerPage.tsx`, add keywords to the `JobPosting` schema**

Find the `'@graph': roles.map((role) => ({...}))` block (confirmed present from an earlier plan's investigation). Add `keywords: role.focus_keyword` to each mapped JobPosting object, guarded against null/undefined.

- [ ] **Step 4: For `ProductsPage.tsx:176`, add keywords to the `offers` schema**

The current schema construction (from an earlier plan's fix) conditionally includes `price`/`priceCurrency` only for non-custom-quote products. Add `keywords: p.schema_json?.keywords` (reading the new `schema_json` column added in Task 1) to the offer object, guarded against null/undefined — don't emit `keywords: null` or `keywords: undefined` as a literal string in the schema.

- [ ] **Step 5: Verify all 4 changes**

Run: `grep -n "keywords:" src/app/pages/OurWorksPage.tsx src/app/pages/ArticlesPage.tsx src/app/pages/CareerPage.tsx src/app/pages/ProductsPage.tsx`
Expected: one new match per file.

- [ ] **Step 6: Run typecheck**

Run: `npx tsc --noEmit` — fix any type errors from the new fields (the API response types may need a `focus_keyword`/`schema_json` field added if they're explicitly typed rather than `any`).

- [ ] **Step 7: Commit**

```bash
git add src/app/pages/OurWorksPage.tsx src/app/pages/ArticlesPage.tsx src/app/pages/CareerPage.tsx src/app/pages/ProductsPage.tsx
git commit -m "feat: surface focus_keyword/schema_json keywords in structured data for Works, Articles, Career, and Products pages"
```

Note: this task should land on the same branch as the still-open `fix/content-audit-critical-bugs` work if that branch is still active, or its own branch — confirm with the user which before starting Task 8's commit.

---

## Out of Scope (confirm separately if needed)

- **Wiring per-work `seo_title`/`og_title` into `OurWorksPage.tsx`'s actual `<SEO>` call** — flagged in Task 4 as a known gap (the page currently only uses page-level SEO for both listing and detail routes). Task 8 only wires `keywords` into the JSON-LD `@graph`, not the `<title>`/meta description tags themselves — that would require restructuring how the page's `<SEO>` component receives per-item data based on the current route param, a bigger change than this plan's scope.
- **Per-article body SEO (in-content heading structure, internal linking within the 26 article bodies)** — this plan only touches each article's `seo_title`/`seo_desc`/`focus_keyword` metadata fields, not the article body content itself.
- **`schema_json` structured-data TYPE (Organization, WebPage, etc.) beyond a `keywords` array** — the DB migration (Task 1) and content tasks add keyword data; building out full schema.org typed structured data (e.g. `AggregateRating`, `BreadcrumbList`) for every page is a larger, separate initiative.
