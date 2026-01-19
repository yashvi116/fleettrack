// 🌍 Initialize Map
const map = L.map("map").setView([22.3039,70.8022],12);
L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{
  maxZoom:19,
  attribution:"© OpenStreetMap contributors"
}).addTo(map);

// 🚍 Vehicles Data
let vehicles = [
  { id:"BUS101", name:"City Bus A", type:"Bus", from:"Rajkot Central", to:"Gondal", capacity:45, status:"On Route", lat:22.307, lng:70.802, speed:"42 km/h", eta:"20 mins" },
  { id:"BUS102", name:"Express Bus B", type:"Bus", from:"Rajkot West", to:"Morbi", capacity:50, status:"Arrived", lat:22.308, lng:70.815, speed:"0 km/h", eta:"Arrived" },
  { id:"CAB204", name:"City Cab", type:"Cab", from:"Airport", to:"Kalawad", capacity:4, status:"On Route", lat:22.310, lng:70.822, speed:"60 km/h", eta:"12 mins" },
  { id:"CAB210", name:"Premium Cab", type:"Cab", from:"Railway", to:"University", capacity:4, status:"On Route", lat:22.300, lng:70.811, speed:"55 km/h", eta:"8 mins" },
  { id:"TRAIN501", name:"Express Train", type:"Train", from:"Rajkot", to:"Surendranagar", capacity:800, status:"On Time", lat:22.298, lng:70.812, speed:"88 km/h", eta:"45 mins" }
];

let markers = {};

// 🟢 Populate Navbar & Dropdowns
function loadNavAndDropdowns(){
  const navDiv = document.getElementById("vehicleList");
  const busDropdown = document.getElementById("busSearch");
  const locationDropdown = document.getElementById("locationSearch");

  vehicles.forEach(v=>{
    // Navbar button
    const btn = document.createElement("button");
    btn.textContent = v.id;
    btn.onclick = ()=>focusVehicle(v.id);
    navDiv.appendChild(btn);

    // Bus dropdown
    const optBus = document.createElement("option");
    optBus.value=v.id;
    optBus.textContent=v.id;
    busDropdown.appendChild(optBus);

    // Location dropdown
    const optLoc = document.createElement("option");
    optLoc.value=v.from;
    optLoc.textContent=v.from;
    locationDropdown.appendChild(optLoc);
  });
}

// 🟢 Add markers
function updateVehicles(){
  vehicles.forEach(v=>{
    const popup = `<b>${v.name}</b> (${v.id})<br>From: ${v.from}<br>To: ${v.to}<br>Status: ${v.status}<br>Speed: ${v.speed}<br>ETA: ${v.eta}`;
    if(markers[v.id]){
      markers[v.id].setLatLng([v.lat,v.lng]).bindPopup(popup);
    } else {
      markers[v.id] = L.marker([v.lat,v.lng]).addTo(map).bindPopup(popup).on("click",()=>showInfo(v));
    }
  });
}

// 🟢 Show vehicle details
function showInfo(vehicle){
  const panel = document.getElementById("vehicleInfo");
  panel.innerHTML = `
    <h2>${vehicle.name} (${vehicle.id})</h2>
    <p><strong>Type:</strong> ${vehicle.type}</p>
    <p><strong>Route:</strong> ${vehicle.from} ➝ ${vehicle.to}</p>
    <p><strong>Capacity:</strong> ${vehicle.capacity}</p>
    <p><strong>Status:</strong> ${vehicle.status}</p>
    <p><strong>Speed:</strong> ${vehicle.speed}</p>
    <p><strong>ETA:</strong> ${vehicle.eta}</p>
    <p><strong>Location:</strong> Lat ${vehicle.lat.toFixed(4)}, Lng ${vehicle.lng.toFixed(4)}</p>
  `;
}

// 🟢 Focus vehicle
function focusVehicle(id){
  const v = vehicles.find(v=>v.id===id);
  if(v){ map.setView([v.lat,v.lng],14); markers[v.id].openPopup(); showInfo(v);}
}

// 🟢 Search both ID & Location
function searchBoth(){
  const id = document.getElementById("busSearch").value;
  const loc = document.getElementById("locationSearch").value;

  let filtered = vehicles;
  if(id) filtered = filtered.filter(v=>v.id===id);
  if(loc) filtered = filtered.filter(v=>v.from===loc);

  if(filtered.length>0) focusVehicle(filtered[0].id);
  else alert("❌ No vehicle found!");
}

// 🟢 Initialize
loadNavAndDropdowns();
updateVehicles();
