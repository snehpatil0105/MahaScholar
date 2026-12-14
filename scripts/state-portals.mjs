// Offline manual transcription of official state directories checked 2026-12-10.
// Writes a candidate only. Existing IDs are preserved; no crawler or private endpoint.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const catalog=JSON.parse(readFileSync('public/catalog.json','utf8'));
const levels=['school','diploma','undergraduate','postgraduate','research'];
const portals=[
 {id:'mahadbt',state:'Maharashtra',name:'MahaDBT 2.0',url:'https://mahadbt2.maharashtra.gov.in/',source:'https://mahadbt.maharashtra.gov.in/'},
 {id:'odisha',state:'Odisha',name:'Odisha State Scholarship Portal',url:'https://scholarship.odisha.gov.in/',source:'https://dhe.odisha.gov.in/en/dhe-schemes-scholarship/guidelines'},
 {id:'west-bengal',state:'West Bengal',name:'West Bengal · SVMCM / OASIS / Minority schemes',url:'https://svmcm.wb.gov.in/',source:'https://www.oasis.wb.gov.in/'},
 {id:'jnanabhumi',state:'Andhra Pradesh',name:'JnanaBhumi',url:'https://jnanabhumi.ap.gov.in/',source:'https://jnanabhumi.ap.gov.in/'},
 {id:'epass',state:'Telangana',name:'Telangana ePASS',url:'https://telanganaepass.cgg.gov.in/',source:'https://telanganaepass.cgg.gov.in/OverseasLinks.jsp'},
 {id:'bihar-pms',state:'Bihar',name:'Bihar Post-Matric Scholarship',url:'https://pmsonline.bihar.gov.in/pms/pms_online/Default.aspx',source:'https://scstpmsonline.bihar.gov.in/2026-27/pms/pms_online/'},
 {id:'ekalyan',state:'Jharkhand',name:'Jharkhand e-Kalyan',url:'https://ekalyan.cgg.gov.in/',source:'https://www.cgg.gov.in/it_project/e-kalyan-government-of-jharkhand/'},
 {id:'digital-gujarat',state:'Gujarat',name:'Digital Gujarat / department schemes',url:'https://www.digitalgujarat.gov.in/',source:'https://sje.gujarat.gov.in/ddcw/Sitemap?lang=english'},
 {id:'rajasthan',state:'Rajasthan',name:'Rajasthan Scholarship Portal',url:'https://scholarship.rajasthan.gov.in/',source:'https://scholarship.rajasthan.gov.in/'},
 {id:'haryana',state:'Haryana',name:'Har-Chhatravratti',url:'https://harchhatravratti.highereduhry.ac.in/',source:'https://harchhatravratti.highereduhry.ac.in/'}
];
const upsert=s=>{const i=catalog.schemes.findIndex(x=>x.id===s.id);if(i<0)catalog.schemes.push(s);else catalog.schemes[i]=s;};
function listing(portal,id,name,source=portal.source,studyLevels=levels){return {id,name,provider:`${portal.state} · ${portal.name}`,providerType:'state',academicYear:null,levels:studyLevels,levelUnconfirmed:studyLevels===levels,states:[portal.state],portalId:portal.id,verificationLevel:'listing',summary:`${name}. Confirm the current course, category and application-cycle requirements on the official source.`,award:{headline:'Confirm award details',details:'The scheme is individually named in an official source. Award rates and exceptions have not yet been fully recorded.'},applications:{fresh:{opens:null,closes:null,note:'Fresh dates are unverified; do not use old notices for the current academic year.'},renewal:{opens:null,closes:null,note:'Renewal dates and progression rules need separate confirmation.'}},eligibility:{rules:[{field:'official',op:'unknown',label:'Confirm domicile, category, income, recognized course/institution, other-aid restrictions and the current scheme exceptions with the provider.'}],complete:false,notes:['Listing verification confirms identity, not complete eligibility or current application availability.']},sourceUrl:source,applicationUrl:portal.url,lastVerified:'2026-12-10',sources:[{url:source,supports:'Official named scheme listing; detailed conditions still require review'}]};}
const portal=id=>portals.find(p=>p.id===id);
// Attach existing schemes without duplicating previously recorded entries.
for(const s of catalog.schemes){const p=portals.find(p=>s.providerType==='state'&&s.states?.includes(p.state)&&((p.state==='Maharashtra'&&s.id.startsWith('maharashtra-'))||s.states.length===1));if(p)s.portalId=p.id;}
const hr=portal('haryana');
const hrRows=[
 ['hr-sc-stipend','Consolidated Stipend · SC Students','2026-12-31'],
 ['hr-freedom-stipend','Stipend · Grandchildren of Freedom Fighters','2026-12-31'],
 ['hr-sc-books','Free Books · SC Students','2026-12-31'],
 ['hr-ug-girls','State Merit Scholarship · UG Girls','2026-12-31'],
 ['hr-meritorious','Haryana State Meritorious Incentives','2026-12-31'],
 ['hr-meritorious-cbse','Haryana Meritorious Incentives · CBSE','2026-12-31'],
 ['hr-ug-pg-merit','State Merit Scholarship · UG / PG','2026-12-31'],
 ['hr-lower-income','Lower Income Group Scheme','2026-12-31'],
 ['hr-technical-mcm','Technical Merit-cum-Means Scholarship','2024-06-30'],
 ['hr-sc-tuition','Tuition Fee Reimbursement · SC Students','2024-03-30'],
 ['hr-sc-transport','Transport Reimbursement · SC Students','2024-03-30'],
 ['hr-hscst','HSCST Fellowship','2026-09-03'],
 ['hr-pose','Promotion of Science Education · POSE','2027-01-12'],
 ['hr-kalpana-chawla','Kalpana Chawla Scholarship · Engineering Girls','2026-08-10']
];
for(const [id,name,closes] of hrRows){const s=listing(hr,id,name);s.applications.fresh={opens:null,closes,status:closes>='2026-12-10'?'open':'closed',note:'Portal explicitly publishes this student closing date. No separate opening / renewal date has been verified.'};if(closes<'2026-01-01'){s.summary='Historical closed listing. Confirm whether this scheme has a newer application cycle.';s.eligibility.notes.push('The directory still displays a 2024 closed window; current-year availability is unknown.');}upsert(s);}
for(const [id,category] of [['hr-postmatric-sc','SC'],['hr-postmatric-bc','BC']]){const s=listing(hr,id,`Post-Matric Scholarship · ${category}`,'https://harchhatravratti.highereduhry.ac.in/Eligibility');s.applicationUrl='https://scholarships.gov.in/';s.sources.push({url:'https://harchhatravratti.highereduhry.ac.in/Notice',supports:'2026–27 category-based post-matric application routing to NSP'});s.eligibility.notes.push('The state portal eligibility table names this scheme; the latest state notice directs relevant 2026–27 category-based post-matric applications to NSP. Check the applicable notice first.');upsert(s);}
const rj=portal('rajasthan');
const rjRows=[
 ['rj-cm-higher','Chief Minister Higher Education Scholarship'],
 ['rj-devnarayan-incentive','Devnarayan Girls · UG / PG Incentive'],
 ['rj-devnarayan-scooty','Devnarayan Girls Scooty Assistance'],
 ['rj-merit-girls-scooty','Meritorious Girls Scooty Assistance'],
 ['rj-free-higher','Nishulk Uchh Siksha Yojna'],
 ['rj-bed-sambal','Widow / Divorcee B.Ed Sambal'],
 ['rj-anuprati-state','Anuprati · State Engineering / Medical Admission'],
 ['rj-anuprati-premier','Anuprati · Premier Institution Admission'],
 ['rj-anuprati-exam','Anuprati · UPSC / RPSC Incentive'],
 ['rj-dnt-postmatric','Ambedkar Post-Matric · DNT Students'],
 ['rj-sarvjan-higher','Sarvjan Higher Education Scholarship'],
 ['rj-obc-postmatric','Post-Matric Scholarship · OBC'],
 ['rj-sbc-postmatric','Post-Matric Scholarship · SBC'],
 ['rj-sc-postmatric','Post-Matric Scholarship · SC'],
 ['rj-st-postmatric','Post-Matric Scholarship · ST'],
 ['rj-tribal-research','Tribal / Sahariya Research Fellowship'],
 ['rj-tribal-girls-school','Tribal Girls · Classes 11–12 Assistance'],
 ['rj-tribal-girls-college','Tribal Girls · College Assistance'],
 ['rj-tribal-neet-jee','Tribal NEET / JEE Coaching Assistance'],
 ['rj-sahariya-bed','Sahariya B.Ed Incentive'],
 ['rj-sahariya-bstc','Sahariya BSTC Incentive'],
 ['rj-sahariya-college','Sahariya General College Incentive'],
 ['rj-sahariya-nursing','Sahariya Nursing Incentive'],
 ['rj-sahariya-school','Sahariya School Student Assistance'],
 ['rj-tribal-scooty','Tribal Meritorious Girls Scooty'],
 ['rj-tribal-rent','Tribal College Rent Reimbursement'],
 ['rj-talented-boys','First-Class Talented Boys Scholarship']
];
for(const [id,name] of rjRows){const s=listing(rj,id,name);s.eligibility.notes.push('The official directory includes old 2019–20 notices. Listing identity is retained, but current continuation, name, benefits and application route must be confirmed; no historic deadline is reused.');upsert(s);}
const gj=portal('digital-gujarat'),gjIndex='https://sje.gujarat.gov.in/ddcw/Sitemap?lang=english';
const gjRows=[
 ['gj-pre-ssc-sebc','Pre-SSC · SEBC / EBC / Minority','1474'],
 ['gj-post-ssc-girls','Post-SSC Scholarship · Girls','1478'],
 ['gj-food-bill','Medical / Engineering Food Bill Assistance','1480'],
 ['gj-instruments','Medical / Engineering Instrument Assistance','1482'],
 ['gj-post-ssc-boys','Post-SSC Scholarship · Boys','1484'],
 ['gj-sebc-hostellers','Post-SSC · SEBC Hostellers','1486'],
 ['gj-post-ssc-minority','Post-SSC · Minority Students','1488'],
 ['gj-higher-secondary','Classes 11–12 Course Scholarship','1490'],
 ['gj-minority-mcm','Minority Merit-cum-Means Scholarship','1492'],
 ['gj-technical','Technical / Professional Course Scholarship','1494'],
 ['gj-mphil-phd','M.Phil / Ph.D Scholarship','1518'],
 ['gj-most-backward-pre','Pre-SSC · Most Backward Classes','1717'],
 ['gj-ntdnt-self-financed','NT / DNT Self-Financed Study Assistance','2226'],
 ['gj-minority-pre-css','Minority Pre-Matric · Centrally Sponsored','2410'],
 ['gj-ntdnt-pre','Pre-SSC · Nomadic / Denotified Tribes','2520']
];
for(const [id,name,number] of gjRows){const s=listing(gj,id,name,gjIndex);s.sources.push({url:'https://sje.gujarat.gov.in/ddcw/schemes/'+number,supports:'Official linked scheme page; several detail pages could not be accessed during checking'});s.eligibility.notes.push('Department pages can contain historical rates or former application gateways. Confirm whether Digital Gujarat, NSP or the department handles the current scheme cycle.');upsert(s);}
upsert(listing(gj,'gj-sc-girls-buddh','Bhagwan Budhdh Post-SSC Scholarship · SC Girls','https://sje.gujarat.gov.in/DSCW/schemes/1519?lang=English'));
const wb=portal('west-bengal');
for(const category of ['SC','ST','OBC'])for(const stage of ['pre','post']){const s=listing(wb,`wb-oasis-${stage}-${category.toLowerCase()}`,`${stage==='pre'?'Pre':'Post'}-Matric Scholarship · ${category} (OASIS)`,'https://www.oasis.wb.gov.in/',stage==='pre'?['school']:levels);s.applicationUrl='https://www.oasis.wb.gov.in/';s.academicYear='2026-27';s.eligibility.notes.push('OASIS names this category / stage for 2026–27. No student closing date or complete scheme criteria were verified.');upsert(s);}
const comp=listing(wb,'wb-oasis-pre-component2','Pre-Matric SC Component II · Parent Occupation','https://www.oasis.wb.gov.in/',['school']);comp.applicationUrl='https://www.oasis.wb.gov.in/';comp.eligibility.notes.push('Confirm the specified parental occupations and other Component-II conditions from the official certificate/guidelines.');upsert(comp);
for(const [id,name,source] of [
 ['wb-minority-pre','Aikyashree Minority Pre-Matric','https://wb.gov.in/duare_sarkar/Aikyashree.pdf'],
 ['wb-minority-post','Aikyashree Minority Post-Matric','https://wb.gov.in/duare_sarkar/Aikyashree.pdf'],
 ['wb-minority-mcm','Aikyashree Minority Merit-cum-Means','https://wb.gov.in/duare_sarkar/Aikyashree.pdf'],
 ['wb-talent-support','Minority Talent Support Programme','https://howrah.gov.in/minority-affairs-madrasah-education/']
]){const s=listing(wb,id,name,source);s.applicationUrl='https://www.wbmdfcscholarship.in/';s.eligibility.notes.push('Verify the current Aikyashree/WBMDFC notice and application route. Older guidance does not establish an active window.');upsert(s);}
const od=portal('odisha');
for(const [id,name,source] of [
 ['odisha-gopabandhu','Gopabandhu Sikhya Sahayata Yojana',od.source],
 ['odisha-fakir-mohan','Vyasakabi Fakir Mohan Bhasabruti',od.source],
 ['odisha-banishree','Banishree · Students with Special Needs','https://ssepd.odisha.gov.in/sites/default/files/2026-03/13%20GUIDELINES%20ON%20BANISHREE.pdf']
])upsert(listing(od,id,name,source));
const ap=portal('jnanabhumi');
for(const [id,name,description] of [
 ['ap-postmatric-rtf','Post-Matric · Reimbursement of Tuition Fee (RTF)','Eligible tuition / approved fee reimbursement; this is the fee component, distinct from maintenance support.'],
 ['ap-postmatric-mtf','Post-Matric · Maintenance Fee Support (MTF)','Maintenance assistance for eligible post-matric students; separate from the tuition reimbursement component.'],
 ['ap-prematric','Pre-Matric Scholarship','Support for eligible students at the pre-matric stage.']
]){const s=listing(ap,id,name);s.summary=description;s.sources.push({url:'https://jnanabhumiexams.apcfss.in/',supports:'Official JnanaBhumi programme description naming RTF, MTF and pre-matric support; application gateway is jnanabhumi.ap.gov.in'});upsert(s);}
const tg=portal('epass');
for(const [id,name] of [
 ['tg-overseas-sc','Ambedkar Overseas Vidya Nidhi · SC'],
 ['tg-overseas-st','Ambedkar Overseas Vidya Nidhi · ST'],
 ['tg-overseas-minority','Chief Minister Overseas Scholarship · Minorities'],
 ['tg-overseas-bc-ebc','Mahatma Jyothiba Phule Overseas Vidya Nidhi · BC / EBC']
]){const s=listing(tg,id,name,tg.source,['postgraduate','research']);s.sources.push({url:'https://telanganaepass.cgg.gov.in/downloads/GoMsNo-66_ST.PDF',supports:'Official government order distinguishes the overseas scheme categories'});upsert(s);}
const bi=portal('bihar-pms'),scst=listing(bi,'bihar-sc-st-postmatric','Post-Matric Scholarship · SC / ST',bi.source);scst.applicationUrl='https://scstpmsonline.bihar.gov.in/2026-27/pms/pms_online/';scst.academicYear='2026-27';scst.applications.fresh={opens:'2026-07-15',closes:'2026-09-30',note:'Published student window. Check the provider for any subsequent reopening; none is recorded here.'};upsert(scst);
const jh=portal('ekalyan'),pre=listing(jh,'jharkhand-prematric','e-Kalyan Pre-Matric Scholarship',jh.source,['school']);pre.eligibility.notes.push('CGG, the official technical partner, confirms that e-Kalyan covers pre- and post-matric schemes. The current category-specific rules and dates require verification.');upsert(pre);
// Deterministic portal inventory; no claim that each portal is exhaustively cataloged.
for(const p of portals)p.expectedIds=catalog.schemes.filter(s=>s.portalId===p.id).map(s=>s.id).sort();
const retained=(catalog.coverage.statePortals??[]).filter(p=>!portals.some(n=>n.id===p.id));
catalog.updatedAt='2026-12-10';catalog.coverage.statePortals=retained.concat(portals.map(p=>({...p,checkedAt:'2026-12-10',exhaustive:false})));
catalog.coverage.sourceSnapshots=catalog.coverage.sourceSnapshots.filter(s=>!portals.some(p=>s.id==='state-portal-'+p.id)).concat(portals.map(p=>({id:'state-portal-'+p.id,url:p.source,scope:p.name+' · individually named entries checked 10 December 2026 (partial / may include historical listings)',checkedAt:'2026-12-10',expectedIds:p.expectedIds})));
catalog.coverage.pending=[...new Set([...catalog.coverage.pending,'Full current-cycle reconciliation of the ten state portals; inaccessible detail pages and historical notices remain flagged'])];
mkdirSync('outputs',{recursive:true});writeFileSync('outputs/catalog-state-portals.json',JSON.stringify(catalog,null,2)+'\n');console.log(JSON.stringify({total:catalog.schemes.length,portals:portals.map(p=>({state:p.state,entries:p.expectedIds.length}))},null,2));
