// app.js
const apiBase = 'api.php';
let map = L.map('map').setView([19.0760,72.8777], 12);
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19}).addTo(map);

let vehicleMarkers = {};
let followVehicleId = null;
let followInterval = null;

async function fetchVehicles(){
  const res = await fetch(apiBase + '?action=vehicles');
  return res.json();
}

async function fetchLatestTelemetry(vehicleId){
  const res = await fetch(apiBase + '?action=latest_telemetry&vehicle_id=' + vehicleId);
  return res.json();
}

async function refreshVehicles(){
  const vehicles = await fetchVehicles();
  const sel = document.getElementById('vehicleSelect');
  sel.innerHTML = '<option value="">Select vehicle</option>';
  vehicles.forEach(v=>{
    const opt = document.createElement('option');
    opt.value = v.id;
    opt.text = `${v.vehicle_no || 'Veh-'+v.id} — ${v.route_name || ''} (${v.status})`;
    sel.appendChild(opt);

    // ensure marker exists
    if (!vehicleMarkers[v.id]) {
      vehicleMarkers[v.id] = { marker: null, lastPos: null };
    }
  });
}

async function updateMarkers(){
  const sel = document.getElementById('vehicleSelect');
  const option = sel.options[sel.selectedIndex];
  // update all vehicle latest telemetry
  const vehicles = Object.keys(vehicleMarkers);
  for (let vid of vehicles) {
    const t = await fetchLatestTelemetry(vid);
    if (!t || !t.lat) continue;
    const latlng = [parseFloat(t.lat), parseFloat(t.lng)];
    if (!vehicleMarkers[vid].marker) {
      vehicleMarkers[vid].marker = L.marker(latlng).addTo(map).bindPopup('Vehicle '+vid);
    } else {
      vehicleMarkers[vid].marker.setLatLng(latlng);
    }
    vehicleMarkers[vid].lastPos = latlng;
  }
  // if following a vehicle, center
  if (followVehicleId && vehicleMarkers[followVehicleId] && vehicleMarkers[followVehicleId].lastPos) {
    map.panTo(vehicleMarkers[followVehicleId].lastPos);
  }
}

document.getElementById('followBtn').addEventListener('click', ()=>{
  const sel = document.getElementById('vehicleSelect');
  if (!sel.value) return alert('Choose a vehicle to follow');
  followVehicleId = sel.value;
  if (followInterval) clearInterval(followInterval);
  followInterval = setInterval(updateMarkers, 4000);
});

document.getElementById('bookBtn').addEventListener('click', ()=>{
  document.getElementById('bookingModal').classList.remove('hidden');
  document.getElementById('b_vehicle_id').value = document.getElementById('vehicleSelect').value || '';
});

document.getElementById('closeModal').addEventListener('click', ()=>{
  document.getElementById('bookingModal').classList.add('hidden');
});

document.getElementById('bookingForm').addEventListener('submit', async (e)=>{
  e.preventDefault();
  const form = new FormData(e.target);
  const pickup = form.get('pickup').split(',').map(x=>x.trim());
  const drop = form.get('drop').split(',').map(x=>x.trim());
  const payload = {
    user_id: parseInt(form.get('user_id')),
    route_id: parseInt(form.get('route_id')),
    vehicle_id: parseInt(form.get('vehicle_id')),
    pickup_lat: parseFloat(pickup[0]),
    pickup_lng: parseFloat(pickup[1]),
    drop_lat: parseFloat(drop[0]),
    drop_lng: parseFloat(drop[1]),
    scheduled_at: form.get('scheduled_at') || new Date().toISOString().slice(0,19).replace('T',' '),
    fare: parseFloat(form.get('fare') || 0)
  };
  const res = await fetch(apiBase + '?action=create_booking', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(payload)
  });
  const j = await res.json();
  if (j.booking_id && j.booking_id > 0) {
    alert('Booked! id: ' + j.booking_id);
    document.getElementById('bookingModal').classList.add('hidden');
  } else if (j.booking_id === -1) {
    alert('No seats available on selected vehicle.');
  } else {
    alert('Booking failed: ' + JSON.stringify(j));
  }
});

(async ()=>{
  await refreshVehicles();
  // initial marker update
  await updateMarkers();
  // refresh vehicle list every 20s
  setInterval(refreshVehicles, 20000);
})();
