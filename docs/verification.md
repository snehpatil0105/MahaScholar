# Verification — 9 December 2026

## Latest recheck — 10 December 2026

The [current regional ledger](regional-recheck.md) supersedes the historical counts below. All 51 tests pass, TypeScript checking and the production build pass. The 269-entry catalog validates stable IDs, source/application HTTPS hosts, conditional rules and field-level review metadata. Among the 82 regional records: 53 fully recorded eligibility, 56 official benefit-guidance records, 19 historical/base-rate records, 7 unknown/conflicting current amounts, 57 current student/fresh deadline records and 11 explicit renewal windows. Twenty-nine records remain partial; 52 of the previously partial 81 now have fully recorded eligibility.

New tests verify ST guardian-orphan income exemption and missing exemption/category answers, the exact ₹2.5 lakh boundary, ST Top Class/institution requirements, Karnataka subcategory income/marks, Delhi exact-75% waiver and EWS conditions, Meghalaya no-income/no-other-award restriction, Tamil Nadu school/category/course income exceptions, Mizoram ST-only current merit form, school fresh/renewal dates, student-versus-verification deadlines, unresolved Class I first admission, the Goa award-cap conflict, invalid numeric guards and repeatable offline updates. Both editorial update commands produce an identical catalog on rerun; no duplicate IDs or stale source claims are introduced.

Mobile browser: 390 × 844 viewport. With synthetic Ladakh Class IX/ST answers, high income and the confirmed guardian-supported orphan exemption, the pre-matric card returned “Matches your answers”. Clearing exemption and category returned “Check eligibility” with those exact missing conditions and no false income exclusion. Form content width equalled scroll width (350px); page width equalled scroll width (390px with dialog open, 375px after normal page scrollbar). Screenshots showed readable labels, compact provider filters and single-column results. Synthetic answers and filters were cleared; URL stayed `http://localhost:5174/`; viewport override was reset.

No server, storage, analytics or answer transmission code was added. The earlier separately interrupted Network-panel check remains incomplete; the mobile checks above are not a substitute for that check. No live scholarship applications were submitted and no external hosting deployment was performed.

## Build and catalog

TypeScript type checking and Vite production build passed. Catalog validation passed for ten unique stable IDs, supported rule operators, date ranges and HTTPS links on an explicit official-domain allowlist. External URLs were selected from the official sources accessed during research; direct application gateways are used where stable scheme-specific application URLs were not verified. Live application submission was not attempted.

## Eligibility and dates

Automated tests cover:

- Income exactly ₹250,000 passes an inclusive ₹250,000 cutoff; ₹250,001 fails.
- An income band ₹250,001–450,000 crossing a ₹350,000 cutoff produces “Check eligibility”.
- A strict “below ₹15 lakh” rule rejects exactly ₹15 lakh.
- Skipping category produces an explicit missing-category check, never an assumption of General category.
- Missing eligibility rules and incomplete coverage cannot produce a positive match.
- An expired student deadline is closed, independently of later institutional verification dates.
- The deadline day remains open through that date in India; upcoming windows remain distinct.
- NEC's renewal-only window does not count as open for fresh applications.
- Fresh-only first-year conditions do not incorrectly exclude renewal students. Renewal progress remains a provider check.
- Duplicate IDs and lookalike application domains are rejected.
- Repeating an identical import candidate produces no changes; deadline and eligibility edits are flagged for review.

## Mobile browser

Used the in-app browser with a 390 × 844 viewport override (reported rendered CSS content width 375px). Inspected screenshots of the hero, form and personalized scholarship cards. Page scroll width equalled viewport width: no horizontal overflow. Labels, native selects, focus outlines and single-column results were visible. Selected Maharashtra, undergraduate, technical course, year 1 and income up to ₹2.5 lakh; left category blank and submitted. Seven possible schemes appeared with specific missing conditions, including the skipped SC/category check; three known nonmatches were in an expandable section. Browser URL remained `http://localhost:5174/` with no answer-bearing query or fragment. Temporary viewport override was reset.

## Privacy / Network-panel check — incomplete

Source inspection confirms the student form submit handler calls `preventDefault()` and computes locally. The only application fetch is the public `/catalog.json` load. No browser storage, analytics, form serialization or third-party assets are used. CSP includes `form-action 'none'` and same-origin `connect-src`; form answer controls have no HTML names.

The manual browser Network-panel verification remains pending as a pre-launch check. **No claim is made that the manual Network-panel check has been completed yet.** Complete this check before a public launch:

1. Serve the production `dist/` over HTTPS (or locally), open browser DevTools → Network, and enable all request types.
2. Wait for initial assets and `/catalog.json`; clear the request log while recording remains on.
3. Fill the form with synthetic answers, expand optional questions, submit, change filters, and clear answers.
4. Expect **zero new requests** for these actions. Confirm the URL has no answers. Inspect any unexpected request URL, method, query and payload; do not publish if answers appear.
5. Reload: answers should be cleared. Clicking an official application link intentionally navigates to that provider; test it separately from the form-submission check.

No full screen-reader audit or manual keyboard traversal was completed. Semantic controls, explicit labels, skip navigation and visible focus are implemented; these remain useful follow-up checks.

## Layout update
Converted the inline form to a native modal dialog, opened only by Find scholarships. Browser checks confirmed it is initially hidden, submission closes it, and Escape dismisses it. Replaced the sidebar with compact provider chips; selecting Private yielded one entry and resetting restored ten. Inspected the filters at a 390 x 844 viewport. Production build passed.


## Expanded catalog verification
Catalog expanded to 105 named entries (30 central, 65 state, 10 private): 18 recorded-detail entries and 87 listing-only entries. All 19 tests and the production build pass. Repeating the manual expansion yielded identical candidate and base hashes with no changes. Browser checks confirmed EBC search, all six Panjabrao spellings/department variants, 24-to-48 result pagination, ten private listings, and the Karnataka border-area EBC DHE exception. At a 390 x 844 viewport, rendered page width and scroll width were both 375px; all 36 state/UT coverage rows were present. National completeness is not established. The earlier Network-panel limitation remains unchanged.


## State portal expansion - 10 December 2026
All 26 automated tests and the production build passed. The catalog includes 187 individual entries, with inventories for all ten discussed state portals. Browser checks verified a visible state selector, optional national-scheme inclusion, Haryana (16 results), West Bengal (12), Gujarat (17), Andhra Pradesh portal navigation and separate RTF / MTF cards. Ten portal navigation cards rendered. At 390 x 844 viewport override, document client and scroll widths were both 375px. Temporary viewport override was reset. Source and eligibility gaps remain marked as listing-only; the earlier Network-panel check remains incomplete.


## Remaining regions - 10 December 2026
Added 82 listing-level entries, bringing the catalog to 269. All 28 states and 8 UTs have separate regional scheme inventories. All 29 tests and production build pass. Browser checks confirmed 7 strict-filter results for Dadra and Nagar Haveli and Daman and Diu, 2 for Kerala, and the 269 total. At 390 x 844 override, client width and scroll width were both 375px. The temporary viewport was reset. No matching or student-data submission code changed. The earlier Network-panel verification limitation remains; this update does not claim that check was completed. Direct source access and full current rules remain pending as documented in remaining-regions.md.

## Regional eligibility, awards and deadlines - 10 December 2026
All 39 tests and the production build pass. Official-source review covers all 82 added entries with field-level gaps: 47 award-guidance records, 20 historical award-rate records, 26 current student/fresh date records, and 3 separately verified renewal windows. One new scheme has fully recorded eligibility; 81 remain partial. Tests cover the Goa strict income boundary and non-domicile exception, Chhattisgarh category cutoffs and windows, Delhi category-conditional income and marks-based waiver, skipped categories, school-only conditional rules, expired student deadlines, unknown renewals, inactive Nagaland status, historical rates and validator rejection of invalid review metadata.

Browser verification used synthetic answers: HP Sainik Class VIII + named-school answer returned Matches your answers with category skipped; dates remained unverified. The Chhattisgarh SC card displayed its published fresh/renewal dates and historical allowance caveat. At 390 x 844 viewport override, document client and scroll widths were both 375px; expanded criteria remained readable. The override was reset and synthetic answers cleared. Earlier seed rerun preserved all 82 editorial records. Repeating the detail update produced zero catalog changes. No student submission/network code was added; the prior Network-panel verification limitation is unchanged.
