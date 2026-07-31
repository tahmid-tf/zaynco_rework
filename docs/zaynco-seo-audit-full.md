# SEO Audit — zaynco.com
**Audit type:** Full site audit · **Date:** July 2026 · **Competitors benchmarked:** Notionhive, Riseup Labs, Brain Station 23

---

## Executive Summary

Zaynco has done the hard, slow work most competitors skip — a 21-article topical authority content cluster (Digital Transformation, Industrial IoT, AI & Automation, Digital Product Passport), a genuinely differentiated niche (DPP compliance is nearly uncontested in the Bangladesh market), and a coherent two-division brand architecture. That content and positioning foundation is a real strength none of the three benchmarked competitors currently match in depth.

But this audit's overall assessment is **critical issues present**, not "needs work" — because none of that content investment is currently reaching search engines or AI assistants at full strength. The site is client-side rendered (confirmed by direct fetch: the raw HTML response contains only `<head>` metadata, no body content), meaning AI crawlers that don't execute JavaScript — GPTBot, ClaudeBot, PerplexityBot — see an empty page regardless of what's actually built. Google's own index still serves cached pages from the pre-rebrand site. And cross-platform business information (LinkedIn specifically) still describes the old "SysOps & DevOps Consultancy" identity, undermining the consistency signal that both traditional and AI search weight.

**Top 3 priorities, in order:**
1. Fix the rendering issue (SSR/prerendering) — nothing else in this audit reaches full value until this ships.
2. Close the old-site migration loop — redirects, reindexing, cross-platform description consistency.
3. Build comparison/decision content in the technical stack niche (Laravel vs WordPress, aaPanel vs cPanel) where Zaynco has genuine expertise and zero current competitor coverage.

---

## Keyword Opportunity Table

| Keyword | Est. Difficulty | Opportunity Score | Current Ranking | Intent | Recommended Content Type |
|---|---|---|---|---|---|
| Digital Product Passport Bangladesh | Low | **High** | Not ranking (new content) | Informational | Pillar guide (already written — needs indexing) |
| DPP compliance Bangladesh | Low | **High** | Not ranking | Commercial | Supporting article (already written) |
| aaPanel vs cPanel | Low | **High** | Not ranking | Comparison | New comparison page (see AEO plan) |
| Industrial IoT Bangladesh | Low-Medium | **High** | Not ranking | Commercial | Pillar guide (already written) |
| full-stack digital agency Bangladesh | Medium-High | Medium | Unknown — old site cached | Commercial | Homepage/About optimization |
| web development company Dhaka | High | Medium | Unknown — contested by Clutch-listed competitors | Commercial | Service page + GBP |
| Laravel vs WordPress enterprise | Low-Medium | **High** | Not ranking | Comparison | New comparison page (see AEO plan) |
| digital transformation roadmap manufacturing | Low | High | Not ranking | Informational | Pillar guide (already written) |
| SCADA vs PLC | Low | Medium | Not ranking | Informational | Supporting article (already written) |
| IoT automation Bangladesh | Medium | High | Unknown | Commercial | Industrial IoT division page |
| predictive maintenance vs preventive maintenance | Low | Medium | Not ranking | Informational | Supporting article (already written) |
| AI integration for legacy systems | Medium | **High** | Not ranking | Commercial | New content (flagged in AEO plan, not yet written) |
| ERP vs custom software | Medium | Medium | Not ranking | Comparison | Supporting article (already written) |
| best web development company in Bangladesh | High | Low-Medium | Unknown — highly contested (Clutch, DesignRush, GoodFirms all rank multiple competitors) | Commercial | Local SEO article (already written) — needs stronger differentiation |
| MQTT industrial automation | Low | Medium | Not ranking | Informational | Supporting article (already written) |
| website cost Bangladesh | Medium | Medium | Not ranking | Commercial | Local SEO article (already written) — flagged earlier as needing real pricing data |
| AI-powered customer support best practices | Medium | Medium | Not ranking | Informational | Supporting article (already written) |
| how to reduce operational costs automation | Medium | Medium | Not ranking | Informational | Supporting article (already written) |
| aaPanel enterprise security | Low | **High** | Not ranking | Technical/informational | New content (flagged in AEO plan, not yet written) |
| server hardening checklist | Medium | Medium | Not ranking | Technical/informational | New content (flagged in AEO plan, not yet written) |
| smart factory energy savings | Low-Medium | Medium | Not ranking | Informational | Supporting article (already written) |
| IoT sustainability SDG | Low | Medium | Not ranking | Informational | Supporting article (already written) |
| VPS hosting cost enterprise | Medium | Medium | Not ranking | Commercial | New content (flagged in AEO plan) |
| custom Laravel development Bangladesh | Medium-High | Medium | Unknown — contested by Notionhive, Golden Info Systems | Commercial | Service page optimization |
| industrial automation solutions Bangladesh | Low-Medium | High | Not ranking | Commercial | Local SEO article (already written) |

**Note on "Current Ranking = Unknown" entries:** these reflect keywords where Zaynco's actual search position can't be determined without a connected SEO tool (Ahrefs, Semrush) or Search Console query data — this audit was conducted via web search and direct site inspection, not a connected ranking tool. Recommend re-running this section once Search Console has accumulated a few weeks of post-relaunch query data.

**The pattern worth noticing:** nearly every "High" opportunity score keyword above already has a written article behind it. This is not a content gap problem — it's a distribution and indexation problem. Contrast this with the three "New content" rows (AI integration for legacy systems, aaPanel enterprise security, server hardening checklist) — these are genuine gaps flagged in the earlier AEO strategy work but not yet written.

---

## On-Page Issues Table

| Page | Issue | Severity | Recommended Fix |
|---|---|---|---|
| All pages | Content not present in raw HTML response — client-side rendered only | **Critical** | SSR/prerendering migration (React Router 8 Framework Mode — full plan already delivered) |
| All pages | Google index still serves pre-rebrand cached pages (`/portfolio/`, `/services/bulk-sms-and-emails/`) | **Critical** | 301 redirect mapping from old URLs to new equivalents + sitemap resubmission |
| Homepage | Title tag and OG metadata confirmed present and well-written ("Zaynco Solutions — Full-Stack Digital Agency & Software Engineering") | Pass | No action — this is correctly implemented |
| Homepage | Meta description confirmed present, appropriately concise | Pass | No action |
| All Insights articles | FAQ content written but schema markup not confirmed implemented | High | Add `FAQPage` JSON-LD to all 21 existing articles |
| All Insights articles | `Article` schema not confirmed implemented | High | Add `Article` schema site-wide across the content cluster |
| Services page | Individual service anchor links (`#web-development`, etc.) referenced in llms.txt not verified to exist on the live page | Medium | Confirm anchor IDs exist, or simplify links to avoid broken fragments |
| /works (Case Studies) | Page name itself flagged in earlier review as a non-native English collocation ("Our Works") | Low | Rename to "Work" per earlier naming guidance, already recommended |
| All pages | Internal cross-links between the 21-article content cluster used `#` placeholder anchors in draft form | High | Verify these were converted to real URLs at publish time — unverified from outside |
| Homepage hero | Confirmed resolved in earlier session: rotating headline collocation issue ("We Architect Data You Can Trust") | Pass | Already rewritten — verify the fix shipped to production |

---

## Content Gap Recommendations

| Topic/Keyword | Why It Matters | Recommended Format | Priority | Estimated Effort |
|---|---|---|---|---|
| aaPanel vs cPanel vs Plesk vs CyberPanel | Near-zero competitor coverage of aaPanel specifically; direct match to Zaynco's actual server management stack | Comparison page, atomic structure (full spec already delivered) | **High** | Moderate (half day) |
| Laravel vs WordPress for Enterprise | Matches real seed+modifier search combination; comparison format favored by AI engines | Comparison page | **High** | Moderate (half day) |
| AI Integration Readiness Checklist for B2B | Checklist format matches documented AI-engine extraction preference; captures due-diligence stage buyers | Checklist/atomic page | **High** | Moderate (half day) |
| Server hardening checklist | Genuine expertise area (VPS/Linux/aaPanel), zero current content | Technical guide | Medium | Moderate (half day) |
| Real client case studies with verifiable metrics | Every case study across the 21-article cluster and the 20 testimonials is currently an anonymized composite, not a real, permission-cleared client story — flagged repeatedly across this engagement as the largest remaining E-E-A-T gap | Case study pages with real, approved data | **High** | Substantial (requires client outreach, not just writing) |
| Real website pricing (replacing qualitative language) | "How Much Does a Website Cost in Bangladesh" article currently avoids real numbers — flagged as the weakest-converting piece in the cluster | Update existing article | High | Quick win (1-2 hours, if pricing data is provided) |
| Competitor-facing comparison content ("Zaynco vs [category], not vs named competitor") | None of the three benchmarked competitors (Notionhive, Riseup Labs, Brain Station 23) currently publish genuine technical comparison content — this is open ground | New pillar content | Medium | Substantial (multi-day) |
| Vilnius/EU-specific landing content | Currently no content specifically addressing why a European client would engage the Vilnius office versus Dhaka directly | Landing page | Medium | Moderate (half day) |

---

## Technical SEO Checklist

| Check | Status | Details |
|---|---|---|
| HTTPS enforced | Pass | Confirmed via direct fetch |
| Title tag present, unique, well-formed | Pass | Confirmed on homepage |
| Meta description present, appropriate length | Pass | Confirmed on homepage |
| Open Graph / Twitter Card metadata | Pass | Confirmed on homepage; not verified on interior pages |
| Content present in raw HTML (crawlability) | **Fail** | Confirmed critical finding — CSR only, no SSR/prerendering |
| XML sitemap present and submitted | Warning | Not directly verifiable (tool access restriction) — confirm submission status in Search Console directly |
| robots.txt allows major crawlers including AI bots | Warning | Not directly verifiable — confirm GPTBot/ClaudeBot/PerplexityBot aren't blocked |
| 301 redirects from old-site URLs | **Fail** | Confirmed old URLs still indexed with no evidence of redirect handling |
| Structured data (JSON-LD) — Organization/WebSite | Warning | Not confirmed implemented |
| Structured data — FAQPage on Insights articles | Warning | Content is FAQ-structured and ready; schema markup not confirmed |
| Core Web Vitals (LCP/INP/CLS) | **Fail** | Cannot currently meet "Good" thresholds while CSR-only; full remediation plan already delivered |
| Mobile responsiveness | Unknown | Not directly testable via this audit's tools — recommend manual device testing |
| Canonical tags | Unknown | Not directly verifiable |
| Broken links / redirect chains | Unknown | Requires a crawl tool not available in this audit; recommend Screaming Frog or similar |
| Business information consistency (NAP) across platforms | **Fail** | Confirmed LinkedIn still describes pre-rebrand identity — direct contradiction with current site positioning |

---

## Competitor Comparison Summary

| Dimension | Zaynco | Notionhive | Riseup Labs | Brain Station 23 | Winner |
|---|---|---|---|---|---|
| Content depth (topical authority) | 21+ in-depth articles across 5 clusters | Active blog, broad topic coverage (30+ listicle-style posts observed) | Limited long-form content observed | Enterprise case-study focused, less educational content | **Zaynco** |
| Niche differentiation | DPP compliance — near-zero competitor coverage | General full-stack positioning, no DPP angle | AI-first + IoT/automation positioning, no DPP angle | Enterprise/ISO-certified positioning, no DPP angle | **Zaynco** |
| Dual-division structure (digital + IoT) | Explicit two-division architecture | Digital only | Closest structural match — AI/automation/IoT/cloud combined | Digital + enterprise IT, no consumer IoT angle | Zaynco / Riseup Labs (tie) |
| Third-party review presence (Clutch/GoodFirms) | Not yet built out (per earlier AEO plan) | Established, reviewed | Established, reviewed (ISO-certified) | Established, extensively reviewed (largest firm) | **Competitors** |
| Technical crawlability (AI + search engine visibility) | **Currently failing** — CSR only | Unknown, not audited | Unknown, not audited | Unknown, not audited | Cannot determine — but this is Zaynco's most urgent fixable gap |
| Team/company scale signal | Small-to-mid, two offices (Dhaka + Vilnius) | Mid-size | Mid-size | Large (800+ team, ISO 27001, CMMI Level 3) | **Brain Station 23** |
| Publishing frequency | Established cluster, cadence going forward unconfirmed | Active, frequent (observed publishing roundup content regularly) | Not heavily content-driven | Not heavily content-driven | **Notionhive** |
| SERP/AI feature ownership potential | High potential (FAQ-rich content ready for schema), not yet realized | Unknown | Unknown | Unknown | Too early to call — depends on Zaynco executing the technical fixes in this audit |

**Read on this table:** Zaynco's content and positioning strategy is arguably stronger than all three competitors on paper — narrower, more differentiated, and more thorough. It loses on distribution (reviews, crawlability, publishing cadence) and scale (team size, established market presence) rather than substance. That's a genuinely more fixable problem than the reverse would be.

---

## Prioritized Action Plan

### Quick Wins (do this week)

- **Verify FAQ/Article schema status** on the 21 existing articles and add if missing — the content is already structured correctly for this; it's a markup task, not a writing task. *Expected impact: High. Effort: Moderate, not truly "quick" given 21 pages, but mechanical.*
- **Confirm `robots.txt` doesn't block AI crawlers** (GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot). *Impact: High. Effort: Quick win.*
- **Update LinkedIn company description** to match current full-stack positioning. *Impact: Medium (compounds over time). Effort: Quick win.*
- **Verify internal cross-links** in the content cluster were converted from `#` placeholders to real URLs. *Impact: Medium. Effort: Quick win if already done; moderate if not.*
- **Add real pricing data** to the "How Much Does a Website Cost" article, replacing the qualitative-only language. *Impact: Medium. Effort: Quick win, contingent on having the pricing data ready.*
- **Rename "Our Works" to "Work"** per earlier naming guidance. *Impact: Low. Effort: Quick win.*

### Strategic Investments (plan for this quarter)

- **SSR/prerendering migration (React Router 8 Framework Mode)** — the single highest-impact item in this entire audit; full technical prompt already delivered. *Impact: Critical/Highest. Effort: Substantial. Dependency: Vite 6→7 upgrade first.*
- **301 redirect mapping and sitemap resubmission** to resolve the old-site cached-index issue. *Impact: High. Effort: Moderate. Dependency: none — can run in parallel with SSR work.*
- **Build the three flagged comparison/checklist pages** (aaPanel vs cPanel, Laravel vs WordPress, AI Integration Readiness Checklist) — full atomic-structure spec already delivered for one. *Impact: High. Effort: Moderate per page, substantial in aggregate.*
- **Replace anonymized composite case studies with real, client-approved stories**, starting with the strongest 3-4 relationships. *Impact: High (this is the single largest remaining trust/E-E-A-T gap across the whole site). Effort: Substantial — requires client coordination, not just writing.*
- **Build out Clutch and GoodFirms profiles** with real client reviews, matching what all three competitors already have. *Impact: High. Effort: Substantial, ongoing.*
- **Establish a genuine publishing cadence** going forward — Notionhive's advantage here is consistency, not superior content quality. *Impact: Medium-High, compounds over time. Effort: Ongoing, not a one-time project.*

---

## Follow-Up

Would you like me to:
- Draft the actual `Article` and `FAQPage` JSON-LD schema for the 21 existing articles, ready to paste into the CMS?
- Build the aaPanel vs cPanel and Laravel vs WordPress comparison pages in full (the atomic structure spec already exists for one — I can write both completely)?
- Run a deeper technical crawl once Search Console data is available, to replace the "Unknown" rows in the Technical SEO Checklist with confirmed data?
- Draft outreach messaging for requesting real case study permission from your strongest 3-4 clients?
