import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {match,applicationStatus,type Scheme} from '../src/eligibility';
import {validate} from '../scripts/catalog';
const c=JSON.parse(readFileSync('public/catalog.json','utf8'));
const get=(state:string,name:string):Scheme=>c.schemes.find((s:Scheme)=>s.states?.[0]===state&&s.name===name);
test('all 82 new schemes have explicit field-level verification and unresolved gaps',()=>{
 const entries:Scheme[]=c.schemes.filter((s:Scheme)=>s.portalId?.startsWith('region-'));
 assert.equal(entries.length,82);for(const s of entries){assert.ok(s.detailReview);assert.ok(s.sources.length);assert.ok(s.eligibility.rules?.some(r=>r.op!=='unknown'));if(!s.eligibility.complete){assert.ok(s.detailReview.gaps.length);assert.notEqual(match(s,{}).state,'match');}}
});
test('Goa strict income boundary and non-domicile exception are preserved',()=>{
 const s=get('Goa','Sant Sohirobanath Ambiye Dnyanvruddhi Shishyavrutti · Bursary');
 assert.equal(match(s,{state:'Kerala',incomeMin:499999,incomeMax:499999}).failed.length,0);
 assert.ok(match(s,{incomeMin:500000,incomeMax:500000}).failed.some(x=>x.includes('5,00,000')));
 assert.ok(match(s,{incomeMin:450001,incomeMax:800000}).checks.some(x=>x.includes('crosses')));
});
test('Chhattisgarh cutoffs and distinct fresh/renewal windows use current portal rules',()=>{
 const sc=get('Chhattisgarh','Post-Matric Scholarship · SC'),obc=get('Chhattisgarh','Post-Matric Scholarship · OBC');
 assert.ok(!match(sc,{incomeMin:250000,incomeMax:250000}).failed.some(x=>x.includes('income')));
 assert.ok(match(obc,{incomeMin:100001,incomeMax:100001}).failed.some(x=>x.includes('income')));
 assert.equal(sc.applications.fresh?.opens,'2026-08-01');assert.equal(sc.applications.renewal?.opens,'2026-06-20');
 assert.equal(applicationStatus(sc,'fresh','2026-12-31').key,'closed');
});
test('Delhi conditional income rule does not impose an OBC cutoff on SC/ST',()=>{
 const s=get('Delhi','Merit Scholarship · SC / ST / OBC College and Professional Students');
 assert.ok(!match(s,{category:'SC',incomeMin:1500001,incomeMax:2000000}).failed.some(x=>x.includes('income')));
 assert.ok(match(s,{category:'OBC',incomeMin:300001,incomeMax:300001}).failed.some(x=>x.includes('income')));
 assert.equal(match(s,{incomeMin:300001,incomeMax:300001}).state,'check');
});
test('Delhi marks-based income waiver cannot cause a false exclusion',()=>{
 const s=get('Delhi','Mukhyamantri Vidyarthi Pratibha Yojana');
 const m=match(s,{state:'Delhi',level:'school',class:'11',category:'SC',qualifyingMarks:80,incomeMin:1500001,incomeMax:2000000});
 assert.equal(m.state,'check');assert.ok(!m.checks.some(x=>x.includes('income range')));assert.equal(m.failed.length,0);
});
test('conditional school-class requirement is skipped for college applicants',()=>{
 const s=get('Punjab','Post-Matric Scholarship · SC');
 assert.ok(!match(s,{level:'undergraduate'}).checks.some(x=>x.includes('School applicants')));
 assert.ok(match(s,{level:'school',class:'8'}).failed.some(x=>x.includes('School applicants')));
});
test('full recorded Sainik eligibility can match while skipped required answers remain checks',()=>{
 const s=get('Himachal Pradesh','Sainik School Sujanpur Tihra Scholarship');
 const a={state:'Himachal Pradesh',level:'school',class:'8',sainikSujanpur:'yes'};
 assert.equal(match(s,a).state,'match');assert.equal(match(s,{...a,sainikSujanpur:undefined}).state,'check');
 assert.equal(match(s,{...a,sainikSujanpur:'no'}).state,'excluded');
});
test('student deadlines are separate from verification dates and unknown renewals',()=>{
 const pb=get('Punjab','PM YASASVI Post-Matric Scholarship · OBC / EBC / DNT');
 assert.equal(pb.applications.fresh?.closes,'2026-11-20');assert.equal(applicationStatus(pb,'fresh','2026-12-10').key,'closed');
 assert.equal(pb.applications.renewal?.closes,null);assert.equal(applicationStatus(pb,'renewal','2026-12-10').key,'unknown');
 const ng=get('Nagaland','State Merit Scholarship');assert.equal(ng.applications.fresh?.closes,null);assert.equal(applicationStatus(ng,'fresh','2026-12-10').key,'closed');
 const abroad=get('Delhi','Financial Assistance · SC Students Studying Abroad');assert.equal(abroad.applications.fresh?.closes,null);
});
test('historical rates and expired cycles cannot masquerade as current verification',()=>{
 const s=get('Kerala','Suvarna Jubilee Merit Scholarship');assert.equal(s.detailReview?.award,'historical');assert.match(s.award.headline,/confirm current/);
 const goa=get('Goa','Sant Sohirobanath Ambiye Dnyanvruddhi Shishyavrutti · Bursary');assert.equal(goa.academicYear,'2025-26');assert.equal(goa.detailReview?.freshDates,'historical');assert.equal(applicationStatus(goa,'fresh','2026-12-10').key,'closed');
});
test('validator rejects unsafe conditions and fabricated verification metadata',()=>{
 const bad=structuredClone(c);bad.schemes.find((s:Scheme)=>s.detailReview&&!s.eligibility.complete).detailReview.eligibility='complete';assert.throws(()=>validate(bad),/mismatch/);
 const guard=structuredClone(c);guard.schemes[0].eligibility.rules[0].when={field:'category',values:[]};assert.throws(()=>validate(guard),/conditional/);
});
