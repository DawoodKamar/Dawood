# squirro.com conversion work: Wayback Machine evidence

Compiled 2026-12-11 from Internet Archive captures (CDX API plus raw `id_` HTML) and the live site on that date. Every row cites a capture. A date range such as "2024-06-20 → 2024-06-25" means the last capture without the change, then the first capture with it. The change happened somewhere in that window.

Scope: homepage `/`, `/book-a-demo`, `/contact`, `/pricing`, `/agent-demo-center`, `/demo-center` (live only, never archived), the archived HubSpot form definitions, and the landing pages linked from homepage CTAs. Covers 2023-12 to 2026-12, 47 homepage captures, 20 demo-page captures and 8 contact-page captures read.

Conversion milestones he reported, for alignment: 0.6% (Q2 2024), 2.4% (Q1 2025), 5.1% (Q3 2025). He started in May 2024.

---

## 0. Baseline (Dec 2023 to April 2024, before May 2024)

| What | Evidence |
|---|---|
| Two competing header CTAs: "Start for Free" (self-serve trial at start.squirro.com) and "Get a Demo". The hero also had a "Start Free Trial" link. | https://web.archive.org/web/20240301025240/https://squirro.com/ |
| Pricing link in the main nav (3 links to `/pricing`). | same |
| Thin promo strap under the nav ("New - Discover Squirro's RAG Tech Combined with Mixtral-8x7B-Instruct"). So promo bars existed before May 2024. | same |
| A chat bubble shows bottom right in the replayed page. | same (screenshot `home-2024-03.png`) |
| `/book-a-demo` used the full site nav (Solutions, Platform, Pricing, Knowledge Hub, About Us, plus "Start for Free" and "Get a Demo" in the header), had 432 words of copy ("Book a 30-minute demo…"), and offered "Start for Free" and "Get a Demo" again at the bottom. Demo form `76606cc2`; its field definition was not archived. A newsletter form also sat on the page. | https://web.archive.org/web/20240307182539/https://squirro.com/book-a-demo |
| April 2024 (still before May): header CTA renamed "Get a Demo" → "Book a Demo", H1 "Where Data Finds Purpose". This change predates him. | https://web.archive.org/web/20240416110825/https://squirro.com/ |

---

## 1. Dated timeline of visible changes (May 2024 onward)

| # | Window (captures) | Page | What changed | Lever | Archive URL (first capture showing it) |
|---|---|---|---|---|---|
| 1 | 2024-04-16 → 2024-05-02 | Sitewide header | New full-width **announcement bar above the nav** replaced the in-page strap. First message was a case study: "…Generative Employee Agents empower 900 Client Advisors… Read Our Case Study". From then on it rotated roughly monthly (see table 1a). | promotion | https://web.archive.org/web/20240502035513/https://squirro.com/ |
| 2 | 2024-03-07 → 2024-06-15 (no captures in between) | `/book-a-demo` | Rebuilt as a **nav-less landing page**: main menu removed (logo plus "Swiss Engineered Precision Guaranteed" only), H1 "Experience Squirro", 3 benefit bullets, "Trusted by Industry Leaders" logos, 3 named customer testimonials (Standard Chartered, Bertelsmann Foundation, Bank of England), closing CTA "Book a Free Demo". New form `365481c9` placed beside the copy, above the fold. Copy went from 432 to 319 words. | layout, social proof, form | https://web.archive.org/web/20240615001842/https://squirro.com/book-a-demo |
| 3 | 2024-06-13 → 2024-06-15 | Homepage nav | **Pricing link removed** from the nav (3 links → 0). `/pricing` itself returned 301 from 2024-04-05, and the last capture is 2024-05-24. | layout (fewer exits) | https://web.archive.org/web/20240615021124/https://squirro.com/ |
| 4 | 2024-06-20 → 2024-06-25 | Homepage | **"Start for Free" trial CTA and the newsletter form removed.** "Book a Demo" became the only conversion CTA on the page. | CTA (single goal) | https://web.archive.org/web/20240625123121/https://squirro.com/ |
| 5 | 2024-08-05 → 2024-08-07 | Homepage | New hero H1 "Enterprise-Ready Generative AI for Automation / Insights / Search" (rotating word). First Gartner promo on the page (Market Guide for Conversational AI). | messaging, social proof (analyst) | https://web.archive.org/web/20240807045009/https://squirro.com/ |
| 6 | 2024-08-12 → 2024-09-05 | Homepage | **Full redesign**: H1 "More than Enterprise Search / Conversational AI / Workflow Automation" (typed rotation). "Talk to an Expert" and "Get Started Now" open a **modal demo form on the homepage** (`#demo`, form `365481c9`), so visitors no longer have to leave the page. Gartner report download CTA added. Page shrank from ~1,650 to 1,241 words. | layout, form placement, CTA | https://web.archive.org/web/20240905154445/https://squirro.com/ |
| 7 | 2024-10-02 → 2024-11-01 | Homepage hero | Hero CTA pair became "Explore Our Platform" + "Book a Demo". | CTA | https://web.archive.org/web/20241101155551/https://squirro.com/ |
| 8 | 2024-12-02 (single capture) | Homepage hero | Seasonal promo pill above the H1, "24 Ways Squirro Can Transform Your Organisation", matching the bar's "Open Today's Insight!" advent campaign. Gone by 2025-02-13. | promotion, campaign | https://web.archive.org/web/20241202194055/https://squirro.com/ |
| 9 | 2025-03-01 → 2025-03-19 | Homepage | New H1 "The Enterprise GenAI Platform That's **Proven, Not Just Promised**". Homepage modal form removed. CTAs now "Get Started with Squirro" → `/book-a-demo`. Gated industry white papers (Finance, Manufacturing, AI Readiness, Build vs. Buy) added as mid-funnel offers. | messaging, CTA, content offers | https://web.archive.org/web/20250319202257/https://squirro.com/ |
| 10 | 2025-03-19 → 2025-04-06 | Homepage | New section "**Backed by Analysts, Trusted by Customers**" (testimonials plus analyst quotes). | social proof | https://web.archive.org/web/20250406160233/https://squirro.com/ |
| 11 | 2025-04-06 → 2025-05-05 | Homepage bar → `/deterministic-ai-accuracy-demo` | First **interactive product tour**: a Guideflow embed with no form, promoted in the bar as "Cut time-to-revenue from months to days… Start tour!". | self-serve demo, promotion | https://web.archive.org/web/20250505072132/https://squirro.com/ and https://web.archive.org/web/20250514140721/https://squirro.com/deterministic-ai-accuracy-demo |
| 12 | 2025-03-15 → 2025-06-20 | `/book-a-demo` | **New form** `2a4c6c06` in HubSpot's newer form editor (the one that supports multi-step forms). Page copy cut from 356 to **110 words**, and the testimonial blocks below the form were removed. The form module's ID embeds a 2025-03-20 timestamp, so it was probably built then (an inference from the ID). | form, page length | https://web.archive.org/web/20250620124439/https://squirro.com/book-a-demo |
| 13 | 2025-08-13 → 2025-09-02 | Homepage | New H1 "**Turn Data Into Revenue**", eyebrow "The AI platform for regulated industries", hero video. **10 use-case cards each link to `/book-a-demo`**, taking demo links from 4 to 14. New "Gartner Analyst Recognitions" section. | messaging, CTA density, social proof | https://web.archive.org/web/20250902032511/https://squirro.com/ |
| 14 | 2025-09-02 → 2025-10-09 | Homepage | Use-case card links tagged `/book-a-demo?bv=<use-case>` (9 cards, e.g. `bv=medical`, `bv=public-sector`). The demo page HTML doesn't show what reads the tag, so it could be attribution or personalisation. | attribution or personalisation | https://web.archive.org/web/20251009024426/https://squirro.com/ |
| 15 | 2025-10-09 → 2025-11-13 | Homepage | Second CTA path added: "**Talk to a Deployment Engineer**" → `/contact`. | CTA | https://web.archive.org/web/20251113170321/https://squirro.com/ |
| 16 | 2025-07-12 → 2025-12-03 | `/book-a-demo` | New layout: H2 "**Realize Your ROI Faster**", 2 proof bullets ("Proven at Scale: trusted by central banks…", "Enterprise-Grade Security"), "Backed by Analysts, Trusted by Customers" block. New form module, whose ID embeds a 2025-09-03 timestamp (inference). | messaging (ROI), social proof | https://web.archive.org/web/20251203223700/https://squirro.com/book-a-demo |
| 17 | 2025-12-15 → 2026-02-03 | `/book-a-demo` | Page CSS now targets **two form steps** (`…-220` and `…-221`, the step IDs in form `2a4c6c06`). Today's live form is two steps (see section 3). This is the earliest archive evidence of the two-step form. | form steps | https://web.archive.org/web/20260203184018/https://squirro.com/book-a-demo |
| 18 | 2026-01-13 → 2026-02-22 | Homepage | **Three Guideflow interactive demos embedded on the homepage** (Incident Support, Due Diligence Support, Asset Management) under "Explore Agentic AI". Use-case card demo links removed (15 → 5). One "Book a Demo" button points to `/book-a-demo-0`, a cloned page that was never archived. | self-serve demo, possible test | https://web.archive.org/web/20260222115802/https://squirro.com/ |
| 19 | 2026-06-08 → 2026-07-17 | Homepage | H1 "**Build Your AI Foundation, One Agent at a Time.**", Agent Catalog launch (4 "Download the 2026 Catalog" offers, 14 agent pages), Guideflow embeds removed. | messaging, content offer | https://web.archive.org/web/20260717055708/https://squirro.com/ |
| 20 | 2026-07-24 → 2026-08-13 | Homepage → `/agent-demo-center` | 4 "**Try the Agents**" CTAs leading to an Agent Demo Center ("Don't Take Our Word for It. Try the Agents Yourself.") with no form. | self-serve demo | https://web.archive.org/web/20260813083348/https://squirro.com/ and https://web.archive.org/web/20260813190450/https://squirro.com/agent-demo-center |
| 21 | 2026-08-13 → 2026-11-22 | Homepage bar | "Hands-on demos of Squirro Neo, GraphRAG and our agents. **No sign-up, no sales call.** Try Them Now" → `/demo-center`. | self-serve demo, promotion | https://web.archive.org/web/20261122043200/https://squirro.com/ |
| 22 | 2026-11-22 → live 2026-12-11 (not yet archived) | Homepage, `/demo-center` | H1 "AI That Connects People, Knowledge, and Workflows." Primary hero CTA is now "**Explore the Demo Center**" and "Book a Demo" is secondary. Demo Center has 20+ guided tours (Neo, GraphRAG, Graphite, 14 agents) and no form. | self-serve demo, CTA hierarchy | live: https://squirro.com/ and https://squirro.com/demo-center (retrieved 2026-12-11) |
| 23 | 2024-04-16 → 2024-07-14, then 2026-01-13 → 2026-06-08 | `/contact` | H1 "We Would Love to Hear From You!" → "Contact Us" (and newsletter form removed), later → "Let's Talk." The form ID `1588875f` never changed. | messaging | https://web.archive.org/web/20240714095855/https://squirro.com/contact and https://web.archive.org/web/20260608211535/https://squirro.com/contact |

### 1a. Announcement-bar campaign rotation (on-site promotion)

These are the bar messages read from each homepage capture. A capture date shows the message was live on that day, not when it started.

| Capture | Message (abridged) | Links to |
|---|---|---|
| 2024-05-02, 06-13 | 900 Client Advisors case study | `/empowering-client-advisors-…` |
| 2024-06-20, 06-25 | AIFinTech100 award | `/news-and-events/…aifintech100` |
| 2024-07-04 to 07-17 | Synaptica acquisition | `/acquisition-synaptica` |
| 2024-08-05 to 08-12 | Webinar: GenAI in asset and wealth management | `/genai-for-asset-managers` |
| 2024-09-05 | Gartner Market Guide for Conversational AI, "Get Access Now!" | `/gartner-market-guide-…` |
| 2024-09-16, 10-02 | "Mastering AI Adoption" CEO e-book, "Download Now!" | `/mastering-ai-adoption` |
| 2024-09-26 | Webinar: financial risk (sits between two captures of the e-book bar) | `/master-financial-risk-…` |
| 2024-11-01 | GraphRAG webinar | `/maximize-genai-value-with-graphrag` |
| 2024-12-02 | "24 Ways Squirro Can Transform Your Organization" advent | `/24-ways-squirro-transforms-organizations` |
| 2025-02-13 to 03-01 | AI Readiness webinar ("75% of AI projects fail") | `/webinar-assess-your-ai-readiness` |
| 2025-03-19 | Scale GenAI webinar | `/webinar-scaling-genai-for-maximum-impact` |
| 2025-04-06 | Gartner report: 3 business cases of GenAI value | `/the-3-business-cases-of-generative-ai-value` |
| 2025-05-05 | Interactive tour, "Start tour!" | `/deterministic-ai-accuracy-demo` |
| 2025-06-03, 07-09 | Gartner Innovation Guide: Emerging Leader | `/gartner-emerging-market-quadrant-2025` |
| 2025-08-02, 09-02 | Gartner Market Guide, GenAI in Banking | `/gartner-2025-genai-platform-bfsi` |
| 2025-08-13 | "AI Without Compromise" webinar | `/webinar-unlocking-enterprise-ai-…` |
| 2025-10-09, 11-13 | Gartner Market Guide, Enterprise AI Search | `/gartner-report` |
| 2025-12-01, 2026-01-13, 04-08, 06-08 | Auditable agentic AI blueprint | `/automating-business-workflows-…` |
| 2026-02-22 | Webinar: agentic workflows and knowledge graphs | `/webinar-structuring-agentic-workflows-…` |
| 2026-07-17 to 08-13 | "Land small, prove fast, expand", Agent Catalog | `/agent-catalog-guide` |
| 2026-11-22 | "No sign-up, no sales call", Demo Center | `/demo-center` |
| live 2026-12-11 | Same Demo Center message, "Explore the Demo Center" | `/demo-center` |

All rows are on `https://web.archive.org/web/<capture>/https://squirro.com/` (full timestamps: 20240502035513, 20240620081946, 20240704164654, 20240805150236, 20240905154445, 20240916162029, 20240926130808, 20241101155551, 20241202194055, 20250213174104, 20250319202257, 20250406160233, 20250505072132, 20250603024133, 20250802165905, 20250813004846, 20251009024426, 20251201121000, 20260222115802, 20260717055708, 20261122043200).

---

## 2. Before/after screenshot pairs

All are 1440×900, saved in this folder. Archive shots come from Wayback replay, with the cookie banner removed. Where the archive did not keep the form embed, the shot says so.

| # | Before | After | Caption |
|---|---|---|---|
| A | `home-2024-03.png` (2024-03-01) | `home-2024-05.png` (2024-05-02) | Two competing header CTAs ("Start for Free" + "Get a Demo") became one "Book a Demo", and a campaign bar now sits above the nav. |
| B | `demo-2024-03.png` (2024-03-07) | `demo-2025-03.png` (2025-03-15) | A demo page with full nav and a long text pitch became a nav-less landing page with the form above the fold. The 2024-03 form panel is empty because its definition wasn't archived. |
| C | `home-2024-05.png` (2024-05-02) | `home-2024-12.png` (2024-12-02) | The product-screenshot hero was replaced by the Sept 2024 redesign: rotating headline, campaign pill, "Explore Our Platform" + "Book a Demo". |
| D | `home-2024-12-modal-demo-form.png` (2024-12-02) | `demo-2026-12-live.png` (live 2026-12-11) | An 8-required-field, one-step demo form (modal on the homepage) became step 1 of 2, which shows one Email field and "Proceed to Schedule". |
| E | `demo-2025-03.png` (2025-03-15) | `demo-2025-06.png` (2025-06-20) | Demo page copy went from 356 to 110 words and the form was rebuilt in HubSpot's newer editor. The archive didn't keep the new form (marked in the shot). |
| F | `home-2025-09.png` (2025-09-02) | `home-2026-08.png` (2026-08-13) → `home-2026-12-live.png` + `democenter-2026-12-live.png` | "Turn Data Into Revenue" with demo-request CTAs gave way to a homepage led by try-it-yourself demos: Agent Catalog, then "Explore the Demo Center" as the primary CTA, ungated. |

---

## 3. Form evidence

| Period | Where | Form | Visible fields | Steps | Source |
|---|---|---|---|---|---|
| Dec 2023 – Mar 2024 | `/book-a-demo` | `76606cc2` | **Unknown**: definition not archived, and the form has since been deleted (the live endpoint returns "resource not found") | 1 (classic embed) | https://web.archive.org/web/20240307182539/https://squirro.com/book-a-demo |
| Jun 2024 – Mar 2025 | `/book-a-demo`; also as the homepage modal Sep 2024 – Mar 2025 | `365481c9` | **8, all required**: first name, last name, email, phone, company, country, "What Date Works Best" (date picker), "How did you hear about us?". Plus an optional marketing-consent checkbox. | **1** | Definition captured 2024-12-06: https://web.archive.org/web/20241206145318/https://hubspot-forms-static-embed-eu1.s3.amazonaws.com/prod/139651395/365481c9-3b69-4281-abdb-d909779aa972.json.gz ; rendered in `home-2024-12-modal-demo-form.png` and `demo-2025-03.png` |
| (date unknown) | same form, current definition | `365481c9` | 7 required: the date picker and "How did you hear" were dropped, job title added. The edit came after 2024-12-06; the archive can't date it. | 1 | live `squirro.com/_hcms/forms/embed/v3/form/139651395/365481c9-…/json` (retrieved 2026-12-11) |
| Jun 2025 → | `/book-a-demo` | `2a4c6c06` (new editor) | Not archived for 2025 | Not archived for 2025 | https://web.archive.org/web/20250620124439/https://squirro.com/book-a-demo |
| Two steps visible from Feb 2026 (window 2025-12-15 → 2026-02-03) | `/book-a-demo` | `2a4c6c06` | — | **2** (step CSS for both steps appears) | https://web.archive.org/web/20260203184018/https://squirro.com/book-a-demo |
| Live 2026-12-11 | `/book-a-demo` | `2a4c6c06`, last updated 2026-02-24 | **Step 1 renders 1 field (Email)** + "Proceed to Schedule". The stored definition also lists first and last name on step 1, but they did not render in a fresh browser session. **Step 2/2**: phone, company, job title, country, "How did you hear about us?" (all required) + consent + reCAPTCHA. Total: 6 to 8 fields, split 1–3 / 5. | **2** | live https://squirro.com/book-a-demo (screenshot `demo-2026-12-live.png`) |
| Dec 2023 → live | `/contact` | `1588875f` (never changed) | Historic count unknown (not archived). Current: 10 required, including message and contact reason. | 1 | https://web.archive.org/web/20231209172924/https://squirro.com/contact ; live definition retrieved 2026-12-11 |

Summary: the archive proves a **single-step 8-required-field demo form (June 2024 to at least March 2025)** and a **two-step form whose first step shows only Email (styled for two steps by Feb 2026, live today)**. It cannot show whether `2a4c6c06` was already two-step when it launched in June 2025. If his "two-step vs one long form" test ran in mid-2025, that window is not preserved.

Also visible: from Sept 2024 to March 2025 the demo form opened **in a modal on the homepage**, so visitors could convert without changing page (row 6). From June 2024 the demo page had **no navigation** (row 2).

---

## 4. Claimed changes NOT visible in the archive (for him to confirm or supply)

1. **A/B tests.** Wayback stores one variant per capture, and no capture pair shows two variants of the same page side by side. Weak signals only: (a) the bar flipped "Mastering AI Adoption" → "Financial risk webinar" → "Mastering AI Adoption" between 2024-09-16 and 2024-10-02; (b) a cloned demo page `/book-a-demo-0` was linked from one homepage button in Feb 2026; (c) `?bv=` tags on use-case demo links (Oct 2025 – Jan 2026). For now this is his claim, not visible in the archive. He should supply test names, variants, dates and results.
2. **Two-step vs one long form, as a test.** The before (8 fields, 1 step) and the after (2 steps) are both visible. The head-to-head test and its result are not. When did `2a4c6c06` go two-step? Was it tested against `365481c9`?
3. **Why `365481c9` lost the date picker and "How did you hear"** (8 → 7 fields), and when.
4. **Baseline demo form `76606cc2` field count** (before June 2024). Not archived.
5. **Chat widget.** A chat bubble shows in the replayed 2024-03 and 2024-05 captures but not in the Dec 2024 one, and the HubSpot script loader disappears from the HTML between 2024-09-05 and 2024-09-16. Was chat removed deliberately?
6. **Pop-ups, exit-intent, scroll forms.** None visible in the archived HTML, but these usually load via JS and replay doesn't capture them.
7. **Personalisation or smart content** (e.g. what `?bv=` did, any industry-specific demo page). Not visible.
8. **Speed or performance work.** Nothing measurable from the archive (HTML weight swings too much with content changes).
9. **Campaign strategy beyond the bar** (paid landing pages, UTM-driven pages, email). The live form carries hidden `utm_*` fields, but no campaign landing pages were enumerated. Wildcard CDX queries kept hitting "Temporarily Offline".
10. **Self-serve trial removal rationale** (row 4, June 2024) and the Pricing removal (row 3). Visible, but were they tests or decisions?

---

## 5. Portfolio idea: "the experiments behind the 8×"

1. A horizontal timeline from May 2024 to Dec 2026, with the conversion line (0.6% → 2.4% → 5.1%) plotted on it and the 23 dated rows pinned as markers at their capture windows.
2. Scrubbing the timeline crossfades a framed screenshot pair (A–F) for the nearest change, with the capture date and archive link under it.
3. The markers fall into three phases: "Remove friction" (nav-less demo page, single CTA, Pricing and trial removed, modal form; 0.6 → 2.4), "Prove it" (proof headlines, analyst and testimonial blocks, use-case cards, shorter page, new form; 2.4 → 5.1), and "Let them try it" (two-step form, interactive tours, Demo Center).
4. A small form strip morphs 8 stacked fields into 1 field + "Proceed to Schedule" as the scrubber crosses Feb 2026, labelled with the field counts from section 3.
5. The bar messages run as a ticker under the timeline to show campaign cadence. Unverified claims (A/B results) appear as hollow markers until he supplies the data.

---

## Dawood's confirmations (11 Dec 2026)

- **All the changes listed above were made by him** ("All the changes above were done by me"). The April 2024 "Get a Demo" → "Book a Demo" rename predates his May 2024 start, so leave it out.
- **A/B testing was continuous and covered everything.** In his words: "Too many to count. I don't think we should narrow down on one of them. From layout, pictures, headlines, buttons, forms. It's just everything was tested." Present it as an ongoing testing practice across layout, images, headlines, buttons and forms. Don't single out one test, and don't claim a specific test result.
- **Screenshots are OK to show.** `home-2026-12-live.png` was re-captured on 11 Dec with the hero showing the connectors scene; the earlier blank-video capture is kept as `home-2026-12-live-blank.png`, so don't use that one.
