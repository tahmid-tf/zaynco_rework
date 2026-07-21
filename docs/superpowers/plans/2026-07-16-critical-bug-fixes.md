# Critical Bug Fixes (Content Audit Follow-up) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix the highest-severity, user-facing/data-integrity bugs uncovered by the 13-page zaynco-website content audit (`docs/content-audits/01-home.md` through `13-brief.md`) — fabricated content rendering to real visitors, silently-dropped user data, dead CMS bindings, and SEO/schema defects. This plan is code-only; it does not apply any of the audit's rewritten page copy (that's a separate follow-up plan).

**Architecture:** Each task is an isolated bug fix in one or two files. No new abstractions — fix the root cause (a missing `else` branch, an unconditional string concat, an unbound fetch) in place, following the existing code's own patterns. Tasks are ordered by severity: fabricated/fake content first (reputational + SEO risk), then silent data loss, then dead CMS bindings, then smaller schema/metadata defects.

**Tech Stack:** React + TypeScript (Vite), existing component patterns (`useState`/`useEffect`, `fetch`). No new dependencies.

**Source of truth:** `docs/content-audits/*.md` — each task below cites the exact audit report and finding it fixes. Do not re-derive these findings; they were independently verified twice (spec-compliance + quality review) during the audit.

---

## Task 1: Remove fabricated case studies from Our Works page

**Files:**

- Modify: `src/app/pages/OurWorksPage.tsx:34-189` (the `CASE_STUDIES` constant), `:202-212` (the slug-sync `useEffect`)

**Background:** `CASE_STUDIES` contains 6 entries; only 3 (`claris`, `smartagro`, `turi`) match real `works` table rows. The other 3 (`glenrich`, `bookworm`, `rebrand`) are entirely fabricated — fake client names, invented metrics ("40k+ active users," "+45% conversion"). Because the slug-sync effect has no `else` branch, anyone who navigates directly to `/works/glenrich`, `/works/bookworm`, or `/works/rebrand` sees this fabricated content rendered immediately and permanently (not contingent on API failure — `dbWorks` is `[]` on first mount, so the fallback always fires first). Full detail: `docs/content-audits/06-our-works.md`.

- [ ] **Step 1: Read the current file to confirm line numbers haven't shifted**

Run: `grep -n "const CASE_STUDIES\|glenrich\|bookworm\|rebrand" src/app/pages/OurWorksPage.tsx`
Expected: shows `CASE_STUDIES` declaration and the 3 fake entries' `id` fields.

- [ ] **Step 2: Delete the 3 fake entries from `CASE_STUDIES`, keep the 3 real ones**

In `src/app/pages/OurWorksPage.tsx`, edit the `CASE_STUDIES` array to remove the `glenrich`, `bookworm`, and `rebrand` objects entirely, keeping only `claris`, `smartagro`, `turi` (these 3 exist for the case where the DB fetch is genuinely still loading — they are real, so this is a legitimate loading-state fallback, not fake data).

- [ ] **Step 3: Fix the slug-sync effect to clear stale state on no-match**

Find the effect at line ~202:

```js
useEffect(() => {
  const list = dbWorks.length ? dbWorks : CASE_STUDIES;
  if (slug) {
    const found = list.find((w) => w.id === slug);
    if (found) setSelectedStudy(found);
  } else {
    setSelectedStudy(null);
  }
}, [slug, dbWorks]);
```

Change it to clear `selectedStudy` when the slug doesn't match anything in the current list:

```js
useEffect(() => {
  const list = dbWorks.length ? dbWorks : CASE_STUDIES;
  if (slug) {
    const found = list.find((w) => w.id === slug);
    setSelectedStudy(found ?? null);
  } else {
    setSelectedStudy(null);
  }
}, [slug, dbWorks]);
```

- [ ] **Step 4: Verify the fix**

Run: `grep -n "glenrich\|bookworm\|rebrand" src/app/pages/OurWorksPage.tsx`
Expected: no matches (all 3 fake entries removed).

Run: `grep -n "setSelectedStudy(found ?? null)" src/app/pages/OurWorksPage.tsx`
Expected: 1 match.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/OurWorksPage.tsx
git commit -m "fix: remove fabricated case studies and stale-state bug on Our Works page"
```

---

## Task 2: Remove fabricated articles and fake JSON-LD from Articles page

**Files:**

- Modify: `src/app/pages/ArticlesPage.tsx:35-171` (the `ARTICLES` constant), `:191-201` (slug-sync `useEffect`), `:1075` (`blogSchema.blogPost`)

**Background:** `ARTICLES` contains 6 entirely fabricated posts with zero overlap with the 26 real articles in the DB. Two bugs stem from this: (1) `blogSchema.blogPost` at line 1075 builds structured data from `ARTICLES` unconditionally — search engines see fake blog posts in JSON-LD regardless of API state; (2) the same missing-`else`-branch pattern as Task 1 means direct visits to any of the 6 fake article slugs render fabricated content (invented author bios, an uncited "4.5% lift in checkout conversion rates" stat) permanently. Full detail: `docs/content-audits/07-articles.md`.

- [ ] **Step 1: Read the current file to confirm line numbers haven't shifted**

Run: `grep -n "const ARTICLES\|blogPost:\|useEffect" src/app/pages/ArticlesPage.tsx | head -10`
Expected: shows `const ARTICLES: Article[] = [` at line 35, `blogPost: ARTICLES.map(...)` near line 1075, and the slug-sync effect near line 191.

- [ ] **Step 2: Delete the `ARTICLES` fallback array entirely**

Since there is no legitimate "real but not yet loaded" case here (unlike Our Works, none of the 6 `ARTICLES` entries match any real article), delete the entire `const ARTICLES: Article[] = [...]` block (lines 35-171). Replace every reference to `ARTICLES` in the file with an empty array fallback, e.g. wherever the code does `dbArticles.length > 0 ? dbArticles : ARTICLES`, change it to `dbArticles` directly (an empty array is the correct state while loading — the page should show a loading/empty state, not fake posts).

- [ ] **Step 3: Fix `blogSchema.blogPost` to use real data only**

Change line ~1075 from:

```js
blogPost: ARTICLES.map((art) => ({ ... }))
```

to build from the real, loaded article list (whatever variable now holds `dbArticles`), e.g.:

```js
blogPost: dbArticles.map((art) => ({ ... }))
```

(Keep the same mapping/shape inside — only the source array changes.)

- [ ] **Step 4: Fix the slug-sync effect to clear stale state on no-match**

Apply the same fix pattern as Task 1, Step 3, to the effect at line ~191: replace the bare `if (found) setSelectedArticle(found);` (or equivalent variable name — check the actual state setter in this file) with `setSelectedArticle(found ?? null);` so an unmatched slug clears state instead of leaving it stale.

- [ ] **Step 5: Verify the fix**

Run: `grep -n "const ARTICLES" src/app/pages/ArticlesPage.tsx`
Expected: no matches.

Run: `grep -n "blogPost: dbArticles" src/app/pages/ArticlesPage.tsx`
Expected: 1 match.

Run: `npx tsc --noEmit` (or the project's existing typecheck command — check `package.json` `scripts` for the exact name)
Expected: no new type errors introduced by removing `ARTICLES` (fix any now-unused-import or now-untyped-array errors that surface).

- [ ] **Step 6: Commit**

```bash
git add src/app/pages/ArticlesPage.tsx
git commit -m "fix: remove fabricated articles and fake blog schema data on Articles page"
```

---

## Task 3: Fix file uploads silently not being sent on the Start a Project form

**Files:**

- Modify: `src/app/pages/OnboardingPage.tsx:451-461` (`handleFileChange`), `:558-573` (`triggerEmailDispatch`)
- Modify: `src/app/lib/leads.ts:3-17` (`LeadPayload` type)
- Modify: `src/app/lib/useLeadSubmit.ts` (the fetch call)
- Check: `server/routes/public.ts` (or wherever `/api/contact` is handled) for how to receive file data

**Background:** `handleFileChange` stores only `{name, size}` per file in local state — the actual `File` object is discarded. `LeadPayload` has no file field. `triggerEmailDispatch` submits a plain JSON payload with no file reference. `useLeadSubmit.ts` does `fetch('/api/contact', { body: JSON.stringify(payload) })` — a JSON body can't carry binary file content even if a field existed. Net effect: a visitor who attaches a file believes it was sent (it's listed in the copyable summary text) but the file itself never leaves the browser. Full detail: `docs/content-audits/13-brief.md`.

This is the highest-risk task in this plan because it touches the request/response contract between frontend and backend. Read the current upload/submission flow fully before changing anything.

- [ ] **Step 1: Read the current upload and submission flow**

Run: `sed -n '440,580p' src/app/pages/OnboardingPage.tsx`

Confirm: does `handleFileChange` currently store the `File` object anywhere in `formData`, or only `{name, size}`? Read `src/app/lib/leads.ts` in full and `src/app/lib/useLeadSubmit.ts` in full. Check `server/routes/public.ts` for the `/api/contact` handler and whether it's set up to receive `multipart/form-data` at all (it likely isn't, since the current request is JSON).

- [ ] **Step 2: Decide the fix scope with the user before proceeding**

This bug has two possible fixes with very different scope:

- **(a) Minimal fix (recommended default):** Remove the upload UI's implication that files are sent — either remove the file-upload input entirely and replace it with copy directing users to email attachments separately, or clearly label it "we'll follow up by email for file attachments" so no false expectation is created. This requires no backend changes.
- **(b) Full fix:** Wire real file upload — change the form submission to `multipart/form-data`, add a file field to the backend endpoint, store/forward the uploaded files (e.g., to the same object storage the `media` table uses, based on `server/` conventions).

**STOP and confirm with the user which scope to implement before writing code** — (b) is a meaningfully larger change touching the backend contract and storage, not a pure bug fix.

- [ ] **Step 3a (if minimal fix chosen): Remove the false "file sent" implication**

In `src/app/pages/OnboardingPage.tsx`, find the file-upload UI block (around line 1512, `onChange={handleFileChange}`) and its surrounding copy. Remove any language implying the file will be transmitted (e.g., "attach files to speed up review"). Replace with copy stating files aren't sent through this form (e.g., "Have design files or documents? Email them to hello@zaynco.com after submitting — file uploads aren't supported in this form yet."). Remove the file input and `handleFileChange`/`formData.files` state if the upload UI is being cut entirely, or keep the input only as a "note filenames for your own reference" convenience with an explicit on-screen disclaimer if you keep it.

- [ ] **Step 3b (if full fix chosen): Wire real file transmission**

(Only do this step if the user explicitly chose scope (b) in Step 2.) Add a `files?: File[]` field handling to the payload construction, switch `useLeadSubmit.ts`'s fetch to `FormData` with the JSON fields appended alongside files, and update the `/api/contact` backend handler to parse `multipart/form-data` and persist uploaded files (follow the existing `media` table/upload pattern used elsewhere in `server/`, e.g. `server/routes/public.ts` or wherever media uploads are already handled — read that code first and match its pattern, don't invent a new upload mechanism).

- [ ] **Step 4: Verify the fix**

Run the dev server and manually test the Start a Project form's file-upload step: attach a file, complete the flow, and confirm the on-screen copy accurately reflects what actually happens to the file (either it's genuinely sent, per 3b, or the UI no longer implies it was, per 3a).

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/OnboardingPage.tsx src/app/lib/leads.ts src/app/lib/useLeadSubmit.ts
git commit -m "fix: stop implying uploaded files are sent when they are not transmitted"
```

---

## Task 4: Fix the `aria-required="true"` string leaking into user-facing validation alerts

**Files:**

- Modify: `src/app/pages/CareerPage.tsx:196`
- Modify: `src/app/pages/ContactPage.tsx:92`

**Background:** Both files have the identical bug: `alert('Please fill in all required aria-required="true" fields.')` — the literal accessibility-attribute string was pasted into the user-facing message instead of being removed. Any visitor who submits either form with a missing required field sees this broken text. Full detail: `docs/content-audits/09-career.md`, `docs/content-audits/10-contact.md`.

- [ ] **Step 1: Confirm both occurrences**

Run: `grep -n 'aria-required="true" fields' src/app/pages/CareerPage.tsx src/app/pages/ContactPage.tsx`
Expected: 1 match per file, at the lines cited above.

- [ ] **Step 2: Fix `CareerPage.tsx:196`**

Change:

```js
alert('Please fill in all required aria-required="true" fields.');
```

to:

```js
alert('Please fill in all required fields.');
```

- [ ] **Step 3: Fix `ContactPage.tsx:92`**

Apply the identical fix to the same string in this file.

- [ ] **Step 4: Verify the fix**

Run: `grep -rn 'aria-required="true" fields' src/`
Expected: no matches.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/CareerPage.tsx src/app/pages/ContactPage.tsx
git commit -m "fix: remove leaked aria-required attribute string from validation alert text"
```

---

## Task 5: Remove fabricated reviewer names from Contact page success screen

**Files:**

- Modify: `src/app/pages/ContactPage.tsx:273` (placeholder text), `:490` (success screen copy)

**Background:** The success screen tells every visitor "Zayn Rahman or Aurelija Vaitkutė will review the [brief]." Neither name appears in the CMS, the About page's real team, or any testimonial — and "Zayn Rahman" is character-for-character identical to the Full Name input's own placeholder text (`placeholder="Zayn Rahman"` at line 273), confirming this is unedited placeholder filler shown to real leads who just submitted their information. Full detail: `docs/content-audits/10-contact.md`.

- [ ] **Step 1: Confirm the current text**

Run: `sed -n '485,495p' src/app/pages/ContactPage.tsx`
Expected: shows the success-screen sentence naming "Zayn Rahman or Aurelija Vaitkutė."

- [ ] **Step 2: Replace with generic, honest copy**

Change the success screen sentence (around line 490) from naming specific unverified people to a generic, accurate statement, e.g.:

```
We've captured your brief. Our team will review it and get back to you soon.
```

Do not invent a new name, role, or specific timeframe not already established elsewhere in the CMS/audit (e.g., don't add "within 4 hours" unless that SLA is confirmed elsewhere — the audit found no confirmed SLA for this specific form).

- [ ] **Step 3: Verify the fix**

Run: `grep -n "Zayn Rahman\|Aurelija Vaitkutė" src/app/pages/ContactPage.tsx`
Expected: only the `placeholder="Zayn Rahman"` input placeholder remains (line 273) — that one is fine, it's a generic example name for an input field, not a claim about a real reviewer. No match for "Aurelija Vaitkutė" anywhere.

- [ ] **Step 4: Commit**

```bash
git add src/app/pages/ContactPage.tsx
git commit -m "fix: remove fabricated reviewer names from contact form success screen"
```

---

## Task 6: Fix the SEO title double-suffix bug

**Files:**

- Modify: `src/app/components/seo/SEO.tsx:35`

**Background:** `SEO.tsx` unconditionally appends `" | Zaynco"` to whatever `title` prop it receives, unless the caller explicitly passes `noSuffix`. Since most pages pass the DB's `seo_title` field directly as `title`, and many of those `seo_title` values already end in a brand suffix ("Zaynco Solutions", "Zaynco Digital Solutions", "Zaynco LLC"), the rendered `<title>` tag on 9+ pages shows a double brand suffix (e.g., "Web Development Services | Zaynco LLC | Zaynco"). Full detail: found and confirmed across `docs/content-audits/04-service-detail.md`, `05-products.md`, `06-our-works.md`, `07-articles.md`, `08-company-profile.md`, `09-career.md`, `10-contact.md`, `11-terms.md`, `12-privacy.md`, `13-brief.md`.

This is a single-line root-cause fix — do not touch every calling page individually.

- [ ] **Step 1: Read the current logic**

Run: `sed -n '1,50p' src/app/components/seo/SEO.tsx`
Confirm the exact current line: `const fullTitle = noSuffix ? title : \`${title} | ${SITE_NAME}\`;`at line 35, and`const SITE_NAME = 'Zaynco';` at line 3.

- [ ] **Step 2: Make the suffix conditional on whether the title already ends with the site name**

Change line 35 from:

```ts
const fullTitle = noSuffix ? title : `${title} | ${SITE_NAME}`;
```

to a version that also skips the suffix when the title already contains any brand-name form ending in "Zaynco" (to cover the "Zaynco Solutions" / "Zaynco Digital Solutions" / "Zaynco LLC" variants without hardcoding each one):

```ts
const alreadyBranded =
  /Zaynco/i.test(title) &&
  new RegExp(`${SITE_NAME}\\s*$`, 'i').test(title.trim()) === false &&
  /Zaynco(\s+(Solutions|Digital Solutions|LLC))?\s*$/i.test(title.trim());
const fullTitle = noSuffix || alreadyBranded ? title : `${title} | ${SITE_NAME}`;
```

(Simplify this regex if it's unwieldy — the requirement is: if `title` already ends in some recognizable "Zaynco..." brand string, don't append another `| Zaynco`. A simpler equivalent: `const alreadyBranded = /Zaynco(\s+(Solutions|Digital Solutions|LLC))?\s*$/i.test(title.trim());` — use this simpler form.)

- [ ] **Step 3: Verify the fix**

Run: `npx tsc --noEmit` (or project's typecheck script)
Expected: no new errors.

Manually spot-check: start the dev server, load `/products` (whose `seo_title` is "Pricing & Packages | Zaynco Solutions") and inspect the rendered `<title>` tag — it should read "Pricing & Packages | Zaynco Solutions" (no trailing " | Zaynco"), while a page whose `seo_title` does NOT already end in a brand name (check if any remaining page has a clean title) still gets the suffix appended correctly.

- [ ] **Step 4: Commit**

```bash
git add src/app/components/seo/SEO.tsx
git commit -m "fix: don't double-append brand suffix to page titles that already end in a brand name"
```

---

## Task 7: Wire Company Profile page's hero and CTA sections to the CMS

**Files:**

- Modify: `src/app/pages/CompanyProfilePage.tsx:160-179` (`PageHero` call), `:342-389` (CTA section)

**Background:** `CompanyProfilePage.tsx` fetches `/api/pages/profile` into `pageData` (line 123-129) and correctly binds `pageData?.portfolio`/`pageData?.clients` (with fallback arrays) — but the hero (`PageHero` title/subtitle) and the CTA section's headline/body/buttons are hardcoded literal JSX that never reads `pageData.hero`/`pageData.cta`, even though those keys exist in `content_json`. CMS edits to hero/CTA copy currently have zero effect on the live page. Full detail: `docs/content-audits/08-company-profile.md`.

- [ ] **Step 1: Read the current hero and CTA blocks**

Run: `sed -n '160,180p' src/app/pages/CompanyProfilePage.tsx` and `sed -n '342,389p' src/app/pages/CompanyProfilePage.tsx`

- [ ] **Step 2: Bind the hero to `pageData.hero`, keeping the current text as fallback**

Change the `PageHero` call's `title`/`subtitle` props to read from `pageData?.hero?.title`/`pageData?.hero?.subtitle` when present, falling back to the current hardcoded JSX/string when `pageData` hasn't loaded yet or the field is empty. Follow the same fallback pattern already used for `pageData?.portfolio?.items || PORTFOLIO_ITEMS` elsewhere in this same file (line 261) for consistency.

- [ ] **Step 3: Bind the CTA section to `pageData.cta`**

Change the CTA section's headline and body paragraph to read from `pageData?.cta?.headline`/`pageData?.cta?.body` (or whatever the actual `content_json.cta` key names are — run `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT JSON_PRETTY(content_json) FROM pages WHERE slug='profile';"` first to confirm exact key names), falling back to the current hardcoded copy.

- [ ] **Step 4: Verify the fix**

Run: `grep -n "pageData?.hero\|pageData?.cta" src/app/pages/CompanyProfilePage.tsx`
Expected: new matches for both.

Start the dev server, load `/profile`, and confirm the page still renders correctly with the current DB content (which should match the existing hardcoded fallback text, so no visible change is expected unless the DB content differs).

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/CompanyProfilePage.tsx
git commit -m "fix: bind Company Profile hero and CTA sections to CMS content_json instead of hardcoded text"
```

---

## Task 8: Wire Career page's hero and perks sections to the CMS

**Files:**

- Modify: `src/app/pages/CareerPage.tsx:252-271` (hero), `:99-120` (`PERKS` array usage)

**Background:** Same dead-binding pattern as Task 7. `CareerPage.tsx` fetches `pageData` but only ever reads it for SEO meta fields (confirmed: `pageData?.seo_title`, `pageData?.seo_desc`, etc. at lines 239-250 — no other `pageData` usage exists in the file). The hero and perks list are hardcoded; `content_json.roles` (also present in the DB) is entirely unused since job data comes from the `/api/jobs` endpoint instead. Full detail: `docs/content-audits/09-career.md`.

- [ ] **Step 1: Read the current hero and perks blocks**

Run: `sed -n '252,271p' src/app/pages/CareerPage.tsx` and `sed -n '99,120p' src/app/pages/CareerPage.tsx`

- [ ] **Step 2: Bind the hero to `pageData.hero`**

Run: `mysql -h 127.0.0.1 -u root zaynco_db -e "SELECT JSON_PRETTY(content_json) FROM pages WHERE slug='career';"` to confirm the exact key names inside `content_json` (established as `hero`, `perks`, `roles` from the audit — confirm field-level structure before binding). Change the `PageHero` title/subtitle to read from `pageData?.hero?.title`/`pageData?.hero?.subtitle`, falling back to current hardcoded text.

- [ ] **Step 3: Bind the perks list to `pageData.perks`**

Change wherever `PERKS` is used for rendering to read `pageData?.perks || PERKS` (matching the same fallback pattern used elsewhere in the codebase for list-type content).

- [ ] **Step 4: Leave `content_json.roles` as orphaned but flag it — do not wire it**

Per the audit, job data intentionally comes from the `jobs` table via `/api/jobs`, not from `pages.content_json.roles` — wiring `content_json.roles` would create two competing sources of truth for job listings. Do not bind this field; this is a content-governance decision (the `roles` key in `content_json` should likely be removed from the CMS schema in a later cleanup, not wired to render), not a code bug to fix here.

- [ ] **Step 5: Verify the fix**

Run: `grep -n "pageData?.hero\|pageData?.perks" src/app/pages/CareerPage.tsx`
Expected: new matches for both.

Start the dev server, load `/career`, confirm the page still renders correctly.

- [ ] **Step 6: Commit**

```bash
git add src/app/pages/CareerPage.tsx
git commit -m "fix: bind Career page hero and perks sections to CMS content_json instead of hardcoded text"
```

---

## Task 9: Fix Products page currency mismatch and invalid schema price

**Files:**

- Modify: `src/app/pages/ProductsPage.tsx:144` (display currency), `:176-177` (JSON-LD schema)

**Background:** The page displays prices in Euros (`€${p.price.toLocaleString()}`, line 144) but the JSON-LD structured data hardcodes `priceCurrency: 'USD'` (line 176) — a mismatch that search engines and price-comparison tools will flag. Separately, for the 3 custom-quote products (`price === 0`, rendered as `"Custom Price"`), line 177's `p.priceFrom.replace(/[^0-9.]/g, '')` strips all non-numeric characters from the string `"Custom Price"`, producing an empty string — an invalid `price` field in the schema. Full detail: `docs/content-audits/05-products.md`.

- [ ] **Step 1: Read the current pricing/schema logic**

Run: `sed -n '135,185p' src/app/pages/ProductsPage.tsx`

- [ ] **Step 2: Fix the currency mismatch**

Change line 176 from:

```ts
priceCurrency: 'USD',
```

to:

```ts
priceCurrency: 'EUR',
```

(matching the display currency at line 144 — confirm with the user/business that EUR is in fact correct before shipping, per the audit's note that this needs `[Business]` sign-off; the code fix itself is straightforward once the correct currency is confirmed.)

- [ ] **Step 3: Fix the empty-price schema for custom-quote products**

Change the schema construction so that when `p.price === 0` (custom-quote products), the schema either omits the `price` field entirely or uses [Google's recommended pattern for "price on request"](https://schema.org/priceSpecification) instead of emitting an empty string. A minimal correct fix:

```ts
...(p.price > 0 ? { price: p.price.toString(), priceCurrency: 'EUR' } : {}),
```

placed where the current `price`/`priceCurrency` fields are set, so custom-quote products simply don't claim a numeric price in structured data.

- [ ] **Step 4: Verify the fix**

Run: `grep -n "priceCurrency" src/app/pages/ProductsPage.tsx`
Expected: shows `'EUR'`, not `'USD'`.

Start the dev server, load `/products`, view page source, and confirm the JSON-LD `offers` array no longer contains an empty `price` string for the 3 custom-quote products.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/ProductsPage.tsx
git commit -m "fix: correct currency mismatch and invalid empty price in Products page schema"
```

---

## Task 10: Fix hardcoded brand name in Service Detail page's JSON-LD schema

**Files:**

- Modify: `src/app/pages/ServiceDetailPage.tsx:123`

**Background:** The template's JSON-LD schema hardcodes `provider.name: 'Zaynco Solutions'` (line 123) — one of the confirmed brand-name variants. Since this is compiled into the component (not sourced from any DB field), no CMS edit can fix it; it must be changed in code. Full detail: `docs/content-audits/04-service-detail.md`.

- [ ] **Step 1: Confirm the current value**

Run: `grep -n "name: 'Zaynco Solutions'" src/app/pages/ServiceDetailPage.tsx`
Expected: 1 match at line 123.

- [ ] **Step 2: Change to the canonical brand name**

Change:

```ts
name: 'Zaynco Solutions',
```

to:

```ts
name: 'Zaynco',
```

(This assumes "Zaynco" is the confirmed canonical form per the About page audit's established ground truth. If the business has a different registered legal entity name they want used in schema specifically, confirm before changing — this is a `[Business]`-tagged decision per the audit, but the code mechanism for applying whichever name is chosen is this one line.)

- [ ] **Step 3: Verify the fix**

Run: `grep -n "Zaynco Solutions\|Zaynco LLC\|Zaynco Digital Solutions" src/app/pages/ServiceDetailPage.tsx`
Expected: no matches remain.

- [ ] **Step 4: Commit**

```bash
git add src/app/pages/ServiceDetailPage.tsx
git commit -m "fix: use canonical brand name in Service Detail page schema instead of a variant"
```

---

## Task 11: Fix Contact page's hardcoded consent flag

**Files:**

- Modify: `src/app/pages/ContactPage.tsx` (submit payload construction, `consent: true`)

**Background:** The submit payload hardcodes `consent: true` with no visible consent checkbox in the form UI — meaning the system silently claims explicit user consent that was never given. This carries real compliance exposure (the Privacy Policy this page's data feeds into makes claims about consent-based data handling). Full detail: `docs/content-audits/10-contact.md`.

- [ ] **Step 1: Read the current form fields and submit payload**

Run: `grep -n "consent" src/app/pages/ContactPage.tsx`

- [ ] **Step 2: Add a real consent checkbox to the form**

Add a checkbox input to the form (near the other required fields) with label text referencing the Privacy Policy, e.g.:

```jsx
<label>
  <input
    type="checkbox"
    required
    checked={consentChecked}
    onChange={(e) => setConsentChecked(e.target.checked)}
  />
  I agree to Zaynco's <Link to="/privacy">Privacy Policy</Link> and consent to being contacted about
  my inquiry.
</label>
```

Add the corresponding `const [consentChecked, setConsentChecked] = useState(false);` state.

- [ ] **Step 3: Wire the real checkbox state into the submit payload**

Change the payload construction from the hardcoded `consent: true` to `consent: consentChecked`, and add client-side validation so the form can't submit unless `consentChecked` is `true` (matching the pattern used for other required fields in this same form).

- [ ] **Step 4: Verify the fix**

Run: `grep -n "consent:" src/app/pages/ContactPage.tsx`
Expected: shows `consent: consentChecked`, not `consent: true`.

Start the dev server, load `/contact`, confirm the checkbox renders, and confirm the form cannot be submitted without checking it.

- [ ] **Step 5: Commit**

```bash
git add src/app/pages/ContactPage.tsx
git commit -m "fix: add real consent checkbox instead of hardcoding consent as always given"
```

---

## Task 12: Wire Start a Project (Brief) page's dead SEO props and fix mismatched title/og:title suffixes

**Files:**

- Modify: `src/app/pages/OnboardingPage.tsx:605-620` (`<SEO>` call)

**Background:** The `<SEO>` call passes `title, description, schema, canonicalUrl, ogTitle` but never `ogDescription` or `ogImageAlt` — so the DB's `og_desc`/`og_image_alt` fields are fetched but never reach the rendered page at all (not just bad text — genuinely dead code, a step beyond the placeholder-text bug found elsewhere). Separately, because `ogTitle` is correctly wired to the DB's `og_title` field but the plain `title` prop isn't adjusted for the same double-suffix issue fixed in Task 6, `<title>` and `<meta property="og:title">` can show two different brand suffixes on the same page load (this should self-resolve once Task 6 lands, but verify). Full detail: `docs/content-audits/13-brief.md`.

**Depends on:** Task 6 (do this task after Task 6 is committed, so the title-suffix fix is already in place when verifying this task).

- [ ] **Step 1: Read the current `<SEO>` call**

Run: `sed -n '600,625p' src/app/pages/OnboardingPage.tsx`

- [ ] **Step 2: Add the missing `ogDescription` and `ogImageAlt` props**

Change the `<SEO>` call to also pass:

```jsx
ogDescription={pageData?.og_desc}
ogImageAlt={pageData?.og_image_alt}
```

(matching the prop names already used correctly in `CompanyProfilePage.tsx`/`CareerPage.tsx` for the same `<SEO>` component, confirmed at lines 155-157 and 247-249 respectively of those files.)

- [ ] **Step 3: Verify the fix**

Run: `grep -n "ogDescription\|ogImageAlt" src/app/pages/OnboardingPage.tsx`
Expected: new matches for both props inside the `<SEO>` call.

Start the dev server, load `/brief`, view page source, and confirm `<meta property="og:description">` and the image alt meta tag now reflect the DB's `og_desc`/`og_image_alt` values instead of being absent. Also confirm (after Task 6 has landed) that `<title>` and `<meta property="og:title">` now show consistent brand suffixing.

- [ ] **Step 4: Commit**

```bash
git add src/app/pages/OnboardingPage.tsx
git commit -m "fix: pass og_desc and og_image_alt from CMS to SEO component on Start a Project page"
```

---

## Out of Scope (tracked separately)

- **Applying the audit's rewritten page copy to the CMS/DB** — a separate follow-up plan, per the original audit plan's "Out of Scope" note.
- **Terms/Privacy DB-vs-live content reconciliation** (`docs/content-audits/11-terms.md` items 1-6, `docs/content-audits/12-privacy.md` items) — these require legal sign-off on which version (DB or hardcoded live text) is authoritative before any code change; not a pure bug fix like the tasks above. Track as a `[Legal]`-gated follow-up.
- **Company Profile's oversized fallback arrays** (`PORTFOLIO_ITEMS`: 12, `CLIENTS`: 33 vs. 3 real DB items each) and its silently-swallowed fetch error (`.catch(console.error)`, no error state) — lower severity than the tasks above (no fake content currently renders since the DB fetch is presumably succeeding in production); worth a follow-up task to trim the fallback arrays to match real content size and add a visible error state, but not urgent enough to block this plan.
- **Full brand-name standardization across all `seo_title`/`og_title`/DB fields** — this is primarily a data change (updating `pages`/`services`/`works`/`articles`/`jobs` table rows), not a code fix, and depends on a `[Business]` decision on the canonical legal entity name. Track separately.
