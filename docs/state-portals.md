# State portal expansion — 10 December 2026

The live JSON now contains 187 individual entries: 30 central, 147 state and 10 private. The state entries are grouped into the ten portals discussed with the user. Each scheme has its own stable ID, source, application destination, date fields and verification scope. A portal card is a navigation aid, not a scholarship record.

| State | Individually listed entries | Source / scope |
| --- | ---: | --- |
| Maharashtra | 55 | Existing checked MahaDBT Post Matric inventory, including EBC / Panjabrao department variants |
| Odisha | 6 | Three e-Medhabruti tracks, Gopabandhu, Fakir Mohan and Banishree |
| West Bengal | 12 | SVMCM; OASIS category / stage schemes and Component II; minority pre/post-matric, merit-cum-means and Talent Support |
| Andhra Pradesh | 3 | JnanaBhumi RTF tuition reimbursement, MTF maintenance and pre-matric support |
| Telangana | 6 | ePASS pre/post-matric and four overseas scheme variants |
| Bihar | 2 | Separate BC/EBC and SC/ST post-matric gateways |
| Jharkhand | 2 | e-Kalyan pre-matric and post-matric programmes |
| Gujarat | 17 | Existing SC post-matric entry, Bhagwan Budhdh SC-girls support and individually named Developing Castes Welfare educational schemes |
| Rajasthan | 28 | Education-linked entries from the official 29-item directory; excludes the unrelated sports award |
| Haryana | 16 | Fourteen named portal schemes plus SC / BC post-matric schemes from its eligibility table |

This is a checked source inventory, not a claim that every current scheme or every rule is verified. The 187 entries include 18 with recorded-detail verification and 169 listing-only entries. Every listing-only record retains unresolved eligibility and cannot produce a confirmed match. Full course/category variants are preserved where the provider names them separately; a portal's common application form is not duplicated as a scholarship.

## State filter

The state dropdown is visible next to scholarship search. Selecting a state shows regional listings only by default; “Also show national / unconfirmed-location schemes” adds those records explicitly. “View schemes” on a portal card clears browsing filters, selects that state and the State government provider type, and scrolls to results. It preserves the student's page-session answers and resulting eligibility checks.

The dropdown covers all 36 states / UTs. Regions outside these checked inventories can have no regional listings yet; the national option and external official directories remain available. Source jurisdiction tags are for browsing and do not establish domicile eligibility by themselves.

## Dates and application routing

- Haryana's page explicitly says its eight listed Higher Education schemes are open until 31 December 2026 and POSE until 12 January 2027. The opening date remains `null`; `status: open` records the observed official statement and expires at its published closing date. It is not applied retroactively before the verification date.
- Haryana's older 2024 technical-scheme windows are kept visibly historical/closed. Its latest notice directs relevant 2026–27 category-based post-matric applications to NSP; those records link to NSP, separately from state-only schemes.
- Bihar's SC/ST portal publishes the 15 July–30 September 2026 window. No later reopening is invented.
- Rajasthan's directory includes 2019–20 notices. Scheme identities are retained but current-year dates and continuation remain unknown; those old notices are not reused as current application dates.
- Several Gujarat pages are inaccessible or contain older rates/application gateways. Records cite the official departmental index and linked page, with explicit instructions to confirm the current Digital Gujarat / NSP / department route.
- Other blocked detail pages do not establish eligibility, award rates or open status. No CAPTCHA, sign-in restriction or blocked endpoint was bypassed.

## Update workflow

`scripts/state-portals.mjs` is an offline manual transcription of official public sources, not a scraper. It upserts stable IDs, keeps one scheme per record and writes a candidate only:

```sh
node scripts/state-portals.mjs
npm run catalog:review -- outputs/catalog-state-portals.json
npm run catalog:publish -- outputs/catalog-state-portals.json REVIEWED_HASH
npm test
npm run build
```

The public catalog includes `coverage.statePortals` and per-portal `expectedIds`. Validation checks official HTTPS hosts, exact portal inventories and state assignments. The previous catalog remains available on successful publication; failure leaves the active catalog intact. Repeating the transcription must yield an unchanged candidate. After any update to the earlier general expansion script, rerun the state script and review both diffs before publishing.

No automatic import is enabled. Provider-approved feed access, current contracts and reuse terms still need confirmation. Student answers are never sent to state portals or appended to outbound links.
