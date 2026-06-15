// js/main.js — App init

function speakBtn(fn, label) {
  // Telugu lo voice explanation work avvatledhu — so Telugu select chesthe Listen button show cheyyakku
  if (typeof LANG !== 'undefined' && LANG === 'te') return '';
  return '<button onclick="' + fn + '" style="display:inline-flex;align-items:center;gap:.28rem;padding:.26rem .65rem;border-radius:8px;background:var(--glow2);border:1px solid rgba(34,197,94,.2);color:var(--green);font-size:.72rem;font-weight:600;cursor:pointer;flex-shrink:0;">🔊 ' + label + '</button>';
}

function initApp() {
  // Populate dropdowns
  ['k-dist','a-dist','cal-dist','dash-dist'].forEach(function(id){
    var sel = document.getElementById(id);
    if (!sel || sel.options.length > 1) return;
    TELANGANA_DISTRICTS.forEach(function(d){
      var o = document.createElement('option');
      o.value = d; o.textContent = d;
      if (d === 'Karimnagar') o.selected = true;
      sel.appendChild(o);
    });
  });

  updateHero();
  applyTranslations();
  if (typeof updateDropdowns === 'function') updateDropdowns();
  renderWeather();
  renderAlerts();
  renderMandi();
  renderSymptomChips();
  renderHospitals(false);
  initVoice();
  getCrops();
  initDashboard();

  setInterval(function(){
    var b = document.getElementById('stop-speak-btn');
    if (b) b.style.display = (window.speechSynthesis && window.speechSynthesis.speaking) ? 'block' : 'none';
  }, 500);
}

// Run after everything loads
if (document.readyState === 'complete') {
  initApp();
} else {
  window.addEventListener('load', initApp);
}

// ── WEATHER ──
function renderWeather() {
  var el = document.getElementById('weather-wrap');
  if (!el) return;
  var D_EN = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var D_TE = ['ఆది','సోమ','మంగళ','బుధ','గురు','శుక్ర','శని'];
  var ICO  = ['☀️','⛅','🌤️','🌧️','☀️','⛅','🌤️'];
  var TMP  = ['33°C','32°C','35°C','29°C','34°C','30°C','32°C'];
  var RN   = ['5%','18%','10%','80%','8%','25%','15%'];
  var today = new Date().getDay();
  var isTE  = typeof LANG!=='undefined' && LANG==='te';
  var days  = isTE ? D_TE : D_EN;
  var todayL= isTE ? 'ఈరోజు' : 'Today';
  var html  = '';
  for (var i=0;i<5;i++){
    var d=(today+i)%7;
    html+='<div class="wday"><div class="wd">'+(i===0?todayL:days[d])+'</div><div class="wi">'+ICO[d]+'</div><div class="wt">'+TMP[d]+'</div><div class="wr">🌧 '+RN[d]+'</div></div>';
  }
  el.innerHTML = html;
}

// ── AROGYA SUB-TAB SWITCH ──
function switchArogyaSub(panel, btn) {
  ['general','maternal','reminder'].forEach(function(p) {
    var el = document.getElementById('arogya-panel-' + p);
    if (el) el.style.display = p === panel ? '' : 'none';
  });
  document.querySelectorAll('#tab-arogya .sub-tabs:first-of-type .stab').forEach(function(b) {
    b.classList.remove('active');
  });
  var activeBtn = document.getElementById('arogya-sub-btn-' + panel);
  if (activeBtn) activeBtn.classList.add('active');
  if (panel === 'maternal') initMaternalModule();
  if (panel === 'reminder') initReminderModule();
}

function initMaternalModule() {
  renderVaccineSchedule();
  renderMaternalSchemes();
  renderANCSchedule();
  renderFeedingGuide();
}

function renderANCSchedule() {
  var isTE = LANG === 'te';
  var el = document.getElementById('anc-schedule-list');
  if (!el || typeof ANC_SCHEDULE === 'undefined') return;
  var html = '';
  ANC_SCHEDULE.forEach(function(a) {
    html += '<div style="border-left:2px solid var(--purple);padding:.5rem .75rem;margin-bottom:.6rem;">';
    html += '<div style="font-size:.72rem;font-weight:700;color:var(--purple);margin-bottom:.2rem;">' + (isTE ? a.week_te : a.week) + ' — ' + (isTE ? a.label_te : a.label) + '</div>';
    html += '<ul style="margin:.25rem 0 0;padding:0 0 0 1rem;">';
    a.visits.forEach(function(v) {
      html += '<li style="font-size:.72rem;color:var(--text2);margin-bottom:.15rem;">' + (isTE ? v.te : v.en) + '</li>';
    });
    html += '</ul></div>';
  });
  el.innerHTML = html;
}

function renderFeedingGuide() {
  var isTE = LANG === 'te';
  var el = document.getElementById('feeding-guide');
  if (!el) return;
  var guide = [
    { age: isTE ? '0–6 నెలలు' : '0–6 months', food: isTE ? 'తల్లి పాలు మాత్రమే (Exclusive Breastfeeding) — నీళ్ళు కూడా వద్దు' : 'Exclusive breastfeeding only — no water, no other food', tip: isTE ? 'రోజుకు 8–12 సార్లు పాలివ్వండి' : 'Feed 8–12 times/day', col: 'var(--blue)' },
    { age: isTE ? '6–8 నెలలు' : '6–8 months', food: isTE ? 'పాలతోపాటు మెత్తటి ఆహారం: గంజి, మెత్తటి అన్నం, అరటి, బంగాళాదుంప' : 'Breast milk + soft foods: rice porridge, mashed banana, potato', tip: isTE ? 'రోజుకు 2–3 సార్లు solid ఆహారం' : '2–3 solid meals/day', col: 'var(--green)' },
    { age: isTE ? '9–11 నెలలు' : '9–11 months', food: isTE ? 'పప్పు అన్నం, కూరగాయలు, పండ్లు, గుడ్డు పచ్చసొన' : 'Dal rice, mashed vegetables, fruits, egg yolk', tip: isTE ? 'రోజుకు 3–4 సార్లు, చేత్తో తినటానికి try చేయనివ్వండి' : '3–4 meals/day, allow self-feeding', col: 'var(--gold)' },
    { age: isTE ? '12–24 నెలలు' : '12–24 months', food: isTE ? 'కుటుంబ ఆహారం: అన్నం, పప్పు, కూరలు, పాలు, గుడ్లు' : 'Family foods: rice, dal, vegetables, milk, eggs', tip: isTE ? 'రోజుకు 5 సార్లు (3 meals + 2 snacks)' : '5 times/day (3 meals + 2 snacks)', col: 'var(--purple)' }
  ];
  var html = '';
  guide.forEach(function(g) {
    html += '<div style="border-left:3px solid ' + g.col + ';padding:.5rem .75rem;margin-bottom:.55rem;background:var(--card2);border-radius:0 8px 8px 0;">';
    html += '<div style="font-size:.7rem;font-weight:700;color:' + g.col + ';margin-bottom:.2rem;">' + g.age + '</div>';
    html += '<div style="font-size:.76rem;color:var(--text2);line-height:1.55;margin-bottom:.2rem;">' + g.food + '</div>';
    html += '<div style="font-size:.7rem;color:var(--text3);">💡 ' + g.tip + '</div>';
    html += '</div>';
  });
  el.innerHTML = html;
}

// ── TAB / SUBTAB ──
function switchTab(id, el) {
  document.querySelectorAll('.module').forEach(function(m){ m.classList.remove('active'); });
  document.querySelectorAll('.nav-tab').forEach(function(b){ b.classList.remove('active'); });
  document.getElementById('tab-'+id).classList.add('active');
  if (el) el.classList.add('active');
  if (id==='dashboard') initDashboard();
}

function showKrishiSub(sub, btn) {
  ['advice','disease','calendar','profit'].forEach(function(s){
    var p = document.getElementById('ksub-'+s+'-panel');
    if (p) p.style.display = s===sub?'':'none';
  });
  document.querySelectorAll('.stab').forEach(function(b){ b.classList.remove('active'); });
  btn.classList.add('active');
}

// ── FAKE LOAD ──
async function fakeLoad(btnId, ms) {
  var btn = document.getElementById(btnId);
  if (!btn) return;
  var dataK = btn.getAttribute('data-k'); // remember translation key
  var orig  = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span> '+(typeof t==='function'?t('analyzing'):'Loading...');
  await new Promise(function(r){ setTimeout(r, ms||900); });
  btn.disabled = false;
  // Restore using current language translation if data-k exists, else use orig
  if (dataK && typeof t === 'function') {
    btn.innerHTML = t(dataK);
  } else {
    btn.innerHTML = orig;
  }
}