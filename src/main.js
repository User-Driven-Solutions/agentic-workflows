import * as THREE from 'three';
import { feature } from 'topojson-client';
import countries from 'world-atlas/countries-110m.json';
import './style.css';

const icons = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 4 4"/>',
  pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
  wind: '<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a2.5 2.5 0 1 1-2.5 2.5M4 16h7a3 3 0 1 1-3 3"/>',
  drop: '<path d="M12 3s-6 7-6 11a6 6 0 0 0 12 0c0-4-6-11-6-11Z"/>',
  eye: '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9S9.5 5.5 12 3Z"/>',
};
const icon = (name, size = 20) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;

document.querySelector('#app').innerHTML = `
  <div class="app-shell">
    <header class="topbar">
      <a class="brand" href="/" aria-label="Weather Atlas home"><span class="brand-mark">${icon('globe', 21)}</span><span>weather<span class="brand-light">atlas</span><small>YOUR WINDOW TO THE WORLD</small></span></a>
      <div class="top-note"><span class="live-dot"></span> YOUR WORLD, IN REAL TIME</div>
      <a class="about-link" href="https://open-meteo.com/" target="_blank" rel="noreferrer">Powered by Open-Meteo ${icon('arrow', 15)}</a>
    </header>
    <main>
      <section class="intro"><div><div class="eyebrow"><span class="sparkle">✳</span> A WORLD OF WEATHER, AT YOUR FINGERTIPS</div><h1>A little closer to <em>everywhere.</em></h1><p>Spin the globe, pick a place, and see what the sky is up to.</p></div><div class="intro-index">THE WORLD IS YOURS TO EXPLORE <span>↗</span></div></section>
      <div class="workspace">
        <section class="explore panel" aria-label="Explore the globe">
          <div class="panel-heading"><div><div class="section-label"><span class="tiny-dot"></span> INTERACTIVE GLOBE</div><h2>Go on, take a spin.</h2><p>There’s a whole world out there.</p></div><span class="heading-icon">${icon('compass', 20)}</span></div>
          <div class="search-wrap"><div class="search-box">${icon('search', 20)}<input id="search" type="search" placeholder="Search for a city or place..." autocomplete="off" aria-label="Search for a city or place" /><kbd>⌕</kbd></div><div id="search-results" class="search-results" hidden></div></div>
          <div class="globe-stage" id="globe-stage"><div class="orbit orbit-one"></div><div class="orbit orbit-two"></div><div class="stage-label stage-label-left">EXPLORE<br/><strong>WITHOUT LIMITS</strong></div><div class="stage-label stage-label-right">A LITTLE<br/><strong>WONDER AWAITS</strong></div><div id="globe" aria-label="Interactive globe. Drag to spin, click to select a location."></div><div id="globe-pin" class="globe-pin" aria-hidden="true"><span></span></div><div class="globe-hint"><span>✥</span> DRAG TO ROTATE <i></i> CLICK TO EXPLORE</div></div>
          <div class="explore-footer"><div><span class="footer-icon">${icon('globe', 18)}</span><span>ONE PLANET, ENDLESS STORIES<small>Where will you go today?</small></span></div><span class="coordinates" id="coordinates">38.72° N &nbsp; 9.14° W</span></div>
        </section>
        <aside class="weather panel" aria-label="Current weather" aria-live="polite">
          <div class="weather-top"><div class="section-label"><span class="tiny-dot"></span> YOUR SELECTED LOCATION</div><span class="weather-menu">···</span></div>
          <div class="location-line"><span class="location-icon">${icon('pin', 17)}</span><span id="location-name">Lisbon, Portugal</span></div>
          <div class="local-time" id="local-time">Finding local time...</div>
          <div class="weather-hero"><div><div class="temperature" id="temperature">--<span>°</span></div><div class="condition" id="condition">Loading weather...</div><div class="feels" id="feels">Getting the latest conditions</div></div><div class="weather-art" id="weather-art"><div class="sun"></div><div class="cloud cloud-back"></div><div class="cloud cloud-front"></div><span class="art-sparkle sparkle-one">✦</span><span class="art-sparkle sparkle-two">✧</span></div></div>
          <div id="weather-error" class="weather-error" hidden></div>
          <div class="divider"></div>
          <div class="details-title">THE LITTLE DETAILS <span>✳</span></div>
          <div class="metrics"><div class="metric"><span class="metric-icon purple">${icon('wind', 19)}</span><span>Wind<small id="wind">--</small></span></div><div class="metric"><span class="metric-icon blue">${icon('drop', 19)}</span><span>Humidity<small id="humidity">--</small></span></div><div class="metric"><span class="metric-icon peach">${icon('eye', 19)}</span><span>Visibility<small id="visibility">--</small></span></div><div class="metric"><span class="metric-icon green">${icon('compass', 19)}</span><span>Feels like<small id="feels-metric">--</small></span></div></div>
          <div class="forecast-heading"><div><span class="section-label">A PEEK AHEAD</span><h3>The next few hours</h3></div><span class="forecast-arrow">↗</span></div>
          <div class="forecast" id="forecast"><div class="forecast-loading">Your forecast is on its way...</div></div>
          <div class="weather-bottom"><span>✧</span> A LITTLE WEATHER, A LOT OF WONDER <span>✧</span></div>
        </aside>
      </div>
      <footer class="page-footer"><span>MADE FOR THE CURIOUS, EVERYWHERE <span class="heart">♥</span></span><span>WEATHER DATA BY OPEN-METEO &nbsp; · &nbsp; EXPLORE RESPONSIBLY</span></footer>
    </main>
  </div>`;

const $ = (selector) => document.querySelector(selector);
const globeContainer = $('#globe');
const stage = $('#globe-stage');
const pin = $('#globe-pin');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
camera.position.z = 8.8;
const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
globeContainer.appendChild(renderer.domElement);

const map = document.createElement('canvas');
map.width = 2048;
map.height = 1024;
const ctx = map.getContext('2d');
ctx.fillStyle = '#283b74';
ctx.fillRect(0, 0, map.width, map.height);
ctx.strokeStyle = 'rgba(177, 195, 234, .12)';
ctx.lineWidth = 1;
for (let x = 0; x <= map.width; x += map.width / 12) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, map.height); ctx.stroke(); }
for (let y = 0; y <= map.height; y += map.height / 6) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(map.width, y); ctx.stroke(); }
ctx.fillStyle = '#9baccb';
ctx.strokeStyle = '#758db6';
ctx.lineWidth = 1;
for (const country of feature(countries, countries.objects.countries).features) {
  const polygons = country.geometry.type === 'Polygon' ? [country.geometry.coordinates] : country.geometry.coordinates;
  for (const polygon of polygons) {
    ctx.beginPath();
    for (const ring of polygon) {
      ring.forEach(([lon, lat], index) => {
        const x = (lon + 180) / 360 * map.width;
        const y = (90 - lat) / 180 * map.height;
        if (index === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.closePath();
    }
    ctx.fill('evenodd');
    ctx.stroke();
  }
}
const texture = new THREE.CanvasTexture(map);
texture.colorSpace = THREE.SRGBColorSpace;
const globe = new THREE.Mesh(new THREE.SphereGeometry(2.1, 96, 64), new THREE.MeshPhongMaterial({ map: texture, shininess: 8 }));
scene.add(globe);
scene.add(new THREE.AmbientLight(0xb7c9ff, 1.65));
const light = new THREE.DirectionalLight(0xffffff, 2);
light.position.set(-4, 4, 6);
scene.add(light);
const atmosphere = new THREE.Mesh(new THREE.SphereGeometry(2.17, 64, 48), new THREE.MeshBasicMaterial({ color: 0x7d9de8, transparent: true, opacity: 0.08, side: THREE.BackSide }));
scene.add(atmosphere);

let selected = { name: 'Lisbon', country: 'Portugal', latitude: 38.72, longitude: -9.14 };
let targetRotation = -(selected.longitude + 90) * Math.PI / 180;
globe.rotation.y = targetRotation;
let targetTilt = selected.latitude * Math.PI / 180 * 0.55;
globe.rotation.x = targetTilt;
let dragging = false;
let moved = false;
let previous = { x: 0, y: 0 };
let requestId = 0;
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

function resize() {
  const { width, height } = globeContainer.getBoundingClientRect();
  if (!width || !height) return;
  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(globeContainer);
resize();

function selectedVector() {
  const lat = selected.latitude * Math.PI / 180;
  const phi = (selected.longitude + 180) * Math.PI / 180;
  return new THREE.Vector3(-Math.cos(phi) * Math.cos(lat), Math.sin(lat), Math.sin(phi) * Math.cos(lat)).multiplyScalar(2.12);
}
function animate() {
  requestAnimationFrame(animate);
  if (!dragging) {
    globe.rotation.y += (targetRotation - globe.rotation.y) * 0.06;
    globe.rotation.x += (targetTilt - globe.rotation.x) * 0.06;
  }
  globe.updateMatrixWorld();
  const world = globe.localToWorld(selectedVector());
  const projected = world.clone().project(camera);
  pin.style.left = `${(projected.x + 1) * 50}%`;
  pin.style.top = `${(-projected.y + 1) * 50}%`;
  pin.classList.toggle('pin-hidden', world.z < 0);
  renderer.render(scene, camera);
}
animate();

globeContainer.addEventListener('pointerdown', (event) => {
  dragging = true;
  moved = false;
  previous = { x: event.clientX, y: event.clientY };
  globeContainer.setPointerCapture(event.pointerId);
});
globeContainer.addEventListener('pointermove', (event) => {
  if (!dragging) return;
  const dx = event.clientX - previous.x;
  const dy = event.clientY - previous.y;
  if (Math.abs(dx) + Math.abs(dy) > 1) moved = true;
  targetRotation += dx * 0.008;
  targetTilt = Math.max(-1.2, Math.min(1.2, targetTilt + dy * 0.008));
  globe.rotation.y = targetRotation;
  globe.rotation.x = targetTilt;
  previous = { x: event.clientX, y: event.clientY };
});
globeContainer.addEventListener('pointerup', (event) => {
  dragging = false;
  if (moved) return;
  const rect = renderer.domElement.getBoundingClientRect();
  pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObject(globe)[0];
  if (!hit) return;
  const point = globe.worldToLocal(hit.point.clone()).normalize();
  const latitude = Math.asin(point.y) * 180 / Math.PI;
  let phi = Math.atan2(point.z, -point.x);
  if (phi < 0) phi += Math.PI * 2;
  selectLocation({ name: 'Selected location', latitude, longitude: phi * 180 / Math.PI - 180 }, false);
});
globeContainer.addEventListener('pointercancel', () => { dragging = false; });

function coordinates(lat, lon) {
  return `${Math.abs(lat).toFixed(2)}° ${lat >= 0 ? 'N' : 'S'}  /  ${Math.abs(lon).toFixed(2)}° ${lon >= 0 ? 'E' : 'W'}`;
}
function selectLocation(location, rotate = true) {
  selected = location;
  $('#location-name').textContent = [location.name, location.country].filter(Boolean).join(', ');
  $('#coordinates').textContent = coordinates(location.latitude, location.longitude);
  if (rotate) {
    const desired = -(location.longitude + 90) * Math.PI / 180;
    targetRotation += Math.atan2(Math.sin(desired - targetRotation), Math.cos(desired - targetRotation));
    targetTilt = location.latitude * Math.PI / 180 * 0.55;
  }
  loadWeather(location);
}
function weatherDescription(code) {
  if (code === 0) return ['Clear skies', '☀'];
  if (code <= 3) return ['Partly cloudy', '⛅'];
  if (code <= 48) return ['Misty skies', '☁'];
  if (code <= 67 || (code >= 80 && code <= 82)) return ['Rainy skies', '🌧'];
  if (code <= 77 || (code >= 85 && code <= 86)) return ['Snowy skies', '❄'];
  return ['Thunderstorms', '⛈'];
}
async function loadWeather(location) {
  const id = ++requestId;
  $('#weather-error').hidden = true;
  $('#temperature').innerHTML = '--<span>°</span>';
  $('#condition').textContent = 'Loading weather...';
  $('#feels').textContent = 'Getting the latest conditions';
  $('#local-time').textContent = 'Finding local time...';
  for (const name of ['wind', 'humidity', 'visibility', 'feels-metric']) $(`#${name}`).textContent = '--';
  $('#forecast').innerHTML = '<div class="forecast-loading">Your forecast is on its way...</div>';
  const params = new URLSearchParams({
    latitude: location.latitude, longitude: location.longitude, timezone: 'auto', forecast_days: '2',
    current: 'temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,is_day',
    hourly: 'temperature_2m,weather_code,visibility',
  });
  try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!response.ok) throw new Error('Weather request failed');
    const data = await response.json();
    if (id !== requestId) return;
    const current = data.current;
    const [description] = weatherDescription(current.weather_code);
    $('#temperature').innerHTML = `${Math.round(current.temperature_2m)}<span>°</span>`;
    $('#condition').textContent = description;
    $('#feels').textContent = `Feels like ${Math.round(current.apparent_temperature)}° · ${current.is_day ? 'Daytime' : 'Nighttime'}`;
    $('#local-time').textContent = `${new Intl.DateTimeFormat('en', { weekday: 'long', hour: 'numeric', minute: '2-digit', timeZone: data.timezone }).format(new Date())} · LOCAL TIME`;
    $('#wind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    $('#humidity').textContent = `${current.relative_humidity_2m}%`;
    $('#feels-metric').textContent = `${Math.round(current.apparent_temperature)}°`;
    const start = Math.max(0, data.hourly.time.findIndex((time) => time >= current.time.slice(0, 13) + ':00'));
    const visibility = data.hourly.visibility[start];
    $('#visibility').textContent = visibility == null ? '—' : `${(visibility / 1000).toFixed(1)} km`;
    $('#forecast').replaceChildren();
    for (let i = start; i < Math.min(start + 5, data.hourly.time.length); i++) {
      const item = document.createElement('div');
      item.className = 'forecast-item';
      const hour = Number(data.hourly.time[i].slice(11, 13));
      item.innerHTML = `<span>${i === start ? 'Now' : `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`}</span><b>${weatherDescription(data.hourly.weather_code[i])[1]}</b><strong>${Math.round(data.hourly.temperature_2m[i])}°</strong>`;
      $('#forecast').appendChild(item);
    }
  } catch {
    if (id !== requestId) return;
    $('#condition').textContent = 'Weather unavailable';
    $('#feels').textContent = 'Please try another location';
    $('#local-time').textContent = 'LOCAL TIME UNAVAILABLE';
    $('#forecast').innerHTML = '<div class="forecast-loading">Forecast unavailable</div>';
    $('#weather-error').textContent = 'Couldn’t load the weather. Check your connection and try again.';
    $('#weather-error').hidden = false;
  }
}

let searchTimer;
let searchId = 0;
const search = $('#search');
const results = $('#search-results');
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  const id = ++searchId;
  const query = search.value.trim();
  results.hidden = true;
  if (query.length < 2) return;
  searchTimer = setTimeout(async () => {
    try {
      const params = new URLSearchParams({ name: query, count: '5', language: 'en', format: 'json' });
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
      if (!response.ok) throw new Error('Search failed');
      const data = await response.json();
      if (id !== searchId) return;
      results.replaceChildren();
      if (!data.results?.length) {
        const message = document.createElement('div');
        message.className = 'search-message';
        message.textContent = 'No places found. Try another search.';
        results.appendChild(message);
      } else {
        for (const place of data.results) {
          const button = document.createElement('button');
          button.type = 'button';
          button.textContent = [place.name, place.admin1, place.country].filter(Boolean).join(', ');
          button.addEventListener('click', () => {
            selectLocation(place);
            search.value = '';
            results.hidden = true;
            searchId++;
          });
          results.appendChild(button);
        }
      }
      results.hidden = false;
    } catch {
      if (id !== searchId) return;
      results.replaceChildren();
      const message = document.createElement('div');
      message.className = 'search-message';
      message.textContent = 'Search is unavailable. Please try again.';
      results.appendChild(message);
      results.hidden = false;
    }
  }, 300);
});
document.addEventListener('click', (event) => {
  if (!event.target.closest('.search-wrap')) results.hidden = true;
});
selectLocation(selected);
