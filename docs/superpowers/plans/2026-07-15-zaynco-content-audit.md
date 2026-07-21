# Zaynco Website Content Audit — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking. **This plan has a hard STOP after every task — do not proceed to the next task without explicit user approval, regardless of which execution skill is used.**

**Goal:** Produce a full 11-step content/UX/SEO/CRO audit + rewritten copy for every page on zaynco-website, one page at a time, following the methodology in `zaynco-website-content-audit.md`.

**Architecture:** Not a code task — a content deliverable pipeline. Real page copy lives in the `zaynco_db` MySQL database (confirmed reachable at `127.0.0.1:3306`, user `root`), not in the `.tsx` files — the React components just render whatever `content_json` / table rows the CMS API returns. For each page: query the DB directly for the live `content_json` and any related content tables, run it through the 11-step audit framework, write one markdown report matching the spec's OUTPUT FORMAT, save to `docs/content-audits/`, then stop for approval before the next page. No production code, CMS content, or DB rows are modified by this plan — audit is deliverable-only.

**Tech Stack:** MySQL (`mysql` CLI, DB `zaynco_db`) for content extraction. Markdown deliverables. No build, test, or deploy tooling involved.

**Source of truth for methodology:** `zaynco-website-content-audit.md` (repo root) — Steps 1–11 and the OUTPUT FORMAT (lines 87–464). Open and follow it directly for each page; do not re-derive it.

**Connection note:** All queries below assume `mysql -h 127.0.0.1 -u root zaynco_db`. If the DB requires a password or a different host in this environment, adjust the connection flags accordingly — the query bodies stay the same.

---

## DB Schema Reference (confirmed by direct inspection)

- `pages` table: one row per page (`slug`, `title`, `seo_title`, `seo_desc`, `content_json`, `og_*`, `robots`, `focus_keyword`, `schema_json`). This is the primary content source for every page.
- `page_blocks` table exists but is **empty (0 rows)** — not in use. Ignore it.
- List-type pages pull structured rows from dedicated tables in addition to their `pages.content_json` wrapper:
  - `services` (8 rows, active) — used by Services overview + Service Detail template
  - `products` (8 rows, active) — used by Products page
  - `works` (3 rows, active) — used by Our Works page
  - `articles` (26 rows, active) — used by Articles (blog) page
  - `jobs` (3 rows, active) — used by Career page
- `navigation_links` (20 rows) — header/footer nav; useful reference for Step 3 (UX & IA — navigation) on every page, not a separate task.

Confirmed `pages` rows (slug → title):

| slug     | title              | content_json top-level keys                                             |
| -------- | ------------------ | ----------------------------------------------------------------------- |
| home     | Home               | hero, about, stats, contact, process, tech_stack, services_preview, cta |
| about    | About              | (8 keys — inspect directly)                                             |
| services | Services           | (3 keys — inspect directly)                                             |
| products | Products & Pricing | (5 keys — inspect directly)                                             |
| works    | Our Works          | (3 keys — inspect directly)                                             |
| articles | Articles           | (3 keys — inspect directly)                                             |
| profile  | Company Profile    | (5 keys — inspect directly)                                             |
| career   | Career             | (3 keys — inspect directly)                                             |
| contact  | Contact            | (3 keys — inspect directly)                                             |
| terms    | Terms of Service   | (3 keys — inspect directly)                                             |
| privacy  | Privacy Policy     | (3 keys — inspect directly)                                             |
| brief    | Start a Project    | hero                                                                    |

`brief` (slug) is a real, published, distinct marketing page ("Start a Project") — separate from the `OnboardingPage.tsx` wizard flow. It's not in the original spec's suggested order or the earlier file-based mapping. **Included below as Task 12**, positioned near Contact since it's a conversion-intent page. Flag to user if it should be dropped or reordered.

`OnboardingPage.tsx` (the multi-step wizard UI) and `NotFoundPage.tsx` (404) remain excluded — functional flow and error page, not content/marketing pages.

---

## Page Order & DB Query Mapping

| #   | Page Name (report title)  | `pages.slug`                          | Related table(s)                                                                                         |
| --- | ------------------------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | Home                      | `home`                                | `services` (for services_preview, read-only reference)                                                   |
| 2   | About                     | `about`                               | —                                                                                                        |
| 3   | Services (overview)       | `services`                            | `services` (all 8 active rows)                                                                           |
| 4   | Service Detail (template) | — (no page row; rendered per-service) | `services` (1 representative row)                                                                        |
| 5   | Products                  | `products`                            | `products` (all 8 active rows)                                                                           |
| 6   | Our Works (Case Studies)  | `works`                               | `works` (all 3 active rows)                                                                              |
| 7   | Articles (Blog index)     | `articles`                            | `articles` (list fields only: slug, title, excerpt, category — not full `content_json` bodies of all 26) |
| 8   | Company Profile           | `profile`                             | —                                                                                                        |
| 9   | Career                    | `career`                              | `jobs` (all 3 active rows)                                                                               |
| 10  | Contact                   | `contact`                             | —                                                                                                        |
| 11  | Terms                     | `terms`                               | — (lightweight pass)                                                                                     |
| 12  | Privacy                   | `privacy`                             | — (lightweight pass)                                                                                     |
| 13  | Start a Project (Brief)   | `brief`                               | — (confirm inclusion with user before starting)                                                          |

---

## Task Structure (applies to every page task below)

1. **Query the DB** using the exact command(s) given in the task. Use `mysql -h 127.0.0.1 -u root zaynco_db -e "..."` (add `-p` if a password is required in the actual environment). For JSON columns, use `JSON_PRETTY(content_json)` to get readable output.
2. **Open `zaynco-website-content-audit.md`** and apply Steps 1–11 (or the reduced set for Terms/Privacy) to the extracted copy. Never invent facts, stats, client names, or achievements not present in the queried data — flag as a gap per the spec's line 83 rule.
3. **Write the report** to `docs/content-audits/<NN>-<page-slug>.md` using the exact OUTPUT FORMAT structure (spec lines 428–463):
   ```
   # [Page Name]
   ## Executive Summary
   ## Overall Audit Score
   ## Strengths
   ## Weaknesses
   ## UX & Information Architecture Review
   ## Content Audit
   ## Consumer Psychology Review
   ## Customer Journey Review
   ## SEO & E-E-A-T Review
   ## Conversion Optimization Review
   ## Recommended Improvements (Prioritized)
   ## Complete Rewritten Page Copy
   ## SEO Metadata
   ## Suggested Visual Assets
   ## CTA Recommendations
   ## Final Action Checklist
   ```
4. **STOP.** Present the report to the user for approval. Do not start the next task until explicitly approved.

---

### Task 0: Set up audit output directory + verify DB access

**Files:**

- Create: `docs/content-audits/` (directory)

- [ ] **Step 1:** Create the directory.

Run: `mkdir -p docs/content-audits`

- [ ] **Step 2:** Verify DB connectivity and confirm the `pages` table row count matches expectations.

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT COUNT(*) FROM pages;"`
Expected: `12`

---

### Task 1: Home page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='home';"
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, tagline, short_desc FROM services WHERE is_active=1 ORDER BY order_index;"
```

- [ ] **Step 1:** Run both queries above to extract the Home page's `content_json` and the services list it previews.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/01-home.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 2.

---

### Task 2: About page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='about';"
```

- [ ] **Step 1:** Run the query above.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/02-about.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 3.

---

### Task 3: Services (overview) page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='services';"
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, tagline, short_desc, category FROM services WHERE is_active=1 ORDER BY order_index;"
```

- [ ] **Step 1:** Run both queries above.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/03-services.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 4.

---

### Task 4: Service Detail template audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, tagline, JSON_PRETTY(features_json), JSON_PRETTY(technologies_json), JSON_PRETTY(process_json), JSON_PRETTY(outcomes_json), JSON_PRETTY(faqs_json), seo_title, seo_desc FROM services ORDER BY order_index LIMIT 1;"
```

- [ ] **Step 1:** Run the query above to pull one representative service's full detail record.
- [ ] **Step 2:** Read `src/app/pages/ServiceDetailPage.tsx` alongside the query output to see how static template labels (section headings, CTA button text, "Related Services" label, etc.) wrap the dynamic data — those static labels are the same across all 8 services and are the actual template copy to audit.
- [ ] **Step 3:** Run Steps 1–11 of the audit methodology. Note in the Executive Summary that findings apply to the shared template; recommend spot-checking 2 more services (e.g. `SELECT slug FROM services ORDER BY order_index LIMIT 2 OFFSET 1;`) if inconsistencies are suspected.
- [ ] **Step 4:** Write `docs/content-audits/04-service-detail.md` using the OUTPUT FORMAT structure.
- [ ] **Step 5:** STOP. Present report. Wait for user approval before Task 5.

---

### Task 5: Products page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='products';"
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, description, price, JSON_PRETTY(features_json) FROM products WHERE is_active=1;"
```

- [ ] **Step 1:** Run both queries above.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/05-products.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 6.

---

### Task 6: Our Works (Case Studies) page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='works';"
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, client, category, tagline, challenge, solution, JSON_PRETTY(outcomes_json), JSON_PRETTY(metrics_json) FROM works WHERE is_active=1 ORDER BY order_index;"
```

- [ ] **Step 1:** Run both queries above.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/06-our-works.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 7.

---

### Task 7: Articles (Blog) page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='articles';"
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT slug, title, category, excerpt FROM articles WHERE is_active=1 ORDER BY order_index;"
```

- [ ] **Step 1:** Run both queries above. Audit the blog index/listing structure and category taxonomy — not individual article bodies (26 articles is out of scope for a per-article rewrite in this pass).
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/07-articles.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 8.

---

### Task 8: Company Profile page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='profile';"
```

- [ ] **Step 1:** Run the query above.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/08-company-profile.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 9.

---

### Task 9: Career page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='career';"
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, department, location, salary, summary FROM jobs WHERE is_active=1 ORDER BY order_index;"
```

- [ ] **Step 1:** Run both queries above.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/09-career.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 10.

---

### Task 10: Contact page audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='contact';"
```

- [ ] **Step 1:** Run the query above.
- [ ] **Step 2:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 3:** Write `docs/content-audits/10-contact.md` using the OUTPUT FORMAT structure.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 11.

---

### Task 11: Terms page — lightweight audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='terms';"
```

- [ ] **Step 1:** Run the query above.
- [ ] **Step 2:** Run only Step 1 (Page Overview), Step 2 (Content Audit — clarity/readability only, not persuasive rewrite), Step 6 (SEO & E-E-A-T), and Step 11 (Complete Rewrite for clarity/plain-English, not conversion). Skip Steps 3–5 and 8–10 — note this exclusion in the Executive Summary.
- [ ] **Step 3:** Write `docs/content-audits/11-terms.md` using the OUTPUT FORMAT structure, with skipped sections replaced by a one-line "N/A — legal boilerplate page" note.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 12.

---

### Task 12: Privacy page — lightweight audit

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='privacy';"
```

- [ ] **Step 1:** Run the query above.
- [ ] **Step 2:** Run the same reduced step set as Task 11 (Steps 1, 2, 6, 11 only).
- [ ] **Step 3:** Write `docs/content-audits/12-privacy.md` using the OUTPUT FORMAT structure, with skipped sections noted as N/A.
- [ ] **Step 4:** STOP. Present report. Wait for user approval before Task 13.

---

### Task 13: Start a Project (Brief) page audit — confirm inclusion first

This page (`slug='brief'`, title "Start a Project") wasn't in the original file-based mapping and only surfaced once the actual DB was inspected. **Confirm with the user before running this task** — it may be a high-intent conversion page worth auditing, or may be superseded by the `OnboardingPage.tsx` wizard flow.

**Query:**

```sql
mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT title, seo_title, seo_desc, JSON_PRETTY(content_json) FROM pages WHERE slug='brief';"
```

- [ ] **Step 1:** Confirm with user this page should be audited.
- [ ] **Step 2:** Run the query above.
- [ ] **Step 3:** Run Steps 1–11 of the audit methodology against the extracted copy.
- [ ] **Step 4:** Write `docs/content-audits/13-brief.md` using the OUTPUT FORMAT structure.
- [ ] **Step 5:** STOP. Present report. Wait for user approval. Audit complete.

---

## Out of Scope (confirm separately if needed)

- **Implementing rewritten copy back into the DB/CMS.** This plan is audit-and-rewrite-report only. A follow-up plan should be written once all reports are approved, covering how approved copy gets applied — likely via the admin editors (`src/app/pages/admin/editors/*`) or a direct `UPDATE` migration script against `content_json`.
- **`OnboardingPage.tsx` and `NotFoundPage.tsx`** — excluded as non-marketing pages. Add as additional tasks if the user wants them audited later.
- **Per-article audits for all 26 blog articles** — Task 7 covers the blog _index_ page only. A separate plan would be needed to audit individual article bodies at scale.
- **Production DB drift** — this plan queries the local `zaynco_db` instance. If a separate production database has diverged (different `DATABASE_URL`), flag that to the user before Task 1 and confirm which environment is authoritative.
