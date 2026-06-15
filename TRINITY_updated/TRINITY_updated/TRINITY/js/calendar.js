// js/calendar.js — Smart Sowing Calendar
async function generateCalendar() {
  await fakeLoad('cal-btn', 700);
  var crop = document.getElementById('cal-crop').value;
  var scores = SOWING_DATA[crop] || [0,0,0,0,0,0,0,0,0,0,0,0];
  var months = LANG==='te' ? MONTHS_TE : MONTHS_EN;
  var today = new Date();
  var curMonth = today.getMonth();

  // Summary advice
  var goodMonths = [], okMonths = [];
  scores.forEach(function(s,i){ if(s===1) goodMonths.push(months[i]); else if(s===2) okMonths.push(months[i]); });
  var goodLabel  = LANG==='te' ? 'అనువైన నెలలు' : 'Best Sowing Months';
  var okLabel    = LANG==='te' ? 'సాధారణ నెలలు' : 'OK Months';
  var avoidLabel = LANG==='te' ? 'Sowing avoid చేయండి' : 'Avoid Sowing';
  var curScore   = scores[curMonth];
  var statusTxt, statusColor;
  if      (curScore===1){ statusTxt = LANG==='te'?'✅ ఈ నెల sowing కి perfect!':'✅ Perfect time to sow!'; statusColor='var(--green)'; }
  else if (curScore===2){ statusTxt = LANG==='te'?'⚠️ Sowing చేయవచ్చు — జాగ్రత్తగా':'⚠️ Can sow — be cautious'; statusColor='var(--amber)'; }
  else                  { statusTxt = LANG==='te'?'❌ ఈ నెల sowing avoid చేయండి':'❌ Avoid sowing this month'; statusColor='var(--red)'; }

  var resultHtml = '<div style="font-family:Syne,sans-serif;font-size:1rem;font-weight:700;color:'+statusColor+';margin-bottom:.6rem;">'+statusTxt+'</div>';
  resultHtml += '<div class="div"></div>';
  if(goodMonths.length){ resultHtml += '<div class="stitle">🌱 '+goodLabel+'</div><p style="font-size:.82rem;color:var(--green);margin-bottom:.5rem;">'+goodMonths.join(', ')+'</p>'; }
  if(okMonths.length)  { resultHtml += '<div class="stitle">🌤 '+okLabel+'</div><p style="font-size:.82rem;color:var(--amber);margin-bottom:.5rem;">'+okMonths.join(', ')+'</p>'; }
  resultHtml += '<div class="div"></div>';
  resultHtml += '<div class="stitle">📊 '+crop+'</div>';
  // Legend
  resultHtml += '<div style="display:flex;gap:.75rem;margin-top:.4rem;font-size:.66rem;flex-wrap:wrap;">';
  resultHtml += '<div style="display:flex;align-items:center;gap:.3rem;"><div style="width:10px;height:10px;border-radius:2px;background:rgba(45,255,110,.3);"></div><span style="color:var(--muted);">'+(LANG==='te'?'మంచి':'Good')+'</span></div>';
  resultHtml += '<div style="display:flex;align-items:center;gap:.3rem;"><div style="width:10px;height:10px;border-radius:2px;background:rgba(255,184,48,.25);"></div><span style="color:var(--muted);">'+(LANG==='te'?'సాధారణ':'OK')+'</span></div>';
  resultHtml += '<div style="display:flex;align-items:center;gap:.3rem;"><div style="width:10px;height:10px;border-radius:2px;background:rgba(255,79,109,.2);"></div><span style="color:var(--muted);">'+(LANG==='te'?'Avoid':'Avoid')+'</span></div>';
  resultHtml += '</div>';

  var calRes = document.getElementById('cal-result');
  calRes.innerHTML = resultHtml;
  calRes.style.display = 'block';

  // Month cards
  var monthsHtml = '<div class="g3">';
  for (var mi=0; mi<12; mi++) {
    var sc = scores[mi];
    var bg = sc===1?'rgba(45,255,110,.18)':sc===2?'rgba(255,184,48,.15)':sc===3?'rgba(255,79,109,.1)':'var(--surface2)';
    var bc = sc===1?'rgba(45,255,110,.3)':sc===2?'rgba(255,184,48,.25)':sc===3?'rgba(255,79,109,.2)':'var(--border)';
    var tc = sc===1?'var(--green)':sc===2?'var(--amber)':sc===3?'var(--red)':'var(--muted)';
    var isCur = mi===curMonth ? ';box-shadow:0 0 0 2px var(--blue)' : '';
    var lbl = sc===1?(LANG==='te'?'✅ మంచి':'✅ Good'):sc===2?(LANG==='te'?'⚠️ OK':'⚠️ OK'):sc===3?(LANG==='te'?'❌ Avoid':'❌ Avoid'):'—';
    monthsHtml += '<div style="background:'+bg+';border:1px solid '+bc+';border-radius:10px;padding:.8rem;text-align:center'+isCur+'">';
    monthsHtml += '<div style="font-family:Syne,sans-serif;font-size:.85rem;font-weight:700;color:'+tc+';">'+months[mi]+(mi===curMonth?' ←':'')+'</div>';
    monthsHtml += '<div style="font-size:.7rem;color:'+tc+';margin-top:.3rem;">'+lbl+'</div>';
    monthsHtml += '</div>';
  }
  monthsHtml += '</div>';
  var calMonths = document.getElementById('cal-months');
  calMonths.innerHTML = monthsHtml;
  calMonths.style.display = 'block';

  // Store + auto voice
  window._calData = { crop:crop, status:statusTxt.replace(/[✅❌⚠️]/g,'').trim(), goodMonths:goodMonths };
}

function speakCalendarResult_call() {
  if (window._calData) {
    var d = window._calData;
  }
}