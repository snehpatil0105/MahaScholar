# Catalog coverage — 9 December 2026

The catalog has **105 named scholarship and student-support entries**, not every scholarship in India. It includes grants, fee reimbursements, hostel allowances, training assistance and a clearly labelled repayable loan scholarship. Records must never be described as exhaustive or as fully eligibility-verified merely because a provider lists them.

## Included source snapshots

- **NSP:** 30 named scholarship/fellowship entries from the checked public central-scheme page, with published student application windows. Free coaching is outside this snapshot's scholarship scope. State schemes not visible in that snapshot are not claimed covered. General student windows do not establish separate fresh/renewal availability where the provider says otherwise.
- **MahaDBT:** 55 named entries in the checked Post Matric menu. Department variants of EBC, Panjabrao, minority and other schemes have separate IDs and source URLs. The menu also includes fees, maintenance and vocational assistance. It does not represent every scheme offered in Maharashtra. One SBC details page was inaccessible; that entry cites the official menu and is explicitly listing-only.
- **Additional states:** named listings for West Bengal, Odisha, Bihar, Telangana, Jharkhand, Gujarat and Rajasthan. These are selected entries, not complete state inventories.
- **Private providers:** 10 named listings: Reliance UG/PG, SBI Asha, HDFC ECSS, Aditya Birla, J N Tata Endowment, Sitaram Jindal, Vidyadhan, K C Mahindra and Swami Dayanand. Their individual tracks, branches, partner awards and institutional schemes are not comprehensively enumerated.

**18 records have recorded-detail verification; 87 are listing-only.** Even recorded-detail entries can have unresolved conditions and must produce “Check eligibility” when appropriate. Listing-only means existence / identity was checked, not that full eligibility, award amounts, active status or academic year is known. Unknown levels remain searchable under every education filter and are labelled “Education level: confirm”. Regional tags help browsing and do not themselves establish a student's domicile eligibility.

Counts are calculated from the catalog in the interface. The checked inventories are stored as `coverage.sourceSnapshots[].expectedIds`; validation rejects a missing named entry. This detects accidental omissions from these snapshots, not scholarships that the source never published or that were added later.

## Missing coverage

There is no established complete denominator for “all Indian scholarships” in this project. Remaining work includes other state/UT and departmental lists, universities and colleges, local bodies, employers and trusts; individual award tracks; and detailed rule extraction for listing-only entries. The interface reports regional counts, including zero where no regional entry has yet been cataloged. Nationwide schemes can still be relevant in those regions.

Official outbound discovery links to NSP, MahaDBT 2.0 and myScheme help students continue looking beyond this catalog. These links send no saved form answers. They are external directories, not local catalog records or an integration that imports their full contents.

## Repeatable expansion and review

`scripts/expand-catalog.mjs` is an offline manual transcription of checked source pages. It does not crawl providers. It writes `outputs/catalog-expanded.json`, upserts by stable ID, normalizes repeated notes/sources and leaves the live catalog unchanged until the existing review/publish workflow is used.

```sh
node scripts/expand-catalog.mjs
npm run catalog:review -- outputs/catalog-expanded.json
npm run catalog:publish -- outputs/catalog-expanded.json REVIEWED_CANDIDATE_HASH
npm test
npm run build
```

The original 10-scheme seed remains a historical fixture and should not be run over the maintained catalog. Before adding another source, confirm its official identity, reuse terms and allowed access method. Preserve the provider's distinct department, course and renewal variants. Never manufacture deadlines, infer income cutoffs from similar schemes, or turn a regional listing into a fully verified eligibility rule.

## Official API / import access

The official [myScheme Search API documentation index](https://docs.myscheme.in/category/search-versioned-api) and [scheme-details API index](https://docs.myscheme.in/category/schemes-versioned-api) were discovered. The documentation body / current endpoint contract, access credentials and reuse permission were not established in this session. This corrects the earlier MVP note that no documented source had been located: documentation is now known, but a usable authorized import is not verified.

No copied keys, reverse-engineered endpoints, third-party mirrors or unattended scrapers are used. To enable an importer, obtain provider-approved credentials and reuse permission, verify the documented pagination and response contract, map results to stable IDs, and write candidates through review. Never expose feed credentials or send student answers in browser requests. Failed imports must leave `public/catalog.json` unchanged.

MahaDBT's official notice directs fresh and renewal applications for **2026–27 to MahaDBT 2.0**. Its legacy pages may still describe old cycles. Scheme-specific current dates and GR applicability require verification; the catalog does not invent them from the migration notice.

## 10 December update
The current catalog is now 187 entries, including 147 individual state-portal scheme listings. The 105-entry figures above describe the earlier snapshot. See [state-portals.md](state-portals.md) for current counts, individual portal inventories, routing exceptions and verification limits.

