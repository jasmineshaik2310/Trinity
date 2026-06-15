// data/alerts.js
// Smart dynamic alerts — based on current month/season
// Always relevant, always feels real and current

var SMART_ALERTS = { en: [], te: [] }; // filled dynamically by buildAlerts()

// All possible alerts with month triggers
// months: array of month numbers (0=Jan ... 11=Dec), or 'all'
var ALERT_BANK = {
  en: [
    // ── HEALTH ──
    { months:[5,6,7,8,9], type:'red', icon:'🦟',
      short:'Dengue alert active — Karimnagar, Warangal, Khammam districts',
      title:'Dengue Outbreak Alert — Telangana',
      body:'Health authorities have confirmed dengue cases across multiple Telangana districts. Mosquito breeding sites found near stagnant water zones. Monsoon season increases risk significantly.',
      tips:['Use mosquito nets day and night','Remove stagnant water from pots, tyres, coolers around home','Apply Odomos or mosquito repellent on exposed skin','Visit PHC immediately if you have fever + rash + joint pain'],
      actions:[{label:'Call 108',url:'tel:108',primary:true},{label:'Health Dept',url:'https://health.telangana.gov.in',primary:false}]
    },
    { months:[5,6,7,8], type:'amber', icon:'🤧',
      short:'Viral fever season — take precautions, avoid crowded places',
      title:'Viral Fever Season Alert',
      body:'Monsoon brings increased viral fever, cold, and flu cases. Crowded areas and contaminated water are primary sources of spread.',
      tips:['Drink only boiled or filtered water','Wash hands frequently with soap','Avoid outside food during rainy season','Wear mask in crowded markets'],
      actions:[{label:'Find PHC',url:'https://health.telangana.gov.in',primary:true}]
    },
    { months:[0,1,2,10,11], type:'amber', icon:'🌡️',
      short:'Winter health alert — TB, respiratory infections risk high',
      title:'Winter Respiratory Health Advisory',
      body:'Winter months see increased TB, pneumonia and respiratory infection cases in Telangana. Cold and dry air affects vulnerable populations.',
      tips:['Cover mouth when coughing or sneezing','Complete full TB medication course if prescribed','Keep elderly and children warm at night','Seek care early if cough persists more than 2 weeks'],
      actions:[{label:'TB Helpline',url:'tel:1800-11-6666',primary:true}]
    },

    // ── AGRICULTURE — KHARIF ──
    { months:[4,5], type:'green', icon:'🌱',
      short:'Kharif sowing season starts — prepare your fields now',
      title:'Kharif Season 2025 — Sowing Advisory',
      body:'June–October Kharif season is approaching. This is the best time for Cotton, Soybean, Paddy, and Maize in Telangana. Pre-season preparation is critical for good yield.',
      tips:['Get soil tested at nearest agriculture office (free service)','Procure certified seeds from licensed dealers only','Apply basal fertilizer before sowing','Ensure bunds and drainage channels are cleared'],
      actions:[{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true},{label:'Agri Dept',url:'https://agri.telangana.gov.in',primary:false}]
    },
    { months:[6,7,8], type:'amber', icon:'🐛',
      short:'Cotton bollworm outbreak reported — spray immediately',
      title:'Cotton Bollworm (American Bollworm) Alert',
      body:'Agriculture department has confirmed increased cotton bollworm activity in Black Cotton Soil areas of Adilabad, Nizamabad, Karimnagar and Warangal districts during this period.',
      tips:['Spray Chlorpyrifos 2ml/L or Emamectin Benzoate 0.5g/L','Spray in evening hours for best results','Install pheromone traps to monitor infestation level','Report to agriculture officer if more than 5% plants affected'],
      actions:[{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true}]
    },
    { months:[6,7,8,9], type:'red', icon:'🍃',
      short:'Paddy blast disease risk high — apply fungicide now',
      title:'Paddy Blast Disease Advisory',
      body:'Leaf blast and neck blast in paddy is common during high humidity monsoon months. Early detection and immediate action prevents major crop loss.',
      tips:['Apply Tricyclazole 75% WP at 0.6g/L water','Spray at first appearance of disease spots','Avoid excess nitrogen fertilizer — increases blast risk','Maintain proper spacing for good air circulation'],
      actions:[{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true}]
    },

    // ── AGRICULTURE — RABI ──
    { months:[9,10], type:'green', icon:'🌾',
      short:'Rabi season — sow wheat, chickpea, sunflower now',
      title:'Rabi Season 2025-26 — Sowing Window Open',
      body:'October–November is the ideal sowing window for Rabi crops in Telangana. Wheat, Chickpea (Bengal Gram), Mustard, and Sunflower are top choices.',
      tips:['Sow wheat between October 15 and November 15 for best yield','Use improved varieties like GW-322 for wheat, JG-11 for chickpea','Apply phosphatic fertilizer as basal dose','Ensure irrigation before sowing for proper germination'],
      actions:[{label:'Agri Dept',url:'https://agri.telangana.gov.in',primary:true}]
    },

    // ── GOVERNMENT SCHEMES ──
    { months:[0,1], type:'green', icon:'💰',
      short:'PM Kisan installment releasing — check your bank account',
      title:'PM Kisan Samman Nidhi — Installment Alert',
      body:'The PM Kisan Samman Nidhi installment of ₹2,000 is being processed this period. Farmers should verify their Aadhaar-bank linkage and eKYC status to ensure credit.',
      tips:['Check eKYC status at pmkisan.gov.in','Ensure bank account is linked to Aadhaar','Contact VRO if installment not received within 7 days','Helpline: 155261 or 011-24300606'],
      actions:[{label:'Check Status',url:'https://pmkisan.gov.in',primary:true},{label:'PM Kisan Portal',url:'https://pmkisan.gov.in',primary:false}]
    },
    { months:[3,4], type:'green', icon:'💰',
      short:'PM Kisan 2nd installment — verify your eKYC status',
      title:'PM Kisan — April Installment Processing',
      body:'Second installment of PM Kisan Samman Nidhi being processed. Ensure all details are updated to avoid rejection.',
      tips:['Login at pmkisan.gov.in and check beneficiary status','Complete eKYC via Aadhaar OTP or biometric at CSC','Correct any land record mismatches with Revenue Department','Contact 155261 for any issues'],
      actions:[{label:'Check Status',url:'https://pmkisan.gov.in',primary:true}]
    },
    { months:[7,8], type:'green', icon:'💰',
      short:'PM Kisan 3rd installment — August release expected',
      title:'PM Kisan — August Installment Alert',
      body:'Third installment of the current year being processed. All eligible farmers should have received ₹6,000 total by now.',
      tips:['Verify all 3 installments received at pmkisan.gov.in','File complaint at pgportal.gov.in if any missed','Update mobile number linked to Aadhaar if needed'],
      actions:[{label:'Check Status',url:'https://pmkisan.gov.in',primary:true}]
    },
    { months:[3,4,5], type:'green', icon:'📋',
      short:'Rythu Bandhu Season 1 registration open — last date approaching',
      title:'Rythu Bandhu Kharif Season — Registration Open',
      body:'Rythu Bandhu investment support registration for Kharif season is open. Eligible farmers get ₹5,000 per acre per season.',
      tips:['Carry Pattadar Passbook and Aadhaar to VRO office','Registration is completely FREE','Verify land records are updated before applying','Contact MRO office for land record corrections'],
      actions:[{label:'Apply Online',url:'https://rythubandhu.telangana.gov.in',primary:true}]
    },
    { months:[9,10,11], type:'green', icon:'📋',
      short:'Rythu Bandhu Season 2 registration — apply before deadline',
      title:'Rythu Bandhu Rabi Season — Registration Deadline',
      body:'Rythu Bandhu Season 2 (Rabi) registration is open. Do not miss the deadline — ₹5,000 per acre support for Rabi crop investment.',
      tips:['Deadline is typically end of October/November','Visit nearest VRO or MRO office with land documents','Online registration available at rythubandhu.telangana.gov.in','Verify bank account is active for direct transfer'],
      actions:[{label:'Apply Now',url:'https://rythubandhu.telangana.gov.in',primary:true}]
    },

    // ── WEATHER ──
    { months:[5,6,7,8,9], type:'amber', icon:'🌧️',
      short:'Monsoon active — delay sowing after heavy rain, protect stored crops',
      title:'Monsoon Advisory — Crop Protection Alert',
      body:'Southwest monsoon is active over Telangana. Heavy rainfall events can damage standing crops and delay sowing. Plan farm operations carefully.',
      tips:['Delay sowing for 2-3 days after heavy rainfall','Clear field drainage channels before rain','Move harvested produce to dry storage immediately','Check bund strength and repair if needed'],
      actions:[{label:'IMD Weather',url:'https://mausam.imd.gov.in',primary:true}]
    },
    { months:[3,4,5,10,11], type:'amber', icon:'🌡️',
      short:'Heat wave warning — irrigate crops before 8 AM only',
      title:'Heat Wave Advisory — Crop & Livestock Alert',
      body:'Temperatures exceeding 40-44°C are forecast for Telangana. Heat stress significantly reduces yield in all crops and affects livestock health.',
      tips:['Irrigate crops only before 8 AM or after 6 PM','Apply mulching to reduce soil temperature and moisture loss','Provide shade and adequate water for livestock','Avoid field work between 11 AM and 4 PM'],
      actions:[{label:'IMD Alert',url:'https://mausam.imd.gov.in',primary:true}]
    },

    // ── SAFETY ──
    { months:'all', type:'red', icon:'⚠️',
      short:'Beware fake pesticides — buy only from licensed dealers',
      title:'Fake Pesticide Warning — Consumer Alert',
      body:'State police and agriculture officials have seized fake and substandard pesticide stocks at multiple locations. These products cause crop damage without controlling pests and risk financial losses.',
      tips:['Buy pesticides only from licensed agri-input dealers','Check batch number, expiry date, and manufacturer details','Verify hologram/security seal on packaging','Report suspicious products to nearest agriculture officer or police'],
      actions:[{label:'Report Fraud',url:'tel:100',primary:false},{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true}]
    },
    { months:'all', type:'amber', icon:'🏥',
      short:'Aarogyasri scheme — free treatment up to ₹5 lakh for BPL families',
      title:'Aarogyasri Health Scheme — Know Your Rights',
      body:'BPL families in Telangana are eligible for free medical treatment up to ₹5 lakh under Aarogyasri. Many eligible families are unaware of this entitlement.',
      tips:['Carry Aarogyasri card + Aadhaar to any empanelled hospital','Over 1,000+ hospitals are empanelled across Telangana','Apply at nearest MeeSeva centre if you do not have card','Helpline: 104 (free, 24/7)'],
      actions:[{label:'Aarogyasri Portal',url:'https://aarogyasri.telangana.gov.in',primary:true},{label:'Helpline 104',url:'tel:104',primary:false}]
    },
  ],

  te: [
    // ── HEALTH ──
    { months:[5,6,7,8,9], type:'red', icon:'🦟',
      short:'డెంగ్యూ హెచ్చరిక — కరీంనగర్, వరంగల్, ఖమ్మం జిల్లాల్లో',
      title:'డెంగ్యూ Outbreak హెచ్చరిక — తెలంగాణ',
      body:'తెలంగాణ అంతటా డెంగ్యూ కేసులు నిర్ధారించబడ్డాయి. నిలబడిన నీళ్ళ దగ్గర mosquito breeding spots గుర్తించారు. వర్షాకాలంలో ప్రమాదం పెరుగుతుంది.',
      tips:['రాత్రి మరియు పగలు mosquito nets తప్పకుండా వాడండి','ఇంటి దగ్గర పాత్రలు, tyres, coolers లో నిలబడిన నీళ్ళు వెంటనే తొలగించండి','శరీరంపై Odomos లేదా mosquito repellent వాడండి','జ్వరం + దద్దుర్లు + కీళ్ళ నొప్పి వస్తే వెంటనే PHC వెళ్ళండి'],
      actions:[{label:'108 call చేయి',url:'tel:108',primary:true},{label:'Health Dept',url:'https://health.telangana.gov.in',primary:false}]
    },
    { months:[5,6,7,8], type:'amber', icon:'🤧',
      short:'వైరల్ జ్వర సీజన్ — జాగ్రత్తలు తీసుకోండి',
      title:'వైరల్ జ్వర సీజన్ హెచ్చరిక',
      body:'వర్షాకాలంలో వైరల్ జ్వరం, జలుబు, ఫ్లూ కేసులు పెరుగుతాయి. కలుషిత నీళ్ళు మరియు జనసమ్మర్ద ప్రాంతాలు వ్యాప్తికి కారణం.',
      tips:['మరిగించిన లేదా filter చేసిన నీళ్ళు మాత్రమే తాగండి','తరచుగా సబ్బుతో చేతులు కడుక్కోండి','వర్షాకాలంలో బయటి తిండి avoid చేయండి','జనసమ్మర్ద ప్రాంతాల్లో mask వేసుకోండి'],
      actions:[{label:'PHC కనుగొనండి',url:'https://health.telangana.gov.in',primary:true}]
    },
    { months:[0,1,2,10,11], type:'amber', icon:'🌡️',
      short:'శీతాకాల ఆరోగ్య హెచ్చరిక — TB, శ్వాస సమస్యలు ప్రమాదం',
      title:'శీతాకాల శ్వాస ఆరోగ్య సలహా',
      body:'శీతాకాల నెలల్లో తెలంగాణలో TB, న్యుమోనియా మరియు శ్వాస సంక్రమణ కేసులు పెరుగుతాయి. చలి మరియు పొడి గాలి వృద్ధులు, పిల్లలను ప్రభావితం చేస్తుంది.',
      tips:['దగ్గు లేదా తుమ్ముతున్నప్పుడు నోరు కప్పుకోండి','TB మందులు prescribe అయితే పూర్తి course తీసుకోండి','రాత్రి వృద్ధులు మరియు పిల్లలను వెచ్చగా ఉంచండి','2 వారాలకంటే ఎక్కువ దగ్గు ఉంటే వెంటనే PHC వెళ్ళండి'],
      actions:[{label:'TB Helpline',url:'tel:1800-11-6666',primary:true}]
    },

    // ── AGRICULTURE — KHARIF ──
    { months:[4,5], type:'green', icon:'🌱',
      short:'ఖరీఫ్ విత్తన సీజన్ మొదలవుతుంది — పొలం సిద్ధం చేయండి',
      title:'ఖరీఫ్ సీజన్ 2025 — విత్తన సలహా',
      body:'జూన్–అక్టోబర్ ఖరీఫ్ సీజన్ వస్తుంది. తెలంగాణలో పత్తి, సోయాబీన్, వరి, మొక్కజొన్నకు ఇది అత్యుత్తమ సమయం. Pre-season సన్నాహం అవసరం.',
      tips:['దగ్గరలోని Agriculture Office లో free soil testing చేయించుకోండి','Licensed dealers నుండి మాత్రమే certified seeds కొనండి','విత్తనం వేయడానికి ముందు basal fertilizer apply చేయండి','Bunds మరియు drainage channels clear చేయండి'],
      actions:[{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true},{label:'Agri Dept',url:'https://agri.telangana.gov.in',primary:false}]
    },
    { months:[6,7,8], type:'amber', icon:'🐛',
      short:'పత్తి bollworm outbreak — వెంటనే spray చేయండి',
      title:'పత్తి American Bollworm హెచ్చరిక',
      body:'అడిలాబాద్, నిజామాబాద్, కరీంనగర్, వరంగల్ జిల్లాల్లో పత్తి bollworm activity నిర్ధారించబడింది.',
      tips:['Chlorpyrifos 2ml/L లేదా Emamectin Benzoate 0.5g/L spray చేయండి','సాయంత్రం వేళ spray best results ఇస్తుంది','Pheromone traps install చేసి monitor చేయండి','5% కంటే ఎక్కువ మొక్కలు affect అయితే agriculture officer కి report చేయండి'],
      actions:[{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true}]
    },
    { months:[6,7,8,9], type:'red', icon:'🍃',
      short:'వరి blast వ్యాధి ప్రమాదం — fungicide apply చేయండి',
      title:'వరి Blast వ్యాధి సలహా',
      body:'వర్షాకాల అధిక తేమ వల్ల వరిలో leaf blast మరియు neck blast సాధారణం. ముందస్తు చర్యలు పంట నష్టాన్ని నివారిస్తాయి.',
      tips:['Tricyclazole 75% WP 0.6g/L నీళ్ళకు apply చేయండి','వ్యాధి మచ్చలు కనిపించిన వెంటనే spray చేయండి','అధిక nitrogen fertilizer avoid చేయండి','మొక్కల మధ్య proper spacing maintain చేయండి'],
      actions:[{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true}]
    },

    // ── AGRICULTURE — RABI ──
    { months:[9,10], type:'green', icon:'🌾',
      short:'రబీ సీజన్ — గోధుమ, శనగ, పొద్దుతిరుగుడు ఇప్పుడు విత్తండి',
      title:'రబీ సీజన్ 2025-26 — విత్తన window తెరిచింది',
      body:'అక్టోబర్–నవంబర్ తెలంగాణలో రబీ పంటలకు అనువైన సమయం. గోధుమ, శనగ పప్పు, ఆవాలు, పొద్దుతిరుగుడు అత్యుత్తమ ఎంపికలు.',
      tips:['గోధుమ October 15 నుండి November 15 మధ్య విత్తండి','GW-322 (గోధుమ), JG-11 (శనగ) improved varieties వాడండి','విత్తనానికి ముందు phosphatic fertilizer basal dose ఇవ్వండి','మంచి germination కోసం విత్తనానికి ముందు irrigation చేయండి'],
      actions:[{label:'Agri Dept',url:'https://agri.telangana.gov.in',primary:true}]
    },

    // ── GOVERNMENT SCHEMES ──
    { months:[0,1], type:'green', icon:'💰',
      short:'PM Kisan installment release అవుతుంది — bank account check చేయండి',
      title:'PM Kisan Samman Nidhi — Installment హెచ్చరిక',
      body:'PM Kisan Samman Nidhi ₹2,000 installment process అవుతుంది. రైతులు Aadhaar-bank linkage మరియు eKYC status verify చేసుకోవాలి.',
      tips:['pmkisan.gov.in లో eKYC status check చేయండి','Bank account Aadhaar కి link అయి ఉండాలి','7 రోజుల్లో installment రాకపోతే VRO ని contact చేయండి','Helpline: 155261 లేదా 011-24300606'],
      actions:[{label:'Status Check',url:'https://pmkisan.gov.in',primary:true}]
    },
    { months:[3,4,5], type:'green', icon:'📋',
      short:'రైతు బంధు Season 1 registration open — deadline miss చేయకండి',
      title:'రైతు బంధు ఖరీఫ్ సీజన్ — Registration Open',
      body:'ఖరీఫ్ సీజన్ రైతు బంధు investment support registration మొదలైంది. అర్హత గల రైతులకు ఎకరాకు ₹5,000 per season.',
      tips:['Pattadar Passbook మరియు Aadhaar తీసుకొని VRO office వెళ్ళండి','Registration పూర్తిగా FREE','Apply చేయడానికి ముందు land records update అయి ఉందో confirm చేయండి','Land record corrections కోసం MRO office contact చేయండి'],
      actions:[{label:'Online Apply',url:'https://rythubandhu.telangana.gov.in',primary:true}]
    },
    { months:[9,10,11], type:'green', icon:'📋',
      short:'రైతు బంధు Season 2 registration — deadline ముందు apply చేయండి',
      title:'రైతు బంధు రబీ సీజన్ — Registration Deadline',
      body:'రైతు బంధు Season 2 (రబీ) registration తెరిచింది. Deadline miss చేయకండి — రబీ పంట పెట్టుబడికి ఎకరాకు ₹5,000 support.',
      tips:['Deadline సాధారణంగా అక్టోబర్/నవంబర్ చివరి వారం','Land documents తో nearest VRO లేదా MRO office వెళ్ళండి','Online registration: rythubandhu.telangana.gov.in','Direct transfer కోసం bank account active గా ఉండాలి'],
      actions:[{label:'ఇప్పుడు Apply చేయి',url:'https://rythubandhu.telangana.gov.in',primary:true}]
    },

    // ── WEATHER ──
    { months:[5,6,7,8,9], type:'amber', icon:'🌧️',
      short:'Monsoon active — భారీ వర్షం తర్వాత sowing delay చేయండి',
      title:'Monsoon సలహా — పంట రక్షణ హెచ్చరిక',
      body:'తెలంగాణపై నైరుతి monsoon active గా ఉంది. భారీ వర్షం పంటలను దెబ్బతీస్తుంది మరియు sowing ఆలస్యమవుతుంది.',
      tips:['భారీ వర్షం తర్వాత 2-3 రోజులు sowing delay చేయండి','వర్షానికి ముందు field drainage channels clear చేయండి','కోసిన పంటను వెంటనే dry storage కి తరలించండి','Bund బలం check చేసి repair చేయండి'],
      actions:[{label:'IMD వాతావరణం',url:'https://mausam.imd.gov.in',primary:true}]
    },
    { months:[3,4,5,10,11], type:'amber', icon:'🌡️',
      short:'Heat wave హెచ్చరిక — ఉదయం 8 గంటల లోపు మాత్రమే irrigation చేయండి',
      title:'Heat Wave సలహా — పంట & పశువుల హెచ్చరిక',
      body:'తెలంగాణలో 40-44°C కంటే ఎక్కువ temperatures forecast అయ్యాయి. Heat stress పంట దిగుబడిని తగ్గిస్తుంది, పశువులను ప్రభావితం చేస్తుంది.',
      tips:['ఉదయం 8 గంటల లోపు లేదా సాయంత్రం 6 తర్వాత irrigation చేయండి','Soil temperature తగ్గించడానికి mulching apply చేయండి','పశువులకు shade మరియు సరిపోయే నీళ్ళు ఇవ్వండి','11 AM నుండి 4 PM మధ్య field work avoid చేయండి'],
      actions:[{label:'IMD Alert',url:'https://mausam.imd.gov.in',primary:true}]
    },

    // ── SAFETY ──
    { months:'all', type:'red', icon:'⚠️',
      short:'Fake pesticides జాగ్రత్త — licensed dealers నుండి మాత్రమే కొనండి',
      title:'Fake Pesticide హెచ్చరిక — వినియోగదారు జాగ్రత్త',
      body:'పోలీసులు మరియు వ్యవసాయ అధికారులు బోగస్ పురుగుమందు stocks జప్తు చేశారు. ఈ నకిలీ products పంట నష్టం మరియు ఆర్థిక నష్టం కలిగిస్తాయి.',
      tips:['Licensed agri-input dealers నుండి మాత్రమే కొనండి','Batch number, expiry date మరియు manufacturer details check చేయండి','Packaging లో hologram/security seal verify చేయండి','Suspicious products ని agriculture officer లేదా police కి report చేయండి'],
      actions:[{label:'Report చేయండి',url:'tel:100',primary:false},{label:'Agri Helpline',url:'tel:1800-180-1551',primary:true}]
    },
    { months:'all', type:'amber', icon:'🏥',
      short:'ఆరోగ్యశ్రీ scheme — BPL కుటుంబాలకు ₹5 లక్షల వరకు ఉచిత వైద్యం',
      title:'ఆరోగ్యశ్రీ Health Scheme — మీ హక్కు తెలుసుకోండి',
      body:'తెలంగాణలో BPL కుటుంబాలు ఆరోగ్యశ్రీ కింద ₹5 లక్షల వరకు ఉచిత వైద్యానికి అర్హులు. చాలా మంది అర్హులైన కుటుంబాలకు ఈ విషయం తెలియదు.',
      tips:['ఏదైనా empanelled hospital కి Aarogyasri card + Aadhaar తీసుకెళ్ళండి','తెలంగాణ అంతటా 1,000+ hospitals empanelled గా ఉన్నాయి','Card లేకపోతే nearest MeeSeva centre లో apply చేయండి','Helpline: 104 (free, 24/7)'],
      actions:[{label:'ఆరోగ్యశ్రీ Portal',url:'https://aarogyasri.telangana.gov.in',primary:true},{label:'104 Helpline',url:'tel:104',primary:false}]
    },
  ]
};

// Build alerts based on current month
function buildAlerts() {
  var month = new Date().getMonth(); // 0=Jan ... 11=Dec

  ['en','te'].forEach(function(lang) {
    var relevant = ALERT_BANK[lang].filter(function(a) {
      return a.months === 'all' || a.months.indexOf(month) !== -1;
    });
    // Max 7 alerts, mix of types
    // Prioritize: red first, then amber, then green
    relevant.sort(function(a,b){
      var order = {red:0, amber:1, green:2};
      return (order[a.type]||1) - (order[b.type]||1);
    });
    SMART_ALERTS[lang] = relevant.slice(0, 7);
  });
}

// Build on load
buildAlerts();