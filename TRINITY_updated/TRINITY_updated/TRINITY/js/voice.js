// js/voice.js
// Voice Input  → Web Speech Recognition (Telugu + English)
// Voice Output → Google Translate TTS for Telugu, Web Speech API for English

var recognition = null;
var activeVoiceTarget = null;
var activeSelectedSymptoms = [];

// ════════════════════════════════
// VOICE INPUT (Mic → Text)
// ════════════════════════════════
function initVoice() {
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    console.warn('SpeechRecognition not supported');
    return;
  }
  recognition = new SR();
  recognition.continuous     = false;
  recognition.interimResults = false;

  recognition.onresult = function(e) {
    var text = e.results[0][0].transcript.toLowerCase().trim();
    handleVoiceInput(text, activeVoiceTarget);
    stopVoice();
  };
  recognition.onerror = function(e) {
    console.warn('Voice error:', e.error);
    stopVoice();
  };
  recognition.onend = function() { stopVoice(); };

  // Pre-load voices for TTS
  if (window.speechSynthesis) {
    window.speechSynthesis.getVoices();
    window.speechSynthesis.onvoiceschanged = function() {
      window.speechSynthesis.getVoices();
    };
  }
}

function startVoice(target) {
  if (!recognition) {
    speakText('Voice input is not supported in this browser.');
    return;
  }
  // Toggle off if already listening
  if (activeVoiceTarget) { stopVoice(); return; }

  activeVoiceTarget = target;
  recognition.lang  = (typeof LANG !== 'undefined' && LANG === 'te') ? 'te-IN' : 'en-IN';

  var btn = document.getElementById('voice-' + target);
  if (btn) btn.classList.add('listening');

  try {
    recognition.start();
  } catch(e) {
    console.warn('recognition.start error:', e);
    stopVoice();
  }
}

function stopVoice() {
  try { if (recognition) recognition.stop(); } catch(e) {}
  if (activeVoiceTarget) {
    var btn = document.getElementById('voice-' + activeVoiceTarget);
    if (btn) btn.classList.remove('listening');
  }
  activeVoiceTarget = null;
}

function handleVoiceInput(text, target) {
  if (!target) return;

  if (target === 'krishi') {
    var soilMap   = {
      'black cotton':'Black Cotton Soil','black':'Black Cotton Soil',
      'నల్ల':'Black Cotton Soil','నల్లమట్టి':'Black Cotton Soil',
      'red':'Red Soil','ఎర్ర':'Red Soil','ఎర్రమట్టి':'Red Soil',
      'alluvial':'Alluvial Soil','ఒండ్రు':'Alluvial Soil',
      'sandy':'Sandy Soil','sand':'Sandy Soil','ఇసుక':'Sandy Soil'
    };
    var seasonMap = {
      'kharif':'Kharif (June–Oct)','ఖరీఫ్':'Kharif (June–Oct)','rainy':'Kharif (June–Oct)',
      'rabi':'Rabi (Nov–Feb)','రబీ':'Rabi (Nov–Feb)','winter':'Rabi (Nov–Feb)',
      'zaid':'Zaid (Mar–May)','జాయద్':'Zaid (Mar–May)','summer':'Zaid (Mar–May)'
    };
    var waterMap  = {
      'borewell':'Borewell','bore':'Borewell','బోర్':'Borewell','బోర్వెల్':'Borewell',
      'canal':'Canal / River','కాలువ':'Canal / River','river':'Canal / River','నది':'Canal / River',
      'rain':'Rainfed','వర్షం':'Rainfed','rainfed':'Rainfed',
      'drip':'Drip Irrigation','డ్రిప్':'Drip Irrigation'
    };
    var found = [];
    Object.keys(soilMap).forEach(function(k)  { if(text.includes(k)){setSelectVal('k-soil',soilMap[k]);     found.push(soilMap[k]);  } });
    Object.keys(seasonMap).forEach(function(k) { if(text.includes(k)){setSelectVal('k-season',seasonMap[k]); found.push(seasonMap[k]); } });
    Object.keys(waterMap).forEach(function(k)  { if(text.includes(k)){setSelectVal('k-water',waterMap[k]);   found.push(waterMap[k]);  } });

    if (found.length) {
      setTimeout(getCrops, 600);
    } else {
      speakText(LANG==='te'
        ? 'మళ్ళీ చెప్పండి. నల్లమట్టి లేదా ఖరీఫ్ అని చెప్పండి.'
        : 'Please say soil type or season. For example, black cotton or kharif.');
    }

  } else if (target === 'arogya') {
    var matched = [];
    if (typeof SYMPTOMS_LIST !== 'undefined') {
      SYMPTOMS_LIST.forEach(function(s) {
        if (text.includes(s.en.toLowerCase()) || text.includes(s.te)) {
          if (activeSelectedSymptoms.indexOf(s.en) < 0) {
            activeSelectedSymptoms.push(s.en);
            matched.push(LANG==='te' ? s.te : s.en);
          }
        }
      });
    }
    var oth = document.getElementById('a-other');
    if (oth) oth.value = text;
    if (typeof renderSymptomChips === 'function') renderSymptomChips();

    if (matched.length) {
      speakText(LANG==='te'
        ? matched.join(', ') + ' గుర్తించాను. Analyze button నొక్కండి.'
        : 'Detected ' + matched.join(', ') + '. Click Analyze button.');
    } else {
      speakText(LANG==='te'
        ? 'లక్షణాలు గుర్తించలేదు. జ్వరం, దగ్గు, తల నొప్పి అని చెప్పండి.'
        : 'Could not detect symptoms. Say fever, cough, or headache.');
    }
  }
}

function setSelectVal(id, val) {
  var sel = document.getElementById(id);
  if (!sel) return;
  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].value === val) { sel.selectedIndex = i; break; }
  }
}

function updateVoiceSubText() {
  var el = document.getElementById('voice-sub-arogya');
  if (el) el.textContent = (typeof LANG !== 'undefined' && LANG==='te')
    ? 'Telugu లేదా English లో లక్షణాలు చెప్పండి'
    : 'Say symptoms in Telugu or English';
}


// ════════════════════════════════════════════
// VOICE OUTPUT
// Strategy:
//   Telugu selected + ElevenLabs key → ElevenLabs (best)
//   Telugu selected + no key         → speak English translation
//   English selected                 → Web Speech en-IN
// ════════════════════════════════════════════

var ELEVENLABS_KEY      = '';  // optional — https://elevenlabs.io free key
var ELEVENLABS_VOICE_ID = 'pNInz6obpgDQGcFmaJgB';

var _queue = [];
var _busy  = false;

function speakText(text) {
  if (!text || !text.trim()) return;
  var parts = text.trim().split(/[.!?।]+\s+/);
  parts.forEach(function(p){ var c = p.trim(); if (c) _queue.push(c); });
  if (!_busy) _processQueue();
}

function _processQueue() {
  if (!_queue.length) { _busy = false; return; }
  _busy = true;
  var text = _queue.shift();
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';

  if (isTE && ELEVENLABS_KEY) {
    _speakElevenLabs(text);
  } else if (isTE) {
    // No ElevenLabs key — convert Telugu text to English equivalent and speak
    var engText = _teluguToEnglish(text);
    _speakBrowser(engText, false);
  } else {
    _speakBrowser(text, false);
  }
}

// ── Telugu text → English equivalent for TTS ──
// Maps Telugu UI phrases to speakable English
function _teluguToEnglish(text) {
  var map = {
    // Module intros
    'మీ లక్షణాల బట్టి':         'Based on your symptoms',
    'కావచ్చు':                   'is possible',
    'తీవ్రత స్థాయి':             'Severity level is',
    'చేయవలసిన పనులు':           'Recommended actions',
    'పాటించాల్సిన జాగ్రత్తలు':  'Precautions to follow',
    'జాగ్రత్తలు':                'Precautions',
    'ఆరోగ్యశ్రీ scheme లో cover అవుతుంది': 'This is covered under Aarogyasri scheme',
    'దగ్గరలోని PHC కి వెళ్ళి doctor ని చూపించుకోండి': 'Please visit your nearest Primary Health Centre',
    'అత్యవసరంలో నూట ఎనిమిది కి call చేయండి': 'In emergency call 108',
    'ఉచిత అంబులెన్స్ వస్తుంది': 'Free ambulance is available',

    // Crop advice
    'మట్టికి':                   'soil',
    'సీజన్ పంట సలహా':           'season crop advice',
    'అత్యుత్తమ పంట':            'Best crop is',
    'రెండవ ఎంపిక':              'Second option is',
    'మూడవ ఎంపిక':               'Third option is',
    'మార్కెట్ ధర':              'Market price',
    'రూపాయలు per quintal':       'rupees per quintal',
    'నీటి అవసరం':               'Water requirement',
    'మంచి దిగుబడి కోసం సిఫారసు చేసిన పంట వేయండి': 'Grow the recommended crop for best yield',

    // Disease
    'మీ పంటకు':                  'Your crop has',
    'వ్యాధి వచ్చింది':           'disease detected',
    'స్థానిక Agriculture Officer సలహా తీసుకోండి': 'Consult your local Agriculture Officer',

    // Schemes
    'మీకు':                      'You have',
    'ప్రభుత్వ పథకాలు అర్హత ఉన్నాయి': 'government schemes eligibility',
    'అంచనా వార్షిక లాభం':       'Estimated annual benefit is',
    'ముఖ్యమైన పథకాలు':         'Important schemes are',
    'ప్రతి పథకం పక్కన Apply Now నొక్కి register చేసుకోండి': 'Click Apply Now on each scheme to register',

    // Calendar
    'పంటకు విత్తన క్యాలెండర్':  'crop sowing calendar',
    'ఈ నెల స్థితి':              'This month status is',
    'అనువైన నెలలు':             'Best sowing months are',
    'వ్యవసాయ శాఖ సూచనలు పాటించండి': 'Follow Agriculture Department guidelines',

    // Telugu crop/medical terms → English
    'పత్తి':          'Cotton',
    'వరి':            'Paddy',
    'మొక్కజొన్న':    'Maize',
    'వేరుశనగ':       'Groundnut',
    'సోయాబీన్':      'Soybean',
    'గోధుమ':         'Wheat',
    'రాగులు':        'Finger Millet',
    'సజ్జలు':        'Pearl Millet',
    'చెరకు':         'Sugarcane',
    'ఆముదం':        'Castor',
    'నువ్వులు':      'Sesame',
    'పెసలు':         'Moong',
    'కంది పప్పు':    'Pigeonpea',
    'పుచ్చకాయ':     'Watermelon',
    'దోసకాయ':       'Cucumber',
    'ఆవాలు':        'Mustard',
    'పొద్దుతిరుగుడు': 'Sunflower',

    // Severity
    'అత్యంత తీవ్రమైన': 'Very severe',
    'అత్యవసరం':        'Emergency',
    'తీవ్రమైన':        'Severe',
    'మధ్యస్థ':         'Moderate',
    'తేలికపాటి':       'Mild',

    // Common
    'వైరల్ జ్వరం':                       'Viral Fever',
    'గుండె జబ్బు':                       'Cardiac Event',
    'డెంగీ':                             'Dengue',
    'చికున్‌గున్యా':                     'Chikungunya',
    'గాస్ట్రోఎంటెరైటిస్':               'Gastroenteritis',
    'తలనొప్పి':                          'Headache',
    'సాధారణ జ్వరం':                      'Simple Fever',
    'పారాసిటమాల్':                       'Paracetamol',
    'ఆసుపత్రి':                          'hospital',
    'అంబులెన్స్':                        'ambulance',
    'డాక్టర్':                           'doctor',
    'ఎక్కువ':                            'High',
    'తక్కువ':                            'Low',
    'మధ్యస్థం':                         'Medium',
  };

  var result = text;
  Object.keys(map).forEach(function(te) {
    result = result.split(te).join(map[te]);
  });

  // Remove any remaining Telugu characters that weren't mapped
  // Replace with space so speech flows naturally
  result = result.replace(/[\u0C00-\u0C7F]+/g, ' ').replace(/\s+/g, ' ').trim();

  return result || text; // fallback to original if empty
}

// ElevenLabs TTS
function _speakElevenLabs(text) {
  fetch('https://api.elevenlabs.io/v1/text-to-speech/' + ELEVENLABS_VOICE_ID, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'xi-api-key': ELEVENLABS_KEY },
    body: JSON.stringify({
      text: text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability: 0.5, similarity_boost: 0.75, speed: 0.85 }
    })
  })
  .then(function(r) { return r.blob(); })
  .then(function(blob) {
    var url   = URL.createObjectURL(blob);
    var audio = new Audio(url);
    audio.onended = function() { URL.revokeObjectURL(url); setTimeout(_processQueue, 250); };
    audio.onerror = function() { _speakBrowser(_teluguToEnglish(text), false); };
    audio.play().catch(function() { _speakBrowser(_teluguToEnglish(text), false); });
  })
  .catch(function() { _speakBrowser(_teluguToEnglish(text), false); });
}

// Web Speech API
function _speakBrowser(text, isTE) {
  if (!window.speechSynthesis) { setTimeout(_processQueue, 100); return; }
  window.speechSynthesis.cancel();
  setTimeout(function() {
    var utt    = new SpeechSynthesisUtterance(text);
    utt.rate   = 0.88;
    utt.pitch  = 1.0;
    utt.volume = 1.0;
    var voices = window.speechSynthesis.getVoices();
    var v = voices.find(function(v) { return v.lang === 'en-IN'; })
         || voices.find(function(v) { return v.lang.startsWith('en'); });
    if (v) utt.voice = v;
    utt.lang = 'en-IN';

    var t = setInterval(function() {
      if (!window.speechSynthesis.speaking) { clearInterval(t); return; }
      window.speechSynthesis.pause();
      window.speechSynthesis.resume();
    }, 8000);
    utt.onend   = function() { clearInterval(t); setTimeout(_processQueue, 300); };
    utt.onerror = function() { clearInterval(t); setTimeout(_processQueue, 300); };
    window.speechSynthesis.speak(utt);
  }, 150);
}

function stopSpeaking() {
  _queue = []; _busy = false;
  if (window.speechSynthesis) window.speechSynthesis.cancel();
}

// ════════════════════════════════
// PRONUNCIATION DICTIONARY
// Fixes Telugu words for TTS
// ════════════════════════════════
function fixPronunciation(text) {
  if (!text) return text;
  var map = {
    'Cotton':'పత్తి','Soybean':'సోయాబీన్','Pigeonpea':'కంది పప్పు','Wheat':'గోధుమ',
    'Chickpea':'శనగ పప్పు','Watermelon':'పుచ్చకాయ','Cucumber':'దోసకాయ',
    'Moong Dal':'పెసర పప్పు','Moong':'పెసలు','Groundnut':'వేరుశనగ',
    'Finger Millet':'రాగులు','Castor':'ఆముదం','Sunflower':'పొద్దుతిరుగుడు',
    'Bengal Gram':'శనగలు','Safflower':'కుసుమ','Sesame':'నువ్వులు',
    'Paddy':'వరి','Maize':'మొక్కజొన్న','Sugarcane':'చెరకు',
    'Mustard':'ఆవాలు','Potato':'బంగాళాదుంప','Pearl Millet':'సజ్జలు',
    'Cowpea':'అలసంద','Barley':'యవలు','Musk Melon':'ఖర్బూజా',
    'Paracetamol':'పారాసిటమాల్','paracetamol':'పారాసిటమాల్',
    'ORS':'ఓ ఆర్ ఎస్','PHC':'పీ హెచ్ సీ',
    'Aarogyasri':'ఆరోగ్యశ్రీ','Ambulance':'అంబులెన్స్','ambulance':'అంబులెన్స్',
    'Doctor':'డాక్టర్','doctor':'డాక్టర్','hospital':'ఆసుపత్రి',
    'Mancozeb':'మాన్కోజెబ్','Chlorpyrifos':'క్లోరోపైరిఫాస్',
    'Borewell':'బోర్వెల్','borewell':'బోర్వెల్',
    'quintal':'క్వింటాల్','Agriculture':'అగ్రికల్చర్','Officer':'అధికారి',
    'Kharif':'ఖరీఫ్','Rabi':'రబీ','Drip Irrigation':'డ్రిప్ నీటి పారుదల',
    'PM Kisan':'పీఎం కిసాన్','Rythu Bandhu':'రైతు బంధు',
    'MGNREGS':'ఎమ్జీఎన్ఆర్ఈజీఎస్','step':'దశ','Step':'దశ',
    '%':'శాతం','mg':'మిల్లీగ్రాముల',
  };
  Object.keys(map).forEach(function(k) {
    var re = new RegExp('\\b' + k.replace(/[.*+?^${}()|[\]]/g,'\\$&') + '\\b','g');
    text = text.replace(re, map[k]);
  });
  return text;
}

// Apply pronunciation fix before speaking in Telugu
var _origSpeakText = speakText;
speakText = function(text) {
  if (typeof LANG !== 'undefined' && LANG === 'te') text = fixPronunciation(text);
  _origSpeakText(text);
};


// ════════════════════════════════
// MODULE SPEAKERS
// ════════════════════════════════

// 🌾 KRISHI
function speakCropResults(crops, soil, season) {
  if (!crops || !crops.length) return;
  stopSpeaking();
  var isTE  = LANG === 'te';
  var soil2 = soil.replace(' Soil','');
  var seas2 = (season||'').split('(')[0].trim();

  if (isTE) {
    speakText(soil2 + ' మట్టికి ' + seas2 + ' సీజన్ పంట సలహా.');
    crops.forEach(function(c, i) {
      var rank = i===0?'అత్యుత్తమ పంట':i===1?'రెండవ ఎంపిక':'మూడవ ఎంపిక';
      speakText(rank + ' ' + (c.te||c.n) + '. మార్కెట్ ధర ' + c.p.toLocaleString() + ' రూపాయలు per quintal. నీటి అవసరం ' + (c.wte||c.w) + '.');
    });
    speakText('మంచి దిగుబడి కోసం సిఫారసు చేసిన పంట వేయండి.');
  } else {
    speakText('Crop advice for ' + soil2 + ' in ' + seas2 + ' season.');
    crops.forEach(function(c, i) {
      var rank = i===0?'Best crop':i===1?'Second option':'Third option';
      speakText(rank + ' is ' + c.n + '. Market price rupees ' + c.p.toLocaleString() + ' per quintal. Water requirement ' + c.w + '.');
    });
    speakText('Follow recommended water source for best yield.');
  }
}

// 🔬 DISEASE
function speakDiseaseResult(disease, severity, actions, precautions) {
  if (!disease) return;
  stopSpeaking();
  var isTE = LANG === 'te';
  if (isTE) {
    speakText('మీ పంటకు ' + disease + ' వచ్చింది.');
    speakText('తీవ్రత స్థాయి ' + severity + '.');
    if (actions && actions.length) {
      speakText('చేయవలసిన పనులు.');
      actions.forEach(function(a){ var c=a.replace(/\d️⃣\s*/g,'').trim(); if(c) speakText(c); });
    }
    if (precautions && precautions.length) {
      speakText('జాగ్రత్తలు.');
      precautions.forEach(function(p){ if(p) speakText(p); });
    }
    speakText('స్థానిక Agriculture Officer సలహా తీసుకోండి.');
  } else {
    speakText('Disease detected. ' + disease.replace(/[()]/g,' ') + '.');
    speakText('Severity level. ' + severity + '.');
    if (actions && actions.length) {
      speakText('Recommended actions.');
      actions.forEach(function(a,i){ var c=a.replace(/\d️⃣\s*/g,'').trim(); if(c) speakText('Step '+(i+1)+'. '+c); });
    }
    if (precautions && precautions.length) {
      speakText('Precautions to follow.');
      precautions.forEach(function(p,i){ if(p) speakText('Precaution '+(i+1)+'. '+p); });
    }
    speakText('Consult your local Agriculture Extension Officer.');
  }
}

// 🏥 AROGYA
function speakDiagResult(cond, sev, actions, precautions, aar) {
  if (!cond) return;
  stopSpeaking();
  var isTE = LANG === 'te';
  if (isTE) {
    speakText('మీ లక్షణాల బట్టి ' + cond + ' కావచ్చు.');
    speakText('తీవ్రత స్థాయి ' + sev + '.');
    if (actions && actions.length) {
      speakText('చేయవలసిన పనులు.');
      actions.forEach(function(a){ var c=a.replace(/\d️⃣\s*/g,'').trim(); if(c) speakText(c); });
    }
    if (precautions && precautions.length) {
      speakText('పాటించాల్సిన జాగ్రత్తలు.');
      precautions.forEach(function(p){ if(p) speakText(p); });
    }
    speakText(aar ? 'ఆరోగ్యశ్రీ scheme లో cover అవుతుంది.' : 'దగ్గరలోని PHC కి వెళ్ళి doctor ని చూపించుకోండి.');
    speakText('అత్యవసరంలో నూట ఎనిమిది కి call చేయండి. ఉచిత అంబులెన్స్ వస్తుంది.');
  } else {
    speakText('Possible condition is ' + cond + '.');
    speakText('Severity level is ' + sev + '.');
    if (actions && actions.length) {
      speakText('Recommended actions.');
      actions.forEach(function(a,i){ var c=a.replace(/\d️⃣\s*/g,'').trim(); if(c) speakText('Step '+(i+1)+'. '+c); });
    }
    if (precautions && precautions.length) {
      speakText('Precautions to follow.');
      precautions.forEach(function(p,i){ if(p) speakText('Precaution '+(i+1)+'. '+p); });
    }
    speakText(aar ? 'Covered under Aarogyasri health scheme.' : 'Visit your nearest Primary Health Centre.');
    speakText('In emergency call one zero eight for free ambulance.');
  }
}

// 📋 SCHEMES
function speakSchemeResults(count, benefit, schemeNames) {
  if (!count) { speakText(LANG==='te'?'మీ profile కి పథకాలు match కాలేదు.':'No schemes matched your profile.'); return; }
  stopSpeaking();
  var isTE = LANG === 'te';
  if (isTE) {
    speakText('మీకు ' + count + ' ప్రభుత్వ పథకాలు అర్హత ఉన్నాయి.');
    speakText('అంచనా వార్షిక లాభం ' + benefit.toLocaleString() + ' రూపాయలు.');
    if (schemeNames && schemeNames.length) {
      speakText('ముఖ్యమైన పథకాలు.');
      schemeNames.forEach(function(n){ speakText(n); });
    }
    speakText('ప్రతి పథకం పక్కన Apply Now నొక్కి register చేసుకోండి.');
  } else {
    speakText('You are eligible for ' + count + ' government schemes.');
    speakText('Estimated annual benefit is rupees ' + benefit.toLocaleString() + '.');
    if (schemeNames && schemeNames.length) { speakText('Top schemes.'); schemeNames.forEach(function(n){ speakText(n); }); }
    speakText('Click Apply Now on each scheme to register online.');
  }
}

// 📅 CALENDAR
function speakCalendarResult(crop, currentStatus, goodMonths) {
  if (!crop) return;
  stopSpeaking();
  var isTE = LANG === 'te';
  var cn   = crop.split('/')[0].trim();
  if (isTE) {
    speakText(cn + ' పంటకు విత్తన క్యాలెండర్.');
    speakText('ఈ నెల స్థితి ' + currentStatus + '.');
    if (goodMonths && goodMonths.length) speakText('అనువైన నెలలు ' + goodMonths.join(', ') + '.');
    speakText('వ్యవసాయ శాఖ సూచనలు పాటించండి.');
  } else {
    speakText('Sowing calendar for ' + cn + '.');
    speakText('This month status is ' + currentStatus + '.');
    if (goodMonths && goodMonths.length) speakText('Best sowing months are ' + goodMonths.join(', ') + '.');
    speakText('Follow Agriculture Department guidelines.');
  }
}