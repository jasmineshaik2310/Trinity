// js/location.js — GPS Geolocation + Hospital Rendering
var userLat = null, userLng = null, userDistrict = null;

function getLocation() {
  var btn = document.getElementById('loc-btn');
  btn.textContent = '⏳...'; btn.disabled = true;
  if (!navigator.geolocation) {
    document.getElementById('loc-name').textContent = 'Not supported';
    btn.textContent = t('loc_detect_btn'); btn.disabled = false; return;
  }
  navigator.geolocation.getCurrentPosition(function(pos) {
    userLat = pos.coords.latitude; userLng = pos.coords.longitude;
    fetch('https://nominatim.openstreetmap.org/reverse?lat=' + userLat + '&lon=' + userLng + '&format=json')
      .then(function(r){ return r.json(); })
      .then(function(data) {
        var addr = data.address || {};
        var raw = addr.county || addr.state_district || addr.city || '';
        var matched = TELANGANA_DISTRICTS.find(function(d){
          return raw.toLowerCase().includes(d.toLowerCase()) || d.toLowerCase().includes(raw.toLowerCase());
        });
        userDistrict = matched || null;
        var display = matched || addr.city || addr.town || addr.village || 'Your Location';
        document.getElementById('loc-name').textContent = '📍 ' + display;
        document.getElementById('loc-sub').textContent = LANG==='te' ? 'Location గుర్తించబడింది' : 'Location detected';
        if (matched) {
          var sel = document.getElementById('a-dist');
          for (var i=0;i<sel.options.length;i++) { if(sel.options[i].value===matched){sel.selectedIndex=i;break;} }
        }
        renderHospitals(true);
        btn.textContent = '✅'; btn.disabled = false;
      })
      .catch(function() {
        document.getElementById('loc-name').textContent = '📍 ' + userLat.toFixed(3) + ', ' + userLng.toFixed(3);
        renderHospitals(true);
        btn.textContent = '✅ GPS'; btn.disabled = false;
      });
  }, function() {
    document.getElementById('loc-name').textContent = LANG==='te' ? 'Denied — జిల్లా select చేయండి' : 'Denied — select district';
    btn.textContent = t('loc_detect_btn'); btn.disabled = false;
  });
}

function renderHospitals(useGps) {
  var hosps, header = '';
  if (useGps && userLat && userLng) {
    var dist = userDistrict || (document.getElementById('a-dist') ? document.getElementById('a-dist').value : 'Karimnagar');
    hosps = (DISTRICT_HOSPITALS[dist] || DEFAULT_HOSPITALS).map(function(h){
      return {n:h.n, t:h.t, d:h.d, maps:h.maps + '&saddr=' + userLat + ',' + userLng};
    });
    header = '<div style="display:inline-flex;align-items:center;gap:.3rem;padding:.18rem .6rem;border-radius:100px;font-size:.66rem;background:rgba(45,255,110,.1);color:var(--green);border:1px solid rgba(45,255,110,.2);margin-bottom:.5rem;">📍 ' + (userDistrict||'Near You') + '</div>';
  } else {
    var dist2 = document.getElementById('a-dist') ? document.getElementById('a-dist').value : 'Karimnagar';
    hosps = DISTRICT_HOSPITALS[dist2] || DEFAULT_HOSPITALS;
  }
  var dir = t('directions');
  document.getElementById('hosps').innerHTML = header + hosps.map(function(h){
    return '<div class="hosp"><div class="h-dot '+h.t+'"></div><div class="h-info"><div class="h-name">'+h.n+'</div><div class="h-sub">'+HOSP_TYPE_LABEL[h.t]+' · '+h.d+'</div></div><a class="h-dir" href="'+h.maps+'" target="_blank" rel="noopener">🗺️ '+dir+'</a></div>';
  }).join('');
}

document.addEventListener('change', function(e){ if(e.target.id==='a-dist') renderHospitals(false); });