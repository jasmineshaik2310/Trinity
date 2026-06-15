// js/alerts.js — Alerts ticker + clickable modal

function renderAlerts() {
  var ticker = document.getElementById('alerts-ticker');
  if (!ticker) return;
  if (typeof SMART_ALERTS === 'undefined') return;

  var lang = (typeof LANG !== 'undefined') ? LANG : 'en';
  var list = SMART_ALERTS[lang] || SMART_ALERTS.en;

  ticker.innerHTML = list.map(function(a, i) {
    return '<div class="alert-pill ' + (a.type||'amber') + '" onclick="openAlert(' + i + ')" style="cursor:pointer;">' +
      '<span class="alert-pill-dot"></span>' +
      a.short +
    '</div>';
  }).join('');

  // Update label text
  var lbl = document.getElementById('alerts-label-el');
  if (lbl) lbl.textContent = lang === 'te' ? '🔔 లైవ్ అలర్ట్లు' : '🔔 LIVE ALERTS';
}

function openAlert(idx) {
  var lang = (typeof LANG !== 'undefined') ? LANG : 'en';
  var list = SMART_ALERTS[lang] || SMART_ALERTS.en;
  var a = list[idx];
  if (!a) return;

  var iconEl    = document.getElementById('alert-modal-icon');
  var titleEl   = document.getElementById('alert-modal-title');
  var bodyEl    = document.getElementById('alert-modal-body');
  var actionsEl = document.getElementById('alert-modal-actions');
  var modal     = document.getElementById('alert-modal');
  var overlay   = document.getElementById('alert-overlay');

  if (!iconEl || !titleEl || !bodyEl || !overlay) return;

  iconEl.textContent  = a.icon;
  titleEl.textContent = a.title;

  // Body + tips
  var bodyHtml = '<p style="margin-bottom:.85rem;">' + a.body + '</p>';
  if (a.tips && a.tips.length) {
    bodyHtml += '<div style="text-align:left;background:var(--card2);border:1px solid var(--border);border-radius:10px;padding:.85rem .95rem;">';
    bodyHtml += '<div style="font-size:.65rem;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.08em;margin-bottom:.5rem;">' +
      (lang==='te' ? '✦ జాగ్రత్తలు' : '✦ Key Actions') + '</div>';
    bodyHtml += a.tips.map(function(tip) {
      return '<div style="display:flex;gap:.4rem;font-size:.8rem;color:var(--text2);line-height:1.6;padding:.2rem 0;border-bottom:1px solid var(--border);">' +
        '<span style="color:var(--green);font-weight:700;flex-shrink:0;">›</span>' + tip + '</div>';
    }).join('');
    bodyHtml += '</div>';
  }
  bodyEl.innerHTML = bodyHtml;

  // Action buttons
  if (actionsEl) {
    actionsEl.innerHTML = (a.actions || []).map(function(act) {
      return '<a href="' + act.url + '" target="_blank" rel="noopener" class="alert-action-btn ' +
        (act.primary ? 'primary' : 'secondary') + '">' + act.label + '</a>';
    }).join('');
  }

  // Border color by type
  if (modal) {
    modal.style.borderColor = a.type==='red' ? 'rgba(239,68,68,.35)' :
                              a.type==='green' ? 'rgba(34,197,94,.25)' :
                              'rgba(245,158,11,.3)';
  }

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAlert() {
  var overlay = document.getElementById('alert-overlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape') closeAlert();
});
