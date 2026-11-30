// ─────────────────────────────────────────────────────────────
//  Pixel sprites for Evelyn (and stone / mirror variants of her)
//  Every sprite is a 18×23 character map; legs are drawn in code.
// ─────────────────────────────────────────────────────────────
const PX = 3; // one sprite pixel = 3 screen pixels

const PAL = {
  normal: {
    K: '#1b1028', H: '#9364d6', h: '#5f3a9e', L: '#cfa8f5', S: '#f7e1e3', s: '#dcb3c6',
    E: '#7b34d6', D: '#2c2140', d: '#16101f', B: '#a768e6', R: '#3d2a7c', r: '#8a66d6',
    G: '#e8c36d', W: '#2a1f37', T: '#3a2d52'
  },
  stone: {
    K: '#3c3548', H: '#bdb5c9', h: '#958ca4', L: '#e2dcea', S: '#d6d0de', s: '#b6aec2',
    E: '#6f6680', D: '#a69eb4', d: '#837a92', B: '#c7c0d2', R: '#9d94ad', r: '#c2bacd',
    G: '#d9d2e3', W: '#8b8299', T: '#9890a6'
  }
};

const MAP_FRONT = [
  '......KKKKKK......',
  '....KKHHLLHHKK.KK.',
  '...KHHHLLHHHHHKRRK',
  '..KHHHHHHHHHHHHKrK',
  '..KHHHHHHHHHHHHHK.',
  '.KHHhHHHHHHHHhHHK.',
  '.KHHhhHHhhHHhhHHK.',
  '.KHHSSSSSSSSSSHHK.',
  '.KHHSEESSSSEESHHK.',
  '.KHHSEESSSSEESHHK.',
  '.KHHsSSSSSSSSsHHK.',
  '.KHHHsSSSSSSsHHHK.',
  'KHHHHKKSSSSKKHHHHK',
  'KHHHKDDBBBBDDKHHHK',
  'KHHKDDDBBBBDDDKHHK',
  'KHHKDDdDBBDdDDKHHK',
  'KHhKDDdDDDDdDDKhHK',
  'KHhKSDdDDDDdDSKhHK',
  '.KhKdDdDGGDdDdKhK.',
  '.KhKdDdBBBBdDdKhK.',
  '..KKdDBBBBBBDdKK..',
  '..KdDBBBBBBBBDdK..',
  '..KddddddddddddK..'
];
const MAP_BACK = [
  '......KKKKKK......',
  '.KK.KKHHLLHHKK....',
  'KRRKHHHLLHHHHHK...',
  'KrKHHHHHHHHHHHHK..',
  '.KHHHHHLHHHHHHHHK.',
  '.KHHHHHLHHHHHHHHK.',
  '.KHHHHHHLHHHHhHHK.',
  '.KHHhHHHLHHHHhHHK.',
  '.KHHhHHHHHHHHhHHK.',
  '.KHHhHHHHHHHHhHHK.',
  '.KHHhHHHHLHHhHHHK.',
  '.KHHhHHHHLHHhHHHK.',
  'KHHHhHHHHHHHhHHHHK',
  'KHHHhHHHHHHHhHHHHK',
  'KHHhHHHHHHHHHhHHHK',
  'KHHhHHHHHHHHHhHHHK',
  'KHhKHHhHHHHhHHKhHK',
  'KHhKSHhHHHHhHSKhHK',
  '.KhKdHhHHHHhHdKhK.',
  '.KhKdDhHhhHhDdKhK.',
  '..KKdDDhDDhDDdKK..',
  '..KdDDDDDDDDDDdK..',
  '..KddddddddddddK..'
];
const MAP_SIDE = [
  '.....KKKKKK.......',
  '...KKHHLLHHKK.....',
  '..KHHHLLHHHHHK....',
  '.KRKHHHHHHHHHHK...',
  'KRrRKHHHHHHHHHHK..',
  'KRRKHHHHHHHHhHHK..',
  '.KHHHHHHHHHHhhHK..',
  '.KHHHHHHHHHSSSHK..',
  '.KHHHHHHHHSSEESK..',
  '.KHHHHHHHHSSEESK..',
  '.KHHhHHHHHsSSSSK..',
  '.KHHhHHHHHHsSSK...',
  'KHHHhHHHHHKSSK....',
  'KHHHhHHHKDDBBK....',
  'KHHhHHHKDDDBBDK...',
  'KHHhHHHKDDdDDDK...',
  'KHhHHHHKDdDDDSK...',
  'KHhHHHKdDdDDDDK...',
  '.KhHHKdDdDGDDdK...',
  '.KhHKddDdBBDDdK...',
  '..KKdDDBBBBBDdK...',
  '..KdDDBBBBBBBDdK..',
  '..KddddddddddddK..'
];

const SPRITE_W = 18, SPRITE_H = 27; // 23 body rows + 4 leg rows
const _spriteCache = {};

/**
 * Build (and cache) an offscreen canvas for one pose.
 * opts: palette ('normal'|'stone'), eye (hex), crown (bool), rose ('left'|'right'|null)
 */
function evelynCanvas(dir, frame, opts = {}) {
  const key = [dir, frame, opts.palette || 'normal', opts.eye || '', opts.crown ? 1 : 0, opts.rose || '', opts.frown ? 1 : 0].join('|');
  if (_spriteCache[key]) return _spriteCache[key];
  const c = document.createElement('canvas');
  c.width = SPRITE_W * PX; c.height = SPRITE_H * PX;
  const g = c.getContext('2d');
  const pal = Object.assign({}, PAL[opts.palette || 'normal']);
  if (opts.eye) pal.E = opts.eye;
  const map = dir === 'up' ? MAP_BACK : (dir === 'down' ? MAP_FRONT : MAP_SIDE);
  const px = (x, y, col) => { g.fillStyle = col; g.fillRect(x * PX, y * PX, PX, PX); };
  map.forEach((row, y) => {
    for (let x = 0; x < SPRITE_W; x++) {
      const ch = row[x];
      if (!ch || ch === '.') continue;
      px(x, y, pal[ch] || '#f0f');
    }
  });
  // face details (front)
  if (dir === 'down') {
    px(7, 8, '#ffffff'); px(12, 8, '#ffffff');           // eye shine
    if (opts.frown) { px(8, 11, pal.K); px(9, 10, pal.K); px(10, 11, pal.K); }
    else { px(8, 10, '#c07a9a'); px(9, 11, '#c07a9a'); px(10, 10, '#c07a9a'); }
  } else if (dir !== 'up') {
    px(13, 8, '#ffffff');
  }
  // legs (rows 23..26)
  const legs = dir === 'down' || dir === 'up' ? [[6, 7], [10, 11]] : [[7, 8], [10, 11]];
  legs.forEach(([a, b], i) => {
    const lift = (frame === 1 && i === 0) || (frame === 2 && i === 1) ? 1 : 0;
    for (let y = 23; y < 27 - lift; y++) {
      const col = y < 25 - lift ? pal.T : pal.W;
      px(a, y, col); px(b, y, col);
      px(a - 1, y, pal.K); px(b + 1, y, pal.K);
    }
    px(a, 26 - lift, pal.K); px(b, 26 - lift, pal.K);
  });
  // optional crown
  if (opts.crown) {
    const gc = opts.palette === 'stone' ? '#efe9f5' : '#f2cf6b';
    for (let x = 6; x <= 11; x++) { px(x, 1, gc); px(x, 2, gc); }
    px(6, 0, gc); px(8, 0, gc); px(9, 0, gc); px(11, 0, gc);
    px(8, 1, '#b24ee6'); px(9, 1, '#b24ee6');
  }
  // optional rose in a hand
  if (opts.rose) {
    const hx = opts.rose === 'left' ? 3 : 14;
    const rc = opts.palette === 'stone' ? '#ddd6e6' : '#b24ee6';
    px(hx, 16, rc); px(hx + 1, 16, rc); px(hx, 15, rc); px(hx + 1, 15, '#7a2fb0');
    px(hx, 17, '#3f8a4a'); px(hx, 18, '#3f8a4a');
  }
  _spriteCache[key] = c;
  return c;
}

/** Draw Evelyn with feet at (x, y). */
function drawEvelyn(ctx, x, y, dir, frame, opts = {}) {
  const c = evelynCanvas(dir === 'left' ? 'right' : dir, frame, opts);
  const w = c.width, h = c.height;
  // soft shadow
  if (!opts.noShadow) {
    ctx.save();
    ctx.fillStyle = 'rgba(8,2,18,0.45)';
    ctx.beginPath(); ctx.ellipse(x, y - 1, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  ctx.save();
  if (dir === 'left') { ctx.translate(x, 0); ctx.scale(-1, 1); ctx.drawImage(c, -w / 2, y - h); }
  else ctx.drawImage(c, x - w / 2, y - h);
  ctx.restore();
}

/** A stone statue of Evelyn on a pedestal. */
function drawStatue(ctx, x, y, opts, glow) {
  ctx.save();
  // pedestal
  ctx.fillStyle = '#2a2236'; ctx.fillRect(x - 26, y - 22, 52, 24);
  ctx.fillStyle = '#6d6480'; ctx.fillRect(x - 24, y - 22, 48, 6);
  ctx.fillStyle = '#4d455d'; ctx.fillRect(x - 22, y - 16, 44, 16);
  ctx.fillStyle = '#d6b45f'; ctx.fillRect(x - 22, y - 10, 44, 2);
  if (glow) {
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(x, y - 60, 4, x, y - 60, 70);
    gr.addColorStop(0, 'rgba(200,140,255,0.55)'); gr.addColorStop(1, 'rgba(200,140,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(x - 70, y - 130, 140, 140);
    ctx.globalCompositeOperation = 'source-over';
  }
  drawEvelyn(ctx, x, y - 20, opts.dir || 'down', 0, Object.assign({ palette: 'stone', noShadow: true }, opts));
  ctx.restore();
}

/** Small glowing pixel flower used in the conservatory. */
function drawBloom(ctx, x, y, color, t, lit) {
  const s = 3;
  const pulse = lit ? 1 : 0.55 + 0.25 * Math.sin(t * 3 + x);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const gr = ctx.createRadialGradient(x, y, 2, x, y, lit ? 46 : 26);
  gr.addColorStop(0, hexA(color, 0.7 * pulse)); gr.addColorStop(1, hexA(color, 0));
  ctx.fillStyle = gr; ctx.fillRect(x - 50, y - 50, 100, 100);
  ctx.restore();
  const petals = [[0, -2], [-2, 0], [2, 0], [0, 2], [-1, -1], [1, -1], [-1, 1], [1, 1]];
  ctx.fillStyle = '#1b1028';
  ctx.fillRect(x - 3 * s, y - 3 * s, 7 * s, 7 * s);
  ctx.fillStyle = color;
  petals.forEach(([dx, dy]) => ctx.fillRect(x + dx * s - s / 2 * 0 - s, y + dy * s - s, s * 2, s * 2));
  ctx.fillStyle = '#fff6d8'; ctx.fillRect(x - s / 2 - 1, y - s / 2 - 1, s, s);
}

function hexA(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
}
