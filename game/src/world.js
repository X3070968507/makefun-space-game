// world.js — the charted sector: planets, derelict sites, stars and nebulae.
export const WORLD = { width: 3600, height: 2400 };

export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export const SITES = [
  { id: 'home', name: 'Port Lumen', kind: 'station', x: 1800, y: 1200, r: 54, hue: '#ffd166', hue2: '#ff8c42', reward: 0, fuel: 60,
    blurb: 'Home dock. Refuel and sell charts here.', find: 'Docked at Port Lumen — tanks topped, charts sold.' },
  { id: 'velis', name: 'Velis Prime', kind: 'planet', x: 1180, y: 760, r: 92, hue: '#4cc9f0', hue2: '#4361ee', ring: false, reward: 140, fuel: 0,
    blurb: 'Ocean world under twin auroras.', find: 'Velis Prime: glass reefs singing at dawn. +140 credits' },
  { id: 'ember', name: 'Emberfall', kind: 'planet', x: 2420, y: 640, r: 76, hue: '#ff7b54', hue2: '#9d0208', ring: false, reward: 180, fuel: 25,
    blurb: 'Volcanic calderas, rich in drive salts.', find: 'Emberfall: harvested drive salts from a lava vent. +180 credits, +25 fuel' },
  { id: 'halo', name: 'Halo Reach', kind: 'planet', x: 2620, y: 1420, r: 104, hue: '#c77dff', hue2: '#5a189a', ring: true, reward: 220, fuel: 0,
    blurb: 'Ringed giant; shepherd moons in its lanes.', find: 'Halo Reach: a shepherd moon carved like a lantern. +220 credits' },
  { id: 'moss', name: 'Mossgarden', kind: 'planet', x: 980, y: 1580, r: 84, hue: '#80ed99', hue2: '#1b4332', ring: false, reward: 160, fuel: 35,
    blurb: 'Jungle canopy over a warm shallow sea.', find: 'Mossgarden: canopy orchards and friendly spores. +160 credits, +35 fuel' },
  { id: 'frost', name: 'Frostveil', kind: 'planet', x: 1780, y: 420, r: 68, hue: '#caf0f8', hue2: '#0077b6', ring: true, reward: 200, fuel: 0,
    blurb: 'Ice shell over a black, warm ocean.', find: 'Frostveil: geysers spelling old star-names. +200 credits' },
  { id: 'derelict', name: 'The Long Silence', kind: 'derelict', x: 3000, y: 920, r: 44, hue: '#e0e1dd', hue2: '#778da9', reward: 300, fuel: 20,
    blurb: 'A silent ark, lights still blinking.', find: 'The Long Silence: recovered the ark log and its seed vault. +300 credits, +20 fuel' },
  { id: 'spire', name: 'Spire of Tides', kind: 'site', x: 620, y: 980, r: 40, hue: '#f9c74f', hue2: '#f3722c', reward: 260, fuel: 0,
    blurb: 'An alien spire that hums with the tide.', find: 'Spire of Tides: the hum resolved into a star chart. +260 credits' },
  { id: 'cradle', name: 'Cradle Nebula Gate', kind: 'gate', x: 2050, y: 1980, r: 58, hue: '#90f1ef', hue2: '#ff70a6', reward: 350, fuel: 40,
    blurb: 'A gate older than the sector charts.', find: 'Cradle Gate: mapped the far side and came back. +350 credits, +40 fuel' },
];

export function createStars(count = 520, seed = 7) {
  const rnd = seededRandom(seed);
  return Array.from({ length: count }, () => ({
    x: rnd() * WORLD.width, y: rnd() * WORLD.height,
    r: 0.6 + rnd() * 2.1, tw: rnd() * Math.PI * 2, layer: 0.25 + rnd() * 0.75,
  }));
}

export function createNebulae() {
  return [
    { x: 900, y: 620, r: 760, color: 'rgba(114,9,183,0.34)' },
    { x: 2600, y: 900, r: 860, color: 'rgba(0,119,182,0.30)' },
    { x: 1800, y: 1750, r: 820, color: 'rgba(255,112,166,0.20)' },
    { x: 3200, y: 1900, r: 640, color: 'rgba(76,201,240,0.22)' },
    { x: 420, y: 1900, r: 620, color: 'rgba(247,127,0,0.16)' },
  ];
}

export function createWorld() {
  return {
    sites: SITES.map((s) => ({ ...s, scanned: s.id === 'home', landed: false, pulse: Math.random() * 6 })),
    stars: createStars(),
    nebulae: createNebulae(),
  };
}

export function nearestSite(sites, ship) {
  let best = null, bestD = Infinity;
  for (const s of sites) {
    const d = Math.hypot(s.x - ship.x, s.y - ship.y) - s.r;
    if (d < bestD) { bestD = d; best = s; }
  }
  return { site: best, distance: Math.max(0, Math.round(bestD)) };
}
