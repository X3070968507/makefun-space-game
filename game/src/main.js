// main.js — flight, scanning, landing, resources and the discovery log.
import { WORLD, createWorld, nearestSite } from './world.js';
import { drawGame } from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const keys = new Set();
let mouseCourse = null;

function resize() {
  canvas.width = Math.min(window.innerWidth, 1600);
  canvas.height = Math.min(window.innerHeight, 1000);
}
window.addEventListener('resize', resize);
resize();

export function createGame() {
  const world = createWorld();
  return {
    world, time: 0, fuel: 82, hull: 100, credits: 120, charts: 0,
    ship: { x: 1580, y: 1120, vx: 0, vy: 0, angle: -0.5, thrust: false },
    target: world.sites[1], log: [
      'Left Port Lumen with 82 fuel and a blank chart.',
      'Long-range ping: eight wonders in this sector.',
    ],
    particles: [], scanPulse: 0, message: '', messageUntil: 0,
    paused: false, over: null, cam: { x: 0, y: 0 }, landedAt: null,
  };
}

let state = createGame();

function announce(text) {
  state.message = text;
  state.messageUntil = state.time + 3.4;
  statusEl.textContent = text;
}

function addLog(text) { state.log.push(text); }

export function scanNearest() {
  const { site, distance } = nearestSite(state.world.sites, state.ship);
  state.scanPulse = 1;
  if (!site || distance > 420) { announce('Scan complete — no signal in range. Fly closer.'); return; }
  state.target = site;
  if (!site.scanned) {
    site.scanned = true; state.charts++;
    addLog('Scanned ' + site.name + ': ' + site.blurb);
    announce('✦ Scanned ' + site.name + ' — press E nearby to land');
  } else announce(site.name + ' · ' + distance + ' km · ' + site.blurb);
}

export function landOrDock() {
  const { site, distance } = nearestSite(state.world.sites, state.ship);
  if (!site || distance > 170) { announce('Too far to land — approach a planet or station.'); return; }
  state.target = site;
  if (!site.scanned) { scanNearest(); return; }
  if (site.id === 'home') {
    const sold = state.charts * 25;
    state.credits += sold; state.charts = 0; state.fuel = 100; state.hull = 100;
    addLog('Docked at Port Lumen: refuelled, repaired' + (sold ? ', sold charts for ' + sold + ' credits.' : '.'));
    announce('⚓ Docked at Port Lumen — fuel and hull restored');
    checkWin();
    return;
  }
  if (site.landed) { announce(site.name + ' already charted in your log.'); return; }
  site.landed = true;
  state.credits += site.reward;
  state.fuel = Math.min(100, state.fuel + site.fuel);
  addLog(site.find);
  announce('🚀 Landed on ' + site.name + '  +' + site.reward + ' credits');
  burst(site.x, site.y, site.hue);
  checkWin();
}

function burst(x, y, color) {
  for (let i = 0; i < 42; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 160;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 2 + Math.random() * 3, life: 1, color });
  }
}

function checkWin() {
  const found = state.world.sites.filter((s) => s.landed).length;
  if (found >= state.world.sites.length - 1) {
    state.over = { title: '🏆 SECTOR FULLY CHARTED',
      text: 'Every wonder is in your discovery log. The cartographers of Port Lumen name the new chart after the SSV Wayfinder.' };
  }
}

export function updateShip(dt) {
  const ship = state.ship;
  let ax = 0, ay = 0;
  if (keys.has('a') || keys.has('arrowleft')) ax -= 1;
  if (keys.has('d') || keys.has('arrowright')) ax += 1;
  if (keys.has('w') || keys.has('arrowup')) ay -= 1;
  if (keys.has('s') || keys.has('arrowdown')) ay += 1;
  if (mouseCourse) {
    const dx = mouseCourse.x - ship.x, dy = mouseCourse.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d < 36) mouseCourse = null; else { ax = dx / d; ay = dy / d; }
  }
  const boost = keys.has('shift') ? 1.9 : 1;
  ship.thrust = (ax !== 0 || ay !== 0) && state.fuel > 0;
  if (ship.thrust) {
    const len = Math.hypot(ax, ay) || 1;
    ship.vx += (ax / len) * 340 * boost * dt;
    ship.vy += (ay / len) * 340 * boost * dt;
    ship.angle = Math.atan2(ay, ax);
    state.fuel = Math.max(0, state.fuel - dt * (boost > 1 ? 4.2 : 1.7));
    if (Math.random() < 0.75) state.particles.push({
      x: ship.x - Math.cos(ship.angle) * 28, y: ship.y - Math.sin(ship.angle) * 28,
      vx: -Math.cos(ship.angle) * 90, vy: -Math.sin(ship.angle) * 90,
      r: 2.4, life: 0.55, color: '#ffb703' });
  }
  ship.vx *= Math.pow(0.32, dt); ship.vy *= Math.pow(0.32, dt);
  ship.x = Math.min(WORLD.width - 40, Math.max(40, ship.x + ship.vx * dt));
  ship.y = Math.min(WORLD.height - 40, Math.max(40, ship.y + ship.vy * dt));
  if (Math.hypot(ship.vx, ship.vy) > 24 && !ship.thrust) ship.angle = Math.atan2(ship.vy, ship.vx);
  for (const p of state.particles) { p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt * 0.9; }
  state.particles = state.particles.filter((p) => p.life > 0);
  state.scanPulse = Math.max(0, state.scanPulse - dt * 0.8);
  if (state.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 8 && !state.over) {
    const { distance } = nearestSite(state.world.sites, ship);
    if (distance > 170) state.over = { title: '🛰 ADRIFT',
      text: 'Out of fuel between the stars. A Port Lumen tug tows the Wayfinder home — chart what you can, and watch the gauge next voyage.' };
  }
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  keys.add(k === ' ' ? 'space' : k);
  if (k === ' ' && !e.repeat) scanNearest();
  if (k === 'e' && !e.repeat) landOrDock();
  if (k === 'p' && !e.repeat) { state.paused = !state.paused; announce(state.paused ? 'Paused — press P to resume' : 'Resumed'); }
  if (k === 'r' && !e.repeat) { state = createGame(); announce('New voyage from Port Lumen'); }
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase() === ' ' ? 'space' : e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = (e.clientX - rect.left) * (canvas.width / rect.width) + state.cam.x;
  const my = (e.clientY - rect.top) * (canvas.height / rect.height) + state.cam.y;
  const hit = state.world.sites.find((s) => Math.hypot(s.x - mx, s.y - my) < s.r + 26);
  if (hit) { state.target = hit; announce('Course set: ' + (hit.scanned ? hit.name : 'uncharted signal')); }
  mouseCourse = { x: mx, y: my };
});

// Deterministic screenshot poses (?shot=cover|scan|land|charted) — real game state, real render.
function applyShotPose(name) {
  const byId = (id) => state.world.sites.find((s) => s.id === id);
  const mark = (id) => { const s = byId(id); s.scanned = true; s.landed = true; return s; };
  if (name === 'cover') {
    state.ship = { x: 1490, y: 980, vx: 0, vy: 0, angle: -0.62, thrust: true };
    state.fuel = 74; state.credits = 460; state.charts = 2;
    mark('velis'); byId('frost').scanned = true; state.target = byId('ember');
    state.log = ['Left Port Lumen with a blank chart.', 'Scanned Velis Prime: ocean world, twin auroras.',
      'Velis Prime: glass reefs singing at dawn. +140 credits', 'Course set for Emberfall — drive salts ahead.'];
    announce('✦ Course set: Emberfall · 612 km');
  } else if (name === 'scan') {
    state.ship = { x: 2260, y: 1240, vx: 0, vy: 0, angle: 0.5, thrust: true };
    state.fuel = 58; state.credits = 780; state.charts = 3; state.scanPulse = 0.62;
    mark('velis'); mark('ember'); byId('halo').scanned = true; state.target = byId('halo');
    state.log = ['Velis Prime: glass reefs singing at dawn. +140 credits',
      'Emberfall: harvested drive salts. +180 credits, +25 fuel',
      'Scanned Halo Reach: ringed giant, shepherd moons.', 'Scan pulse away — ring lanes are safe to cross.'];
    announce('✦ Scanned Halo Reach — press E nearby to land');
  } else if (name === 'land') {
    state.ship = { x: 1090, y: 1430, vx: 0, vy: 0, angle: 2.2, thrust: false };
    state.fuel = 66; state.credits = 940; state.charts = 1;
    mark('velis'); mark('ember'); mark('moss'); state.target = byId('moss');
    burst(byId('moss').x, byId('moss').y - 90, '#80ed99');
    state.log = ['Emberfall: drive salts harvested. +180 credits',
      'Scanned Mossgarden: jungle canopy, warm sea.',
      'Mossgarden: canopy orchards and friendly spores. +160 credits, +35 fuel'];
    announce('🚀 Landed on Mossgarden  +160 credits');
  } else if (name === 'charted') {
    state.ship = { x: 1900, y: 1830, vx: 0, vy: 0, angle: -1.1, thrust: true };
    state.fuel = 49; state.credits = 1730; state.charts = 4;
    for (const s of state.world.sites) if (s.id !== 'home') { s.scanned = true; }
    mark('velis'); mark('ember'); mark('halo'); mark('moss'); mark('frost'); mark('derelict');
    state.target = byId('cradle');
    state.log = ['Frostveil: geysers spelling old star-names. +200 credits',
      'The Long Silence: recovered the ark seed vault. +300 credits',
      'Scanned Cradle Nebula Gate: older than the charts.', 'Six wonders charted — the Gate is next.'];
    announce('✦ Cradle Nebula Gate in range — SPACE scan · E enter');
  }
  state.messageUntil = Infinity;
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) applyShotPose(shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.paused && !state.over) { state.time += dt; updateShip(dt); }
  if (state.message && state.time > state.messageUntil) state.message = '';
  drawGame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
