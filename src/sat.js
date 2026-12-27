// Procedural "satellite" tiles for the demo. Illustrations, not real imagery.
function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
}

export function makeSat(p, phase, W = 640, H = 400) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const r = rng(p.id);
  // ground
  g.fillStyle = '#a58c60'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) {
    g.fillStyle = ['#9b8156', '#ae9668', '#94794f', '#b49d70'][i % 4];
    g.globalAlpha = 0.55;
    g.beginPath(); g.ellipse(r() * W, r() * H, 80 + r() * 220, 50 + r() * 120, r() * 3, 0, 7); g.fill();
  }
  g.globalAlpha = 1;
  // speckle
  const img = g.getImageData(0, 0, W, H); const d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (r() - 0.5) * 26; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.8; }
  g.putImageData(img, 0, 0);
  // track
  g.strokeStyle = '#cdb487'; g.lineWidth = 12; g.lineCap = 'round';
  const ty = H * (0.2 + r() * 0.15);
  g.beginPath(); g.moveTo(-10, ty); g.bezierCurveTo(W * 0.3, ty - 30, W * 0.6, ty + 40, W + 10, ty + 5); g.stroke();
  const site = { x: W * 0.36, y: H * 0.42, w: W * 0.28, h: H * 0.32 };
  const after = phase === 'after';
  const s = p.status;
  const isRoad = p.type === 'road';

  if (isRoad) {
    const ry = H * 0.68;
    const path = () => { g.beginPath(); g.moveTo(-10, ry); g.bezierCurveTo(W * 0.35, ry - 60, W * 0.65, ry + 50, W + 10, ry - 20); };
    g.strokeStyle = '#bba476'; g.lineWidth = 6; g.setLineDash([10, 8]); path(); g.stroke(); g.setLineDash([]);
    if (after && s === 'done') { g.strokeStyle = '#5a5a58'; g.lineWidth = 26; path(); g.stroke(); g.strokeStyle = '#e8d9a8'; g.lineWidth = 2; g.setLineDash([16, 14]); path(); g.stroke(); g.setLineDash([]); }
    if (after && s === 'ongoing') { g.save(); g.beginPath(); g.rect(0, 0, W * 0.62, H); g.clip(); g.strokeStyle = '#d9c393'; g.lineWidth = 30; path(); g.stroke(); g.restore(); }
  }
  // trees
  const grow = after ? 1.18 : 1;
  for (let i = 0; i < 16; i++) {
    const x = r() * W, y = r() * H, rad = (10 + r() * 22) * grow;
    if (!isRoad && x > site.x - 20 && x < site.x + site.w + 20 && y > site.y - 20 && y < site.y + site.h + 20) continue;
    g.fillStyle = '#4b6636'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill();
    g.fillStyle = '#668748'; g.beginPath(); g.arc(x - rad * 0.3, y - rad * 0.3, rad * 0.5, 0, 7); g.fill();
  }
  if (!isRoad && after) {
    if (s === 'done') {
      g.fillStyle = '#c9b88e'; g.fillRect(site.x - 10, site.y - 10, site.w + 20, site.h + 20);
      g.fillStyle = '#7f8c99'; g.fillRect(site.x + 18, site.y + 16, site.w - 36, site.h - 32);
      g.fillStyle = '#9aa7b3'; g.fillRect(site.x + 18, site.y + 16, site.w - 36, (site.h - 32) / 2);
    } else if (s === 'ongoing') {
      g.fillStyle = '#d4c094'; g.fillRect(site.x - 6, site.y - 6, site.w + 12, site.h + 12);
      g.strokeStyle = '#8e8a80'; g.lineWidth = 7; g.strokeRect(site.x + 20, site.y + 18, site.w - 40, site.h - 36);
    } else if (s === 'abandoned') {
      g.fillStyle = '#c3b187'; g.fillRect(site.x, site.y, site.w, site.h);
      g.fillStyle = '#9c9a92'; g.fillRect(site.x + 24, site.y + 20, site.w - 48, site.h - 40);
      for (let i = 0; i < 7; i++) { g.fillStyle = '#5d7a41'; g.beginPath(); g.arc(site.x + r() * site.w, site.y + r() * site.h, 8 + r() * 12, 0, 7); g.fill(); }
    }
  }
  if (after && s === 'unclear' && p.type !== 'borehole') {
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(245,247,250,${0.55 + r() * 0.35})`; g.beginPath(); g.ellipse(r() * W, r() * H, 60 + r() * 140, 40 + r() * 70, 0, 0, 7); g.fill(); }
  }
  if (!isRoad) {
    g.lineWidth = 3;
    if (after) { g.strokeStyle = s === 'none' ? '#D6402F' : 'rgba(255,255,255,.9)'; g.setLineDash([]); }
    else { g.strokeStyle = 'rgba(255,255,255,.9)'; g.setLineDash([9, 7]); }
    const pad = p.type === 'borehole' ? site.w * 0.38 : 0;
    g.strokeRect(site.x + pad, site.y + pad * 0.6, site.w - pad * 2, site.h - pad * 1.2);
    g.setLineDash([]);
  }
  return c.toDataURL('image/jpeg', 0.85);
}
