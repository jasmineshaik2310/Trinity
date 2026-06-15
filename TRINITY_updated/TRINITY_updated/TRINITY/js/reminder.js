// js/reminder.js — Smart Medicine Reminder Module
// Reminders localStorage lo store avutayi, alarm sound Web Audio API tho play avutundi

var _reminderInterval = null;
var _audioCtx = null;

// ── Storage helpers ──
function _getReminders() {
  try { return JSON.parse(localStorage.getItem('med_reminders') || '[]'); } catch(e) { return []; }
}
function _saveReminders(list) {
  localStorage.setItem('med_reminders', JSON.stringify(list));
}

// ── Init: render panel + start checker ──
function initReminderModule() {
  renderReminderPanel();
  _startReminderChecker();
}

// ── Alarm sound using Web Audio API ──
function _playAlarmSound() {
  try {
    if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    var ctx = _audioCtx;

    // 3 beep sequence
    [0, 0.35, 0.7].forEach(function(delay) {
      var osc  = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type      = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0, ctx.currentTime + delay);
      gain.gain.linearRampToValueAtTime(0.6, ctx.currentTime + delay + 0.05);
      gain.gain.linearRampToValueAtTime(0, ctx.currentTime + delay + 0.28);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.3);
    });
  } catch(e) {
    console.warn('Audio error:', e);
  }
}

// ── Check every 30s if any reminder is due ──
function _startReminderChecker() {
  if (_reminderInterval) clearInterval(_reminderInterval);
  _reminderInterval = setInterval(_checkReminders, 30000);
  _checkReminders(); // immediate check on open
}

function _checkReminders() {
  var now   = new Date();
  var hhmm  = _pad(now.getHours()) + ':' + _pad(now.getMinutes());
  var today = now.toISOString().slice(0, 10); // YYYY-MM-DD
  var list  = _getReminders();
  var fired = false;

  list.forEach(function(r) {
    if (!r.active) return;
    // Check date range
    if (r.startDate && today < r.startDate) return;
    if (r.endDate   && today > r.endDate)   return;
    // Check time match (within same minute)
    r.times.forEach(function(t) {
      if (t === hhmm) {
        if (!r._lastFired || r._lastFired !== today + 'T' + hhmm) {
          r._lastFired = today + 'T' + hhmm;
          fired = true;
          _triggerReminder(r);
        }
      }
    });
  });

  if (fired) _saveReminders(list);
}

function _triggerReminder(r) {
  _playAlarmSound();
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';
  var msg  = isTE
    ? '💊 Medicine Time!\n' + r.name + (r.dose ? ' — ' + r.dose : '') + '\n' + (r.notes || '')
    : '💊 Medicine Time!\n' + r.name + (r.dose ? ' — ' + r.dose : '') + '\n' + (r.notes || '');

  // Show on-screen toast
  _showReminderToast(r);

  // Browser Notification if permission granted
  if (window.Notification && Notification.permission === 'granted') {
    new Notification('💊 Medicine Reminder', {
      body: r.name + (r.dose ? ' — ' + r.dose : ''),
      icon: ''
    });
  }
}

// ── Toast notification ──
function _showReminderToast(r) {
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';
  var existing = document.getElementById('med-reminder-toast');
  if (existing) existing.remove();

  var toast = document.createElement('div');
  toast.id = 'med-reminder-toast';
  toast.style.cssText = [
    'position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:9999',
    'background:var(--card);border:2px solid var(--blue2);border-radius:14px',
    'padding:.9rem 1.2rem;box-shadow:0 8px 32px rgba(0,0,0,.35)',
    'min-width:260px;max-width:340px;text-align:center;animation:fadeInDown .3s ease'
  ].join(';');

  var label = isTE ? 'Medicine Time!' : 'Medicine Time!';
  var takeBtn = isTE ? 'తీసుకున్నాను ✓' : 'Taken ✓';
  var snoozeBtn = isTE ? '5 నిమి Snooze' : 'Snooze 5 min';

  toast.innerHTML = [
    '<div style="font-size:1.5rem;margin-bottom:.3rem;">💊</div>',
    '<div style="font-size:.8rem;font-weight:700;color:var(--blue2);margin-bottom:.15rem;">' + label + '</div>',
    '<div style="font-size:.95rem;font-weight:700;color:var(--text);margin-bottom:.1rem;">' + _esc(r.name) + '</div>',
    r.dose ? '<div style="font-size:.76rem;color:var(--text2);margin-bottom:.1rem;">' + _esc(r.dose) + '</div>' : '',
    r.notes ? '<div style="font-size:.72rem;color:var(--text3);margin-bottom:.5rem;">' + _esc(r.notes) + '</div>' : '<div style="margin-bottom:.5rem;"></div>',
    '<div style="display:flex;gap:.5rem;justify-content:center;">',
    '  <button onclick="_dismissToast()" style="padding:.35rem .8rem;border-radius:8px;background:var(--green);border:none;color:#fff;font-size:.76rem;font-weight:700;cursor:pointer;">' + takeBtn + '</button>',
    '  <button onclick="_snoozeReminder(\'' + r.id + '\')" style="padding:.35rem .8rem;border-radius:8px;background:var(--card2);border:1px solid var(--border);color:var(--text2);font-size:.76rem;cursor:pointer;">' + snoozeBtn + '</button>',
    '</div>'
  ].join('');

  document.body.appendChild(toast);

  // Auto-dismiss after 30s
  setTimeout(function() { if (toast.parentNode) toast.remove(); }, 30000);
}

function _dismissToast() {
  var t = document.getElementById('med-reminder-toast');
  if (t) t.remove();
}

function _snoozeReminder(id) {
  _dismissToast();
  // 5 minutes later trigger again
  setTimeout(function() {
    var list = _getReminders();
    var r = list.find(function(x){ return x.id === id; });
    if (r) _triggerReminder(r);
  }, 5 * 60 * 1000);
}

// ── Main panel render ──
function renderReminderPanel() {
  var el = document.getElementById('reminder-root');
  if (!el) return;
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';
  var list = _getReminders();

  var html = '';

  // ── Add Reminder Form ──
  html += '<div class="card" style="margin-bottom:.85rem;">';
  html += '<div class="card-title">' + (isTE ? '💊 కొత్త Reminder జోడించండి' : '💊 Add Medicine Reminder') + '</div>';

  html += '<div style="display:flex;flex-direction:column;gap:.55rem;">';

  // Medicine name
  html += '<div>';
  html += '<label style="font-size:.72rem;color:var(--text2);font-weight:600;">' + (isTE ? 'Medicine పేరు *' : 'Medicine Name *') + '</label>';
  html += '<input type="text" id="rem-name" placeholder="' + (isTE ? 'ఉదా: Paracetamol, BP Tablet' : 'e.g. Paracetamol, BP Tablet') + '" style="width:100%;padding:.45rem .6rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.8rem;box-sizing:border-box;margin-top:.2rem;">';
  html += '</div>';

  // Dose
  html += '<div>';
  html += '<label style="font-size:.72rem;color:var(--text2);font-weight:600;">' + (isTE ? 'Dose / Quantity' : 'Dose / Quantity') + '</label>';
  html += '<input type="text" id="rem-dose" placeholder="' + (isTE ? 'ఉదా: 1 tablet, 5ml syrup' : 'e.g. 1 tablet, 5ml syrup') + '" style="width:100%;padding:.45rem .6rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.8rem;box-sizing:border-box;margin-top:.2rem;">';
  html += '</div>';

  // Times row
  html += '<div>';
  html += '<label style="font-size:.72rem;color:var(--text2);font-weight:600;">' + (isTE ? 'Alarm Times * (ఒకటి లేదా ఎక్కువ)' : 'Alarm Times * (one or more)') + '</label>';
  html += '<div id="rem-times-wrap" style="display:flex;flex-wrap:wrap;gap:.4rem;margin-top:.3rem;">';
  html += '<input type="time" id="rem-time1" style="padding:.4rem .5rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.8rem;">';
  html += '<input type="time" id="rem-time2" style="padding:.4rem .5rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.8rem;">';
  html += '<input type="time" id="rem-time3" style="padding:.4rem .5rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.8rem;">';
  html += '</div>';
  html += '<div style="font-size:.67rem;color:var(--text3);margin-top:.2rem;">' + (isTE ? 'రోజుకు 3 వరకు times set చేయవచ్చు' : 'Set up to 3 times per day') + '</div>';
  html += '</div>';

  // Date range
  html += '<div style="display:grid;grid-template-columns:1fr 1fr;gap:.5rem;">';
  html += '<div><label style="font-size:.72rem;color:var(--text2);font-weight:600;">' + (isTE ? 'Start Date' : 'Start Date') + '</label>';
  html += '<input type="date" id="rem-start" style="width:100%;padding:.4rem .5rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.76rem;box-sizing:border-box;margin-top:.2rem;"></div>';
  html += '<div><label style="font-size:.72rem;color:var(--text2);font-weight:600;">' + (isTE ? 'End Date' : 'End Date') + '</label>';
  html += '<input type="date" id="rem-end" style="width:100%;padding:.4rem .5rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.76rem;box-sizing:border-box;margin-top:.2rem;"></div>';
  html += '</div>';

  // Notes
  html += '<div>';
  html += '<label style="font-size:.72rem;color:var(--text2);font-weight:600;">' + (isTE ? 'గమనికలు (Optional)' : 'Notes (Optional)') + '</label>';
  html += '<input type="text" id="rem-notes" placeholder="' + (isTE ? 'ఉదా: తినిన తర్వాత తీసుకోండి' : 'e.g. Take after food') + '" style="width:100%;padding:.45rem .6rem;border-radius:8px;border:1px solid var(--border);background:var(--card2);color:var(--text);font-size:.8rem;box-sizing:border-box;margin-top:.2rem;">';
  html += '</div>';

  // Notification permission button
  if (window.Notification && Notification.permission === 'default') {
    html += '<div style="background:var(--blue-bg);border:1px solid rgba(59,130,246,.2);border-radius:8px;padding:.5rem .7rem;font-size:.72rem;color:var(--blue2);">';
    html += '🔔 <span>' + (isTE ? 'Browser notifications enable చేయండి — tab close అయినా remind అవుతుంది' : 'Enable browser notifications to get reminded even when tab is in background') + '</span> ';
    html += '<button onclick="_requestNotifPermission()" style="margin-left:.4rem;padding:.2rem .5rem;border-radius:6px;background:var(--blue2);border:none;color:#fff;font-size:.68rem;cursor:pointer;">' + (isTE ? 'Enable' : 'Enable') + '</button>';
    html += '</div>';
  }

  // Add button
  html += '<button onclick="addReminder()" style="padding:.5rem 1rem;border-radius:10px;background:var(--blue2);border:none;color:#fff;font-weight:700;font-size:.82rem;cursor:pointer;width:100%;">';
  html += '+ ' + (isTE ? 'Reminder Add చేయండి' : 'Add Reminder');
  html += '</button>';

  html += '</div></div>'; // card end

  // ── Reminder List ──
  if (list.length > 0) {
    html += '<div class="card-title" style="margin-bottom:.5rem;">' + (isTE ? '📋 మీ Reminders' : '📋 Your Reminders') + '</div>';
    list.forEach(function(r) {
      var timesStr = r.times.filter(Boolean).join(', ');
      var dateStr  = r.startDate ? (r.startDate + (r.endDate ? ' → ' + r.endDate : '')) : (isTE ? 'ప్రతి రోజు' : 'Every day');
      var statusClr = r.active ? 'var(--green)' : 'var(--text3)';
      var toggleLbl = r.active ? (isTE ? 'ON' : 'ON') : (isTE ? 'OFF' : 'OFF');

      html += '<div class="card" style="margin-bottom:.55rem;padding:.7rem .85rem;">';
      html += '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:.5rem;">';
      html += '<div style="flex:1;">';
      html += '<div style="font-weight:700;font-size:.88rem;color:var(--text);">💊 ' + _esc(r.name) + '</div>';
      if (r.dose)  html += '<div style="font-size:.74rem;color:var(--text2);margin-top:.1rem;">📦 ' + _esc(r.dose) + '</div>';
      html += '<div style="font-size:.74rem;color:var(--blue2);margin-top:.15rem;">⏰ ' + _esc(timesStr) + '</div>';
      html += '<div style="font-size:.7rem;color:var(--text3);margin-top:.1rem;">📅 ' + _esc(dateStr) + '</div>';
      if (r.notes) html += '<div style="font-size:.7rem;color:var(--text3);margin-top:.1rem;">📝 ' + _esc(r.notes) + '</div>';
      html += '</div>';
      html += '<div style="display:flex;flex-direction:column;gap:.3rem;align-items:flex-end;">';
      // Toggle active
      html += '<button onclick="toggleReminder(\'' + r.id + '\')" style="padding:.2rem .55rem;border-radius:20px;border:1px solid ' + statusClr + ';background:transparent;color:' + statusClr + ';font-size:.7rem;font-weight:700;cursor:pointer;">' + toggleLbl + '</button>';
      // Test sound
      html += '<button onclick="_playAlarmSound()" title="Test sound" style="padding:.2rem .5rem;border-radius:8px;background:var(--card2);border:1px solid var(--border);color:var(--text2);font-size:.7rem;cursor:pointer;">🔊</button>';
      // Delete
      html += '<button onclick="deleteReminder(\'' + r.id + '\')" style="padding:.2rem .5rem;border-radius:8px;background:var(--red-bg);border:1px solid rgba(239,68,68,.2);color:var(--red2);font-size:.7rem;cursor:pointer;">🗑</button>';
      html += '</div></div></div>';
    });
  } else {
    html += '<div style="text-align:center;padding:1.5rem;color:var(--text3);font-size:.8rem;">';
    html += (isTE ? '💊 ఇంకా reminders లేవు. పై form తో add చేయండి.' : '💊 No reminders yet. Add one above.');
    html += '</div>';
  }

  el.innerHTML = html;

  // Set today as default start date
  var sd = document.getElementById('rem-start');
  if (sd && !sd.value) sd.value = new Date().toISOString().slice(0, 10);
}

// ── Add new reminder ──
function addReminder() {
  var name  = (document.getElementById('rem-name')  || {}).value || '';
  var dose  = (document.getElementById('rem-dose')  || {}).value || '';
  var t1    = (document.getElementById('rem-time1') || {}).value || '';
  var t2    = (document.getElementById('rem-time2') || {}).value || '';
  var t3    = (document.getElementById('rem-time3') || {}).value || '';
  var start = (document.getElementById('rem-start') || {}).value || '';
  var end   = (document.getElementById('rem-end')   || {}).value || '';
  var notes = (document.getElementById('rem-notes') || {}).value || '';
  var isTE  = typeof LANG !== 'undefined' && LANG === 'te';

  name = name.trim();
  if (!name) {
    alert(isTE ? 'Medicine పేరు enter చేయండి' : 'Please enter medicine name');
    return;
  }
  var times = [t1, t2, t3].filter(Boolean);
  if (!times.length) {
    alert(isTE ? 'కనీసం ఒక time set చేయండి' : 'Please set at least one alarm time');
    return;
  }

  var list = _getReminders();
  list.push({
    id:        'rem_' + Date.now(),
    name:      name,
    dose:      dose,
    times:     times,
    startDate: start,
    endDate:   end,
    notes:     notes,
    active:    true,
    _lastFired: null
  });
  _saveReminders(list);

  // Play confirmation sound
  _playAlarmSound();
  renderReminderPanel();
}

// ── Toggle active/inactive ──
function toggleReminder(id) {
  var list = _getReminders();
  list.forEach(function(r) { if (r.id === id) r.active = !r.active; });
  _saveReminders(list);
  renderReminderPanel();
}

// ── Delete reminder ──
function deleteReminder(id) {
  var isTE = typeof LANG !== 'undefined' && LANG === 'te';
  var msg  = isTE ? 'ఈ reminder delete చేయాలా?' : 'Delete this reminder?';
  if (!confirm(msg)) return;
  var list = _getReminders().filter(function(r) { return r.id !== id; });
  _saveReminders(list);
  renderReminderPanel();
}

// ── Request browser notification permission ──
function _requestNotifPermission() {
  if (window.Notification) {
    Notification.requestPermission().then(function() {
      renderReminderPanel();
    });
  }
}

// ── Utils ──
function _pad(n) { return n < 10 ? '0' + n : '' + n; }
function _esc(s) {
  return String(s)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;');
}