// Reviewed manual transcription, 10 December 2026. No automated source access.
// Listing identity is verified; incomplete rules and current dates remain unknown.
import {readFileSync,writeFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync('public/catalog.json','utf8'));
// Each row: region, official directory, individually named schemes.
const rows=[
 ['Arunachal Pradesh','https://apdhte.nic.in/','Arunachal Pradesh State Stipend'],
 ['Assam','https://directorateofhighereducation.assam.gov.in/portlets/scholarships','Combined Merit Scholarship|P.G. Research Scholarship'],
 ['Chhattisgarh','https://postmatric-scholarship.cg.nic.in/HomePageEn.aspx','Post-Matric Scholarship · SC|Post-Matric Scholarship · ST|Post-Matric Scholarship · OBC'],
 ['Goa','https://dhe.goa.gov.in/resource/getSchemes/','Promotion of Science Education|Sant Sohirobanath Ambiye Dnyanvruddhi Shishyavrutti · Bursary|Manohar Parrikar Goa Scholars|Dayanand Bandodkar Higher Education Scheme for Orphans'],
 ['Himachal Pradesh','https://education.hp.gov.in/state-sponsored-schemes/','Dr. Ambedkar Medhavi Chattarvriti · SC / OBC|Mukhya Mantri Vidyarthi Kalyan Yojna|Sainik School Sujanpur Tihra Scholarship|Financial Assistance · Children of Armed Forces Personnel Killed / Disabled in War'],
 ['Karnataka','https://chamrajnagar.nic.in/en/welfareschemes/','Vidyasiri · Food and Accommodation Scholarship'],
 ['Kerala','https://collegiateedu.kerala.gov.in/?page_id=348','State Merit Scholarship|Suvarna Jubilee Merit Scholarship'],
 ['Madhya Pradesh','https://informatics.nic.in/files/websites/oct-2023/mp-article-detail.php','Gaon Ki Beti|Pratibha Kiran|Mukhya Mantri Jan Kalyan Yojana|Mukhya Mantri Medhavi Vidyarthi Yojana'],
 ['Manipur','https://manipurobcsc.mn.gov.in/','Pre-Matric Scholarship · SC|Pre-Matric Scholarship · OBC|Post-Matric Scholarship · SC|Post-Matric Scholarship · OBC'],
 ['Meghalaya','https://megeducation.gov.in/edu_dept/pages/schemes-and-services.html','Chief Minister Scholarship Scheme|State Merit Scholarship|Book Grant'],
 ['Mizoram','https://msb.mizoram.gov.in/category/notice-board','Tribal Pre-Matric Scholarship|Tribal Post-Matric Scholarship|Post-Matric Merit Scholarship|Mizoram Research Fellowship'],
 ['Nagaland','https://highereducation.nagaland.gov.in/nagaland-scholarship-nodal-cell-nsnc/','Post-Matric Scholarship · ST|State Merit Scholarship|State Research Scholarship'],
 ['Punjab','https://scholarships.gov.in/allschemesdomicile?stateidschems=74','Post-Matric Scholarship · SC|PM YASASVI Post-Matric Scholarship · OBC / EBC / DNT|Pre-Matric Scholarship · SC Classes IX–X|PM YASASVI Pre-Matric Scholarship · OBC / EBC / DNT|Pre-Matric Scholarship · Children of Workers in Cleaning / Health-Hazard Occupations'],
 ['Sikkim','https://www.sikkim.gov.in/departments/education-department/scholarships-section','General Scholarship'],
 ['Tamil Nadu','https://www.bcmbcmw.tn.gov.in/welfschemes.htm','Post-Matric Scholarship · BC / MBC / DNC|Free Education · Professional Courses for BC / MBC / DNC|Rural Girls Incentive Scheme'],
 ['Tripura','https://scholarships.gov.in/allschemesdomicile?stateidschems=52','Dr. Ambedkar Post-Matric Scholarship · EBC|Pre-Matric Scholarship · ST Classes IX–X|Pre-Matric Scholarship · SC Classes IX–X|Pre-Matric Scholarship · Children of Workers in Cleaning / Health-Hazard Occupations'],
 ['Uttar Pradesh','https://upidadv.up.gov.in/upload/PublicationRequest/171540/Social%20WelfareLKO050825Notice638899996892293155.pdf','Pre-Matric Scholarship · Classes IX–X|Post-Matric Scholarship · Classes XI–XII'],
 ['Uttarakhand','https://socialwelfare.uk.gov.in/scholarship-payment-data/','Pre-Matric Scholarship · SC Classes I–VIII|Pre-Matric Scholarship · SC Classes IX–X|Pre-Matric Scholarship · ST Classes IX–X|Pre-Matric Scholarship · OBC / EBC / DNT|Post-Matric Scholarship · SC|Post-Matric Scholarship · ST|Post-Matric Scholarship · OBC|Post-Matric Scholarship · EBC'],
 ['Andaman and Nicobar Islands','https://anieseva.andamannicobar.gov.in/services_list_depart1.php?id=MzU%3D','Additional Scholarship · OBC'],
 ['Chandigarh','https://chdeducation.gov.in/page/viewpage/103','UT State Merit Scholarship|Free Education to Meritorious SC / OBC Students'],
 ['Dadra and Nagar Haveli and Daman and Diu','https://scholarships.gov.in/allschemesdomicile?stateidschems=67','PM YASASVI Pre-Matric Scholarship · OBC|Pre-Matric Scholarship · ST|Pre-Matric Scholarship · SC|Pre-Matric Scholarship · EBC|Post-Matric Scholarship · SC|Post-Matric Scholarship · ST|Post-Matric Scholarship · OBC'],
 ['Delhi','https://scstwelfare.delhi.gov.in/scstwelfare/functions','Tuition Fee Reimbursement · SC / ST / OBC|Dr. B.R. Ambedkar State Toppers Award|Merit Scholarship · SC / ST / OBC College and Professional Students|Financial Assistance · SC Students Studying Abroad|Mukhyamantri Vidyarthi Pratibha Yojana'],
 ['Jammu and Kashmir','https://samba.gov.in/social-welfare-dept/','Post-Matric Scholarship · SC|Post-Matric Scholarship · OBC|Post-Matric Scholarship · EBC|Post-Matric Scholarship · Students with Disabilities'],
 ['Ladakh','https://helphub.ladakh.gov.in/landing/scholarship','Pre-Matric Scholarship · ST|Post-Matric Scholarship · ST'],
 ['Lakshadweep','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2238934&lang=1&reg=6','Pre-Matric Scholarship · ST Classes IX–X|Post-Matric Scholarship · ST'],
 ['Puducherry','https://schooledn.py.gov.in/Welfare/Students.html','Attendance Scholarship · Girls at Middle Stage']
];
const gateways={
 'Madhya Pradesh':'https://hescholarship.mp.gov.in/',
 'Uttar Pradesh':'https://scholarship.up.gov.in/',
 'Manipur':'https://scholarships.gov.in/', 'Punjab':'https://scholarships.gov.in/',
 'Tripura':'https://scholarships.gov.in/', 'Dadra and Nagar Haveli and Daman and Diu':'https://scholarships.gov.in/',
 'Nagaland':'https://scholarship.nagaland.gov.in/', 'Delhi':'https://edistrict.delhi.gov.in/',
 'Ladakh':'https://scholarships.gov.in/', 'Lakshadweep':'https://scholarships.gov.in/'
};
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const levels=['school','diploma','undergraduate','postgraduate','research'];
const added=[];
for(const [state,source,names] of rows){
 const portalId='region-'+slug(state), url=gateways[state]||source;
 for(const name of names.split('|')){
  const id=slug(state)+'-'+slug(name);
  const s={id,name,provider:state+' · Government / implementing department',providerType:'state',academicYear:null,levels,levelUnconfirmed:true,states:[state],portalId,verificationLevel:'listing',summary:`${name}, listed by an official source for ${state}. Check the provider for current availability and the applicable course and category.`,award:{headline:'Confirm award details',details:'Award rates, selection limits and exceptions have not yet been fully recorded.'},applications:{fresh:{opens:null,closes:null,note:'Current fresh application dates are unverified.'},renewal:{opens:null,closes:null,note:'Renewal availability, dates and progression rules need separate confirmation.'}},eligibility:{complete:false,rules:[{field:'official',op:'unknown',label:'Check the current domicile, category, course, income, merit and other-aid requirements in the official guidelines.'}],notes:['Official listing identity has been checked; complete current eligibility has not been verified.','Regional administration can include centrally sponsored schemes; this label does not imply state-only funding.','Older notices may remain online. Do not assume an old scheme is accepting current applications.']},sourceUrl:source,applicationUrl:url,lastVerified:'2026-12-10',sources:[{url:source,supports:'Official named scheme listing; current detailed rules and dates require review'}]};
  if(state==='Kerala')s.eligibility.notes.push('The department retains legacy scheme and renewal notices. Confirm whether the award has been unified or renamed in the current State Means-cum-Merit scheme.');
  if(state==='Madhya Pradesh')s.eligibility.notes.push('NIC documents the named schemes; confirm the department-specific current application route from the official scholarship gateway.');
  const i=catalog.schemes.findIndex(x=>x.id===id);if(i<0)catalog.schemes.push(s);else if(!catalog.schemes[i].detailReview)catalog.schemes[i]=s;
 }
 const p={id:portalId,state,name:state+' · official scholarship sources',url,source,expectedIds:catalog.schemes.filter(s=>s.portalId===portalId).map(s=>s.id).sort(),checkedAt:'2026-12-10',exhaustive:false};
 catalog.coverage.statePortals=catalog.coverage.statePortals.filter(x=>x.id!==portalId).concat(p);
 catalog.coverage.sourceSnapshots=catalog.coverage.sourceSnapshots.filter(x=>x.id!=='state-portal-'+portalId).concat({id:'state-portal-'+portalId,url:source,scope:state+' · named regional schemes (partial inventory; some sources contain historical notices)',checkedAt:'2026-12-10',expectedIds:p.expectedIds});
 added.push(p);
}
catalog.updatedAt='2026-12-10';
catalog.coverage.pending=[...new Set([...catalog.coverage.pending,'All 28 states and 8 UTs have named regional listings; scheme inventories are partial. Current detailed rules, continuation and dates require further review.'])];
writeFileSync('outputs/catalog-remaining-regions.json',JSON.stringify(catalog,null,2)+'\n');
writeFileSync('outputs/remaining-region-hosts.json',JSON.stringify([...new Set(added.flatMap(p=>[new URL(p.url).hostname,new URL(p.source).hostname]))]));
console.log(JSON.stringify({total:catalog.schemes.length,regions:catalog.coverage.statePortals.length,addedSchemes:added.reduce((n,p)=>n+p.expectedIds.length,0)}));
