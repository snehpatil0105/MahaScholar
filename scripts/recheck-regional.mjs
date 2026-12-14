// Run only after manually reviewing the linked sources in regional-recheck-data.mjs.
import {readFileSync,writeFileSync} from 'node:fs';
import {applyRegionalRecheck} from './regional-recheck-data.mjs';
const c=applyRegionalRecheck(JSON.parse(readFileSync('public/catalog.json','utf8')));
const entries=c.schemes.filter(s=>s.portalId?.startsWith('region-'));
const summary={total:entries.length,eligibilityComplete:entries.filter(s=>s.eligibility.complete).length,awardGuidance:entries.filter(s=>s.detailReview.award==='verified').length,historicalAward:entries.filter(s=>s.detailReview.award==='historical').length,currentFreshDates:entries.filter(s=>s.detailReview.freshDates==='verified').length,currentRenewalDates:entries.filter(s=>s.detailReview.renewalDates==='verified').length};
writeFileSync('outputs/catalog-regional-rechecked.json',JSON.stringify(c,null,2)+'\n');
writeFileSync('outputs/regional-recheck-audit.json',JSON.stringify({checkedAt:'2026-12-10',summary,entries:entries.map(s=>({id:s.id,state:s.states[0],name:s.name,...s.detailReview,sources:s.sources}))},null,2)+'\n');
const md=v=>String(v).replaceAll('|',' / ').replaceAll('\n',' ');
writeFileSync('docs/regional-recheck.md',`# Regional verification recheck — 10 December 2026

This pass revisits the 81 partial records and preserves the previously complete Sainik School record: 82 regional records altogether. The catalog still has 269 entries and is not an exhaustive list of Indian scholarships.

${summary.eligibilityComplete} of 82 have fully recorded eligibility (${summary.eligibilityComplete-1} newly completed); ${82-summary.eligibilityComplete} remain partial. ${summary.awardGuidance} have official award guidance, which can be a fee schedule or variable benefit rather than a fixed cash amount. ${summary.historicalAward} retain historical/base rates; ${82-summary.awardGuidance-summary.historicalAward} have an unknown or conflicting current amount. ${summary.currentFreshDates} have verified current student/fresh deadlines; ${summary.currentRenewalDates} have explicitly verified renewal windows. A current deadline does not prove full eligibility or a current numeric award rate. A match compares recorded rules and never guarantees selection.

## Sources and important corrections

- Read the visible [NSP directory](https://scholarships.gov.in/All-Scholarships) using its State Schemes and Centrally Sponsored Schemes selectors. No undocumented endpoint, scraper or automatic import is used. The source links on individual records include the full guidelines and dated notices supporting each field.
- Full ST guidelines: parental income definition, guardian-supported orphan exemption, repeated-class restriction, other-award rules, institution accreditation/empanelment and Top Class route exception. Unknown exemption answers remain checks, including when the entered income is high.
- Full SC and PM YASASVI guidelines: recognized institutions, course/admission exclusions, category evidence, correspondence benefits and allowed combination exceptions. Historical SC base rates are not represented as verified 2026 indexed rates.
- [Karnataka BCWD](https://bcwd.karnataka.gov.in/44/vidyasiri/en): Category 1 has different marks/income rules from 2A/3A/3B. Current notice excludes PU; ₹15,000/year and 31 December 2026 closing date recorded.
- Meghalaya: all four scanned CMSS guideline pages read; ₹6,000/year, no income ceiling and other scholarships permitted. The 6 November extension closes fresh/renewal on 20 November 2026. The correct current DHTE state-scheme advertisement dated 2 December closes merit/book-grant fresh/renewal on 8 January 2027. A similarly titled PDF with an inconsistent past-year date was not silently corrected or reused.
- Arunachal: full regulations and the current NSP-linked enhanced-rate annexure read. ₹1,400/month for eleven months plus ₹1,000 books; attendance and one-time girl-student repeat-year exceptions retained. Andaman additional OBC: ₹1,000/month for the admissible admission-to-examination period, with exclusions and multiple-birth exception; no invented twelve-month total.
- [Tamil Nadu department](https://www.bcmbcmw.tn.gov.in/welfschemes.htm): school BC and MBC/DNC income exceptions distinguished from college post-matric; professional free-education first-graduate/government-quota rules and rural girls school/district limits recorded.
- Delhi: full state-guideline pages read. Pratibha income/EWS test applies below 75%, with an exact 75% waiver; category-conditional college income and completed-degree category-topper rules recorded. First-admission tuition reimbursement remains a specific check because the preceding-year exam rule has no published exception.
- [MP portal](https://hescholarship.mp.gov.in/): Gaon Ki Beti/Pratibha Kiran fresh and renewal deadline 31 December 2026. The current MMVY overview and full nine-page FAQ replace the stale income summary with father/guardian income strictly below ₹8 lakh; full government-order reconciliation remains pending. Their deadline is not assigned to MMVY or Jan Kalyan.
- [UP portal](https://scholarship.up.gov.in/): live 2026–27 school timetable distinguishes IX/XI fresh registration/application (21 September), X/XII renewal and hard copy (19 September), final print, institutional verification and payment. No college-only deadline is assigned to school schemes; category-specific current rate/guideline amendments remain unverified.
- [Mizoram board](https://msb.mizoram.gov.in/category/notice-board): current merit form explicitly says ST and fresh/renewal, closing 30 October 2026. Its maintenance-rate field is blank, so no amount is inferred. Research fresh window is 2 November 2026–31 March 2027. Tribal extension explicitly separates 31 October student closing from 15/30 November verification.
- Nagaland: full eight-page merit guideline includes the non-indigenous permanent-resident top-ten exception, lateral entry, course-specific percentages, employment and other-award restrictions. Inactive portal status is retained without inventing exact current closing dates. The published rate table remains historical pending current confirmation.
- Goa Bursary: current FAQ and 2024 Gazette conflict over whether books sit within or above the ₹40,000 cap. The current amount is explicitly unverified; ₹45,000 is not promised. Uttarakhand primary SC has no income ceiling, but the local guideline does not explain Class I first admission versus the previous-year pass rule; that exception stays partial.

## Unresolved source access and confirmation

Kerala department/legacy application portals returned browser certificate errors; no warning was bypassed. The old Assam directory and Chandigarh WordPress guideline PDF returned 404. The www Nagaland document host did not resolve. The current Mizoram research notice/form PDF downloads failed TLS, although the public notice page establishes the fresh dates. Other remaining entries have readable summaries or older regulations without sufficient current award schedules, full local exceptions or student notices. Their exact outstanding checks are listed below; they must remain unknown/partial until provider confirmation. “Historical” is not current verification. No automatic feed or permitted recurring import was established.

## Per-scheme ledger

Eligibility completeness is independent of award and date verification. All entries were reviewed on 10 December 2026. Separate renewal dates are never inferred from a fresh-only notice.

| State / UT | Scheme | Eligibility | Award | Fresh dates | Renewal dates | Outstanding checks | Primary official source |
|---|---|---|---|---|---|---|---|
${entries.map(s=>`| ${md(s.states[0])} | ${md(s.name)} | ${s.detailReview.eligibility} | ${s.detailReview.award} | ${s.detailReview.freshDates} | ${s.detailReview.renewalDates} | ${md(s.detailReview.gaps.join(' '))} | [Official source](${s.sourceUrl}) |`).join('\n')}

## Repeatable local update

Run \`node scripts/recheck-regional.mjs\` only after reviewing its cited sources. It writes a candidate and JSON audit under \`outputs/\` and regenerates this ledger. Review with \`npm run catalog:review -- outputs/catalog-regional-rechecked.json\`, inspect all changed fields, then publish locally using the exact reviewed hash. The validator checks stable IDs, official HTTPS hosts, structured conditions and date metadata. The previous verified JSON is retained. The earlier \`regional-details.mjs\` updater reapplies this pass so it cannot restore stale criteria. Neither command downloads sources or contacts providers at runtime.
`);
console.log(JSON.stringify(summary));
