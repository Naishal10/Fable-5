# Frontend Archetypes — any type of frontend, with ease

Per archetype: its job, canonical structure, the decisions that matter, and the quality bar specific to it. Read the matching section(s) fully; read the whole file when a product spans several.

## 1. Landing / marketing page
**Job:** convert a cold visitor into one action. Every section either builds desire or removes doubt.
**Canonical spine:** nav → hero (3-second answer) → social proof strip → problem/solution or benefits (3) → how-it-works → deep-dive features (alternating splits) → testimonial(s) → pricing → FAQ (objections in disguise) → pre-footer CTA band → footer. Cut, don't reorder casually.
**Decisions that matter:** ONE conversion action repeated 3–5 times (identical wording — "Start your first bag" everywhere, never three different verbs); page pacing (tone/density alternation); where the single signature element lives.
**Quality bar:** the five-state rule applies to any dynamic bits; every claim specific (numbers, names); FAQ copy answers real objections; scroll depth to first CTA <1 viewport; the page works as a narrative when only headlines are read (squint-read test).

## 2. Pricing page (deserves its own craft)
**Structure:** 3 tiers (good/better/best), middle featured (border/elevation/badge — one emphasis system), monthly/annual toggle with the discount stated, feature comparison as ✓-table below for scanners, FAQ under it.
**Craft:** prices in display type with tabular figures; per-unit clarity ("/user/month"); the featured tier's CTA is the page's primary; enterprise tier says "Talk to us" honestly; every feature row phrased as a benefit the buyer recognizes, not internal jargon.

## 3. SaaS dashboard / analytics
**Job:** answer "is everything okay and what needs me?" in five seconds.
**Structure:** app shell (sidebar nav + topbar with search/account) → KPI row (4–5 tiles max) → primary trend chart → breakdown tables/lists → activity feed. Information hierarchy = decision hierarchy: what they check hourly up top.
**Decisions:** density (compact type scale 1.2, 14–15px body); a real date-range picker pattern; empty/loading/error per WIDGET (a dashboard is 10 small apps — each widget owns its five states); auto-refresh policy visible ("Updated 2m ago").
**Quality bar:** tabular numbers everywhere; deltas always contextualized (vs what period); charts follow dataviz discipline; skeletons match final layout; keyboard reachable filters; NO layout shift as data lands; timezone displayed when data is time-critical.

## 4. Web app (CRUD-heavy product)
**Job:** let users do work without thinking about the interface.
**Structure:** shell + list views (table/cards with search, filter chips, sort, pagination) + detail views + create/edit forms (modal for short, page for long) + settings.
**Decisions:** optimistic UI or wait-for-server per mutation (with rollback if optimistic); undo instead of confirm for reversible actions, typed-confirmation only for destructive irreversible ones; URL owns list state (filters/page/sort survive refresh and are shareable); autosave vs explicit save, chosen and communicated.
**Quality bar:** the five states per view; bulk actions with clear selection model; every mutation reflected without manual refresh; race-safe rapid interactions; unsaved-changes guard; keyboard path through the primary workflow; virtualized lists past ~200 rows.

## 5. E-commerce
**Job:** desire → confidence → checkout with zero friction.
**PLP (listing):** filter sidebar/sheet (counts per option, applied-filter chips, instant or explicit-apply — pick and commit), sort, grid cards (image ratio locked, title, price, ONE badge max), pagination or infinite-with-footer-access.
**PDP (product):** gallery (zoom, thumbs) + buy box (price, variants as buttons-not-dropdowns where ≤6, stock honesty, prominent add-to-cart, shipping/returns reassurance right there) → details/specs accordion → reviews (distribution + real excerpts) → cross-sell.
**Cart/checkout:** persistent mini-cart; checkout strips ALL chrome (logo + steps only); guest checkout first-class; form field minimum; express-pay up top; error recovery that never loses entered data; order summary sticky.
**Quality bar:** prices localized and tabular; variant selection updates image/price/stock atomically; add-to-cart gives immediate feedback (fly-to-cart or mini-cart flash); every image has real alt (the product name + variant); loading never blocks the buy button longer than necessary.

## 6. Documentation site
**Job:** answer the reader's question in <30 seconds from landing.
**Structure:** three-column canon — sidebar IA (collapsible groups, current-page highlighted) / content (measure ≤75ch) / on-this-page TOC (scroll-spy). Top search (⌘K pattern) is not optional past ~20 pages.
**Content craft:** every page starts with what-this-is in one sentence; code blocks with copy button, language label, syntax theme matching site theme (BOTH modes); tabs for multi-language examples; callouts (note/warning) used sparingly; "Edit this page" + last-updated honesty; prev/next footer nav.
**Quality bar:** anchor links on every heading (with scroll-margin); code copyable as-pasted-runnable; search results keyboard-navigable; version switcher if versions exist; dark mode where developer audiences live.

## 7. Blog / editorial
**Job:** make reading feel worth it.
**Structure:** index (featured + chronological cards, honest dates, reading time) → article page: title block (kicker, title, dek, byline+date) → prose at 66–72ch with editorial type scale → inline figures with captions → footnotes/references → author card → related next-reads.
**Craft:** drop cap or oversized lede paragraph (genre permitting); pull quotes as design moments; images full-bleed or text-width (two widths only, chosen); typographic details at maximum (curly quotes, real dashes, `text-wrap: pretty`); progress indicator only if articles are long.
**Quality bar:** dates absolute with datetime attrs; figure alt + caption distinct; share links without tracker bloat; print stylesheet actually works here.

## 8. Portfolio / agency
**Job:** taste transfer — the site IS the work sample.
**Structure:** statement hero (who + what, typographically confident) → selected work grid (4–8, curated hard) → case pages (problem, approach, outcome, real artifacts big) → about with faces → contact that's effortless.
**Craft:** this is where direction commitment (design-directions) shows off — take the risk; hover states on work cards preview (image shift, title reveal); case-study images get device frames or generous mat borders; motion budget higher here than any other archetype.
**Quality bar:** images sharp at 2x, LCP under control anyway; the grid holds with 5 items as well as 8 (odd counts designed); every case page answers "what did YOU do".

## 9. Forms, onboarding & wizards
**Job:** get to done with minimum abandonment.
**Structure:** one thing per screen for onboarding (progress shown as steps or bar honestly); complex forms grouped in labeled sections with a summary-of-errors on submit that anchor-links to fields.
**Craft:** labels above fields (not floating, not placeholder-only); optional marked (not required — mark the exception); input types/inputmode/autocomplete correct (mobile keyboards are UX); validation on blur, revalidate on input after first error; preserve EVERYTHING through failures and back-navigation; the final step restates what will happen ("You'll be charged €24 monthly starting July 12").
**Quality bar:** Enter submits where expected; Escape doesn't destroy work; double-submit locked; success screen confirms and gives next action; every abandonment cliff (long step, surprise requirement) either removed or explained.

## 10. Feed / social / activity
**Job:** make an infinite stream scannable and re-findable.
**Structure:** composer (if UGC) → feed items with consistent anatomy (avatar/source, timestamp relative-with-absolute-title, content, action row) → new-items affordance ("3 new posts" pill, never content that jumps under the cursor).
**Craft:** virtualize long feeds; images lazy with locked aspect boxes (zero CLS); relative timestamps that update; action counts formatted (1.2k); optimistic like/save with rollback.
**Quality bar:** scroll position restored on back-navigation; keyboard j/k affordances for power feeds (genre permitting); content-loading never reorders what's on screen; empty feed is an onboarding moment, not a void.

## 11. Auth screens
**Job:** in without friction, secure without theater.
**Structure:** single card, brand mark, ONE method choice hierarchy (SSO buttons → divider → email); password with visibility toggle + strength meter on create (helpful, not preachy); magic-link/OTP flows state exactly what was sent where, with resend-cooldown honesty.
**Quality bar:** autocomplete attrs (`username`, `current-password`, `new-password`, `one-time-code`); error messages that don't confirm account existence; caps-lock hint; loading states on submit; the reset flow tested end-to-end; NO layout shift between auth states (error appearing must not jump the card).

## 12. Settings / account pages
**Job:** rare visits, high stakes — clarity over cleverness.
**Structure:** sectioned nav (Profile, Billing, Team, Notifications, Danger zone), each section a card-list of setting rows (label + description + control right-aligned).
**Craft:** save model consistent (autosave-with-toast or explicit-per-section — never mixed silently); destructive actions in a visually separate danger zone with typed confirmation; plan/billing states honest (renewal date, card last-4, real invoices).
**Quality bar:** every toggle reflects server truth (never lies while pending — show pending); notification matrices readable (grouped, not a 40-checkbox wall); role changes explain their consequences before applying.

---

## Cross-archetype constants

Whatever the archetype: the five view states per data surface; URL as state owner for anything shareable; the micro-problems audit in full; direction committed and tokens derived before pages; and the archetype's PRIMARY task path walked end-to-end by keyboard alone before "done."
