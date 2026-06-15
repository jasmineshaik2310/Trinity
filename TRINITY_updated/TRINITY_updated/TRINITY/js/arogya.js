// js/arogya.js — Health symptom checker — bilingual results

var selectedSymptoms = [];

function renderSymptomChips() {
  selectedSymptoms = (typeof activeSelectedSymptoms !== 'undefined') ? activeSelectedSymptoms : [];
  document.getElementById('chips').innerHTML = SYMPTOMS_LIST.map(function(s){
    var label = LANG === 'te' ? s.te : s.en;
    var sel   = selectedSymptoms.indexOf(s.en) >= 0 ? ' sel' : '';
    return '<button class="s-chip'+sel+'" onclick="toggleChip(this,\''+s.en+'\')">'+label+'</button>';
  }).join('');
}

function toggleChip(el, symptom) {
  var idx = selectedSymptoms.indexOf(symptom);
  if (idx >= 0) selectedSymptoms.splice(idx, 1); else selectedSymptoms.push(symptom);
  if (typeof activeSelectedSymptoms !== 'undefined') activeSelectedSymptoms = selectedSymptoms;
  el.classList.toggle('sel');
}

async function diagnose() {
  if (!selectedSymptoms.length) {
    var msg = LANG==='te' ? 'దయచేసి కనీసం ఒక లక్షణం select చేయండి' : 'Please select at least one symptom';
    alert(msg); return;
  }
  await fakeLoad('a-btn', 1000);

  var match = null, best = 0;
  DIAG_RULES.forEach(function(r){
    var sc = r.m.filter(function(s){ return selectedSymptoms.indexOf(s) >= 0; }).length;
    if (sc === r.m.length && sc > best){ match = r; best = sc; }
  });
  if (!match) DIAG_RULES.forEach(function(r){
    var sc = r.m.filter(function(s){ return selectedSymptoms.indexOf(s) >= 0; }).length;
    if (sc > best){ best = sc; match = r; }
  });
  if (!match || best === 0) match = DEFAULT_DIAG;

  window._lastMatch = match;
  var ageVal = parseInt(document.getElementById('a-age').value) || 0;
  window._lastAge = ageVal;
  _renderDiagHTML(match, ageVal);
}

// Age-based medicine dosage replacer
function _applyAgeDosage(actions, age) {
  if (!age || age <= 0) return actions;
  var isChild = age < 12;
  return actions.map(function(action) {
    if (isChild) {
      action = action.replace(/Paracetamol 500mg/gi,       'Paracetamol syrup 5-10ml (15mg/kg)');
      action = action.replace(/paracetamol 500mg/gi,       'paracetamol syrup 5-10ml (15mg/kg)');
      action = action.replace(/Paracetamol\/ibuprofen/gi,  'Paracetamol syrup (ibuprofen avoid — under 12 yrs)');
      action = action.replace(/paracetamol\/ibuprofen/gi,  'paracetamol syrup (ibuprofen avoid — under 12 yrs)');
      action = action.replace(/Aspirin 325mg/gi,           'Aspirin NEVER for children — visit Doctor');
      action = action.replace(/Aspirin 325mg ఉంటే నమలమని ఇవ్వండి/gi, 'పిల్లలకు Aspirin ఇవ్వకండి — వెంటనే Doctor దగ్గరకు తీసుకెళ్ళండి');
      action = action.replace(/ORS after every loose motion/gi, 'ORS (child pack) 5-10ml/kg after every loose motion');
      action = action.replace(/ప్రతి loose motion తర్వాత ORS/gi, 'ప్రతి loose motion తర్వాత ORS (child pack) 5-10ml/kg');
    }
    return action;
  });
}

function _renderDiagHTML(match, age) {
  // Always use current LANG — called fresh on language toggle too
  age = age !== undefined ? age : (window._lastAge || 0);
  var cond    = match.c[LANG]    || match.c.en;
  var sevLbl  = match.sl[LANG]   || match.sl.en;
  var actions = _applyAgeDosage(match.actions[LANG] || match.actions.en, age);
  var precs   = match.precautions[LANG] || match.precautions.en;

  var bc       = match.sc==='red'   ? 'var(--red)'   : match.sc==='amber' ? 'var(--gold)' : 'var(--blue2)';
  var tc       = match.sc==='red'   ? 'tr'            : match.sc==='amber' ? 'ta'           : 'tb';
  var bannerBg = match.sc==='red'   ? 'var(--red-bg)' : match.sc==='amber' ? 'var(--gold-bg)' : 'var(--blue-bg)';
  var bannerBo = match.sc==='red'   ? 'rgba(239,68,68,.25)' : match.sc==='amber' ? 'rgba(245,158,11,.25)' : 'rgba(59,130,246,.25)';
  var listenLbl = LANG==='te' ? 'వినండి' : 'Listen';

  var html = '';

  // ── Child age warning ──
  if (age > 0 && age < 12) {
    var childMsg = LANG === 'te'
      ? '👶 పిల్లల వయసు: ' + age + ' సంవత్సరాలు — దయచేసి self-medicate చేయకండి. Doctor supervision తో మాత్రమే medicines ఇవ్వండి.'
      : '👶 Child age: ' + age + ' yrs — Dosages adjusted for children. Always give medicines under Doctor supervision.';
    html += '<div style="background:var(--gold-bg);border:1px solid rgba(245,158,11,.3);border-radius:10px;padding:.6rem .85rem;margin-bottom:.75rem;font-size:.74rem;color:var(--gold);font-weight:600;">' + childMsg + '</div>';
  }

  // ── Severity card ──
  html += '<div style="background:'+bannerBg+';border:1px solid '+bannerBo+';border-radius:12px;padding:.85rem 1rem;margin-bottom:.85rem;">';
  html += '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;">';
  html += '<div style="flex:1;">';
  html += '<div style="font-size:.65rem;font-weight:700;color:'+bc+';text-transform:uppercase;letter-spacing:.08em;margin-bottom:.3rem;">'+t('possible_condition')+'</div>';
  html += '<div style="font-family:Instrument Serif,serif;font-size:1.15rem;font-weight:700;color:var(--text);margin-bottom:.45rem;">'+cond+'</div>';
  html += '<div class="pbar" style="height:7px;margin-bottom:.35rem;"><div class="pfill" style="width:'+match.s+'%;background:'+bc+';"></div></div>';
  html += '<span class="tag '+tc+'">'+t('severity')+': '+sevLbl+'</span>';
  html += '</div>';
  html += speakBtn('speakDiagResult_call()', listenLbl);
  html += '</div></div>';

  // ── Suggested Actions ──
  html += '<div class="stitle">'+t('suggested_action')+'</div>';
  html += '<ul class="prec-list" style="margin-bottom:.85rem;">';
  html += actions.map(function(a){ return '<li>'+a+'</li>'; }).join('');
  html += '</ul>';

  // ── Precautions ──
  html += '<div class="stitle">'+t('precautions')+'</div>';
  html += '<ul class="prec-list" style="margin-bottom:.85rem;">';
  html += precs.map(function(p){ return '<li>'+p+'</li>'; }).join('');
  html += '</ul>';

  // ── Aarogyasri ──
  html += '<div class="div"></div>';
  html += '<div class="stitle">'+t('aarogya_cov')+'</div>';
  html += match.aar
    ? '<span class="tag tg">'+t('covered')+'</span>'
    : '<span class="tag ta">'+t('not_covered')+'</span>';

  // Store for speak replay
  window._diagData = { cond:cond, sev:sevLbl, actions:actions, precs:precs, aar:match.aar };

  var res = document.getElementById('a-result');
  res.innerHTML    = html;
  res.style.display = 'block';
  res.classList.add('res');


  saveHealthToHistory(cond, selectedSymptoms.join(', '));
}

function speakDiagResult_call() {
  if (window._diagData) {
    var d = window._diagData;
    speakDiagResult(d.cond, d.sev, d.actions, d.precs, d.aar);
  }
}

// Called by lang.js when EN↔తె toggle — re-renders in new language
function reRenderArogyaResult() {
  if (window._lastMatch) {
    _renderDiagHTML(window._lastMatch, window._lastAge || 0);
  }
}