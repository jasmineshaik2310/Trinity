// js/krishi.js

function renderMandi() {
  var el = document.getElementById('mandi');
  if (!el || typeof MANDI==='undefined') return;
  var isTE = typeof LANG!=='undefined' && LANG==='te';
  el.innerHTML = MANDI.map(function(x){
    var name = isTE?(x.te||x.c):x.c;
    var clr  = x.up?'color:var(--green)':'color:var(--red2)';
    return '<div class="mandi-c"><div class="mandi-name">'+name+'</div><div class="mandi-price">₹'+x.p+'</div><div class="mandi-change" style="'+clr+'">'+(x.up?'▲':'▼')+' '+x.ch+'</div></div>';
  }).join('');
}

async function getCrops() {
  await fakeLoad('k-btn', 750);
  var soil   = document.getElementById('k-soil').value;
  var season = document.getElementById('k-season').value;
  var water  = document.getElementById('k-water').value;
  var crops  = ((CROPS[soil]||{})[season])||[];
  var adv    = (ADVISORY[LANG]||ADVISORY.en)[water]||'';
  var isTE   = LANG==='te';
  var wL     = isTE?'నీరు':'Water';
  var mL     = isTE?'మార్కెట్':'Market';
  var BC     = ['var(--green)','var(--green2)','#15803d'];
  var lsnLbl = isTE?'వినండి':'Listen';

  var html = '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:.6rem;">';
  html += '<div class="stitle">'+t('recommended_crops')+'</div>';
  html += speakBtn('speakCropResults_call()',lsnLbl);
  html += '</div>';
  html += crops.map(function(c,i){
    var name=isTE?(c.te||c.n):c.n;
    var wN=isTE?(c.wte||c.w):c.w;
    return '<div class="crop-row"><div class="crop-top"><span class="crop-name">'+name+'</span><span class="crop-pct">'+c.s+t('match_pct')+'</span></div><div class="pbar"><div class="pfill" style="width:'+c.s+'%;background:'+BC[i]+';"></div></div><div class="crop-meta">'+mL+': <span style="color:var(--gold2)">₹'+c.p.toLocaleString()+'/qtl</span> · '+wL+': '+wN+'</div></div>';
  }).join('');
  if (adv) html += '<div class="div"></div><div class="stitle">'+t('water_advisory')+'</div><p style="font-size:.83rem;color:var(--text2);line-height:1.72;">'+adv+'</p>';

  window._cropData = {crops:crops, soil:soil, season:season};
  var res = document.getElementById('k-result');
  res.innerHTML = html; res.style.display='block';
  saveCropToHistory(soil, season, crops[0]);
}

function speakCropResults_call(){
  if(window._cropData) speakCropResults(window._cropData.crops, window._cropData.soil, window._cropData.season);
}

// Called by lang.js when language changes — re-renders crop result in new language
function reRenderKrishiResult() {
  var res = document.getElementById('k-result');
  if (!res || res.style.display === 'none') return;
  if (window._cropData) {
    getCrops(); // re-runs full getCrops with current LANG
  }
}
// ══════════════════════════════════════════════
// PROFIT PREDICTOR
// ══════════════════════════════════════════════

var PROFIT_DATA = {
  Cotton:    { seedCost:3500, fertCost:4000, pestiCost:3000, labourCost:5000, yieldQtl:8,  priceQtl:6800, riskLevel:'Medium', duration:'150–180 days', riskTE:'మధ్యస్థం' },
  Paddy:     { seedCost:1500, fertCost:3500, pestiCost:1500, labourCost:6000, yieldQtl:20, priceQtl:2200, riskLevel:'Low',    duration:'120–140 days', riskTE:'తక్కువ' },
  Maize:     { seedCost:1800, fertCost:3000, pestiCost:1500, labourCost:3500, yieldQtl:25, priceQtl:1820, riskLevel:'Low',    duration:'90–110 days',  riskTE:'తక్కువ' },
  Groundnut: { seedCost:4000, fertCost:2500, pestiCost:2000, labourCost:4000, yieldQtl:10, priceQtl:5600, riskLevel:'Medium', duration:'120–130 days', riskTE:'మధ్యస్థం' },
  Soybean:   { seedCost:2500, fertCost:2000, pestiCost:1500, labourCost:3000, yieldQtl:12, priceQtl:4200, riskLevel:'Low',    duration:'95–100 days',  riskTE:'తక్కువ' },
  Wheat:     { seedCost:1200, fertCost:3000, pestiCost:1000, labourCost:4000, yieldQtl:18, priceQtl:2100, riskLevel:'Low',    duration:'110–120 days', riskTE:'తక్కువ' },
  Sugarcane: { seedCost:5000, fertCost:5000, pestiCost:2000, labourCost:8000, yieldQtl:250,priceQtl:350,  riskLevel:'Low',    duration:'300–365 days', riskTE:'తక్కువ' },
  'Tur Dal': { seedCost:2000, fertCost:2000, pestiCost:1500, labourCost:3500, yieldQtl:8,  priceQtl:7000, riskLevel:'Medium', duration:'150–180 days', riskTE:'మధ్యస్థం' }
};

// Water source cost multiplier
var WATER_COST = { Borewell:3000, Canal:1500, Rainfed:500, Drip:4000 };

async function calcProfit() {
  var crop    = document.getElementById('pp-crop').value;
  var acres   = parseFloat(document.getElementById('pp-acres').value) || 2;
  var water   = document.getElementById('pp-water').value;
  var season  = document.getElementById('pp-season').value;
  var isTE    = typeof LANG !== 'undefined' && LANG === 'te';

  // Loading manually — don't use fakeLoad (it restores old innerHTML, overwriting translated text)
  var btn = document.getElementById('pp-btn');
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spin"></span> ' + (isTE ? 'లెక్కిస్తున్నాం...' : 'Calculating...'); }
  await new Promise(function(r){ setTimeout(r, 900); });
  if (btn) { btn.disabled = false; btn.innerHTML = isTE ? '💰 లాభం లెక్కించు' : '💰 Calculate Profit'; }

  var d = PROFIT_DATA[crop];
  if (!d) return;

  // Per acre → scale to total acres
  var seed    = d.seedCost   * acres;
  var fert    = d.fertCost   * acres;
  var pesti   = d.pestiCost  * acres;
  var labour  = d.labourCost * acres;
  var waterC  = (WATER_COST[water] || 1500) * acres;
  var misc    = Math.round(1000 * acres); // misc/harvest cost
  var totalInvest = seed + fert + pesti + labour + waterC + misc;

  // Yield & revenue
  var totalYield   = d.yieldQtl * acres;
  var grossRevenue = totalYield * d.priceQtl;
  var netProfit    = grossRevenue - totalInvest;
  var roi          = Math.round((netProfit / totalInvest) * 100);
  var perAcre      = Math.round(netProfit / acres);

  // Risk color
  var riskColor = d.riskLevel === 'Low' ? 'var(--green)' : d.riskLevel === 'Medium' ? 'var(--gold)' : 'var(--red2)';
  var riskBg    = d.riskLevel === 'Low' ? 'rgba(34,197,94,.1)' : d.riskLevel === 'Medium' ? 'rgba(245,158,11,.1)' : 'rgba(239,68,68,.1)';
  var profitColor = netProfit >= 0 ? 'var(--green)' : 'var(--red2)';

  var verdict = '';
  var verdictIcon = '';
  if (roi >= 60)       { verdict = isTE ? 'చాలా లాభదాయకం — వేయండి! 🚀' : 'Highly Profitable — Go for it! 🚀'; verdictIcon = '🟢'; }
  else if (roi >= 30)  { verdict = isTE ? 'మంచి లాభం ఉంది ✅' : 'Good profit margin ✅'; verdictIcon = '🟡'; }
  else if (roi >= 0)   { verdict = isTE ? 'తక్కువ లాభం — పరిశీలించండి ⚠️' : 'Low margin — consider carefully ⚠️'; verdictIcon = '🟡'; }
  else                 { verdict = isTE ? 'నష్టం వస్తుంది — వేయకండి ❌' : 'Loss expected — avoid this season ❌'; verdictIcon = '🔴'; }

  var html = '<div class="card gap">';

  // Verdict banner
  html += '<div style="background:' + (netProfit>=0?'rgba(34,197,94,.08)':'rgba(239,68,68,.08)') + ';border:1px solid ' + (netProfit>=0?'rgba(34,197,94,.25)':'rgba(239,68,68,.25)') + ';border-radius:12px;padding:.85rem 1rem;margin-bottom:.8rem;text-align:center;">';
  html += '<div style="font-size:1.3rem;margin-bottom:.2rem;">' + verdictIcon + '</div>';
  html += '<div style="font-weight:700;font-size:.95rem;color:' + profitColor + ';">' + verdict + '</div>';
  html += '<div style="font-size:.75rem;color:var(--text3);margin-top:.2rem;">' + (isTE ? crop + ' · ' + acres + ' ఎకరాలు · ' + d.duration : crop + ' · ' + acres + ' Acres · ' + d.duration) + '</div>';
  html += '</div>';

  // Key numbers
  html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;margin-bottom:.8rem;">';

  var cards = [
    { label: isTE?'మొత్తం పెట్టుబడి':'Total Investment', value: '₹' + totalInvest.toLocaleString(), color: 'var(--red2)', bg: 'rgba(239,68,68,.07)' },
    { label: isTE?'అంచనా ఆదాయం':'Expected Revenue',  value: '₹' + grossRevenue.toLocaleString(), color: 'var(--green)', bg: 'rgba(34,197,94,.07)' },
    { label: isTE?'నికర లాభం':'Net Profit',           value: (netProfit>=0?'+':'') + '₹' + Math.abs(netProfit).toLocaleString(), color: profitColor, bg: netProfit>=0?'rgba(34,197,94,.07)':'rgba(239,68,68,.07)' },
    { label: isTE?'ROI (లాభ రేటు)':'ROI',             value: (roi>=0?'+':'') + roi + '%',           color: profitColor, bg: netProfit>=0?'rgba(34,197,94,.07)':'rgba(239,68,68,.07)' }
  ];

  cards.forEach(function(c) {
    html += '<div style="background:' + c.bg + ';border-radius:10px;padding:.65rem .75rem;text-align:center;">';
    html += '<div style="font-size:.68rem;color:var(--text3);margin-bottom:.2rem;">' + c.label + '</div>';
    html += '<div style="font-size:1.05rem;font-weight:700;color:' + c.color + ';">' + c.value + '</div>';
    html += '</div>';
  });
  html += '</div>';

  // Per acre profit
  html += '<div style="background:var(--card2);border-radius:10px;padding:.6rem .85rem;display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem;">';
  html += '<span style="font-size:.8rem;color:var(--text2);">' + (isTE?'ఎకరానికి నికర లాభం':'Net profit per acre') + '</span>';
  html += '<span style="font-weight:700;color:' + profitColor + ';">' + (perAcre>=0?'+':'') + '₹' + Math.abs(perAcre).toLocaleString() + '</span>';
  html += '</div>';

  // Cost breakdown
  html += '<div class="stitle">' + (isTE?'💸 పెట్టుబడి వివరాలు':'💸 Cost Breakdown') + '</div>';
  var costs = [
    [isTE?'విత్తనాలు':'Seeds', seed],
    [isTE?'ఎరువులు':'Fertilizers', fert],
    [isTE?'పురుగుమందులు':'Pesticides', pesti],
    [isTE?'కూలీలు':'Labour', labour],
    [isTE?'నీళ్ళు':'Water/Irrigation', waterC],
    [isTE?'ఇతరాలు (harvest etc)':'Misc / Harvest', misc]
  ];
  costs.forEach(function(row) {
    var pct = Math.round((row[1] / totalInvest) * 100);
    html += '<div style="margin-bottom:.35rem;">';
    html += '<div style="display:flex;justify-content:space-between;font-size:.77rem;margin-bottom:.15rem;">';
    html += '<span style="color:var(--text2);">' + row[0] + '</span><span style="color:var(--text);font-weight:600;">₹' + row[1].toLocaleString() + ' <span style="color:var(--text3);font-weight:400;">(' + pct + '%)</span></span>';
    html += '</div>';
    html += '<div style="height:5px;background:var(--border);border-radius:3px;"><div style="height:5px;width:' + pct + '%;background:var(--green2);border-radius:3px;"></div></div>';
    html += '</div>';
  });

  // Risk badge
  html += '<div class="div"></div>';
  html += '<div style="display:flex;align-items:center;gap:.5rem;">';
  html += '<span style="font-size:.78rem;color:var(--text2);">' + (isTE?'Risk Level:':'Risk Level:') + '</span>';
  html += '<span style="padding:.2rem .6rem;border-radius:6px;font-size:.75rem;font-weight:700;background:' + riskBg + ';color:' + riskColor + ';">' + (isTE ? d.riskTE : d.riskLevel) + '</span>';
  html += '<span style="font-size:.73rem;color:var(--text3);">· ' + (isTE?'మొత్తం దిగుబడి':'Est. yield') + ': ' + totalYield + ' qtl</span>';
  html += '</div>';

  html += '</div>'; // card end

  var el = document.getElementById('pp-result');
  el.innerHTML = html;
  el.style.display = 'block';
}

// Re-render profit result when language changes
function reRenderProfitResult() {
  var el = document.getElementById('pp-result');
  if (el && el.style.display !== 'none' && el.innerHTML.trim() !== '') {
    calcProfit();
  }
}