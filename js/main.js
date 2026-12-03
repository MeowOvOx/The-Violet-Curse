// ─────────────────────────────────────────────────────────────
//  The Violet Curse — title screen, opening, victory, boot
// ─────────────────────────────────────────────────────────────
const ASSET_V = 12; // bump when images change so browsers fetch the new art
const ROOM_IMAGES = {
  pride: 'assets/rooms/r0.jpg', greed: 'assets/rooms/r1.jpg', lust: 'assets/rooms/r2.jpg', wrath: 'assets/rooms/r3.jpg',
  envy: 'assets/rooms/r4.jpg', gluttony: 'assets/rooms/r5.jpg', sloth: 'assets/rooms/r6.jpg', hub: 'assets/rooms/r7.jpg',
  portraits: 'assets/rooms/r8.jpg', stairs: 'assets/rooms/r9.jpg', passage: 'assets/rooms/r10.jpg', chapel: 'assets/rooms/r11.jpg',
  evelyn: 'assets/sprites/evelyn_sheet.png', evelynStone: 'assets/sprites/evelyn_stone_sheet.png', evelynRed: 'assets/sprites/evelyn_red_eyes.png', roses: 'assets/sprites/roses.png',
  clockFace: 'assets/sprites/clock_face.png', clockHour: 'assets/sprites/clock_hour.png',
  clockMinute: 'assets/sprites/clock_minute.png', clockCap: 'assets/sprites/clock_cap.png', portraitFrame: 'assets/sprites/portrait_frame.png'
};

function showControls() {
  const c = $('controls');
  c.classList.add('show');
  setTimeout(() => c.classList.remove('show'), 9000);
}

async function opening() {
  G.state = newState();
  save();
  G.started = true;
  $('title').classList.remove('show');
  $('hud').classList.add('show');
  await go('exterior', 'default', { fade: false });
  await run(async () => {
    G.player.visible = true;
    await walkTo(480, 455, 70);
    await sleep(400);
    await say('*A lonely girl stands before an ancient castle drowned in violet light. She does not remember how she got here — only her name: Evelyn.',
      'This castle… Something about it feels strangely familiar.');
    await walkTo(480, 432, 60);
    await go('passage', 'start');
  });
}

async function continueGame(s) {
  G.state = s;
  G.started = true;
  G.player.visible = true;
  $('title').classList.remove('show');
  $('hud').classList.add('show');
  const room = ROOMS[s.room] && s.room !== 'exterior' && s.room !== 'chapel' ? s.room : 'hub';
  await go(room, room === 'hub' ? 'center' : 'default');
}

function showTitle() {
  const s = loadSave();
  const box = $('title-buttons');
  box.innerHTML = '';
  if (s && s.room && s.room !== 'exterior') {
    box.appendChild(btn(`Continue  ·  ${s.seals.length}/7 seals`, () => { audio(); continueGame(s); }, 'big'));
    box.appendChild(btn('New Game', () => { audio(); clearSave(); opening(); }, 'ghost'));
  } else {
    box.appendChild(btn('Start Game', () => { audio(); opening(); }, 'big'));
  }
  $('title').classList.add('show');
}

function showVictory() {
  const ms = G.state.playMs || 0;
  const m = Math.floor(ms / 60000), s = Math.floor(ms / 1000) % 60;
  $('victory-time').textContent = `Time in the castle: ${m}m ${String(s).padStart(2, '0')}s`;
  $('victory').classList.add('show');
  G.started = false;
  clearSave();
}

$('again').addEventListener('click', () => location.reload());
document.querySelectorAll('#lang-switch button').forEach(b => b.addEventListener('click', () => { SFX.click(); setLang(b.dataset.lang); }));

// Title screen background: slow pan across the Grand Hall
async function boot() {
  fit();
  applyLangStatic(); i18nRefresh();
  await loadImages(ROOM_IMAGES);
  $('loading').remove();
  G.room = ROOMS.hub; G.player.visible = false; initMotes(G.room);
  G.state = newState();
  requestAnimationFrame(frame);
  showTitle();
}
boot();
