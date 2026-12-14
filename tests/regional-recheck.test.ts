import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {match,applicationStatus,type Scheme,type Answers} from '../src/eligibility';
import {validate} from '../scripts/catalog';
const c=JSON.parse(readFileSync('public/catalog.json','utf8'));
const get=(state:string,name:string):Scheme=>c.schemes.find((s:Scheme)=>s.states?.[0]===state&&s.name===name);
const fullyAnswered=(s:Scheme):Answers=>Object.fromEntries((s.eligibility.rules??[]).filter(r=>r.op!=='unknown'&&r.field!=='income').map(r=>[r.field,Array.isArray(r.value)?r.value[0]:r.value]));
test('ST orphan exemption skips income but missing exemption answer needs checking',()=>{
 const s=get('Ladakh','Pre-Matric Scholarship · ST'),a=fullyAnswered(s);
 assert.equal(match(s,{...a,guardianOrphan:'yes',incomeMin:900000,incomeMax:900000}).state,'match');
 assert.equal(match(s,{...a,guardianOrphan:'no',incomeMin:250000,incomeMax:250000}).state,'match');
 assert.equal(match(s,{...a,guardianOrphan:'no',incomeMin:250001,incomeMax:250001}).state,'excluded');
 assert.equal(match(s,{...a,guardianOrphan:undefined,incomeMin:250001,incomeMax:250001}).state,'check');
 assert.equal(match(s,{...a,category:undefined,guardianOrphan:'yes'}).state,'check');
});
test('ST post-matric requires institution and Top Class route answers',()=>{
 const s=get('Ladakh','Post-Matric Scholarship · ST'),a={...fullyAnswered(s),level:'undergraduate',guardianOrphan:'yes'};
 assert.equal(match(s,a).state,'match');assert.equal(match(s,{...a,stTopClassRoute:undefined}).state,'check');
 assert.equal(match(s,{...a,stTopClassRoute:'no'}).state,'excluded');
});
test('Vidyasiri uses category-specific income and marks, not a universal cutoff',()=>{
 const s=get('Karnataka','Vidyasiri · Food and Accommodation Scholarship'),a={...fullyAnswered(s),kCategory:'1',qualifyingMarks:55,incomeMin:250000,incomeMax:250000};
 assert.equal(match(s,a).state,'match');
 assert.equal(match(s,{...a,kCategory:'2A',incomeMin:100000,incomeMax:100000}).state,'excluded');
 assert.equal(match(s,{...a,kCategory:'2A',qualifyingMarks:65,incomeMin:100000,incomeMax:100000}).state,'match');
 assert.equal(match(s,{...a,kCategory:undefined}).state,'check');
 assert.equal(s.applications.fresh?.closes,'2026-12-31');assert.match(s.award.headline,/15,000/);
});
test('Delhi income waiver begins at exactly 75 percent; unknown marks cannot exclude',()=>{
 const s=get('Delhi','Mukhyamantri Vidyarthi Pratibha Yojana'),a={...fullyAnswered(s),class:'11',qualifyingMarks:75,incomeMin:900000,incomeMax:900000};
 assert.equal(match(s,a).state,'match');assert.equal(match(s,{...a,qualifyingMarks:74.99}).state,'excluded');
 assert.equal(match(s,{...a,qualifyingMarks:undefined}).state,'check');
 assert.equal(match(s,{...a,qualifyingMarks:74,incomeMin:800000,incomeMax:800000,ewsConditions:'yes'}).state,'match');
});
test('Meghalaya CMSS does not impose income or other-scholarship restrictions',()=>{
 const s=get('Meghalaya','Chief Minister Scholarship Scheme');
 assert.equal(match(s,{...fullyAnswered(s),level:'undergraduate',qualifyingMarks:35,incomeMin:2000000,incomeMax:2000000,noOtherScholarship:'no'}).state,'match');
 assert.match(s.award.headline,/6,000/);assert.equal(s.applications.fresh?.closes,'2026-11-20');
 assert.equal(get('Meghalaya','Book Grant').applications.fresh?.closes,'2027-01-08');
});
test('fresh and renewal dates are explicit; verification dates cannot reopen closed applications',()=>{
 for(const name of ['Pre-Matric Scholarship · Classes IX–X','Post-Matric Scholarship · Classes XI–XII']){const s=get('Uttar Pradesh',name);assert.equal(s.applications.fresh?.closes,'2026-09-21');assert.equal(s.applications.renewal?.closes,'2026-09-19');assert.equal(applicationStatus(s,'fresh','2026-12-10').key,'closed');}
 const mz=get('Mizoram','Tribal Post-Matric Scholarship');assert.equal(mz.applications.fresh?.closes,'2026-10-31');assert.equal(applicationStatus(mz,'fresh','2026-11-15').key,'closed');
 assert.equal(get('Mizoram','Mizoram Research Fellowship').applications.fresh?.closes,'2027-03-31');
 assert.equal(get('Mizoram','Post-Matric Merit Scholarship').applications.renewal?.closes,'2026-10-30');
 assert.equal(get('Madhya Pradesh','Gaon Ki Beti').applications.renewal?.closes,'2026-12-31');
});
test('current Mizoram merit form requires ST while Nagaland preserves its non-indigenous exception',()=>{
 const s=get('Mizoram','Post-Matric Merit Scholarship');assert.equal(match(s,{category:'General'}).state,'excluded');
 const ng=get('Nagaland','State Merit Scholarship');assert.ok(!ng.eligibility.rules?.some(r=>r.field==='category'));assert.ok(ng.eligibility.notes.join().includes('Non-indigenous'));
});
test('unresolved first-admission and amount conflicts remain explicit',()=>{
 const s=get('Uttarakhand','Pre-Matric Scholarship · SC Classes I–VIII');assert.equal(s.eligibility.complete,false);assert.equal(match(s,{...fullyAnswered(s),class:'1'}).state,'check');
 const goa=get('Goa','Sant Sohirobanath Ambiye Dnyanvruddhi Shishyavrutti · Bursary');assert.equal(goa.detailReview?.award,'unknown');assert.ok(!goa.award.headline.includes('45,000'));
});
test('validator accepts numeric guards and rejects ambiguous or nonfinite guards',()=>{
 assert.ok(validate(c));
 for(const when of [{field:'qualifyingMarks',lt:75,values:['yes']},{field:'qualifyingMarks',gte:NaN}]){const bad=structuredClone(c);bad.schemes[0].eligibility.rules[0].when=when;assert.throws(()=>validate(bad),/conditional/);}
});
test('Tamil Nadu school income exception cannot be used for an unrelated class or course',()=>{
 const s=get('Tamil Nadu','Post-Matric Scholarship · BC / MBC / DNC'),a={...fullyAnswered(s),level:'school',class:'11',category:'MBC',tnPmsRoute:'schoolMBC',incomeMin:900000,incomeMax:900000};
 assert.equal(match(s,a).state,'match');assert.equal(match(s,{...a,class:'8'}).state,'excluded');
 assert.equal(match(s,{...a,category:'BC',tnPmsRoute:'schoolBC'}).state,'excluded');
 assert.equal(match(s,{...a,level:'undergraduate'}).state,'excluded');
});
test('repeating the offline editorial update changes no records and creates no duplicates',()=>{
 execFileSync(process.execPath,['--input-type=module','-e',"import{readFileSync}from'node:fs';import{applyRegionalRecheck}from'./scripts/regional-recheck-data.mjs';import assert from'node:assert/strict';const c=JSON.parse(readFileSync('public/catalog.json'));assert.deepEqual(applyRegionalRecheck(structuredClone(c)),c);"],{cwd:process.cwd()});
});
test('Meghalaya book grant uses course-based historical rates and no invented income limit',()=>{
 const s=get('Meghalaya','Book Grant'),a={...fullyAnswered(s),level:'undergraduate',qualifyingMarks:60,incomeMin:900000,incomeMax:900000};
 assert.equal(match(s,a).state,'match');assert.equal(match(s,{...a,qualifyingMarks:59.99}).state,'excluded');
 assert.equal(match(s,{...a,level:'research'}).state,'excluded');assert.equal(match(s,{...a,notGovernmentEmployment:'no'}).state,'excluded');
 assert.equal(s.detailReview?.award,'historical');assert.match(s.award.details,/per academic course/);
});
