// js/dashboard.js — Farmer Dashboard + QR Code Generator

// ── LocalStorage keys ──
var LS_PROFILE = 'trinity_profile';
var LS_CROPS   = 'trinity_crops';
var LS_HEALTH  = 'trinity_health';
var LS_SCHEMES = 'trinity_schemes';

// ── Load / Save helpers ──
function lsGet(key) { try { return JSON.parse(localStorage.getItem(key)||'null'); } catch(e){ return null; } }
function lsSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch(e){} }

// ── Init Dashboard ──
function initDashboard() {
  var profile = lsGet(LS_PROFILE);
  if (!profile) {
    document.getElementById('dash-setup').style.display = 'block';
    document.getElementById('dash-content').style.display = 'none';
    // Pre-fill district dropdown
    var sel = document.getElementById('dash-dist');
    if (sel && sel.options.length === 0) {
      TELANGANA_DISTRICTS.forEach(function(d){
        var o = document.createElement('option');
        o.value = d; o.textContent = d;
        if (d==='Karimnagar') o.selected = true;
        sel.appendChild(o);
      });
    }
  } else {
    document.getElementById('dash-setup').style.display = 'none';
    document.getElementById('dash-content').style.display = 'block';
    renderProfileCard(profile);
    renderCropHistory();
    renderHealthHistory();
    renderSchemeHistory();
  }
}

// ── Save Profile ──
function saveProfile() {
  var profile = {
    name:    document.getElementById('dash-name').value    || (LANG==='te'?'రైతు':'Farmer'),
    village: document.getElementById('dash-village').value || '',
    dist:    document.getElementById('dash-dist').value    || 'Karimnagar',
    land:    document.getElementById('dash-land').value    || '0',
    phone:   document.getElementById('dash-phone').value   || '',
    aadhaar: document.getElementById('dash-aadhaar').value || '',
    bank:    document.getElementById('dash-bank').value    || '',
    date:    new Date().toLocaleDateString()
  };
  lsSet(LS_PROFILE, profile);
  document.getElementById('dash-setup').style.display = 'none';
  document.getElementById('dash-content').style.display = 'block';
  renderProfileCard(profile);
  renderCropHistory();
  renderHealthHistory();
  renderSchemeHistory();
}

// ── Profile Card ──
function renderProfileCard(profile) {
  var el = document.getElementById('dash-profile-card');
  el.innerHTML = [
    '<div class="profile-card-inner">',
      '<div class="profile-avatar">👨‍🌾</div>',
      '<div style="flex:1;">',
        '<div class="profile-name">'+(profile.name||'Farmer')+'</div>',
        '<div class="profile-info">',
          (profile.village?profile.village+' · ':'')+profile.dist,
          (profile.land?' · '+profile.land+' '+( LANG==='te'?'ఎకరాలు':'Acres'):''),
        '</div>',
        '<div style="display:flex;gap:.4rem;margin-top:.45rem;flex-wrap:wrap;">',
          profile.phone  ?'<span class="tag tg">📞 '+profile.phone+'</span>'  :'',
          profile.aadhaar?'<span class="tag tb">🪪 ****'+profile.aadhaar+'</span>'      :'',
          profile.bank   ?'<span class="tag ta">🏦 ****'+profile.bank+'</span>'      :'',
        '</div>',
      '</div>',
      '<button class="btn btn-outline btn-sm" onclick="editProfile()" style="align-self:flex-start;">✏️</button>',
    '</div>'
  ].join('');
  el.style.display = 'block';
}

function editProfile() {
  document.getElementById('dash-setup').style.display = 'block';
  var p = lsGet(LS_PROFILE)||{};
  document.getElementById('dash-name').value    = p.name    ||'';
  document.getElementById('dash-village').value = p.village ||'';
  document.getElementById('dash-land').value    = p.land    ||'';
  document.getElementById('dash-phone').value   = p.phone   ||'';
  document.getElementById('dash-aadhaar').value = p.aadhaar ||'';
  document.getElementById('dash-bank').value    = p.bank    ||'';
}

// ── Crop History ──
function saveCropToHistory(soil, season, topCrop) {
  if (!topCrop) return;
  var list = lsGet(LS_CROPS) || [];
  list.unshift({
    soil: soil, season: season,
    crop: LANG==='te' ? (topCrop.te||topCrop.n) : topCrop.n,
    score: topCrop.s, price: topCrop.p,
    date: new Date().toLocaleDateString()
  });
  if (list.length > 10) list = list.slice(0,10);
  lsSet(LS_CROPS, list);
  renderCropHistory();
}

function renderCropHistory() {
  var list = lsGet(LS_CROPS)||[];
  var el = document.getElementById('dash-crops');
  if (!list.length) {
    el.innerHTML = '<div style="font-size:.78rem;color:var(--muted);padding:.4rem 0;">'+(LANG==='te'?'ఇంకా పంట history లేదు — Krishi tab వాడండి':'No crop history yet — use Krishi tab')+'</div>';
    return;
  }
  el.innerHTML = list.map(function(c,i){
    return '<div class="history-item"><div class="history-icon">🌾</div><div class="history-text"><div style="font-weight:500;font-size:.82rem;">'+c.crop+'</div><div class="history-date">'+c.season+' · ₹'+c.price+'/qtl · '+c.date+'</div></div><button class="history-del" onclick="deleteCrop('+i+')">✕</button></div>';
  }).join('');
}

function addCropEntry() {
  var cropName = prompt(LANG==='te' ? 'పంట పేరు enter చేయండి:' : 'Enter crop name:');
  if (!cropName) return;
  var list = lsGet(LS_CROPS)||[];
  list.unshift({crop:cropName, season:'-', price:'-', date:new Date().toLocaleDateString()});
  lsSet(LS_CROPS, list);
  renderCropHistory();
}

function deleteCrop(i) {
  var list = lsGet(LS_CROPS)||[];
  list.splice(i,1); lsSet(LS_CROPS,list); renderCropHistory();
}

// ── Health History ──
function saveHealthToHistory(condition, symptoms) {
  var list = lsGet(LS_HEALTH)||[];
  list.unshift({condition:condition, symptoms:symptoms, date:new Date().toLocaleDateString()});
  if (list.length > 10) list = list.slice(0,10);
  lsSet(LS_HEALTH, list);
  renderHealthHistory();
}

function renderHealthHistory() {
  var list = lsGet(LS_HEALTH)||[];
  var el = document.getElementById('dash-health');
  if (!list.length) {
    el.innerHTML = '<div style="font-size:.78rem;color:var(--muted);padding:.4rem 0;">'+(LANG==='te'?'ఇంకా health history లేదు — Arogya tab వాడండి':'No health history yet — use Arogya tab')+'</div>';
    return;
  }
  el.innerHTML = list.map(function(h,i){
    return '<div class="history-item"><div class="history-icon">🏥</div><div class="history-text"><div style="font-weight:500;font-size:.82rem;">'+h.condition+'</div><div class="history-date">'+h.symptoms.substring(0,40)+'... · '+h.date+'</div></div><button class="history-del" onclick="deleteHealth('+i+')">✕</button></div>';
  }).join('');
}

function addHealthEntry() {
  var cond = prompt(LANG==='te' ? 'Condition / Visit పేరు enter చేయండి:' : 'Enter condition or visit name:');
  if (!cond) return;
  var list = lsGet(LS_HEALTH)||[];
  list.unshift({condition:cond, symptoms:'Manual entry', date:new Date().toLocaleDateString()});
  lsSet(LS_HEALTH, list);
  renderHealthHistory();
}

function deleteHealth(i) {
  var list = lsGet(LS_HEALTH)||[];
  list.splice(i,1); lsSet(LS_HEALTH,list); renderHealthHistory();
}

// ── Scheme History ──
function saveSchemeToHistory(count, benefit) {
  if (!count) return;
  var list = lsGet(LS_SCHEMES)||[];
  list.unshift({count:count, benefit:benefit, date:new Date().toLocaleDateString(), status:'Checked'});
  if (list.length>10) list=list.slice(0,10);
  lsSet(LS_SCHEMES,list);
  renderSchemeHistory();
}

function renderSchemeHistory() {
  var list = lsGet(LS_SCHEMES)||[];
  var el = document.getElementById('dash-schemes-list');
  if (!list.length) {
    el.innerHTML = '<div style="font-size:.78rem;color:var(--muted);padding:.4rem 0;">'+(LANG==='te'?'ఇంకా scheme history లేదు — Schemes tab వాడండి':'No scheme history — use Schemes tab')+'</div>';
    return;
  }
  el.innerHTML = list.map(function(s,i){
    return '<div class="history-item"><div class="history-icon">📋</div><div class="history-text"><div style="font-weight:500;font-size:.82rem;">'+(LANG==='te'?s.count+' పథకాలు అర్హత':s.count+' Eligible Schemes')+'</div><div class="history-date">₹'+Number(s.benefit).toLocaleString()+'+ '+( LANG==='te'?'వార్షిక లాభం':'est. benefit')+' · '+s.date+'</div></div><button class="history-del" onclick="deleteScheme('+i+')">✕</button></div>';
  }).join('');
}

function addSchemeEntry() {
  var name = prompt(LANG==='te' ? 'Scheme పేరు enter చేయండి:' : 'Enter scheme name:');
  if (!name) return;
  var list = lsGet(LS_SCHEMES)||[];
  list.unshift({count:name, benefit:0, date:new Date().toLocaleDateString(), status:'Applied'});
  lsSet(LS_SCHEMES,list);
  renderSchemeHistory();
}

function deleteScheme(i) {
  var list = lsGet(LS_SCHEMES)||[];
  list.splice(i,1); lsSet(LS_SCHEMES,list); renderSchemeHistory();
}

// ── Clear All Data ──
function clearDashboard() {
  var msg = LANG==='te'
    ? 'అన్ని dashboard data delete అవుతుంది. Confirm చేయాలా?'
    : 'All dashboard data will be deleted. Are you sure?';
  if (!confirm(msg)) return;
  [LS_PROFILE, LS_CROPS, LS_HEALTH, LS_SCHEMES].forEach(function(k){ localStorage.removeItem(k); });
  document.getElementById('dash-setup').style.display = 'block';
  document.getElementById('dash-content').style.display = 'none';
  document.getElementById('qr-section').style.display = 'none';
}

// ── QR Code Generator ──
function generateQR() {
  var profile = lsGet(LS_PROFILE);
  if (!profile) {
    alert(LANG==='te' ? 'ముందు మీ profile save చేయండి' : 'Please save your profile first');
    switchTab('dashboard', document.querySelector('.nav-tab:nth-child(5)'));
    return;
  }

  var qrData = [
    'TRINITY FARMER ID',
    'Name: ' + profile.name,
    'Village: ' + (profile.village||'-'),
    'District: ' + profile.dist,
    'Land: ' + (profile.land||'0') + ' Acres',
    'Phone: ' + (profile.phone||'-'),
    'Generated: ' + new Date().toLocaleDateString()
  ].join('\n');

  // Build QR using Google Charts API (free, no key)
  var qrUrl = 'https://chart.googleapis.com/chart?cht=qr&chs=160x160&chl=' + encodeURIComponent(qrData) + '&choe=UTF-8';

  var qrDiv  = document.getElementById('qr-code');
  var qrInfo = document.getElementById('qr-info');

  qrDiv.innerHTML = '<img src="'+qrUrl+'" width="160" height="160" alt="QR Code" style="border-radius:4px;display:block;"/>';

  qrInfo.innerHTML = [
    '<div class="qr-field"><strong>'+profile.name+'</strong>'+(LANG==='te'?' రైतు':' Farmer')+'</div>',
    '<div class="qr-field"><strong>'+profile.dist+'</strong>'+(profile.village?' · '+profile.village:'')+'</div>',
    profile.land ? '<div class="qr-field"><strong>'+(LANG==='te'?'భూమి':'Land')+'</strong>'+profile.land+' '+(LANG==='te'?'ఎకరాలు':'Acres')+'</div>' : '',
    profile.phone ? '<div class="qr-field"><strong>'+(LANG==='te'?'ఫోన్':'Phone')+'</strong>'+profile.phone+'</div>' : '',
    profile.aadhaar ? '<div class="qr-field"><strong>'+(LANG==='te'?'ఆధార్':'Aadhaar')+'</strong>XXXX-XXXX-'+profile.aadhaar+'</div>' : '',
    '<div class="qr-field" style="margin-top:.75rem;font-size:.68rem;color:var(--muted);">'+(LANG==='te'?'PHC / Mandi లో scan చేయించండి':'Scan at PHC or Mandi for instant ID')+'</div>',
    '<div style="margin-top:.5rem;"><span class="tag tg">✅ TRINITY Verified</span></div>'
  ].join('');

  document.getElementById('qr-section').style.display = 'block';
  document.getElementById('qr-section').scrollIntoView({behavior:'smooth'});
}