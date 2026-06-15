// data/maternal.js — Mother & Child Health Tracker Data
// Bilingual: English + Telugu

// ── ICDS & Maternal Schemes ──
var MATERNAL_SCHEMES = [
  {
    icon: '🤰',
    name: { en: 'Arogyalakshmi (Telangana)', te: 'ఆరోగ్యలక్ష్మి (తెలంగాణ)' },
    desc: { en: 'Free nutritious meals for pregnant & lactating women at Anganwadis. Covers iron, folic acid, protein supplements.', te: 'అంగన్‌వాడీలలో గర్భిణీ & పాలిచ్చే తల్లులకు ఉచిత పోషకాహారం. Iron, Folic Acid supplements అందిస్తారు.' },
    benefit: { en: '₹1,500/month nutrition support + free meals', te: '₹1,500/నెల పోషణ సహాయం + ఉచిత భోజనం' },
    eligibility: { en: 'Pregnant women & mothers with children <6 years', te: 'గర్భిణీ మహిళలు & 6 సంవత్సరాల లోపు పిల్లల తల్లులు' },
    url: 'https://wdcw.telangana.gov.in',
    color: 'var(--purple)',
    colorBg: 'var(--purple-bg)'
  },
  {
    icon: '🏥',
    name: { en: 'Janani Suraksha Yojana (JSY)', te: 'జననీ సురక్ష యోజన (JSY)' },
    desc: { en: 'Cash incentive for institutional delivery. BPL mothers get ₹1,400 (rural) for delivering in govt hospital.', te: 'సర్కారు ఆసుపత్రిలో ప్రసవం చేసుకున్న BPL తల్లులకు ₹1,400 (గ్రామీణ) నగదు సహాయం.' },
    benefit: { en: 'Rural BPL: ₹1,400 | Urban BPL: ₹1,000 cash', te: 'గ్రామీణ BPL: ₹1,400 | పట్టణ BPL: ₹1,000 నగదు' },
    eligibility: { en: 'All pregnant women delivering at govt health facilities', te: 'ప్రభుత్వ ఆసుపత్రులలో ప్రసవించే అన్ని గర్భిణులు' },
    url: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309',
    color: 'var(--blue)',
    colorBg: 'var(--blue-bg)'
  },
  {
    icon: '💊',
    name: { en: 'PM Matru Vandana Yojana (PMMVY)', te: 'PM మాతృ వందన యోజన (PMMVY)' },
    desc: { en: '₹5,000 maternity benefit for first live birth. Paid in 3 installments to promote ANC check-ups & institutional delivery.', te: 'మొదటి ప్రసవానికి ₹5,000 మాతృత్వ ప్రయోజనం. ANC check-ups ప్రోత్సహించేందుకు 3 వాయిదాల్లో అందిస్తారు.' },
    benefit: { en: '₹5,000 in 3 installments (₹1000 + ₹2000 + ₹2000)', te: '₹5,000 మూడు వాయిదాల్లో (₹1000 + ₹2000 + ₹2000)' },
    eligibility: { en: 'First live birth, woman aged 19+, Aadhaar linked bank account', te: 'మొదటి ప్రసవం, వయసు 19+, ఆధార్ linked bank account' },
    url: 'https://pmmvy.wcd.gov.in',
    color: 'var(--green)',
    colorBg: 'var(--glow2)'
  },
  {
    icon: '🧒',
    name: { en: 'ICDS (Anganwadi Services)', te: 'ICDS (అంగన్‌వాడీ సేవలు)' },
    desc: { en: 'Supplementary nutrition, immunization, health check-ups, pre-school education for children 0–6 years and pregnant/lactating women.', te: '0–6 సంవత్సరాల పిల్లలు మరియు గర్భిణులకు అదనపు పోషణ, టీకాలు, health check-ups, ప్రాథమిక చదువు.' },
    benefit: { en: 'Free nutrition, vaccines, health check every month', te: 'ఉచిత పోషణ, టీకాలు, నెలవారీ health check' },
    eligibility: { en: 'Children 0–6 years, pregnant & lactating women (all categories)', te: '0–6 సంవత్సరాల పిల్లలు, అన్ని వర్గాల గర్భిణులు' },
    url: 'https://wdcw.telangana.gov.in',
    color: 'var(--gold)',
    colorBg: 'var(--gold-bg)'
  },
  {
    icon: '🌸',
    name: { en: 'KCR Kits (Telangana)', te: 'KCR కిట్స్ (తెలంగాణ)' },
    desc: { en: 'Baby care kit worth ₹12,000 with 18 items including clothes, utensils, nutrition for newborns delivered at govt hospitals.', te: 'సర్కారు ఆసుపత్రిలో ప్రసవానికి ₹12,000 విలువైన 18 items తో baby care kit.' },
    benefit: { en: '18-item baby kit worth ₹12,000 for govt hospital deliveries', te: '₹12,000 విలువైన 18 వస్తువుల baby kit' },
    eligibility: { en: 'All mothers delivering at Telangana govt hospitals', te: 'తెలంగాణ ప్రభుత్వ ఆసుపత్రిలో ప్రసవించే అన్ని తల్లులు' },
    url: 'https://health.telangana.gov.in',
    color: 'var(--red)',
    colorBg: 'var(--red-bg)'
  }
];

// ── Vaccination Schedule ──
var VACCINE_SCHEDULE = [
  { age: 'At Birth',    age_te: 'జన్మ సమయంలో',   vaccines: ['BCG', 'OPV-0', 'Hepatitis-B'], note: { en: 'Give within 24 hours of birth', te: '24 గంటల్లో ఇవ్వాలి' } },
  { age: '6 Weeks',     age_te: '6 వారాలు',        vaccines: ['DPT-1', 'OPV-1', 'Hib-1', 'IPV-1', 'PCV-1', 'Rotavirus-1'], note: { en: 'First set of primary vaccines', te: 'మొదటి టీకాల సెట్' } },
  { age: '10 Weeks',    age_te: '10 వారాలు',       vaccines: ['DPT-2', 'OPV-2', 'Hib-2', 'IPV-2', 'PCV-2', 'Rotavirus-2'], note: { en: 'Second dose of primary vaccines', te: 'రెండవ dose' } },
  { age: '14 Weeks',    age_te: '14 వారాలు',       vaccines: ['DPT-3', 'OPV-3', 'Hib-3', 'IPV-3', 'PCV-3', 'Rotavirus-3'], note: { en: 'Complete primary immunization', te: 'ప్రాథమిక టీకాలు పూర్తి' } },
  { age: '6 Months',    age_te: '6 నెలలు',         vaccines: ['OPV-4', 'Hepatitis-B (2nd)'], note: { en: 'Start semi-solid food', te: 'పాల తోపాటు మెత్తటి ఆహారం మొదలుపెట్టండి' } },
  { age: '9 Months',    age_te: '9 నెలలు',         vaccines: ['Measles-1 (MR-1)', 'OPV-5', 'Vit-A (1st)'], note: { en: 'Important Measles vaccine', te: 'ముఖ్యమైన Measles టీక' } },
  { age: '12 Months',   age_te: '12 నెలలు (1 yr)', vaccines: ['Hepatitis-A (1st)'], note: { en: 'Child turns 1 — milestone check', te: 'పిల్లలికి 1 సంవత్సరం — milestone check' } },
  { age: '15 Months',   age_te: '15 నెలలు',        vaccines: ['MMR-1', 'Varicella-1', 'PCV-Booster'], note: { en: 'Booster doses begin', te: 'Booster doses మొదలు' } },
  { age: '16–24 Months',age_te: '16–24 నెలలు',     vaccines: ['DPT Booster-1', 'OPV Booster', 'Vit-A (2nd–9th)', 'MR-2'], note: { en: 'Critical booster period', te: 'ముఖ్యమైన Booster period' } },
  { age: '5 Years',     age_te: '5 సంవత్సరాలు',    vaccines: ['DPT Booster-2', 'MMR-2', 'Varicella-2'], note: { en: 'Pre-school boosters', te: 'School మొదలుకు ముందు Boosters' } }
];

// ── ANC Checkup Schedule ──
var ANC_SCHEDULE = [
  { week: 'Week 8–12',  week_te: '8–12 వారాలు',   label: 'ANC-1', label_te: 'ANC-1 (మొదటి check)', visits: [{ en: 'Blood group & Hb test', te: 'Blood group & Hb test' }, { en: 'Weight & BP check', te: 'బరువు & BP' }, { en: 'Urine test', te: 'Urine పరీక్ష' }, { en: 'IFA tablets start', te: 'IFA మాత్రలు మొదలు' }, { en: 'TT-1 injection', te: 'TT-1 ఇంజెక్షన్' }] },
  { week: 'Week 14–26', week_te: '14–26 వారాలు',  label: 'ANC-2', label_te: 'ANC-2', visits: [{ en: 'Anomaly scan (USG)', te: 'Anomaly scan (USG)' }, { en: 'Blood sugar check', te: 'Blood sugar' }, { en: 'TT-2 injection', te: 'TT-2 ఇంజెక్షన్' }, { en: 'Nutritional counseling', te: 'పోషణ సలహా' }] },
  { week: 'Week 28–32', week_te: '28–32 వారాలు',  label: 'ANC-3', label_te: 'ANC-3', visits: [{ en: 'Growth scan', te: 'Growth scan' }, { en: 'Hb repeat test', te: 'Hb మళ్ళీ పరీక్ష' }, { en: 'Birth planning discussion', te: 'Delivery planning' }, { en: 'Danger signs counseling', te: 'ప్రమాద సంకేతాల సలహా' }] },
  { week: 'Week 34–40', week_te: '34–40 వారాలు',  label: 'ANC-4', label_te: 'ANC-4 (చివరి check)', visits: [{ en: 'Final position check', te: 'Baby position check' }, { en: 'Delivery hospital selection', te: 'Delivery ఆసుపత్రి నిర్ణయం' }, { en: 'Prepare for delivery', te: 'Delivery కు సన్నద్ధత' }] }
];

// ── Nutrition Danger Signs ──
var NUTRITION_DANGER = {
  severe: {
    en: ['MUAC tape reading RED (< 11.5 cm) — Severe Acute Malnutrition', 'Visible severe wasting — ribs, hip bones clearly visible', 'Bilateral pitting edema — both feet/legs swell when pressed', 'Child unconscious or convulsing', 'Refusing to eat or drink completely'],
    te: ['MUAC tape RED (< 11.5 cm) — తీవ్రమైన అపోషణ', 'స్పష్టంగా కనిపించే చిక్కిపోవడం — పక్కటెముకలు, మూపురం కనిపిస్తున్నాయి', 'రెండు కాళ్ళూ, పాదాలూ నొక్కితే గుంత పడటం (Edema)', 'పిల్లవాడు స్పృహ కోల్పోవడం లేదా మూర్ఛలు', 'తినటానికి లేదా తాగటానికి పూర్తిగా నిరాకరించడం']
  },
  moderate: {
    en: ['MUAC tape YELLOW (11.5–12.5 cm) — Moderate Acute Malnutrition', 'Child not gaining weight for 2+ months', 'Frequent illness — repeated diarrhea, fever, cough', 'Hair discoloration (reddish/brown) — protein deficiency', 'Swollen belly with thin limbs'],
    te: ['MUAC tape YELLOW (11.5–12.5 cm) — మితమైన అపోషణ', '2+ నెలలుగా బరువు పెరగలేదు', 'తరచూ జబ్బు — మళ్ళీ మళ్ళీ విరేచనాలు, జ్వరం, దగ్గు', 'జుట్టు రంగు మారడం (ఎర్రగా/గోధుమ రంగు) — Protein లోపం', 'పొట్ట ఉబ్బి, చేతులు కాళ్ళు సన్నగా ఉండటం']
  }
};

// ── MUAC Color Reference ──
var MUAC_GUIDE = [
  { color: 'green',  range: '> 12.5 cm', label: { en: 'Normal', te: 'సాధారణం' }, action: { en: 'Continue good nutrition & regular check-ups', te: 'మంచి పోషణ & నెలవారీ check-up కొనసాగించండి' } },
  { color: 'yellow', range: '11.5–12.5 cm', label: { en: 'Moderate Malnutrition (MAM)', te: 'మితమైన అపోషణ (MAM)' }, action: { en: 'Visit Anganwadi — get supplementary nutrition (NRC)', te: 'అంగన్‌వాడీకి వెళ్ళండి — అదనపు పోషణ తీసుకోండి (NRC)' } },
  { color: 'red',    range: '< 11.5 cm',  label: { en: 'Severe Malnutrition (SAM) — EMERGENCY', te: 'తీవ్ర అపోషణ (SAM) — అత్యవసరం' }, action: { en: 'Go to hospital IMMEDIATELY — NRC admission required', te: 'వెంటనే ఆసుపత్రికి వెళ్ళండి — NRC admission అవసరం' } }
];

// ── Pregnancy Weeks Info ──
var PREGNANCY_WEEKS = [
  { wk:4,  size:'Poppy seed', size_te:'గసగసాల విత్తనం',   tip_en:'Take folic acid daily. Avoid alcohol & smoking.', tip_te:'రోజూ Folic Acid తీసుకోండి. మద్యం & ధూమపానం వదలండి.' },
  { wk:8,  size:'Kidney bean', size_te:'పెసరగింజ',         tip_en:'Morning sickness common — eat small frequent meals.', tip_te:'Morning sickness సాధారణం — కొంచెం కొంచెం తినండి.' },
  { wk:12, size:'Lime',        size_te:'నిమ్మకాయ',         tip_en:'First trimester ends. Risk of miscarriage decreases.', tip_te:'First trimester పూర్తి. Miscarriage risk తగ్గుతుంది.' },
  { wk:16, size:'Avocado',     size_te:'వెన్న పండు',       tip_en:'Baby starts moving. Eat iron-rich foods.', tip_te:'Baby కదలటం మొదలవుతుంది. Iron పదార్థాలు తినండి.' },
  { wk:20, size:'Banana',      size_te:'అరటిపండు',         tip_en:'Halfway! Anatomy scan now. Calcium intake important.', tip_te:'సగం journey పూర్తి! Anomaly scan చేయించండి.' },
  { wk:24, size:'Corn cob',    size_te:'మొక్కజొన్న కంకి',  tip_en:'Baby can hear sounds. Talk to your baby!', tip_te:'Baby శబ్దాలు వినగలదు. Baby తో మాట్లాడండి!' },
  { wk:28, size:'Eggplant',    size_te:'వంకాయ',            tip_en:'Third trimester begins. Watch for swelling & BP.', tip_te:'Third trimester మొదలు. వాపు & BP జాగ్రత్తగా చూడండి.' },
  { wk:32, size:'Squash',      size_te:'గుమ్మడికాయ',       tip_en:'Baby gaining weight fast. Rest more, reduce activity.', tip_te:'Baby బరువు వేగంగా పెరుగుతోంది. విశ్రాంతి తీసుకోండి.' },
  { wk:36, size:'Papaya',      size_te:'బొప్పాయి',         tip_en:'Pack hospital bag. Baby may engage into pelvis.', tip_te:'Hospital bag సిద్ధం చేయండి. ఏ సమయంలోనైనా delivery.' },
  { wk:40, size:'Watermelon',  size_te:'పుచ్చకాయ',         tip_en:'Full term! Stay calm. Go to hospital when contractions are 5 min apart.', tip_te:'పూర్తి సమయం! ప్రశాంతంగా ఉండండి. 5 నిమిషాలకు ఒకసారి నొప్పులు వస్తే ఆసుపత్రికి వెళ్ళండి.' }
];
