// render.js — nebula star map, glowing planets, survey ship and HUD panels.
const FONT = '"Segoe UI", system-ui, sans-serif';

function panel(ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = 'rgba(8,14,38,0.78)';
  ctx.strokeStyle = 'rgba(120,200,255,0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
  if (title) {
    ctx.fillStyle = '#8be9fd'; ctx.font = '700 13px ' + FONT;
    ctx.fillText(title, x + 16, y + 24);
  }
  ctx.restore();
}

function bar(ctx, x, y, w, frac, color, label, value) {
  ctx.fillStyle = '#dbeafe'; ctx.font = '600 14px ' + FONT;
  ctx.fillText(label, x, y);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff';
  ctx.fillText(value, x + w, y); ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.roundRect(x, y + 7, w, 10, 5); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.roundRect(x, y + 7, Math.max(8, w * Math.min(1, Math.max(0, frac))), 10, 5); ctx.fill();
}

function wrap(ctx, text, x, y, maxW, lh, maxLines) {
  const words = text.split(' '); let line = '', lines = 0;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) {
      ctx.fillText(line.trim(), x, y); y += lh; line = ''; lines++;
      if (lines >= maxLines) return y;
    }
    line += word + ' ';
  }
  if (line.trim() && lines < maxLines) { ctx.fillText(line.trim(), x, y); y += lh; }
  return y;
}

export function drawNebulaeAndStars(ctx, state, cam, w, h) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#050816'); g.addColorStop(0.55, '#101b4d'); g.addColorStop(1, '#1b0533');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  for (const n of state.world.nebulae) {
    const x = n.x - cam.x, y = n.y - cam.y;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, n.r);
    rg.addColorStop(0, n.color); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, n.r, 0, 7); ctx.fill();
  }
  for (const s of state.world.stars) {
    const x = s.x - cam.x * s.layer - (1 - s.layer) * 300;
    const y = s.y - cam.y * s.layer - (1 - s.layer) * 200;
    const sx = ((x % (w + 40)) + w + 40) % (w + 40) - 20;
    const sy = ((y % (h + 40)) + h + 40) % (h + 40) - 20;
    ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(state.time * 1.4 + s.tw));
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx, sy, s.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // faint chart grid + course line to the selected target
  ctx.strokeStyle = 'rgba(120,180,255,0.10)'; ctx.lineWidth = 1;
  for (let gx = -(cam.x % 200); gx < w; gx += 200) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
  for (let gy = -(cam.y % 200); gy < h; gy += 200) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }
  if (state.target) {
    ctx.save(); ctx.setLineDash([8, 10]); ctx.strokeStyle = 'rgba(255,209,102,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(state.ship.x - cam.x, state.ship.y - cam.y);
    ctx.lineTo(state.target.x - cam.x, state.target.y - cam.y); ctx.stroke(); ctx.restore();
  }
}

export function drawSite(ctx, site, cam, state) {
  const x = site.x - cam.x, y = site.y - cam.y;
  if (x < -260 || y < -260 || x > ctx.canvas.width + 260 || y > ctx.canvas.height + 260) return;
  const glow = ctx.createRadialGradient(x, y, site.r * 0.4, x, y, site.r * 2.3);
  glow.addColorStop(0, site.hue + '55'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(x, y, site.r * 2.3, 0, 7); ctx.fill();
  ctx.save(); ctx.setLineDash([4, 8]); ctx.strokeStyle = 'rgba(180,220,255,0.35)';
  ctx.beginPath(); ctx.arc(x, y, site.r + 34, 0, 7); ctx.stroke(); ctx.restore();
  if (site.ring) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.32);
    ctx.strokeStyle = site.hue; ctx.globalAlpha = 0.75; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, site.r * 1.65, site.r * 0.42, 0, 0, 7); ctx.stroke();
    ctx.globalAlpha = 0.4; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, 0, site.r * 1.9, site.r * 0.5, 0, 0, 7); ctx.stroke(); ctx.restore();
  }
  const body = ctx.createRadialGradient(x - site.r * 0.35, y - site.r * 0.4, site.r * 0.1, x, y, site.r);
  body.addColorStop(0, '#ffffff'); body.addColorStop(0.28, site.hue); body.addColorStop(1, site.hue2);
  ctx.fillStyle = body; ctx.beginPath(); ctx.arc(x, y, site.r, 0, 7); ctx.fill();
  // surface bands / craters, clipped to the disc
  ctx.save(); ctx.beginPath(); ctx.arc(x, y, site.r, 0, 7); ctx.clip();
  ctx.globalAlpha = 0.22; ctx.fillStyle = '#000000';
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x, y + i * site.r * 0.34, site.r, site.r * 0.13, 0.15, 0, 7); ctx.fill(); }
  ctx.globalAlpha = 0.35; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(x - site.r * 0.3, y - site.r * 0.42, site.r * 0.42, site.r * 0.18, -0.5, 0, 7); ctx.fill();
  ctx.restore();
  if (site.kind === 'station' || site.kind === 'derelict' || site.kind === 'gate') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(state.time * 0.25);
    ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, site.r * 0.72, 0, 7); ctx.stroke();
    for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(site.r * 0.62, -4, site.r * 0.34, 8); }
    ctx.restore();
  }
  const label = site.scanned ? site.name : '?  Uncharted signal';
  ctx.font = '700 17px ' + FONT; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  const tw = ctx.measureText(label).width + 22;
  ctx.beginPath(); ctx.roundRect(x - tw / 2, y + site.r + 14, tw, 28, 14); ctx.fill();
  ctx.fillStyle = site.landed ? '#80ed99' : '#ffffff';
  ctx.fillText((site.landed ? '✓ ' : '') + label, x, y + site.r + 34);
  ctx.textAlign = 'left';
  if (state.target === site) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    const rr = site.r + 20 + Math.sin(state.time * 4) * 4;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + 0.4;
      ctx.beginPath(); ctx.arc(x, y, rr, a, a + 0.55); ctx.stroke();
    }
  }
}

export function drawShip(ctx, state, cam) {
  const { ship } = state;
  const x = ship.x - cam.x, y = ship.y - cam.y;
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x - cam.x, p.y - cam.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (state.scanPulse > 0) {
    ctx.strokeStyle = 'rgba(139,233,253,' + (state.scanPulse * 0.8) + ')'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, (1 - state.scanPulse) * 340 + 30, 0, 7); ctx.stroke();
  }
  ctx.save(); ctx.translate(x, y); ctx.rotate(ship.angle);
  const flame = ship.thrust ? 26 + Math.sin(state.time * 32) * 9 : 8;
  const fg = ctx.createLinearGradient(-18, 0, -18 - flame, 0);
  fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.4, '#ffb703'); fg.addColorStop(1, 'rgba(251,133,0,0)');
  ctx.fillStyle = fg;
  ctx.beginPath(); ctx.moveTo(-16, -7); ctx.lineTo(-18 - flame, 0); ctx.lineTo(-16, 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4361ee';
  ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-24, -26); ctx.lineTo(-28, -8); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(-24, 26); ctx.lineTo(-28, 8); ctx.closePath(); ctx.fill();
  const hull = ctx.createLinearGradient(0, -14, 0, 14);
  hull.addColorStop(0, '#ffffff'); hull.addColorStop(0.5, '#caf0f8'); hull.addColorStop(1, '#4895ef');
  ctx.fillStyle = hull; ctx.strokeStyle = '#0b2545'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(8, -13); ctx.lineTo(-20, -10); ctx.lineTo(-26, 0);
  ctx.lineTo(-20, 10); ctx.lineTo(8, 13); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.ellipse(10, 0, 11, 6.5, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#0b2545'; ctx.stroke();
  ctx.fillStyle = '#ef476f'; ctx.beginPath(); ctx.arc(-18, 0, 4, 0, 7); ctx.fill();
  ctx.restore();
  ctx.font = '700 13px ' + FONT; ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.fillText('SSV Wayfinder', x, y - 42); ctx.textAlign = 'left';
}

export function drawHud(ctx, state, w, h) {
  const found = state.world.sites.filter((s) => s.landed).length;
  const total = state.world.sites.length - 1;
  ctx.fillStyle = '#ffffff'; ctx.font = '800 30px ' + FONT;
  ctx.fillText('✦ NEBULA CARTOGRAPHER', 22, 42);
  ctx.font = '600 14px ' + FONT; ctx.fillStyle = '#a5d8ff';
  ctx.fillText('Chart 8 wonders · scan, land, and bring the log home to Port Lumen', 24, 64);

  panel(ctx, 20, 82, 268, 196, 'SHIP · SSV WAYFINDER');
  bar(ctx, 38, 128, 232, state.fuel / 100, '#ffb703', '⛽ Fuel', Math.round(state.fuel) + ' / 100');
  bar(ctx, 38, 172, 232, state.hull / 100, '#80ed99', '🛡 Hull', Math.round(state.hull) + ' / 100');
  ctx.fillStyle = '#ffd166'; ctx.font = '800 24px ' + FONT;
  ctx.fillText('◈ ' + state.credits + ' credits', 38, 232);
  ctx.fillStyle = '#dbeafe'; ctx.font = '600 15px ' + FONT;
  ctx.fillText('Discoveries  ' + found + ' / ' + total + '     Charts  ' + state.charts, 38, 260);

  panel(ctx, w - 356, 20, 336, 252, '📜 DISCOVERY LOG');
  ctx.font = '600 13.5px ' + FONT;
  let y = 66;
  for (const entry of state.log.slice(-6)) {
    ctx.fillStyle = '#ffe9a8'; ctx.fillText('✦', w - 338, y);
    ctx.fillStyle = '#eaf6ff';
    y = wrap(ctx, entry, w - 318, y, 282, 17, 2) + 7;
    if (y > 258) break;
  }

  if (state.target) {
    const d = Math.max(0, Math.round(Math.hypot(state.target.x - state.ship.x, state.target.y - state.ship.y) - state.target.r));
    panel(ctx, 20, h - 148, 380, 128, '◎ TARGET');
    ctx.fillStyle = '#ffffff'; ctx.font = '800 22px ' + FONT;
    ctx.fillText(state.target.scanned ? state.target.name : 'Uncharted signal', 38, h - 92);
    ctx.fillStyle = '#a5d8ff'; ctx.font = '600 14px ' + FONT;
    wrap(ctx, state.target.scanned ? state.target.blurb : 'Fly closer and press SPACE to scan this signal.', 38, h - 68, 340, 18, 2);
    ctx.fillStyle = '#ffd166'; ctx.font = '700 15px ' + FONT;
    ctx.fillText('Distance ' + d + ' km' + (d < 150 ? '   ·   SPACE scan · E land' : ''), 38, h - 34);
  }

  panel(ctx, w - 452, h - 74, 432, 54);
  ctx.fillStyle = '#eaf6ff'; ctx.font = '600 14px ' + FONT;
  ctx.fillText('WASD / arrows fly · mouse click set course · SHIFT boost', w - 434, h - 50);
  ctx.fillText('SPACE scan · E land / dock · P pause · R restart', w - 434, h - 30);

  if (state.message) {
    ctx.font = '800 21px ' + FONT; ctx.textAlign = 'center';
    const tw = ctx.measureText(state.message).width + 44;
    ctx.fillStyle = 'rgba(8,14,38,0.85)';
    ctx.beginPath(); ctx.roundRect(w / 2 - tw / 2, 84, tw, 44, 22); ctx.fill();
    ctx.strokeStyle = '#ffd166'; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.fillText(state.message, w / 2, 113); ctx.textAlign = 'left';
  }
  if (state.over) {
    ctx.fillStyle = 'rgba(3,6,20,0.72)'; ctx.fillRect(0, 0, w, h);
    panel(ctx, w / 2 - 300, h / 2 - 150, 600, 300);
    ctx.textAlign = 'center'; ctx.fillStyle = '#ffd166'; ctx.font = '800 40px ' + FONT;
    ctx.fillText(state.over.title, w / 2, h / 2 - 72);
    ctx.fillStyle = '#ffffff'; ctx.font = '600 19px ' + FONT;
    wrap(ctx, state.over.text, w / 2 - 250, h / 2 - 24, 500, 27, 4);
    ctx.fillStyle = '#8be9fd'; ctx.font = '800 20px ' + FONT;
    ctx.fillText('◈ ' + state.credits + ' credits · ' + found + '/' + total + ' discoveries · press R to fly again', w / 2, h / 2 + 104);
    ctx.textAlign = 'left';
  }
}

export function drawGame(ctx, state) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  const cam = {
    x: Math.min(Math.max(state.ship.x - w / 2, 0), Math.max(0, 3600 - w)),
    y: Math.min(Math.max(state.ship.y - h / 2, 0), Math.max(0, 2400 - h)),
  };
  state.cam = cam;
  drawNebulaeAndStars(ctx, state, cam, w, h);
  for (const site of state.world.sites) drawSite(ctx, site, cam, state);
  drawShip(ctx, state, cam);
  drawHud(ctx, state, w, h);
}
