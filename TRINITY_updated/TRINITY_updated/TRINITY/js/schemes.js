// js/schemes.js — Scheme finder with voice explanation

async function findSchemes() {
  await fakeLoad('s-btn', 1000);

  window._lastProfile = true;
  var profile = {
    age:    parseInt(document.getElementById('s-age').value)||35,
    inc:    parseInt(document.getElementById('s-income').value),
    cat:    document.getElementById('s-cat').value,
    occ:    document.getElementById('s-occ').value,
    land:   parseFloat(document.getElementById('s-land').value)||0,
    gender: document.getElementById('s-gender').value
  };

  var matched = SCHEMES.filter(function(s){ return s.chk(profile); });
  var totalBe = matched.reduce(function(a,s){ return a+s.be; }, 0);
  var names   = matched.slice(0,2).map(function(s){ return s.name; });

  // Summary + listen button
  var sum = document.getElementById('s-summary');
  sum.innerHTML = [
    '<div class="sum-box" style="align-items:center;">',
      '<div><div class="stitle">'+t('eligible_schemes')+'</div>',
        '<div class="sum-val" style="color:var(--gold2)">'+matched.length+'</div></div>',
      '<div><div class="stitle">'+t('est_benefit')+'</div>',
        '<div class="sum-val" style="color:var(--green)">₹'+totalBe.toLocaleString()+'<span style="font-size:1rem">+</span></div></div>',
      '<div style="margin-left:auto;">',
        speakBtn('speakSchemeResults_call()', LANG==='te'?'వినండి':'Listen'),
      '</div>',
    '</div>'
  ].join('');
  sum.style.display = 'block';

  document.getElementById('s-empty').style.display = matched.length ? 'none' : 'block';

  var applyLbl = t('apply_now');
  document.getElementById('s-list').innerHTML = matched.map(function(s){
    var desc = s.desc[LANG]||s.desc.en;
    return [
      '<div class="sc-card">',
        '<div class="sc-icon">'+s.icon+'</div>',
        '<div style="flex:1;min-width:0;">',
          '<div class="sc-name">'+s.name+'</div>',
          '<div class="sc-desc">'+desc+'</div>',
          '<div style="margin-top:.5rem;">',
            '<a href="'+s.url+'" target="_blank" rel="noopener"',
              ' style="display:inline-flex;align-items:center;gap:.28rem;padding:.22rem .65rem;',
              'border-radius:8px;background:var(--blue-bg);color:var(--blue2);font-size:.7rem;',
              'font-weight:600;text-decoration:none;border:1px solid rgba(59,130,246,.2);transition:all .18s;"',
              ' onmouseover="this.style.background=\'var(--blue)\';this.style.color=\'#fff\'"',
              ' onmouseout="this.style.background=\'var(--blue-bg)\';this.style.color=\'var(--blue2)\'"',
            '>🌐 '+applyLbl+'</a>',
          '</div>',
        '</div>',
        '<div class="sc-amt">'+s.amt+'</div>',
      '</div>'
    ].join('');
  }).join('');

  window._schemeData = { count:matched.length, benefit:totalBe, names:names };

  // Auto voice explanation
  saveSchemeToHistory(matched.length, totalBe);
}

function speakSchemeResults_call() {
  if (window._schemeData) {
    var d = window._schemeData;
    speakSchemeResults(d.count, d.benefit, d.names);
  }
}
// Called by lang.js on language toggle
function reRenderSchemeResult() {
  var sList = document.getElementById('s-list');
  // Only re-render if schemes result is visible
  if (window._lastProfile && sList && sList.innerHTML.trim() !== '') {
    findSchemes();
  }
}