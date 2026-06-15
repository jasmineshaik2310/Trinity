// js/maternal.js — Mother & Child Health Tracker
// Sub-tab inside Arogya module: Pregnancy tracker, child malnutrition checker, vaccine schedule, ICDS schemes

// ── State ──
var maternalTab = 'pregnancy'; // 'pregnancy' | 'child' | 'vaccines' | 'schemes'

// ── Switch sub-tab ──
function switchMaternalTab(tab) {
  maternalTab = tab;
  ['pregnancy','child','vaccines','schemes'].forEach(function(t) {
    var el = document.getElementById('mtab-' + t);
    if (el) el.style.display = t === tab ? '' : 'none';
  });
  document.querySelectorAll('.mstab').forEach(function(b) { b.classList.remove('active'); });
  var activeBtn = document.getElementById('mstab-btn-' + tab);
  if (activeBtn) activeBtn.classList.add('active');
}

// ══════════════════════════
// PREGNANCY TRACKER
// ══════════════════════════
function calcPregnancy() {
  var lmpVal = document.getElementById('lmp-date').value;
  if (!lmpVal) {
    alert(LANG === 'te' ? 'దయచేసి LMP తేదీ నమోదు చేయండి' : 'Please enter your LMP date');
    return;
  }
  var lmp  = new Date(lmpVal);
  var today = new Date();
  var diffDays = Math.floor((today - lmp) / (1000 * 60 * 60 * 24));
  var weeks    = Math.floor(diffDays / 7);
  var days     = diffDays % 7;
  var edd      = new Date(lmp.getTime() + 280 * 24 * 60 * 60 * 1000);
  var daysLeft = Math.ceil((edd - today) / (1000 * 60 * 60 * 24));

  if (weeks < 0 || weeks > 45) {
    alert(LANG === 'te' ? 'తేదీ సరిగా నమోదు చేయండి' : 'Please check the date entered');
    return;
  }

  var trimester, trimTe;
  if (weeks <= 12)      { trimester = '1st Trimester'; trimTe = '1వ Trimester'; }
  else if (weeks <= 26) { trimester = '2nd Trimester'; trimTe = '2వ Trimester'; }
  else                  { trimester = '3rd Trimester'; trimTe = '3వ Trimester'; }

  // Find nearest week info
  var wkInfo = PREGNANCY_WEEKS[0];
  for (var i = 0; i < PREGNANCY_WEEKS.length; i++) {
    if (PREGNANCY_WEEKS[i].wk <= weeks) wkInfo = PREGNANCY_WEEKS[i];
  }

  // Next ANC
  var nextANC = null;
  for (var a = 0; a < ANC_SCHEDULE.length; a++) {
    var aw = parseInt(ANC_SCHEDULE[a].week);
    if (weeks < aw + 6) { nextANC = ANC_SCHEDULE[a]; break; }
  }

  var isTE = LANG === 'te';
  var eddStr = edd.toLocaleDateString(isTE ? 'te-IN' : 'en-IN', { day:'numeric', month:'long', year:'numeric' });

  var html = '';

  // Header card
  html += '<div style="background:var(--purple-bg);border:1px solid rgba(168,85,247,.25);border-radius:14px;padding:1rem 1.1rem;margin-bottom:.85rem;">';
  html += '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:.5rem;flex-wrap:wrap;">';
  html += '<div>';
  html += '<div style="font-size:.6rem;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.25rem;">' + (isTE ? 'మీ గర్భధారణ' : 'YOUR PREGNANCY') + '</div>';
  html += '<div style="font-family:\'Instrument Serif\',serif;font-size:1.6rem;font-weight:700;color:var(--text);line-height:1.1;">';
  html += (isTE ? 'వారం ' : 'Week ') + weeks;
  if (days > 0) html += ' <span style="font-size:1rem;color:var(--text2);">+ ' + days + (isTE ? ' రోజులు' : ' days') + '</span>';
  html += '</div>';
  html += '<div style="font-size:.82rem;color:var(--text2);margin-top:.3rem;">' + (isTE ? trimTe : trimester) + '</div>';
  html += '</div>';
  html += '<div style="text-align:right;">';
  html += '<div style="font-size:.6rem;color:var(--text3);text-transform:uppercase;letter-spacing:.07em;">' + (isTE ? 'Delivery Date (EDD)' : 'Due Date (EDD)') + '</div>';
  html += '<div style="font-size:.88rem;font-weight:600;color:var(--green);margin-top:.2rem;">' + eddStr + '</div>';
  html += '<div style="font-size:.75rem;color:var(--text3);margin-top:.15rem;">';
  if (daysLeft > 0) html += (isTE ? daysLeft + ' రోజులు మిగిలాయి' : daysLeft + ' days remaining');
  else html += (isTE ? '🎉 Due date దాటింది!' : '🎉 Past due date!');
  html += '</div></div></div>';

  // Progress bar
  var pct = Math.min(Math.round((weeks / 40) * 100), 100);
  html += '<div style="margin-top:.75rem;">';
  html += '<div style="display:flex;justify-content:space-between;font-size:.65rem;color:var(--text3);margin-bottom:.3rem;">';
  html += '<span>' + (isTE ? 'గర్భధారణ పురోగతి' : 'Pregnancy progress') + '</span><span>' + pct + '%</span></div>';
  html += '<div style="height:8px;background:var(--card2);border-radius:99px;overflow:hidden;">';
  html += '<div style="height:100%;width:' + pct + '%;background:var(--purple);border-radius:99px;transition:width .6s ease;"></div>';
  html += '</div></div></div>';

  // Baby size this week
  html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-bottom:.85rem;">';
  html += '<div style="background:var(--card2);border:1px solid var(--border);border-radius:12px;padding:.8rem;">';
  html += '<div style="font-size:.6rem;color:var(--text3);text-transform:uppercase;margin-bottom:.3rem;">' + (isTE ? 'Baby పరిమాణం' : 'Baby size') + '</div>';
  html += '<div style="font-size:1.4rem;margin-bottom:.2rem;">👶</div>';
  html += '<div style="font-size:.9rem;font-weight:600;color:var(--text);">' + (isTE ? wkInfo.size_te : wkInfo.size) + '</div>';
  html += '</div>';
  html += '<div style="background:var(--card2);border:1px solid var(--border);border-radius:12px;padding:.8rem;">';
  html += '<div style="font-size:.6rem;color:var(--text3);text-transform:uppercase;margin-bottom:.3rem;">' + (isTE ? 'ఈ వారం Tip' : 'This week tip') + '</div>';
  html += '<div style="font-size:.78rem;color:var(--text2);line-height:1.55;">' + (isTE ? wkInfo.tip_te : wkInfo.tip_en) + '</div>';
  html += '</div></div>';

  // Next ANC
  if (nextANC) {
    html += '<div style="background:var(--gold-bg);border:1px solid rgba(245,158,11,.25);border-radius:12px;padding:.85rem 1rem;margin-bottom:.85rem;">';
    html += '<div style="font-size:.6rem;font-weight:700;color:var(--gold);text-transform:uppercase;margin-bottom:.4rem;">📅 ' + (isTE ? 'తదుపరి ANC check-up' : 'Next ANC check-up') + '</div>';
    html += '<div style="font-weight:600;color:var(--text);margin-bottom:.5rem;">' + (isTE ? nextANC.week_te : nextANC.week) + ' — ' + (isTE ? nextANC.label_te : nextANC.label) + '</div>';
    html += '<ul style="margin:0;padding:0 0 0 1.1rem;">';
    nextANC.visits.forEach(function(v) {
      html += '<li style="font-size:.8rem;color:var(--text2);margin-bottom:.2rem;">' + (isTE ? v.te : v.en) + '</li>';
    });
    html += '</ul></div>';
  }

  // Danger signs
  html += '<div style="background:var(--red-bg);border:1px solid rgba(239,68,68,.2);border-radius:12px;padding:.85rem 1rem;">';
  html += '<div style="font-size:.6rem;font-weight:700;color:var(--red);text-transform:uppercase;margin-bottom:.45rem;">🚨 ' + (isTE ? 'ప్రమాద సంకేతాలు — వెంటనే ఆసుపత్రికి వెళ్ళండి' : 'Danger signs — go to hospital immediately') + '</div>';
  var dangerSigns = isTE
    ? ['తీవ్రమైన తలనొప్పి లేదా అస్పష్ట దృష్టి', 'ముఖం, చేతులు, కాళ్ళు అకస్మాత్తుగా వాయడం', 'Vaginal bleeding ఏ సమయంలోనైనా', 'Baby కదలికలు తగ్గిపోవడం', 'అధిక జ్వరం (> 38°C)', 'అసాధారణ నొప్పి లేదా మూర్ఛలు']
    : ['Severe headache or blurred vision', 'Sudden swelling of face, hands or feet', 'Vaginal bleeding at any stage', 'Reduced baby movements', 'High fever (> 38°C)', 'Unusual pain or convulsions'];
  html += '<ul style="margin:0;padding:0 0 0 1.1rem;">';
  dangerSigns.forEach(function(s) {
    html += '<li style="font-size:.79rem;color:var(--red2);margin-bottom:.22rem;">' + s + '</li>';
  });
  html += '</ul>';
  html += '<div style="margin-top:.55rem;font-size:.78rem;font-weight:600;color:var(--red);">📞 108 (Free Ambulance — 24/7)</div>';
  html += '</div>';

  var isTE2 = LANG === 'te';
  var lsnLbl = isTE2 ? 'వినండి' : 'Listen';
  html += '<div style="margin-top:.85rem;">' + speakBtn('speakPregnancyResult_call()', lsnLbl) + '</div>';

  var res = document.getElementById('pregnancy-result');
  res.innerHTML = html;
  res.style.display = 'block';

  // Store data for speak
  window._pregnancyData = { weeks: weeks, days: days, trimester: isTE ? trimTe : trimester, eddStr: eddStr, daysLeft: daysLeft, wkInfo: wkInfo, nextANC: nextANC };
}

function speakPregnancyResult_call() {
  var d = window._pregnancyData;
  if (!d) return;
  stopSpeaking();
  var isTE = LANG === 'te';
  if (isTE) {
    speakText('మీ గర్భధారణ వారం ' + d.weeks + (d.days > 0 ? ' మరియు ' + d.days + ' రోజులు' : '') + '.');
    speakText(d.trimester + ' లో ఉన్నారు.');
    speakText('అంచనా ప్రసవ తేదీ ' + d.eddStr + '.');
    if (d.daysLeft > 0) speakText(d.daysLeft + ' రోజులు మిగిలాయి.');
    speakText('Baby పరిమాణం ' + d.wkInfo.size_te + '.');
    speakText('ఈ వారం tip: ' + d.wkInfo.tip_te);
    if (d.nextANC) speakText('తదుపరి ANC check-up: ' + d.nextANC.week_te + ' — ' + d.nextANC.label_te + '.');
    speakText('ప్రమాద సంకేతాలు కనిపిస్తే వెంటనే ఆసుపత్రికి వెళ్ళండి. అత్యవసరంలో నూట ఎనిమిది కి call చేయండి.');
  } else {
    speakText('Your pregnancy is at week ' + d.weeks + (d.days > 0 ? ' and ' + d.days + ' days' : '') + '.');
    speakText('You are in ' + d.trimester + '.');
    speakText('Expected due date is ' + d.eddStr + '.');
    if (d.daysLeft > 0) speakText(d.daysLeft + ' days remaining.');
    speakText('Baby size this week: ' + d.wkInfo.size + '.');
    speakText('This week tip: ' + d.wkInfo.tip_en);
    if (d.nextANC) speakText('Next ANC check-up: ' + d.nextANC.week + ', ' + d.nextANC.label + '.');
    speakText('If you notice any danger signs, go to hospital immediately. In emergency call one zero eight.');
  }
}

// ══════════════════════════
// CHILD MALNUTRITION CHECK
// ══════════════════════════
function checkMalnutrition() {
  var ageMonths = parseFloat(document.getElementById('child-age').value);
  var weight    = parseFloat(document.getElementById('child-weight').value);
  var height    = parseFloat(document.getElementById('child-height').value);
  var muac      = parseFloat(document.getElementById('child-muac').value);
  var gender    = document.getElementById('child-gender').value;

  if (!ageMonths || !weight) {
    alert(LANG === 'te' ? 'వయసు మరియు బరువు నమోదు చేయండి' : 'Please enter age and weight');
    return;
  }

  var isTE = LANG === 'te';

  // WHO Weight-for-age approximate thresholds (simplified)
  // Severe < -3 SD, Moderate -3 to -2 SD (rough kg thresholds by age)
  var wfaRef = {
    0:  { sev: 2.5, mod: 3.0, med: 3.5 },
    3:  { sev: 4.5, mod: 5.2, med: 6.0 },
    6:  { sev: 6.0, mod: 6.8, med: 7.9 },
    9:  { sev: 7.2, mod: 8.0, med: 9.0 },
    12: { sev: 8.0, mod: 9.0, med: 10.0 },
    18: { sev: 9.0, mod: 10.0, med: 11.0 },
    24: { sev: 10.0, mod: 11.2, med: 12.5 },
    36: { sev: 11.5, mod: 13.0, med: 14.5 },
    48: { sev: 13.0, mod: 14.5, med: 16.2 },
    60: { sev: 14.0, mod: 16.0, med: 17.7 }
  };

  // Find nearest age bracket
  var ages = Object.keys(wfaRef).map(Number).sort(function(a,b){return a-b;});
  var bracket = ages[0];
  for (var i = 0; i < ages.length; i++) {
    if (ageMonths >= ages[i]) bracket = ages[i];
  }
  var ref = wfaRef[bracket];

  // Status determination
  var status, statusTe, statusColor, statusBg, statusBorder, action, actionTe;

  // MUAC takes priority if entered
  if (muac && !isNaN(muac)) {
    if (muac < 11.5) {
      status = 'Severe Acute Malnutrition (SAM)'; statusTe = 'తీవ్రమైన అపోషణ (SAM)';
      statusColor = 'var(--red)'; statusBg = 'var(--red-bg)'; statusBorder = 'rgba(239,68,68,.3)';
      action = 'EMERGENCY — Go to hospital immediately. NRC (Nutrition Rehabilitation Centre) admission required.';
      actionTe = 'అత్యవసరం — వెంటనే ఆసుపత్రికి వెళ్ళండి. NRC admission అవసరం.';
    } else if (muac < 12.5) {
      status = 'Moderate Acute Malnutrition (MAM)'; statusTe = 'మితమైన అపోషణ (MAM)';
      statusColor = 'var(--gold)'; statusBg = 'var(--gold-bg)'; statusBorder = 'rgba(245,158,11,.3)';
      action = 'Visit your Anganwadi centre. Get supplementary nutrition (Ready-to-use food). Follow up monthly.';
      actionTe = 'అంగన్‌వాడీకి వెళ్ళండి. అదనపు పోషణ (Ready-to-use food) తీసుకోండి. నెలవారీ follow-up చేయండి.';
    } else {
      status = 'Normal Nutrition'; statusTe = 'సాధారణ పోషణ';
      statusColor = 'var(--green)'; statusBg = 'var(--glow2)'; statusBorder = 'rgba(34,197,94,.25)';
      action = 'Continue balanced diet. Regular Anganwadi check-ups every month.';
      actionTe = 'సమతుల్య ఆహారం కొనసాగించండి. నెలవారీ అంగన్‌వాడీ check-up చేయించండి.';
    }
  } else if (weight < ref.sev) {
    status = 'Severe Underweight (SAM)'; statusTe = 'తీవ్రంగా తక్కువ బరువు (SAM)';
    statusColor = 'var(--red)'; statusBg = 'var(--red-bg)'; statusBorder = 'rgba(239,68,68,.3)';
    action = 'EMERGENCY — Hospital admission required. Contact ICDS supervisor.';
    actionTe = 'అత్యవసరం — ఆసుపత్రి admission అవసరం. ICDS supervisor ని సంప్రదించండి.';
  } else if (weight < ref.mod) {
    status = 'Moderate Underweight (MAM)'; statusTe = 'మితమైన తక్కువ బరువు (MAM)';
    statusColor = 'var(--gold)'; statusBg = 'var(--gold-bg)'; statusBorder = 'rgba(245,158,11,.3)';
    action = 'Visit Anganwadi for supplementary nutrition. Give iron & vitamin A supplements.';
    actionTe = 'అంగన్‌వాడీలో అదనపు పోషణ తీసుకోండి. Iron & Vitamin A supplements ఇవ్వండి.';
  } else {
    status = 'Normal'; statusTe = 'సాధారణం';
    statusColor = 'var(--green)'; statusBg = 'var(--glow2)'; statusBorder = 'rgba(34,197,94,.25)';
    action = 'Good! Continue balanced diet with fruits, vegetables, dal, eggs/milk.';
    actionTe = 'చాలా మంచిది! పండ్లు, కూరగాయలు, పప్పు, గుడ్లు/పాలు ఉన్న సమతుల్య ఆహారం కొనసాగించండి.';
  }

  var html = '';

  // Status badge
  html += '<div style="background:' + statusBg + ';border:1px solid ' + statusBorder + ';border-radius:14px;padding:1rem 1.1rem;margin-bottom:.85rem;">';
  html += '<div style="font-size:.6rem;font-weight:700;color:' + statusColor + ';text-transform:uppercase;letter-spacing:.08em;margin-bottom:.3rem;">' + (isTE ? 'పోషణ స్థితి' : 'NUTRITION STATUS') + '</div>';
  html += '<div style="font-family:\'Instrument Serif\',serif;font-size:1.25rem;font-weight:700;color:var(--text);">' + (isTE ? statusTe : status) + '</div>';
  html += '<div style="margin-top:.5rem;font-size:.82rem;color:var(--text2);line-height:1.6;">' + (isTE ? actionTe : action) + '</div>';
  html += '</div>';

  // Stats row
  html += '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:.6rem;margin-bottom:.85rem;">';
  var stats = [
    { lbl: isTE ? 'వయసు' : 'Age', val: ageMonths + (isTE ? ' నెలలు' : ' months') },
    { lbl: isTE ? 'బరువు' : 'Weight', val: weight + ' kg' },
    { lbl: isTE ? 'Expected' : 'Expected', val: ref.med.toFixed(1) + ' kg' }
  ];
  if (height && !isNaN(height)) stats[2] = { lbl: isTE ? 'ఎత్తు' : 'Height', val: height + ' cm' };
  if (muac && !isNaN(muac))     stats.push({ lbl: 'MUAC', val: muac + ' cm' });
  stats.slice(0,3).forEach(function(s) {
    html += '<div style="background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:.65rem;text-align:center;">';
    html += '<div style="font-size:.6rem;color:var(--text3);text-transform:uppercase;margin-bottom:.25rem;">' + s.lbl + '</div>';
    html += '<div style="font-weight:700;color:var(--text);font-size:.95rem;">' + s.val + '</div>';
    html += '</div>';
  });
  html += '</div>';

  // MUAC color guide
  html += '<div style="background:var(--card2);border:1px solid var(--border);border-radius:12px;padding:.85rem 1rem;margin-bottom:.85rem;">';
  html += '<div style="font-size:.75rem;font-weight:600;color:var(--text);margin-bottom:.6rem;">📏 ' + (isTE ? 'MUAC Tape గైడ్' : 'MUAC Tape Guide') + ' <span style="font-size:.65rem;color:var(--text3);">' + (isTE ? '(Mid-Upper Arm Circumference)' : '(Mid-Upper Arm Circumference)') + '</span></div>';
  MUAC_GUIDE.forEach(function(g) {
    var gColor = g.color === 'green' ? 'var(--green)' : g.color === 'yellow' ? 'var(--gold)' : 'var(--red)';
    var gBg    = g.color === 'green' ? 'var(--glow2)' : g.color === 'yellow' ? 'var(--gold-bg)' : 'var(--red-bg)';
    html += '<div style="display:flex;align-items:flex-start;gap:.65rem;margin-bottom:.5rem;">';
    html += '<div style="width:18px;height:18px;border-radius:3px;background:' + gColor + ';flex-shrink:0;margin-top:.1rem;"></div>';
    html += '<div><div style="font-size:.78rem;font-weight:600;color:' + gColor + ';">' + g.range + ' — ' + (isTE ? g.label.te : g.label.en) + '</div>';
    html += '<div style="font-size:.72rem;color:var(--text2);margin-top:.1rem;">' + (isTE ? g.action.te : g.action.en) + '</div></div>';
    html += '</div>';
  });
  html += '</div>';

  // Danger signs
  var dangerList = isTE ? NUTRITION_DANGER.severe.te : NUTRITION_DANGER.severe.en;
  html += '<div style="background:var(--red-bg);border:1px solid rgba(239,68,68,.2);border-radius:12px;padding:.85rem 1rem;">';
  html += '<div style="font-size:.6rem;font-weight:700;color:var(--red);text-transform:uppercase;margin-bottom:.4rem;">🚨 ' + (isTE ? 'వెంటనే ఆసుపత్రికి పంపించే సంకేతాలు' : 'Signs to rush to hospital immediately') + '</div>';
  html += '<ul style="margin:0;padding:0 0 0 1.1rem;">';
  dangerList.forEach(function(s) {
    html += '<li style="font-size:.78rem;color:var(--red2);margin-bottom:.22rem;">' + s + '</li>';
  });
  html += '</ul>';
  html += '<div style="margin-top:.5rem;font-size:.78rem;font-weight:600;color:var(--red);">📞 ' + (isTE ? 'ICDS Supervisor: 1800-599-0019 (Toll Free)' : 'ICDS Helpline: 1800-599-0019 (Toll Free)') + '</div>';
  html += '</div>';

  var isTE2 = LANG === 'te';
  var lsnLbl2 = isTE2 ? 'వినండి' : 'Listen';
  html += '<div style="margin-top:.85rem;">' + speakBtn('speakChildResult_call()', lsnLbl2) + '</div>';

  var res = document.getElementById('child-result');
  res.innerHTML = html;
  res.style.display = 'block';

  // Store for speak
  window._childData = { ageMonths: ageMonths, weight: weight, status: status, statusTe: statusTe, action: action, actionTe: actionTe };
}

function speakChildResult_call() {
  var d = window._childData;
  if (!d) return;
  stopSpeaking();
  var isTE = LANG === 'te';
  if (isTE) {
    speakText(d.ageMonths + ' నెలల పిల్లవాడి పోషణ స్థితి: ' + d.statusTe + '.');
    speakText('బరువు ' + d.weight + ' కిలోలు.');
    speakText(d.actionTe);
    speakText('సందేహాలకు ICDS Helpline నూట ఎనభై నూట తొమ్మిది కి call చేయండి. ఉచిత సేవ.');
  } else {
    speakText('Nutrition status for ' + d.ageMonths + ' month old child: ' + d.status + '.');
    speakText('Weight is ' + d.weight + ' kilograms.');
    speakText(d.action);
    speakText('For help call ICDS Helpline 1800-599-0019. Free service.');
  }
}

// ══════════════════════════
// VACCINE SCHEDULE RENDER
// ══════════════════════════
function renderVaccineSchedule() {
  var isTE = LANG === 'te';
  var html = '';

  VACCINE_SCHEDULE.forEach(function(row, idx) {
    var alt = idx % 2 === 0 ? 'var(--card2)' : 'transparent';
    html += '<div style="background:' + alt + ';border-radius:10px;padding:.7rem .85rem;margin-bottom:.4rem;">';
    html += '<div style="display:flex;align-items:flex-start;gap:.75rem;flex-wrap:wrap;">';
    html += '<div style="min-width:90px;flex-shrink:0;">';
    html += '<div style="font-size:.67rem;font-weight:700;color:var(--green);text-transform:uppercase;">' + (isTE ? row.age_te : row.age) + '</div>';
    html += '</div>';
    html += '<div style="flex:1;">';
    html += '<div style="display:flex;flex-wrap:wrap;gap:.3rem;margin-bottom:.35rem;">';
    row.vaccines.forEach(function(v) {
      html += '<span style="font-size:.68rem;font-weight:600;padding:.18rem .5rem;border-radius:6px;background:var(--glow2);color:var(--green3);border:1px solid rgba(34,197,94,.2);">' + v + '</span>';
    });
    html += '</div>';
    html += '<div style="font-size:.73rem;color:var(--text3);">' + (isTE ? row.note.te : row.note.en) + '</div>';
    html += '</div></div></div>';
  });

  var el = document.getElementById('vaccine-list');
  if (el) el.innerHTML = html;
}

// ══════════════════════════
// ICDS SCHEMES RENDER
// ══════════════════════════
function renderMaternalSchemes() {
  var isTE = LANG === 'te';
  var html = '';

  MATERNAL_SCHEMES.forEach(function(s) {
    html += '<div style="background:var(--card2);border:1px solid var(--border);border-radius:14px;padding:1rem 1.1rem;margin-bottom:.7rem;">';
    html += '<div style="display:flex;align-items:flex-start;gap:.75rem;">';
    html += '<div style="font-size:1.4rem;flex-shrink:0;">' + s.icon + '</div>';
    html += '<div style="flex:1;">';
    html += '<div style="font-weight:700;color:var(--text);font-size:.9rem;margin-bottom:.25rem;">' + (isTE ? s.name.te : s.name.en) + '</div>';
    html += '<div style="font-size:.78rem;color:var(--text2);line-height:1.6;margin-bottom:.5rem;">' + (isTE ? s.desc.te : s.desc.en) + '</div>';
    html += '<div style="background:var(--card);border:1px solid var(--border);border-radius:8px;padding:.45rem .65rem;margin-bottom:.45rem;">';
    html += '<span style="font-size:.65rem;font-weight:700;text-transform:uppercase;color:var(--text3);">' + (isTE ? 'ప్రయోజనం: ' : 'Benefit: ') + '</span>';
    html += '<span style="font-size:.78rem;font-weight:600;color:var(--green);">' + (isTE ? s.benefit.te : s.benefit.en) + '</span>';
    html += '</div>';
    html += '<div style="font-size:.73rem;color:var(--text3);margin-bottom:.5rem;">✅ ' + (isTE ? s.eligibility.te : s.eligibility.en) + '</div>';
    html += '<a href="' + s.url + '" target="_blank" style="display:inline-flex;align-items:center;gap:.3rem;font-size:.73rem;font-weight:600;color:var(--blue2);text-decoration:none;padding:.3rem .6rem;background:var(--blue-bg);border-radius:7px;border:1px solid rgba(59,130,246,.2);">🔗 ' + (isTE ? 'Apply చేయండి / మరింత చదవండి' : 'Apply / Learn More') + '</a>';
    html += '</div></div></div>';
  });

  var el = document.getElementById('maternal-schemes-list');
  if (el) el.innerHTML = html;
}

// ── Called on language switch to re-render ──
function reRenderMaternalModule() {
  renderVaccineSchedule();
  renderMaternalSchemes();
  // These live in main.js — re-render on lang switch
  if (typeof renderANCSchedule   === 'function') renderANCSchedule();
  if (typeof renderFeedingGuide  === 'function') renderFeedingGuide();

  // Re-render pregnancy result if visible
  var pregRes = document.getElementById('pregnancy-result');
  if (pregRes && pregRes.style.display !== 'none' && pregRes.innerHTML.trim() !== '') {
    calcPregnancy();
  }

  // Re-render child malnutrition result if visible
  var childRes = document.getElementById('child-result');
  if (childRes && childRes.style.display !== 'none' && childRes.innerHTML.trim() !== '') {
    checkMalnutrition();
  }

  // Update child gender dropdown options
  var isTE = LANG === 'te';
  var genderSel = document.getElementById('child-gender');
  if (genderSel) {
    genderSel.options[0].text = isTE ? 'అబ్బాయి' : 'Male';
    genderSel.options[1].text = isTE ? 'అమ్మాయి' : 'Female';
  }
}