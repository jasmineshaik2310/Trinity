// js/lang.js — Language switching

var LANG = 'en';

var HERO_TEXT = {
  en: {
    l1: 'Gaon Ka', l2: 'Google', l3: 'for Telangana',
    pill: 'Built for Rural Telangana',
    sub: 'Voice · AI Crop Disease · Health · Govt Schemes · Dashboard — Telugu-first.',
    s1: 'Features', s2: 'Districts', s3: 'Farmers', s4: 'AI Powered',
    alerts: '🔔 LIVE ALERTS'
  },
  te: {
    l1: 'గ్రామీణ', l2: 'మేధా', l3: 'తెలంగాణ కోసం',
    pill: 'గ్రామీణ తెలంగాణ కోసం',
    sub: 'వాయిస్ · AI పంట వ్యాధి · ఆరోగ్యం · పథకాలు · డాష్‌బోర్డ్ — offline.',
    s1: 'ఫీచర్లు', s2: 'జిల్లాలు', s3: 'రైతులు', s4: 'AI శక్తి',
    alerts: '🔔 లైవ్ అలర్ట్లు'
  }
};

function t(key) {
  return (TRANSLATIONS[LANG] && TRANSLATIONS[LANG][key])
    || TRANSLATIONS['en'][key]
    || key;
}

function setLang(lang, btn) {
  LANG = lang;
  document.querySelectorAll('.lang-btn').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');

  updateHero();
  applyTranslations();
  if (typeof updateVoiceSubText === 'function') updateVoiceSubText();
  if (typeof updateDropdowns    === 'function') updateDropdowns();
  renderSymptomChips();
  renderMandi();
  renderAlerts();
  if (typeof renderWeather === 'function') renderWeather();

  // Re-render all visible results in new language
  var krResult = document.getElementById('k-result');
  if (krResult && krResult.style.display !== 'none') getCrops();
  if (typeof reRenderArogyaResult  === 'function') reRenderArogyaResult();
  if (typeof reRenderSchemeResult  === 'function') reRenderSchemeResult();
  if (typeof reRenderDiseaseResult === 'function') reRenderDiseaseResult();
  if (typeof reRenderProfitResult    === 'function') reRenderProfitResult();
  if (typeof reRenderMaternalModule  === 'function') reRenderMaternalModule();
}

// Update all hardcoded hero elements by ID
function updateHero() {
  var v = HERO_TEXT[LANG] || HERO_TEXT.en;
  var ids = {
    'hero-l1': v.l1, 'hero-l2': v.l2, 'hero-l3': v.l3,
    'hero-pill-txt': v.pill, 'hero-sub-txt': v.sub,
    'stat-lbl-1': v.s1, 'stat-lbl-2': v.s2,
    'stat-lbl-3': v.s3, 'stat-lbl-4': v.s4,
    'alerts-label-el': v.alerts
  };
  Object.keys(ids).forEach(function(id) {
    var el = document.getElementById(id);
    if (el) el.textContent = ids[id];
  });
}

// Apply data-k translations (for non-hero elements)
function applyTranslations() {
  document.querySelectorAll('[data-k]').forEach(function(el) {
    var k = el.getAttribute('data-k');
    if (el.tagName === 'TEXTAREA') return;
    el.innerHTML = t(k);
  });
  document.querySelectorAll('[data-placeholder-k]').forEach(function(el) {
    el.placeholder = t(el.getAttribute('data-placeholder-k'));
  });
}
// ── Update dropdown display text based on language ──
function updateDropdowns() {
  var isTE = LANG === 'te';

  // Soil types
  var soilLabels = {
    en: ['Black Cotton Soil','Red Soil','Alluvial Soil','Sandy Soil'],
    te: ['నల్లరేగడి మట్టి','ఎర్రమట్టి','ఒండ్రు మట్టి','ఇసుక మట్టి']
  };
  // Seasons
  var seasonLabels = {
    en: ['Kharif (June–Oct)','Rabi (Nov–Feb)','Zaid (Mar–May)'],
    te: ['ఖరీఫ్ (జూన్–అక్టో)','రబీ (నవ–ఫిబ్)','జాయద్ (మార్–మే)']
  };
  // Water sources
  var waterLabels = {
    en: ['Borewell','Canal / River','Rainfed','Drip Irrigation'],
    te: ['బోర్‌వెల్','కాలువ / నది','వర్షాధారం','డ్రిప్ నీటి పారుదల']
  };

  _updateSelectLabels('k-soil',   soilLabels[isTE?'te':'en']);
  _updateSelectLabels('cal-soil', soilLabels[isTE?'te':'en']);
  _updateSelectLabels('k-season', seasonLabels[isTE?'te':'en']);
  _updateSelectLabels('k-water',  waterLabels[isTE?'te':'en']);

  // Profit Predictor dropdowns
  var cropLabels = {
    en: ['Cotton','Paddy','Maize','Groundnut','Soybean','Wheat','Sugarcane','Tur Dal'],
    te: ['పత్తి','వరి','మొక్కజొన్న','వేరుశనగ','సోయాబీన్','గోధుమ','చెరకు','కంది పప్పు']
  };
  var ppWaterLabels = {
    en: ['Borewell','Canal / River','Rainfed','Drip Irrigation'],
    te: ['బోర్‌వెల్','కాలువ / నది','వర్షాధారం','డ్రిప్ నీటి పారుదల']
  };
  var ppSeasonLabels = {
    en: ['Kharif (June–Oct)','Rabi (Nov–Feb)','Zaid (Mar–May)'],
    te: ['ఖరీఫ్ (జూన్–అక్టో)','రబీ (నవ–ఫిబ్)','జాయద్ (మార్–మే)']
  };
  _updateSelectLabels('pp-crop',   cropLabels[isTE?'te':'en']);
  _updateSelectLabels('pp-water',  ppWaterLabels[isTE?'te':'en']);
  _updateSelectLabels('pp-season', ppSeasonLabels[isTE?'te':'en']);
}

function _updateSelectLabels(id, labels) {
  var sel = document.getElementById(id);
  if (!sel) return;
  for (var i = 0; i < sel.options.length && i < labels.length; i++) {
    sel.options[i].text = labels[i];
    // value stays as English — used by CROPS data lookup
  }
}