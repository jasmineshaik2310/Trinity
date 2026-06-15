// data/symptoms.js — Symptom list + diagnosis rules
var SYMPTOMS_LIST = [
  {en:"Fever",te:"జ్వరం"},{en:"Cough",te:"దగ్గు"},{en:"Headache",te:"తలనొప్పి"},
  {en:"Body Pain",te:"శరీర నొప్పి"},{en:"Vomiting",te:"వాంతులు"},{en:"Diarrhea",te:"విరేచనాలు"},
  {en:"Chest Pain",te:"గుండె నొప్పి"},{en:"Breathlessness",te:"శ్వాస తీసుకోవడం కష్టం"},
  {en:"Fatigue",te:"అలసట"},{en:"Eye Irritation",te:"కళ్ళు మంట"},
  {en:"Skin Rash",te:"చర్మం దద్దుర్లు"},{en:"Joint Pain",te:"కీళ్ళ నొప్పి"},
  {en:"Nausea",te:"వికారం"},{en:"Dizziness",te:"తలతిరగడం"},{en:"Loss of Appetite",te:"ఆకలి లేకపోవడం"}
];

var DIAG_RULES = [
  {m:["Chest Pain","Breathlessness"],c:{en:"Possible Cardiac Event",te:"సాధ్యమైన గుండె జబ్బు"},s:92,sl:{en:"EMERGENCY",te:"అత్యవసరం"},sc:"red",
   actions:{en:["1️⃣ Call 108 ambulance IMMEDIATELY","2️⃣ Patient sit/lie down — do NOT walk","3️⃣ Loosen tight clothing around chest","4️⃣ Give aspirin 325mg to chew if available","5️⃣ Stay with patient until ambulance arrives"],te:["1️⃣ వెంటనే 108 call చేయండి","2️⃣ రోగిని కూర్చోబెట్టండి — నడవనివ్వకండి","3️⃣ Chest చుట్టూ బట్టలు loose చేయండి","4️⃣ Aspirin 325mg ఉంటే నమలమని ఇవ్వండి","5️⃣ అంబులెన్స్ వచ్చే వరకు దగ్గరే ఉండండి"]},
   precautions:{en:["No food/water until doctor arrives","Keep patient completely still","Note exact symptom start time"],te:["Doctor వచ్చే వరకు ఆహారం/నీళ్ళు ఇవ్వకండి","రోగిని still గా ఉంచండి","Symptoms start time note చేయండి"]},aar:true},
  {m:["Fever","Cough","Body Pain"],c:{en:"Viral Fever / Influenza",te:"వైరల్ జ్వరం / ఫ్లూ"},s:58,sl:{en:"Moderate",te:"మధ్యస్థ తీవ్రత"},sc:"amber",
   actions:{en:["1️⃣ Paracetamol 500mg every 6 hours","2️⃣ Drink 3 litres of fluids daily","3️⃣ Complete bed rest","4️⃣ PHC if fever >3 days or >103°F","5️⃣ CBC blood test if fever persists"],te:["1️⃣ ప్రతి 6 గంటలకు paracetamol 500mg","2️⃣ రోజుకు 3 లీటర్ల fluids తాగండి","3️⃣ పూర్తి bed rest","4️⃣ 3 రోజులకంటే ఎక్కువ ఉంటే PHC వెళ్ళండి","5️⃣ Fever continue అయితే CBC test"]},
   precautions:{en:["Wear mask to avoid spreading","Wash hands every 2 hours","No antibiotics for viral fever"],te:["Mask వేసుకోండి","ప్రతి 2 గంటలకు చేతులు కడుక్కోండి","Viral fever కి antibiotics వద్దు"]},aar:false},
  {m:["Diarrhea","Vomiting"],c:{en:"Gastroenteritis / Food Poisoning",te:"గాస్ట్రోఎంటెరైటిస్"},s:50,sl:{en:"Moderate",te:"మధ్యస్థ తీవ్రత"},sc:"amber",
   actions:{en:["1️⃣ ORS after every loose motion","2️⃣ No solid food 12 hours — liquids only","3️⃣ After 12hrs: curd rice, banana","4️⃣ PHC if >24hrs or blood in stool","5️⃣ Report if others ate same food"],te:["1️⃣ ప్రతి loose motion తర్వాత ORS","2️⃣ 12 గంటలు liquids మాత్రమే","3️⃣ 12 గంటల తర్వాత curd rice","4️⃣ 24 గంటలకంటే ఎక్కువ ఉంటే PHC","5️⃣ అదే food తిన్నవారికి కూడా అయితే report"]},
   precautions:{en:["Boil drinking water 5 minutes","Wash hands before eating","Avoid outside food"],te:["నీళ్ళు 5 నిమిషాలు మరిగించండి","తినే ముందు చేతులు కడుక్కోండి","బయటి తిండి avoid చేయండి"]},aar:false},
  {m:["Skin Rash","Fever"],c:{en:"Possible Dengue / Chickenpox",te:"సాధ్యమైన డెంగ్యూ / చికెన్‌పాక్స్"},s:70,sl:{en:"Moderate-High",te:"మధ్యస్థ-అధిక తీవ్రత"},sc:"amber",
   actions:{en:["1️⃣ PHC TODAY for CBC blood test","2️⃣ Paracetamol ONLY — NO aspirin/ibuprofen","3️⃣ Drink 4 litres fluids daily","4️⃣ Use mosquito nets always","5️⃣ Return if platelet count drops"],te:["1️⃣ ఈరోజే PHC వెళ్ళి CBC test","2️⃣ Paracetamol మాత్రమే — aspirin వద్దు","3️⃣ రోజుకు 4 లీటర్లు fluid","4️⃣ Mosquito nets వాడండి","5️⃣ Platelet drop అయితే వెంటనే hospital"]},
   precautions:{en:["Calamine lotion — NO scratching","Change bedsheets daily","Remove stagnant water near home"],te:["Calamine lotion — scratch చేయకండి","ప్రతిరోజూ bedsheets మారుస్తూ","ఇంటి దగ్గర నిలబడిన నీళ్ళు తొలగించండి"]},aar:true},
  {m:["Joint Pain","Fatigue"],c:{en:"Chikungunya / Arthritis",te:"చికున్‌గున్యా / ఆర్థ్రైటిస్"},s:55,sl:{en:"Moderate",te:"మధ్యస్థ తీవ్రత"},sc:"amber",
   actions:{en:["1️⃣ Paracetamol/ibuprofen for pain","2️⃣ Hot water bag on joints 15 min twice daily","3️⃣ PHC blood test to confirm","4️⃣ Rest joints — avoid heavy work","5️⃣ Gentle exercises after pain reduces"],te:["1️⃣ Joint pain కి paracetamol/ibuprofen","2️⃣ Hot water bag రోజుకు రెండు సార్లు 15 నిమిషాలు","3️⃣ PHC లో blood test","4️⃣ Joints rest ఇవ్వండి","5️⃣ Pain తగ్గిన తర్వాత gentle exercises"]},
   precautions:{en:["Apply Odomos daily","Remove stagnant water near home","Avoid cold drinks"],te:["రోజూ Odomos వాడండి","నిలబడిన నీళ్ళు తొలగించండి","Chilled drinks avoid చేయండి"]},aar:true},
  {m:["Fever"],c:{en:"Simple Fever",te:"సాధారణ జ్వరం"},s:30,sl:{en:"Mild",te:"తేలికపాటి"},sc:"blue",
   actions:{en:["1️⃣ Paracetamol 500mg","2️⃣ Drink warm fluids throughout day","3️⃣ Complete bed rest","4️⃣ Wet cloth on forehead","5️⃣ PHC if >102°F or 2+ days"],te:["1️⃣ Paracetamol 500mg","2️⃣ రోజంతా warm fluids తాగండి","3️⃣ Bed rest","4️⃣ నుదురు మీద తడి గుడ్డ","5️⃣ 102°F దాటితే PHC"]},
   precautions:{en:["Stay hydrated","No multiple medicines at once","Keep room ventilated"],te:["Hydrated గా ఉండండి","Multiple medicines ఒకేసారి వద్దు","Room ventilated గా ఉంచండి"]},aar:false},
  {m:["Headache"],c:{en:"Tension Headache / Migraine",te:"తలనొప్పి / మైగ్రేన్"},s:25,sl:{en:"Mild",te:"తేలికపాటి"},sc:"blue",
   actions:{en:["1️⃣ Rest in quiet dark room","2️⃣ Drink 2 glasses water immediately","3️⃣ Cold/warm compress 10 minutes","4️⃣ Paracetamol if severe","5️⃣ Doctor if vision changes or neck stiffness"],te:["1️⃣ Quiet, చీకటి గదిలో rest","2️⃣ వెంటనే 2 గ్లాసుల నీళ్ళు","3️⃣ Forehead పై 10 నిమిషాలు compress","4️⃣ Severe గా ఉంటే paracetamol","5️⃣ Vision changes వస్తే doctor"]},
   precautions:{en:["Regular sleep schedule","Don't skip meals","Reduce screen time"],te:["Regular sleep schedule","Meals skip చేయకండి","Screen time తగ్గించండి"]},aar:false}
];

var DEFAULT_DIAG = {
  c:{en:"General Illness",te:"సాధారణ అనారోగ్యం"},s:35,sl:{en:"Mild",te:"తేలికపాటి"},sc:"blue",
  actions:{en:["1️⃣ Rest and monitor symptoms","2️⃣ Drink 2.5L water daily","3️⃣ Light nutritious food","4️⃣ PHC if no improvement in 2 days","5️⃣ No antibiotics without prescription"],te:["1️⃣ Rest చేయండి","2️⃣ రోజుకు 2.5 లీటర్ల నీళ్ళు","3️⃣ Light food","4️⃣ 2 రోజులలో improve కాకపోతే PHC","5️⃣ Prescription లేకుండా antibiotics వద్దు"]},
  precautions:{en:["Wash hands regularly","Get 7-8 hours sleep","Check family members too"],te:["తరచుగా చేతులు కడుక్కోండి","7-8 గంటల నిద్ర","Family members కి కూడా ఉందా check చేయండి"]},aar:false
};