export type FieldDefinition = {
  label: string;
  help: string;
  options?: [string, string][];
  type?: 'number';
  max?: number;
};

export const STATES_AND_UTS = [
  'Andaman and Nicobar Islands',
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chandigarh',
  'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jammu and Kashmir',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Ladakh',
  'Lakshadweep',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Puducherry',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

export const BASE_FIELD_KEYS = [
  'state',
  'level',
  'class',
  'course',
  'year',
  'income',
  'category',
] as const;

export const SAMPLE_PROFILE_VALUES: Record<string, string> = {
  state: 'Maharashtra',
  level: 'undergraduate',
  course: 'technical',
  year: '1',
  income: '0:250000',
  aicte: 'yes',
  entry: 'first',
  regular: 'yes',
  recognized: 'yes',
  postSecondary: 'yes',
  indian: 'yes',
};

const YES_NO: [string, string][] = [
  ['yes', 'Yes'],
  ['no', 'No'],
];

export const FIELDS: Record<string, FieldDefinition> = {
  state: {
    label: 'State / UT of domicile',
    help: 'Some schemes are for permanent residents of a particular state, even if you study elsewhere.',
    options: STATES_AND_UTS.map((s) => [s, s]),
  },
  level: {
    label: 'Education level',
    help: 'Schemes fund specific stages of education.',
    options: [
      ['school', 'School'],
      ['diploma', 'Diploma'],
      ['undergraduate', 'Undergraduate'],
      ['postgraduate', 'Postgraduate'],
      ['research', 'Research'],
    ],
  },
  class: {
    label: 'Current class',
    help: 'School scholarships can start or renew in particular classes.',
    options: Array.from({ length: 12 }, (_, i) => [String(i + 1), `Class ${i + 1}`]),
  },
  course: {
    label: 'Current course',
    help: 'Use a broad course type. Your exact course may need provider confirmation.',
    options: [
      ['general', 'General degree (BA / BSc / BCom and similar)'],
      ['technical', 'Engineering / technology / architecture / pharmacy'],
      ['medical', 'Medicine / health sciences'],
      ['law', 'Law'],
      ['other', 'Other course'],
    ],
  },
  year: {
    label: 'Current course year',
    help: 'Some scholarships accept only new entrants; others also support later years.',
    options: ['1', '2', '3', '4', '5', '6'].map((v) => [v, `Year ${v}`]),
  },
  income: {
    label: 'Annual family income range',
    help: 'Use the provider’s income definition; some count parents only. If definitions differ, leave this blank and check each scheme. A band crossing a cutoff needs an exact-income check.',
    options: [
      ['0:250000', 'Up to ₹2.5 lakh'],
      ['250001:450000', 'Above ₹2.5 lakh – ₹4.5 lakh'],
      ['450001:800000', 'Above ₹4.5 lakh – ₹8 lakh'],
      ['800001:1500000', 'Above ₹8 lakh – ₹15 lakh'],
      ['1500001:999999999', 'Above ₹15 lakh'],
    ],
  },
  category: {
    label: 'Caste / category · optional',
    help: 'Only used for schemes restricted to a category. Skip if you prefer; we will ask you to check that condition.',
    options: [
      'General',
      'SC',
      'ST',
      'OBC',
      'EBC',
      'DNT',
      'Neo-Buddhist',
      'BC',
      'MBC',
      'DNC',
      'Other',
    ].map((v) => [v, v]),
  },
  aicte: {
    label: 'Is your technical course AICTE approved?',
    help: 'Required for the AICTE degree and diploma schemes.',
    options: YES_NO,
  },
  entry: {
    label: 'How did you enter this course?',
    help: 'Pragati and Saksham accept first-year entrants or second-year lateral entrants.',
    options: [
      ['first', 'First year'],
      ['lateral', 'Second year through lateral entry'],
      ['other', 'Other entry'],
    ],
  },
  girl: {
    label: 'Are you a girl student?',
    help: 'Some schemes specifically support girl students.',
    options: YES_NO,
  },
  age: {
    label: 'Age at the scheme cutoff date',
    help: 'Use the age on the date specified by the provider, which may differ from today.',
    type: 'number',
    max: 100,
  },
  qualifyingMarks: {
    label: 'Marks in the relevant qualifying / previous-year exam (%)',
    help: 'Use the exam named in the scholarship criteria. If different schemes require different exams, check each separately.',
    type: 'number',
    max: 100,
  },
  attendance: {
    label: 'Previous-year attendance (%)',
    help: 'Only used by schemes with a recorded attendance requirement.',
    type: 'number',
    max: 100,
  },
  postMatric: {
    label: 'Does your course require Class X or a higher qualification for admission?',
    help: 'Post-matric schemes require this stage of study. School applicants must normally be in Class XI or XII.',
    options: YES_NO,
  },
  governmentSchool: {
    label: 'Are you in a government school?',
    help: 'PM YASASVI pre-matric guidelines specify government schools; aided/private schools are not automatically included.',
    options: YES_NO,
  },
  residenceArea: {
    label: 'Area where you live',
    help: 'Some girl-student incentives distinguish village and urban residents.',
    options: [
      ['rural', 'Rural / village'],
      ['urban', 'Urban / town / city'],
    ],
  },
  bpl: {
    label: 'Does your family have the required BPL status?',
    help: 'A low income answer alone does not establish official below-poverty-line status.',
    options: YES_NO,
  },
  irdp: {
    label: 'Does your family have IRDP / Antyodaya status?',
    help: 'The Himachal Pradesh scheme names these family classifications.',
    options: YES_NO,
  },
  firstGraduate: {
    label: 'First diploma holder / graduate in your family under the scheme definition?',
    help: 'Check the provider’s first-graduate definition and certificate requirements.',
    options: YES_NO,
  },
  registeredWorkerParent: {
    label: 'Is a parent registered as an unorganized worker with MP Labour Department?',
    help: 'Jan Kalyan education assistance requires the specified worker registration.',
    options: YES_NO,
  },
  goaStudy: {
    label: 'Do your institution and qualifying education meet the Goa Bursary rules?',
    help: 'Check the required Goa examinations for your study level and any qualifying-education relaxation.',
    options: YES_NO,
  },
  guardianOrphan: {
    label: 'Are you an orphan supported by a guardian?',
    help: 'ST pre/post-matric guidelines waive their income test in this situation. Skip if you prefer.',
    options: YES_NO,
  },
  stateCategoryValid: {
    label: 'Is your category officially notified for your state / UT?',
    help: 'A category name alone does not confirm state-specific eligibility. No certificate is collected.',
    options: YES_NO,
  },
  providerPrerequisites: {
    label: 'Can you meet the provider’s evidence and payment prerequisites?',
    help: 'Check the official identity, income/category evidence and DBT requirements. Do not enter account details or upload documents here.',
    options: YES_NO,
  },
  noRepeatClass: {
    label: 'Is this your first scholarship year for the current class?',
    help: 'A repeated class is normally not funded twice. Check stated illness or progression exceptions with the provider.',
    options: YES_NO,
  },
  noOtherScholarship: {
    label: 'Will you hold only this scholarship / stipend?',
    help: 'Some schemes allow you to choose the more beneficial award and permit specified fee concessions or ad-hoc support. Read the combination rules.',
    options: YES_NO,
  },
  noRepeatQualification: {
    label:
      'Is this a new qualification level, rather than a second completed qualification at the same level?',
    help: 'Post-matric rules can exclude a second degree or professional stream at the same level.',
    options: YES_NO,
  },
  stInstitutionEligible: {
    label: 'Does your institution meet the ST post-matric institutional rules?',
    help: 'Check government status or state empanelment, recognition and required private-university accreditation in the guideline.',
    options: YES_NO,
  },
  stTopClassRoute: {
    label: 'Does the ST post-matric route apply instead of the Top Class route?',
    help: 'Students newly admitted to notified Top Class institutions use that scheme. Older PMS awardees may have a continuation exception.',
    options: YES_NO,
  },
  schoolUdise: {
    label: 'Does your recognized school have a valid UDISE code?',
    help: 'The SC pre-matric guideline includes eligible government and recognized private schools in India.',
    options: YES_NO,
  },
  coveredOccupation: {
    label: 'Does a parent / guardian have a certified covered occupation?',
    help: 'Covered occupations: legally defined manual scavenging or hazardous cleaning, tanning/flaying, or waste picking. No occupation description or certificate is collected.',
    options: YES_NO,
  },
  eligibleAdmission: {
    label: 'Was your admission through an eligible transparent process with approved fees?',
    help: 'Check the scholarship’s restrictions on discretionary, management, NRI or spot seats and any provider-approved exceptions.',
    options: YES_NO,
  },
  yasCourseRules: {
    label: 'Does your course satisfy the PM YASASVI exclusions?',
    help: 'Check second-professional-stream, aviation, employment-income and funded pre-exam coaching rules. Use the exact guideline before answering.',
    options: YES_NO,
  },
  scInstitutionEligible: {
    label: 'Does your institution meet SC post-matric recognition and accreditation rules?',
    help: 'Check AISHE/UDISE identification, approved course/seats and applicable NAAC/NBA requirements.',
    options: YES_NO,
  },
  cgAbove12: {
    label: 'Is your Chhattisgarh e-Medha course above Class XII?',
    help: 'The current e-Medha application notice specifies courses above Class XII.',
    options: YES_NO,
  },
  kInstitution: {
    label: 'Is your course/institution eligible under Karnataka Vidyasiri rules?',
    help: 'Check Karnataka statutory-university and recognition rules. PU courses are excluded from the current application notice.',
    options: YES_NO,
  },
  noDepartmentHostel: {
    label: 'Are you outside government/aided hostels and departmental residential colleges?',
    help: 'Vidyasiri supports eligible students who have not been admitted to that hostel provision.',
    options: YES_NO,
  },
  kDistance: {
    label: 'Do you meet Vidyasiri’s residence and distance rule?',
    help: 'Rural home at least 5 km from college, or home and college in different towns/cities. Check the department’s wording.',
    options: YES_NO,
  },
  kCourseRules: {
    label: 'Do you meet Vidyasiri’s course-change and professional-study rules?',
    help: 'No repeated equivalent qualification, prohibited professional switch or practising PG medicine; no more than one course change.',
    options: YES_NO,
  },
  kFamily: {
    label: 'Do you meet Vidyasiri’s family limit?',
    help: 'At most two sons from one family; girl children are exempt from this restriction.',
    options: YES_NO,
  },
  noPmsBenefit: {
    label: 'Will you choose Vidyasiri instead of the separate post-matric benefit?',
    help: 'BCWD allows only one of those two facilities.',
    options: YES_NO,
  },
  goodConduct: {
    label: 'Do you meet the scheme’s conduct requirements?',
    help: 'Check the official misconduct, disciplinary and attendance rules; no personal explanation is requested.',
    options: YES_NO,
  },
  nonCreamyLayer: {
    label: 'Do you hold the applicable non-creamy-layer status?',
    help: 'Use the relevant state/UT category definition. No certificate is collected here.',
    options: YES_NO,
  },
  andamanCourse: {
    label: 'Is your course eligible for Andaman OBC additional scholarship?',
    help: 'Post-X higher/technical study in India, excluding XI/XII, distance study and listed already-funded training.',
    options: YES_NO,
  },
  andamanFamily: {
    label: 'Do you meet the Andaman additional scholarship’s two-child rule?',
    help: 'The rules include an exception for multiple children at the second live birth.',
    options: YES_NO,
  },
  andamanProgress: {
    label: 'Do you meet the Andaman progression and course-change conditions?',
    help: 'Check repeated failure, previously funded periods after changing courses, practising PG medicine, attendance and conduct.',
    options: YES_NO,
  },
  notFullTimeEmployee: {
    label: 'Are you outside full-time employment?',
    help: 'Arunachal state stipend excludes full-time employees.',
    options: YES_NO,
  },
  apApprovedCourse: {
    label: 'Is your course on the Arunachal DHTE stipend list?',
    help: 'Medical/paramedical courses have a different route. Check the current approved-course annexure.',
    options: YES_NO,
  },
  apAttendance: {
    label: 'Do you meet the Arunachal monthly attendance rule?',
    help: 'At least 75% each month, unless a certified health or bereavement exception applies.',
    options: YES_NO,
  },
  apProgress: {
    label: 'Do you meet Arunachal’s progression and conduct rules?',
    help: 'Check the one-time girl-student failure exception and institution-head recommendation, repeated-course restrictions and satisfactory progress.',
    options: YES_NO,
  },
  hpMeritSelected: {
    label: 'Are you in the specified HPBOSE category merit list?',
    help: 'Top 1,250 SC or top 1,000 OBC matric students. A high percentage alone does not prove selection.',
    options: YES_NO,
  },
  hpTwoYears: {
    label: 'Are you within the first two successive years after matric?',
    help: 'The HP merit scheme covers XI/XII or eligible professional/technical courses for those two years.',
    options: YES_NO,
  },
  ukSchool: {
    label: 'Do you study at a recognized school within Uttarakhand?',
    help: 'This state primary-school scholarship requires a school in Uttarakhand.',
    options: YES_NO,
  },
  previousPass: {
    label: 'Did you pass the previous-year examination?',
    help: 'Check scheme-specific first-admission, illness or progression exceptions.',
    options: YES_NO,
  },
  singleSchool: {
    label: 'Are you enrolled in only one school this academic year?',
    help: 'The Uttarakhand guideline excludes simultaneous enrolment in multiple schools.',
    options: YES_NO,
  },
  delhiSchool: {
    label: 'Do you attend an eligible recognized school in Delhi?',
    help: 'Check the provider’s specified school affiliations and local-body coverage.',
    options: YES_NO,
  },
  ewsConditions: {
    label: 'Where required, do you meet the EWS exclusions and certification rules?',
    help: 'For Delhi Pratibha below 75% marks, income alone does not establish all EWS conditions.',
    options: YES_NO,
  },
  mmvyIncome: {
    label: 'Is your father / guardian’s annual income below ₹8 lakh?',
    help: 'MMVY uses this specific income basis and a strict below threshold. Your general family-income band does not settle it.',
    options: YES_NO,
  },
  mmvyRoute: {
    label: 'Do you meet MMVY’s board-mark and admission-route rules?',
    help: 'MP Board XII 70%, CBSE/ICSE 85%; check current JEE/NEET/lateral-entry, institution, main-campus and course-change rules.',
    options: YES_NO,
  },
  mlBookTribe: {
    label: 'Does your community qualify for Meghalaya’s tribal book grant?',
    help: 'Khasi, Jaintia, Garo or another community specifically included by the state for this grant.',
    options: YES_NO,
  },
  mlBookCourse: {
    label: 'Eligible non-technical / non-vocational book-grant course?',
    help: 'Check the current XI-to-PG notice; engineering, medical, paramedical and vocational courses are excluded.',
    options: YES_NO,
  },
  notGovernmentEmployment: {
    label: 'Are you outside government employment?',
    help: 'Meghalaya book grant excludes government employment in any capacity.',
    options: YES_NO,
  },
  mlBookPrevious: {
    label: 'Is this outside an already funded book-grant course change?',
    help: 'An additional grant is not provided after changing a course already supported by this book grant.',
    options: YES_NO,
  },
  tnPmsRoute: {
    label: 'Tamil Nadu post-matric route',
    help: 'The school income exception differs from college support. Select the route that matches your current study.',
    options: [
      ['college', 'Eligible college / ITI / diploma course'],
      ['schoolBC', 'XI/XII English medium · BC'],
      ['schoolMBC', 'XI/XII · MBC / DNC'],
    ],
  },
  tnPmsCourse: {
    label: 'Do your course, school medium and fee route qualify for Tamil Nadu post-matric support?',
    help: 'School: XI/XII applicable exam-fee reimbursement. College: ITI/polytechnic, PG, professional or PhD; general three-year degree support uses the separate free-education route.',
    options: YES_NO,
  },
  tnProfessional: {
    label: 'Eligible professional course through Tamil Nadu government-quota single-window admission?',
    help: 'Check government, aided or self-financing college eligibility. General management-quota admission does not satisfy this rule.',
    options: YES_NO,
  },
  tnRuralSchool: {
    label: 'Government / aided rural school outside Chennai district?',
    help: 'Tamil Nadu’s rural girls incentive excludes Chennai district.',
    options: YES_NO,
  },
  delhiEvidence: {
    label: 'Can you provide the scheme’s Delhi category / domicile evidence?',
    help: 'Delhi guidelines specify the issuing authority and a domicile-certificate exception for SC certificates issued elsewhere.',
    options: YES_NO,
  },
  delhiPrivateSchool: {
    label: 'Eligible Delhi public/private school under the tuition-fee scheme?',
    help: 'Check recognition/affiliation by Delhi Education Department or municipal local bodies.',
    options: YES_NO,
  },
  delhiCollege: {
    label: 'Recognized college and eligible Delhi merit course group?',
    help: 'Check the listed professional/general course groups; certificate courses must last at least one year.',
    options: YES_NO,
  },
  delhiGap: {
    label: 'Can you meet Delhi college merit’s gap-affidavit requirements?',
    help: 'The guideline specifies an affidavit for a gap up to three years. Confirm longer gaps directly with the department.',
    options: YES_NO,
  },
  delhiTopper: {
    label: 'Do you satisfy Delhi’s completed-degree category-topper requirements?',
    help: 'X and XII in Delhi; SC/ST/OBC topper in the university discipline of a completed professional/technical degree; one award only.',
    options: YES_NO,
  },
  mzCourse: {
    label: 'Does your course meet Mizoram merit’s professional-study restrictions?',
    help: 'No second professional qualification at the same level; PG medicine only without medical practice.',
    options: YES_NO,
  },
  mzAward: {
    label: 'Will you avoid accepting another scholarship / stipend of higher value?',
    help: 'Mizoram merit lets you choose the more beneficial award. Notify the awarding authority through your principal.',
    options: YES_NO,
  },
  ngResident: {
    label: 'Do you satisfy Nagaland merit’s residence route?',
    help: 'Indigenous inhabitant, or permanently settled non-indigenous resident in the top ten of a board/university within Nagaland.',
    options: YES_NO,
  },
  ngMeritRoute: {
    label: 'Do you meet Nagaland merit’s course-year and marks table?',
    help: 'Fresh: first year (engineering lateral-entry exception), school/diploma/degree 80%, B.Ed/PG 70%; renewals school/diploma 80%, degree/PG 70%. Follow the specified best-five/all-paper calculation.',
    options: YES_NO,
  },
  ngCourse: {
    label: 'Do you meet Nagaland merit’s progression and course rules?',
    help: 'No failed/repeated class or previously funded same-level switch; diploma/certificate at least two years; NIOS prescribed subject combination.',
    options: YES_NO,
  },
  notGovernmentEmployee: {
    label: 'Are you outside government / semi-government employment?',
    help: 'Nagaland merit excludes those employees.',
    options: YES_NO,
  },
  ngAttendance: {
    label: 'Can you meet Nagaland merit’s attendance and institution verification requirements?',
    help: 'Check 75% attendance and the institution/hard-copy route, including the outside-Nagaland Part B requirements.',
    options: YES_NO,
  },
  kCategory: {
    label: 'Karnataka backward-class subcategory',
    help: 'Vidyasiri uses different income and first-application marks limits by subcategory.',
    options: [
      ['1', 'Category 1'],
      ['2A', 'Category 2A'],
      ['3A', 'Category 3A'],
      ['3B', 'Category 3B'],
    ],
  },
  sainikSujanpur: {
    label: 'Do you study at Sainik School Sujanpur Tihra?',
    help: 'This Himachal Pradesh scholarship applies to the named school only.',
    options: YES_NO,
  },
  twoGirls: {
    label: 'At most two girls in your family receiving Pragati?',
    help: 'Pragati limits support to two girl children per family.',
    options: YES_NO,
  },
  gapYears: {
    label: 'Years between qualifying exam and course admission',
    help: 'The linked Pragati rules allow a gap of at most two years.',
    type: 'number',
    max: 50,
  },
  noOtherAid: {
    label: 'Are you receiving no other financial assistance?',
    help: 'The linked AICTE rules restrict other scholarships, salary and stipends. Confirm current combination rules.',
    options: YES_NO,
  },
  disability: {
    label: 'Certified disability percentage',
    help: 'Saksham specifies at least 40%. Do not upload any certificate.',
    type: 'number',
    max: 100,
  },
  swanath: {
    label: 'Does a Swanath family circumstance apply?',
    help: 'Optional. No personal description or proof is collected here. Check the official definitions.',
    options: [
      ['orphan', 'Orphan'],
      ['covid', 'Either or both parents died due to COVID-19'],
      ['martyr', 'Ward of forces martyred in action'],
      ['illness', 'Specified parental critical illness / accident circumstance'],
      ['none', 'None of these'],
    ],
  },
  regular: {
    label: 'Are you studying in regular full-time mode?',
    help: 'Several degree schemes exclude distance or online study.',
    options: YES_NO,
  },
  recognized: {
    label: 'Is your course and institution officially recognized?',
    help: 'CSSS and UGC require eligible recognized programmes.',
    options: YES_NO,
  },
  above80: {
    label: 'Above the 80th percentile in your Class 12 board / stream?',
    help: 'CSSS uses your board percentile, not 80% marks.',
    options: YES_NO,
  },
  notifiedSC: {
    label: 'Is your institution notified for Top Class SC?',
    help: 'Only institutions in the official notified list qualify.',
    options: YES_NO,
  },
  eligibleSchool: {
    label: 'Government, aided or local-body school?',
    help: 'NMMS excludes private and certain centrally run or residential schools.',
    options: YES_NO,
  },
  nmmsSelected: {
    label: 'Selected in the state NMMS examination?',
    help: 'NMMS fresh awards require state selection.',
    options: YES_NO,
  },
  postSecondary: {
    label: 'Are you pursuing post-secondary education or higher?',
    help: 'The Maharashtra scheme supports education after secondary school.',
    options: YES_NO,
  },
  marks12: {
    label: 'Class 12 marks (%)',
    help: 'Some schemes require a Class 12 percentage. This is separate from a board percentile; check required subjects.',
    type: 'number',
    max: 100,
  },
  indian: {
    label: 'Are you a resident Indian citizen?',
    help: 'Some schemes require Indian citizenship. Check residence rules separately.',
    options: YES_NO,
  },
  rfCourse: {
    label: 'Does your degree meet Reliance’s course conditions?',
    help: 'Entry after Class 12; excludes Class 10 diploma entrants and two-year or six-year degrees.',
    options: YES_NO,
  },
};
