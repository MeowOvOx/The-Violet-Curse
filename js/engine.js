// ─────────────────────────────────────────────────────────────
//  The Violet Curse — core engine
//  state · input · movement/collision · dialogue · flashbacks ·
//  puzzle panels · transitions · rendering · audio
// ─────────────────────────────────────────────────────────────
const W = 960, H = 540;
const SAVE_KEY = 'violetCurse.save.v1';

const SINS = [
  { id: 'pride',    name: 'Pride',    room: 'pride',    title: 'The Hall of Vanity',        glyph: '♛', doorX: 258 },
  { id: 'greed',    name: 'Greed',    room: 'greed',    title: 'The Gilded Library',        glyph: '◈', doorX: 333 },
  { id: 'envy',     name: 'Envy',     room: 'envy',     title: 'The Gallery of Reflections', glyph: '◉', doorX: 405 },
  { id: 'gluttony', name: 'Gluttony', room: 'gluttony', title: 'The Endless Banquet',       glyph: '❦︎', doorX: 556 },
  { id: 'lust',     name: 'Lust',     room: 'lust',     title: 'The Violet Conservatory',   glyph: '✿', doorX: 480 },
  { id: 'wrath',    name: 'Wrath',    room: 'wrath',    title: 'The Crimson Forge',         glyph: '♨', doorX: 631 },
  { id: 'sloth',    name: 'Sloth',    room: 'sloth',    title: 'The Sleeping Sanctuary',    glyph: '⧗', doorX: 706 }
];
const SIN = Object.fromEntries(SINS.map(s => [s.id, s]));

const G = {
  state: null,
  room: null,
  player: { x: 480, y: 500, dir: 'up', moving: false, anim: 0, visible: true },
  keys: {}, keyOrder: [],
  busy: 0,
  t: 0,
  debug: false,
  imgs: {},
  motes: [],
  exitLatch: null,
  advance: null,     // pending "press to continue" resolver
  panelOpen: false,
  canvasFilter: '',
  started: false
};

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ── State ────────────────────────────────────────────────────
function newState() {
  return { room: 'passage', seals: [], flags: {}, inv: [], startedAt: Date.now(), playMs: 0 };
}
const F = k => !!G.state.flags[k];
const setF = (k, v = true) => { G.state.flags[k] = v; };
const hasSeal = id => G.state.seals.includes(id);
const sealCount = () => G.state.seals.length;
const hasItem = id => G.state.inv.some(i => i.id === id);
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.state)); } catch (e) { /* storage unavailable */ } }
function loadSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function clearSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ } }

// ── Audio (tiny synthesized cues, no files) ─────────────────
let AC = null;
function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { AC = null; } }
  return AC;
}
function tone(freq, dur = 0.2, type = 'sine', vol = 0.08, delay = 0) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  const t0 = a.currentTime + delay;
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05);
}
const SFX = {
  blip: () => tone(660, 0.05, 'square', 0.025),
  interact: () => { tone(523, 0.12, 'triangle', 0.06); tone(784, 0.18, 'triangle', 0.05, 0.06); },
  wrong: () => { tone(220, 0.25, 'sawtooth', 0.05); tone(185, 0.3, 'sawtooth', 0.05, 0.12); },
  right: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.3, 'triangle', 0.06, i * 0.08)),
  item: () => [784, 988, 1318].forEach((f, i) => tone(f, 0.25, 'sine', 0.06, i * 0.07)),
  seal: () => [392, 523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.6, 'sine', 0.06, i * 0.11)),
  door: () => { tone(110, 0.5, 'sine', 0.09); tone(82, 0.6, 'sine', 0.08, 0.1); },
  click: () => tone(880, 0.04, 'square', 0.02),
  memory: () => [330, 415, 494, 659].forEach((f, i) => tone(f, 1.2, 'sine', 0.035, i * 0.25))
};

// ── Input ────────────────────────────────────────────────────
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  KeyE: 'act', Enter: 'act', Space: 'act'
};
addEventListener('keydown', e => {
  if (e.code === 'F2') { G.debug = !G.debug; e.preventDefault(); return; }
  if (e.code === 'Escape' && G.panelOpen && G.closePanel) { G.closePanel(null); return; }
  const k = KEYMAP[e.code];
  if (!k) return;
  if (G.panelOpen && k === 'act') return; // panels are mouse-driven; let buttons work
  e.preventDefault();
  if (!G.keys[k]) {
    G.keys[k] = true;
    if (k === 'act') { if (!e.repeat) onAction(); }
    else G.keyOrder.push(k); // only directions decide movement
  }
});
addEventListener('keyup', e => {
  const k = KEYMAP[e.code]; if (!k) return;
  G.keys[k] = false; G.keyOrder = G.keyOrder.filter(x => x !== k);
});
addEventListener('blur', () => { G.keys = {}; G.keyOrder = []; });

function onAction() {
  if (G.advance) { const f = G.advance; G.advance = null; f(); return; }
  if (!canMove()) return;
  const h = nearestHotspot();
  if (h) run(async () => { SFX.interact(); await h.act(); });
}
const canMove = () => G.started && G.busy === 0 && !G.panelOpen && !G.advance;

/** Run an async story script with input locked. */
async function run(fn) {
  G.busy++;
  G.player.moving = false;
  try { await fn(); } catch (err) { console.error(err); }
  finally { G.busy = Math.max(0, G.busy - 1); }
}
function waitAdvance() { return new Promise(r => { G.advance = r; }); }

// ── Dialogue ─────────────────────────────────────────────────
// line: "text" (Evelyn) · "*text" (narration) · {who, text}
async function say(...lines) {
  const box = $('dialog'), who = $('dlg-who'), txt = $('dlg-text'), por = $('dlg-portrait');
  box.classList.add('show');
  for (const raw of lines.flat()) {
    if (!raw) continue;
    let line = typeof raw === 'string' ? { who: 'Evelyn', text: raw } : raw;
    if (typeof raw === 'string' && raw.startsWith('*')) line = { who: '', text: raw.slice(1) };
    const isEv = line.who === 'Evelyn';
    box.classList.toggle('narration', !line.who);
    box.classList.toggle('noportrait', !isEv);   // other speakers (notes, letters) show only their name
    who.textContent = T(line.who || '');
    // typewriter; first press completes, second press advances
    let i = 0, done = false;
    txt.textContent = '';
    const full = T(line.text);
    const timer = setInterval(() => {
      i += 1; txt.textContent = full.slice(0, i);
      if (i % 3 === 0) SFX.blip();
      if (i >= full.length) { clearInterval(timer); done = true; }
    }, 22);
    await waitAdvance();
    if (!done) { clearInterval(timer); txt.textContent = full; await waitAdvance(); }
  }
  box.classList.remove('show');
  await sleep(60);
}
$('dialog') && $('dialog').addEventListener('click', () => onAction());

// ── Memory flashbacks ────────────────────────────────────────
async function flashback(title, lines) {
  const ov = $('flash'), body = $('flash-body');
  SFX.memory();
  $('flash-title').textContent = T(title);
  body.innerHTML = '';
  ov.classList.add('show');
  await sleep(700);
  for (const l of lines) {
    const p = document.createElement('p');
    if (l.startsWith('"')) p.className = 'quote';
    p.textContent = T(l);
    body.appendChild(p);
    requestAnimationFrame(() => p.classList.add('in'));
    await waitAdvance();
  }
  ov.classList.remove('show');
  await sleep(600);
}
$('flash') && $('flash').addEventListener('click', () => onAction());

// ── Toasts, items, choices ───────────────────────────────────
function toast(text, ms = 2400) {
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = text;
  $('toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), ms);
  setTimeout(() => t.remove(), ms + 600);
}
const ITEM_ICONS = { key: '🗝', diary: '📖', component: '⚙', gear: '⚙', hand: '➶', pendulum: '⊚', symbol: '✦', note: '✉' };
function gain(id, name, icon) {
  if (hasItem(id)) return;
  G.state.inv.push({ id, name, icon: icon || '✦' });
  SFX.item(); toast(`Obtained: ${name}`);
  renderHUD(); save();
}
function lose(id) { G.state.inv = G.state.inv.filter(i => i.id !== id); renderHUD(); }

/** A small modal with buttons. Resolves with the chosen option's value. */
function choose(question, options) {
  return panel({
    title: '', cls: 'choice',
    build(body, close) {
      const q = document.createElement('p'); q.className = 'p-text'; q.textContent = question; body.appendChild(q);
      const row = document.createElement('div'); row.className = 'p-row';
      options.forEach(o => {
        const b = btn(o.label, () => close(o.value)); row.appendChild(b);
      });
      body.appendChild(row);
    }
  });
}
function btn(label, onClick, cls = '') {
  const b = document.createElement('button');
  b.className = 'btn ' + cls; b.textContent = label;
  b.addEventListener('click', e => { e.stopPropagation(); SFX.click(); onClick(e); });
  return b;
}

// ── Puzzle panels ────────────────────────────────────────────
function panel({ title, build, cls = '', closable = true }) {
  return new Promise(resolve => {
    const ov = $('panel'), box = $('panel-box');
    box.className = 'panel-box ' + cls;
    box.innerHTML = '';
    if (title) { const h = document.createElement('h2'); h.textContent = title; box.appendChild(h); }
    const body = document.createElement('div'); body.className = 'p-body'; box.appendChild(body);
    const close = v => {
      ov.classList.remove('show'); G.panelOpen = false; G.closePanel = null;
      setTimeout(() => resolve(v), 120);
    };
    if (closable) {
      const x = btn(document.body.classList.contains('touch') ? 'Step away' : 'Step away  [Esc]', () => close(null), 'ghost'); x.classList.add('p-close');
      box.appendChild(x);
    }
    G.panelOpen = true; G.closePanel = close;
    build(body, close);
    ov.classList.add('show');
  });
}
function hint(el, text, good) {
  el.textContent = text;
  el.className = 'p-hint ' + (good ? 'good' : 'bad');
  el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
}

// ── Seals ────────────────────────────────────────────────────
async function releaseSeal(id) {
  if (hasSeal(id)) return;
  const s = SIN[id];
  G.state.seals.push(id);
  G.state.flags.pendingPetal = id;
  SFX.seal();
  flashScreen('#b77bff');
  const el = $('seal-get');
  $('seal-get-glyph').textContent = s.glyph;
  $('seal-get-name').textContent = `The ${s.name} Seal`;
  el.classList.add('show');
  renderHUD(); save();
  await sleep(2600);
  el.classList.remove('show');
  await sleep(400);
}

function flashScreen(color = '#fff') {
  const f = $('screenflash');
  f.style.background = color; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
}

// ── Rooms & transitions ──────────────────────────────────────
const ROOMS = {};
function defineRoom(r) { ROOMS[r.id] = r; }

async function go(roomId, spawn = 'default', { fade = true } = {}) {
  G.busy++;
  if (fade) { $('fade').classList.add('on'); await sleep(420); }
  const room = ROOMS[roomId];
  G.room = room; G.state.room = roomId;
  const sp = (room.spawns && (room.spawns[spawn] || room.spawns.default)) || { x: 480, y: 500, dir: 'up' };
  Object.assign(G.player, { x: sp.x, y: sp.y, dir: sp.dir || 'up', moving: false });
  G.exitLatch = null;
  G.lastSpawn = spawn;
  initMotes(room);
  renderHUD();
  save();
  if (fade) { $('fade').classList.remove('on'); }
  showRoomName(room.name);
  await sleep(fade ? 380 : 0);
  G.busy--;
  if (room.enter) await run(() => room.enter(spawn));
}
function showRoomName(n) {
  const el = $('roomname'); el.textContent = n;
  el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
}

// ── Collision ────────────────────────────────────────────────
function inPoly(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function blockers(room) {
  const b = (room.block || []).slice();
  if (room.dynBlock) b.push(...room.dynBlock());
  return b;
}
function walkable(x, y) {
  const r = G.room;
  if (!r.walk) return true;
  const pts = [[x - 9, y], [x + 9, y], [x, y - 5], [x, y + 1]];
  const polys = Array.isArray(r.walk[0][0]) ? r.walk : [r.walk];
  const bl = blockers(r);
  return pts.every(([px, py]) =>
    polys.some(p => inPoly(px, py, p)) &&
    !bl.some(([bx, by, bw, bh]) => px > bx && px < bx + bw && py > by && py < by + bh));
}

// ── Hotspots, triggers, exits ────────────────────────────────
function activeHotspots() {
  return (G.room.hotspots || []).filter(h => !h.show || h.show());
}
const INTERACT_SCALE = 1.35; // generous interaction range so E/tap triggers easily
function nearestHotspot() {
  const p = G.player;
  let best = null, bd = 1e9;
  for (const h of activeHotspots()) {
    // an object can be reached from several standing spots (ix/iy plus optional ixs)
    const spots = [[h.ix ?? h.x, h.iy ?? h.y], ...(h.ixs || [])];
    const reach = (h.r || 70) * INTERACT_SCALE;
    for (const [ix, iy] of spots) {
      const d = Math.hypot(p.x - ix, p.y - iy);
      if (d < reach && d < bd) { best = h; bd = d; }
    }
  }
  return best;
}
function checkTriggers() {
  const p = G.player, r = G.room;
  for (const t of r.triggers || []) {
    const key = `${r.id}:${t.id}`;
    if (F(key)) continue;
    if (t.cond && !t.cond()) continue;
    const inside = t.rect
      ? p.x > t.rect[0] && p.x < t.rect[0] + t.rect[2] && p.y > t.rect[1] && p.y < t.rect[1] + t.rect[3]
      : Math.hypot(p.x - t.x, p.y - t.y) < (t.r || 70);
    if (inside) { setF(key); run(t.run); return; }
  }
}
function checkExits() {
  const p = G.player;
  let hit = null;
  for (const e of G.room.exits || []) {
    const [x, y, w, h] = e.rect;
    if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) { hit = e; break; }
  }
  if (!hit) { G.exitLatch = null; return; }
  if (G.exitLatch === hit) return;
  G.exitLatch = hit;
  if (hit.cond && !hit.cond()) {
    if (hit.locked) run(hit.locked);
    return;
  }
  run(async () => { if (hit.sfx !== false) SFX.door(); await go(hit.to, hit.at); });
}

// ── Main loop ────────────────────────────────────────────────
const cv = $('cv'), ctx = cv.getContext('2d');
ctx.imageSmoothingEnabled = false;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  G.t += dt;
  if (G.started && G.state) G.state.playMs += dt * 1000;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
function update(dt) {
  if (!G.room) return;
  const p = G.player;
  if (canMove()) {
    const k = G.keyOrder.filter(x => x !== 'act').pop(); // four directions, newest key wins
    let dx = 0, dy = 0;
    if (k === 'up') dy = -1; else if (k === 'down') dy = 1; else if (k === 'left') dx = -1; else if (k === 'right') dx = 1;
    if (dx || dy) {
      p.dir = k;
      const sp = 165 * dt;
      const nx = p.x + dx * sp, ny = p.y + dy * sp;
      if (walkable(nx, ny)) { p.x = nx; p.y = ny; p.moving = true; }
      else p.moving = false;
      p.anim += dt;
    } else p.moving = false;
    checkExits();
    if (canMove()) checkTriggers();
  } else if (!p.scripted) p.moving = false;
  if (G.room.update) G.room.update(dt);
  updateMotes(dt);
}

/** Scripted walk (used in cutscenes). */
async function walkTo(x, y, speed = 120) {
  const p = G.player; p.scripted = true;
  while (Math.hypot(x - p.x, y - p.y) > 2) {
    const dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy);
    const st = Math.min(d, speed / 60);
    p.x += dx / d * st; p.y += dy / d * st;
    p.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
    p.moving = true; p.anim += 1 / 60;
    await sleep(16);
  }
  p.moving = false; p.scripted = false;
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const r = G.room;
  if (!r) return;
  if (r.drawBg) r.drawBg(ctx, G.t);
  else {
    const img = G.imgs[r.img];
    if (img && img.complete) ctx.drawImage(img, 0, 0, W, H);
  }
  if (r.draw) r.draw(ctx, G.t);

  // y-sorted props + player
  const list = (r.props ? r.props() : []).slice();
  const p = G.player;
  if (p.visible) list.push({ y: p.y, draw: c => drawEvelyn(c, Math.round(p.x), Math.round(p.y), p.dir, p.moving ? (1 + Math.floor(p.anim * 8)) % 4 : 0) });
  list.sort((a, b) => a.y - b.y).forEach(o => o.draw(ctx, G.t));

  if (r.drawOver) r.drawOver(ctx, G.t);
  drawSparkles();
  drawMotes();
  drawVignette(r);
  drawPrompt();
  if (G.debug) drawDebug();
}

function drawSparkles() {
  for (const h of activeHotspots()) {
    if (h.hidden) continue;
    const a = 0.45 + 0.35 * Math.sin(G.t * 3 + h.x * 0.1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const gr = ctx.createRadialGradient(h.x, h.y, 1, h.x, h.y, 18);
    gr.addColorStop(0, `rgba(235,200,255,${a})`); gr.addColorStop(1, 'rgba(180,110,255,0)');
    ctx.fillStyle = gr; ctx.fillRect(h.x - 20, h.y - 20, 40, 40);
    ctx.fillStyle = `rgba(255,240,210,${a})`;
    const s = 2 + Math.sin(G.t * 4 + h.y) * 1;
    ctx.fillRect(h.x - 1, h.y - 6 - s, 2, 12 + s * 2);
    ctx.fillRect(h.x - 6 - s, h.y - 1, 12 + s * 2, 2);
    ctx.restore();
  }
}

function drawPrompt() {
  if (!canMove()) return;
  const h = nearestHotspot();
  if (!h) return;
  const label = T(typeof h.label === 'function' ? h.label() : h.label);
  ctx.save();
  ctx.font = '16px "Pixelify Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  const tw = ctx.measureText(label).width;
  const w = tw + 44, x = Math.max(6, Math.min(W - w - 6, G.player.x - w / 2)), y = G.player.y - 134;
  ctx.fillStyle = 'rgba(18,8,34,0.88)'; ctx.strokeStyle = '#c89bff'; ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, 28, 6); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f2cf6b'; roundRect(ctx, x + 6, y + 5, 20, 18, 3); ctx.fill();
  ctx.fillStyle = '#1b1028'; ctx.font = 'bold 14px "Pixelify Sans", monospace'; ctx.fillText('E', x + 11, y + 19);
  ctx.fillStyle = '#f1e6ff'; ctx.font = '16px "Pixelify Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif'; ctx.fillText(label, x + 34, y + 19);
  ctx.restore();
}
function roundRect(c, x, y, w, h, r) {
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}

// ambient floating motes
function initMotes(room) {
  G.motes = Array.from({ length: 36 }, () => ({
    x: Math.random() * W, y: Math.random() * H, vy: -6 - Math.random() * 14, vx: (Math.random() - 0.5) * 8,
    s: 1 + Math.random() * 2, ph: Math.random() * 6
  }));
}
function updateMotes(dt) {
  for (const m of G.motes) {
    m.x += m.vx * dt; m.y += m.vy * dt;
    if (m.y < -5) { m.y = H + 5; m.x = Math.random() * W; }
  }
}
function drawMotes() {
  const tint = (G.room && G.room.mote) || '210,170,255';
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const m of G.motes) {
    ctx.fillStyle = `rgba(${tint},${0.25 + 0.25 * Math.sin(G.t * 2 + m.ph)})`;
    ctx.fillRect(m.x, m.y, m.s, m.s);
  }
  ctx.restore();
}
function drawVignette(r) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(6,0,14,${r.dark ?? 0.55})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function drawDebug() {
  const r = G.room;
  ctx.save(); ctx.lineWidth = 1;
  const polys = r.walk ? (Array.isArray(r.walk[0][0]) ? r.walk : [r.walk]) : [];
  ctx.strokeStyle = '#0f0';
  polys.forEach(p => { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); });
  ctx.fillStyle = 'rgba(255,0,0,0.3)'; blockers(r).forEach(b => ctx.fillRect(...b));
  ctx.fillStyle = 'rgba(0,160,255,0.3)'; (r.exits || []).forEach(e => ctx.fillRect(...e.rect));
  ctx.strokeStyle = '#ff0';
  (r.hotspots || []).forEach(h => { ctx.beginPath(); ctx.arc(h.ix ?? h.x, h.iy ?? h.y, h.r || 70, 0, 7); ctx.stroke(); });
  ctx.strokeStyle = '#0ff';
  (r.triggers || []).forEach(t => { if (t.rect) ctx.strokeRect(...t.rect); else { ctx.beginPath(); ctx.arc(t.x, t.y, t.r || 70, 0, 7); ctx.stroke(); } });
  ctx.fillStyle = '#fff'; ctx.font = '12px monospace';
  ctx.fillText(`${Math.round(G.player.x)},${Math.round(G.player.y)}  busy:${G.busy}`, 8, H - 8);
  ctx.restore();
}

// ── HUD ──────────────────────────────────────────────────────
function renderHUD() {
  if (!G.state) return;
  const seals = $('hud-seals');
  seals.innerHTML = '';
  SINS.forEach(s => {
    const d = document.createElement('div');
    d.className = 'seal' + (hasSeal(s.id) ? ' on' : '');
    d.textContent = hasSeal(s.id) ? s.glyph : '·';
    d.title = `${s.name} — ${hasSeal(s.id) ? 'collected' : 'sealed'}`;
    seals.appendChild(d);
  });
  $('hud-count').textContent = `${sealCount()} / 7`;
  const inv = $('hud-inv');
  inv.innerHTML = '';
  G.state.inv.forEach(i => {
    const d = document.createElement('div'); d.className = 'item';
    d.innerHTML = `<span>${i.icon}</span>`; d.title = i.name;
    const l = document.createElement('em'); l.textContent = i.name; d.appendChild(l);
    inv.appendChild(d);
  });
  $('hud-room').textContent = G.room ? G.room.name : '';
}

// ── Scale the fixed 960×540 stage to the window ─────────────
function fit() {
  const st = $('stage');
  const touch = document.body.classList.contains('touch');
  const portrait = innerHeight > innerWidth;
  document.body.classList.toggle('portrait', touch && portrait);
  // on a phone held upright, the controls get their own strip under the game
  const ctrlH = touch && portrait ? Math.min(300, Math.max(200, innerHeight * 0.38)) : 0;
  const availH = innerHeight - ctrlH;
  const s = Math.min(innerWidth / W, availH / H);
  st.style.top = ctrlH ? `${Math.max((availH - H * s) / 2, 0) + H * s / 2}px` : '50%';
  st.style.transform = `translate(-50%,-50%) scale(${s})`;
  document.documentElement.style.setProperty('--ctrl-h', ctrlH + 'px');
}
addEventListener('resize', fit);

function loadImages(map) {
  return Promise.all(Object.entries(map).map(([k, src]) => new Promise(res => {
    const im = new Image();
    im.onload = () => res(); im.onerror = () => { console.warn('missing', src); res(); };
    im.src = src + (typeof ASSET_V !== 'undefined' ? '?v=' + ASSET_V : ''); G.imgs[k] = im;
  })));
}
