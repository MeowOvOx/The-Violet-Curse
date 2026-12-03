// ─────────────────────────────────────────────────────────────
//  The Violet Curse — rooms, story events and puzzles
//  Coordinates are in the 960×540 stage space.
// ─────────────────────────────────────────────────────────────

/** Pick a line by how much Evelyn remembers (0–1 seals, 2–4, 5–6, 7). */
function byMem(early, mid, late, all) {
  const n = sealCount();
  if (n >= 7 && all) return all;
  if (n >= 5 && late) return late;
  if (n >= 2 && mid) return mid;
  return early;
}
const BACK_TO_HUB = id => ({ rect: [380, 527, 200, 13], to: 'hub', at: 'door_' + id });

/** Shared finale of every sin room: seal → flashback → back to the Grand Hall. */
async function completeRoom(id, title, lines) {
  await releaseSeal(id);
  await flashback(title, lines);
  await say(`*The ${SIN[id].name} Seal hums softly in Evelyn's hands. The way back to the Grand Hall is open.`);
  await go('hub', 'door_' + id);
}

// ═════════════════════════════════════════════════════════════
//  OPENING — the approach to the castle (drawn procedurally)
// ═════════════════════════════════════════════════════════════
defineRoom({
  id: 'exterior', name: 'The Castle Gates', dark: 0.35,
  spawns: { default: { x: 480, y: 560, dir: 'up' } },
  drawBg(c, t) {
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#0b0418'); sky.addColorStop(0.55, '#2a1150'); sky.addColorStop(1, '#120720');
    c.fillStyle = sky; c.fillRect(0, 0, W, H);
    // stars
    for (let i = 0; i < 90; i++) {
      const x = (i * 137.5) % W, y = (i * 71.3) % 260;
      c.fillStyle = `rgba(230,210,255,${0.3 + 0.3 * Math.sin(t * 2 + i)})`;
      c.fillRect(x, y, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
    }
    // moon
    const mg = c.createRadialGradient(720, 95, 10, 720, 95, 120);
    mg.addColorStop(0, 'rgba(230,200,255,0.45)'); mg.addColorStop(1, 'rgba(230,200,255,0)');
    c.fillStyle = mg; c.fillRect(560, 0, 320, 240);
    c.fillStyle = '#efe2ff'; c.beginPath(); c.arc(720, 95, 34, 0, 7); c.fill();
    c.fillStyle = '#2a1150'; c.beginPath(); c.arc(734, 86, 30, 0, 7); c.fill();
    // castle silhouette
    c.fillStyle = '#0d0618';
    const towers = [[250, 150, 70], [330, 110, 60], [420, 60, 120], [560, 110, 60], [640, 150, 70], [195, 210, 40], [710, 205, 45]];
    c.fillRect(190, 230, 580, 200);
    towers.forEach(([x, y, w]) => {
      c.fillRect(x, y, w, 330 - y + 100);
      c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + w / 2, y - w * 0.9); c.lineTo(x + w + 6, y); c.fill();
    });
    // glowing windows
    const win = [[275, 200], [350, 160], [455, 120], [500, 120], [580, 160], [665, 200], [470, 250], [300, 280], [640, 280]];
    win.forEach(([x, y], i) => {
      const a = 0.6 + 0.3 * Math.sin(t * 1.5 + i);
      c.fillStyle = `rgba(180,110,255,${a})`;
      c.fillRect(x, y, 8, 16); c.beginPath(); c.arc(x + 4, y, 4, Math.PI, 0); c.fill();
    });
    // gate
    c.fillStyle = '#2a1846'; c.beginPath(); c.moveTo(440, 430); c.lineTo(440, 360); c.arc(480, 360, 40, Math.PI, 0); c.lineTo(520, 430); c.fill();
    c.fillStyle = `rgba(190,120,255,${0.35 + 0.15 * Math.sin(t * 2)})`; c.fillRect(448, 365, 64, 65);
    // ground + path
    c.fillStyle = '#140a24'; c.fillRect(0, 430, W, 110);
    c.fillStyle = '#2a1a40'; c.beginPath(); c.moveTo(440, 430); c.lineTo(520, 430); c.lineTo(600, 540); c.lineTo(360, 540); c.fill();
    // roses along the path
    for (let i = 0; i < 14; i++) {
      const side = i % 2 ? 1 : -1, k = Math.floor(i / 2);
      const x = 480 + side * (60 + k * 18), y = 440 + k * 15;
      c.fillStyle = '#25472f'; c.fillRect(x - 6, y, 12, 6);
      c.fillStyle = '#8a3fd0'; c.fillRect(x - 3, y - 4, 6, 6);
    }
  }
});

// ═════════════════════════════════════════════════════════════
//  THE FORGOTTEN PASSAGE — entrance of the castle
// ═════════════════════════════════════════════════════════════
defineRoom({
  id: 'passage', name: 'The Forgotten Passage', img: 'passage',
  walk: [[445, 245], [535, 245], [600, 300], [665, 385], [640, 450], [615, 540], [335, 540], [320, 445], [300, 390], [380, 300]],
  block: [[610, 448, 75, 92]],
  spawns: { default: { x: 480, y: 512, dir: 'up' }, start: { x: 480, y: 512, dir: 'up' }, north: { x: 490, y: 275, dir: 'down' } },
  exits: [{ rect: [440, 238, 100, 18], to: 'hub', at: 'south' }],
  hotspots: [
    {
      id: 'box', x: 215, y: 372, ix: 325, iy: 420, r: 70, label: 'Open the glowing box',
      async act() {
        if (!F('passage.note')) {
          setF('passage.note');
          await say('*Inside the box, a lantern-stone glows beside a folded note.',
            { who: 'Note', text: '"If you are reading this, then you came back. Do not be afraid of the doors. Be afraid of what you will remember. — E."' },
            'E…? That is my initial. But I have never been here. Have I?');
        } else await say(byMem('The note still glows faintly. "Be afraid of what you will remember."', 'I wrote this note. I know my own handwriting now.', 'I left this for myself, long ago… hoping I would come back.'));
      }
    },
    {
      id: 'statue', x: 712, y: 240, ix: 640, iy: 340, r: 70, label: 'Look at the statue',
      async act() { await say(byMem('A crumbling statue of a knight, its face worn smooth. It seems to be guarding the way in.', 'The castle guard. They kept the gate for me… until the curse turned them to stone.', 'I am sorry. You guarded a queen who did not deserve it.')); }
    },
    {
      id: 'cart', x: 760, y: 335, ix: 650, iy: 400, r: 70, label: 'Inspect the old cart',
      async act() { await say('*A broken cart, still loaded with crates of wilted roses. Whoever was delivering them never left.'); }
    }
  ],
  async enter(spawn) {
    if (!F('passage.intro')) {
      setF('passage.intro');
      await say('*Evelyn steps through the gate. The doors close behind her with a sound like a sigh.',
        'It\'s so dark… but there is light at the end of the passage.');
      showControls();
    }
  }
});

// ═════════════════════════════════════════════════════════════
//  THE GRAND HALL — hub with seven sealed doors & the rose sigil
// ═════════════════════════════════════════════════════════════
const ROSE = { x: 483, y: 352 };
G.petalFx = null;

function doorUnlocked(id) {
  const i = STORY_ORDER.indexOf(id);
  return i === 0 || hasSeal(STORY_ORDER[i - 1]);
}
const STORY_ORDER = ['pride', 'greed', 'envy', 'gluttony', 'lust', 'wrath', 'sloth'];

function drawRoseSigil(c, t) {
  const n = sealCount();
  c.save();
  c.translate(ROSE.x, ROSE.y);
  c.scale(1, 0.37);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 7;
    const lit = i < n;
    let k = lit ? 1 : 0;
    if (G.petalFx && G.petalFx.i === i) k = Math.min(1, (G.t - G.petalFx.t0) / 1.6);
    c.save();
    c.rotate(a);
    c.translate(92, 0);
    // dim outline for every petal
    c.strokeStyle = 'rgba(30,8,50,0.75)'; c.lineWidth = 4;
    c.beginPath(); c.ellipse(0, 0, 52, 22, 0, 0, 7); c.stroke();
    if (k > 0) {
      c.globalCompositeOperation = 'lighter';
      const pulse = 0.75 + 0.25 * Math.sin(t * 2.4 + i);
      const g = c.createRadialGradient(0, 0, 4, 0, 0, 58);
      g.addColorStop(0, `rgba(255,220,150,${0.85 * k * pulse})`);
      g.addColorStop(0.5, `rgba(214,120,255,${0.6 * k * pulse})`);
      g.addColorStop(1, 'rgba(160,60,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.ellipse(0, 0, 56, 25, 0, 0, 7); c.fill();
    } else {
      c.fillStyle = 'rgba(20,4,36,0.45)';
      c.beginPath(); c.ellipse(0, 0, 50, 20, 0, 0, 7); c.fill();
    }
    c.restore();
  }
  // centre bloom when complete
  if (n >= 7) {
    c.globalCompositeOperation = 'lighter';
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 120);
    g.addColorStop(0, `rgba(255,236,190,${0.8 + 0.2 * Math.sin(t * 3)})`); g.addColorStop(1, 'rgba(190,90,255,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 120, 0, 7); c.fill();
  }
  c.restore();
}

function drawDoors(c, t) {
  SINS.forEach(s => {
    const x = s.doorX, open = doorUnlocked(s.id), done = hasSeal(s.id);
    c.save();
    if (done) {
      c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(x, 200, 4, x, 200, 60);
      g.addColorStop(0, 'rgba(255,215,140,0.45)'); g.addColorStop(1, 'rgba(255,215,140,0)');
      c.fillStyle = g; c.fillRect(x - 60, 140, 120, 120);
    } else if (open) {
      c.globalCompositeOperation = 'lighter';
      const a = 0.35 + 0.25 * Math.sin(t * 3);
      const g = c.createRadialGradient(x, 205, 4, x, 205, 55);
      g.addColorStop(0, `rgba(200,130,255,${a})`); g.addColorStop(1, 'rgba(200,130,255,0)');
      c.fillStyle = g; c.fillRect(x - 60, 140, 120, 130);
    } else {
      // violet chains across sealed doors
      c.strokeStyle = 'rgba(25,8,40,0.85)'; c.lineWidth = 5;
      c.beginPath(); c.moveTo(x - 24, 175); c.lineTo(x + 24, 235); c.moveTo(x + 24, 175); c.lineTo(x - 24, 235); c.stroke();
      c.strokeStyle = 'rgba(170,110,230,0.7)'; c.lineWidth = 2; c.setLineDash([4, 3]);
      c.beginPath(); c.moveTo(x - 24, 175); c.lineTo(x + 24, 235); c.moveTo(x + 24, 175); c.lineTo(x - 24, 235); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#1b1028'; c.fillRect(x - 7, 198, 14, 12);
      c.fillStyle = '#b98ae8'; c.fillRect(x - 5, 200, 10, 8);
    }
    c.restore();
  });
}

function hubDoorExit(s) {
  return {
    rect: [s.doorX - 26, 250, 52, 16], to: s.room, at: 'default',
    cond: () => doorUnlocked(s.id),
    async locked() {
      await say(byMem(
        `The ${s.name} door is bound in chains of violet light. It won't open… not yet.`,
        `The ${s.name} door is still sealed. The doors seem to open one at a time — in an order I chose long ago.`,
        `${s.title}… I'm not ready for that one yet.`));
      G.player.y += 14;
    }
  };
}

defineRoom({
  id: 'hub', name: 'The Grand Hall', img: 'hub',
  walk: [[225, 258], [740, 258], [800, 296], [860, 318], [862, 352], [738, 395], [705, 470], [690, 540], [270, 540], [258, 470], [228, 395], [104, 352], [106, 318], [168, 296]],
  block: [[182, 285, 32, 48], [754, 285, 32, 48], [234, 358, 38, 26], [694, 350, 38, 26], [282, 405, 36, 58], [645, 415, 40, 50]],
  spawns: Object.assign({
    default: { x: 480, y: 505, dir: 'up' }, south: { x: 480, y: 505, dir: 'up' },
    west: { x: 140, y: 335, dir: 'right' }, east: { x: 828, y: 335, dir: 'left' },
    center: { x: 483, y: 430, dir: 'up' }
  }, Object.fromEntries(SINS.map(s => ['door_' + s.id, { x: s.doorX, y: 285, dir: 'down' }]))),
  exits: [
    ...SINS.map(hubDoorExit),
    { rect: [380, 527, 200, 13], to: 'passage', at: 'north' },
    { rect: [100, 312, 22, 46], to: 'portraits', at: 'south' },
    {
      rect: [846, 312, 22, 46], to: 'stairs', at: 'south', cond: () => hasSeal('greed'),
      async locked() { await say('*A wall of shelves and stone blocks the eastern arch. Something behind it whistles with cold air.'); G.player.x -= 14; }
    }
  ],
  draw(c, t) { drawDoors(c, t); drawRoseSigil(c, t); },
  hotspots: [
    {
      id: 'rose', x: ROSE.x, y: ROSE.y - 6, ix: ROSE.x, iy: ROSE.y + 10, r: 70,
      label: () => sealCount() >= 7 ? 'Descend into the Cursed Chapel' : 'Examine the rose sigil',
      async act() {
        const n = sealCount();
        if (n >= 7) {
          await say('*The seven petals blaze. Beneath the rose, a stairway of violet light spirals down into the dark.', 'The Cursed Chapel… This is where it all began.');
          await go('chapel', 'default');
          return;
        }
        await say(n === 0
          ? 'Seven petals carved into the floor, all of them dark. Seven petals… seven doors.'
          : `${n} of the seven petals glow now. ${7 - n} still sleep in the dark.`);
      }
    },
    {
      id: 'angelL', x: 60, y: 230, ix: 168, iy: 330, r: 58, label: 'Look at the angel',
      async act() { await say(byMem('A stone angel, its head bowed. Its hands are pressed together as if pleading.', 'The angel is weeping. I never noticed that before… I never looked.', 'They carved these angels to watch over me. They are still waiting.')); }
    }
  ],
  triggers: [
    { id: 'rose', x: ROSE.x, y: ROSE.y + 10, r: 85, run: async () => { await say('A purple rose… Why does it feel so familiar?'); } },
    { id: 'door', rect: [210, 258, 100, 50], run: async () => { await say('There must be something hidden behind these doors.', '*The door marked with a crown glows faintly, as if waiting for her.'); } }
  ],
  async enter(spawn) {
    if (!F('hub.intro')) {
      setF('hub.intro');
      await say('This place… Why does it feel like I\'ve been here before?',
        '*Seven sealed doors line the far wall, each marked with a symbol. A great purple rose is carved into the floor.');
    }
    const pending = G.state.flags.pendingPetal;
    if (pending) {
      G.state.flags.pendingPetal = null;
      const i = sealCount() - 1;
      G.petalFx = { i, t0: G.t };
      SFX.seal(); await sleep(1700); G.petalFx = null; save();
      const n = sealCount();
      const lines = {
        1: ['*The first petal of the rose flares with light.', 'One petal… for one memory I didn\'t want to see.'],
        2: ['*A second petal awakens.', 'Each seal brings back a piece of me. I\'m not sure I like who I was.'],
        3: ['*The third petal glows.', 'Three petals. The castle feels warmer… or maybe I am remembering its warmth.'],
        4: ['*The fourth petal ignites.', 'More than half of me has come back. Whoever I was, I wanted everything.'],
        5: ['*The fifth petal shines.', 'I can almost hear music in this hall. A ball… held in my honour.'],
        6: ['*The sixth petal blooms with light.', 'One more. I know which door is left… and I know why I fear it.'],
        7: ['*The seventh petal blazes — and all seven burn as one.', '*The floor trembles. Light pours from the heart of the rose as a hidden stair opens beneath it.', 'The final sealed entrance… The Cursed Chapel. I remember everything now — almost.']
      };
      await say(...(lines[n] || []));
      if (pending === 'greed') {
        flashScreen('#7a4cff');
        await say('*Somewhere to the east, stone grinds against stone. A hidden passage behind the bookshelves has opened.', 'The east arch… There was always a secret stair behind those shelves.');
      }
    }
  }
});

// ═════════════════════════════════════════════════════════════
//  PORTRAIT CORRIDOR (west)  ·  SPIRAL STAIRCASE (east, after Greed)
// ═════════════════════════════════════════════════════════════
defineRoom({
  id: 'portraits', name: 'The Portrait Corridor', img: 'portraits',
  walk: [[140, 338], [820, 338], [860, 400], [880, 540], [80, 540], [100, 400]],
  block: [[95, 432, 70, 108], [798, 442, 70, 98], [280, 300, 50, 42], [642, 300, 50, 42]],
  spawns: { default: { x: 480, y: 512, dir: 'up' }, south: { x: 480, y: 512, dir: 'up' } },
  exits: [{ rect: [380, 527, 200, 13], to: 'hub', at: 'west' }],
  hotspots: [
    {
      id: 'great', x: 485, y: 100, ix: 560, iy: 355, r: 62, label: 'Study the great portrait',
      async act() {
        await say(byMem(
          ['*A woman in a violet gown, a crown of thorns and roses in her hair. The plaque is scratched away.', 'Her eyes… they\'re the same colour as mine.'],
          ['*The woman in the portrait seems to look straight at Evelyn.', 'I remember sitting for this painting. I made the painter start over eleven times.'],
          ['"Evelyn, Lady of the Violet Castle." The plaque is clear now.', 'It was never scratched. I just couldn\'t bear to read my own name.'],
          ['That was me. Proud, greedy, envious… and so very alone.']));
      }
    },
    {
      id: 'orb', x: 485, y: 238, ix: 410, iy: 355, r: 62, label: 'Touch the crystal orb',
      async act() {
        if (!F('portraits.orb')) {
          setF('portraits.orb');
          await say('*The orb flickers. Shapes swirl inside it — a ballroom, a crown, a rose.');
          await flashback('Memory — The Coronation', [
            'Candles. Hundreds of them. A crowd of faces, all turned toward me.',
            'A crown is lowered onto my head. It is heavier than I expected.',
            '"Long live Lady Evelyn," they say. I smile. I do not thank them.',
            'Even then, I thought the world owed me this.'
          ]);
          await say('A coronation… mine? No. That can\'t be right.');
        } else await say('*The orb is quiet now. Only a faint violet glow remains.');
      }
    },
    {
      id: 'left', x: 230, y: 175, ix: 230, iy: 360, r: 70, label: 'Look at the portraits',
      async act() { await say(byMem('Ladies of the castle, one after another. Every one of them is dressed in violet.', 'My mother. My grandmother. They ruled kindly. I did not.', 'They would have been ashamed of me. But maybe not anymore.')); }
    },
    {
      id: 'right', x: 745, y: 175, ix: 745, iy: 360, r: 70, label: 'Look at the portraits',
      async act() { await say(byMem('This one is smiling. The paint around her mouth has been touched up many times.', 'That\'s my sister, Lilian. I was jealous of her smile. I remember that now.', 'Lilian… I hope you forgave me.')); }
    }
  ],
  async enter() {
    if (!F('portraits.intro')) { setF('portraits.intro'); await say('So many portraits… all of them women in violet.'); }
  }
});

defineRoom({
  id: 'stairs', name: 'The Spiral Staircase', img: 'stairs',
  walk: [[372, 350], [600, 350], [642, 385], [625, 540], [340, 540], [330, 390]],
  spawns: { default: { x: 480, y: 512, dir: 'up' }, south: { x: 480, y: 512, dir: 'up' } },
  exits: [{ rect: [380, 527, 200, 13], to: 'hub', at: 'east' }],
  hotspots: [
    {
      id: 'sphere', x: 475, y: 140, ix: 485, iy: 365, r: 62, label: 'Gaze at the armillary sphere',
      async act() { await say(byMem('A golden sphere of rings, frozen mid-turn. The stars inside have stopped moving.', 'My father\'s armillary. He said it showed the path of every star. I broke it the night he died.', 'When the curse breaks, I think it will turn again.')); }
    },
    {
      id: 'diary', x: 352, y: 398, ix: 375, iy: 420, r: 60, label: 'Pick up the torn diary',
      async act() {
        if (!F('stairs.diary')) {
          setF('stairs.diary');
          gain('diary2', 'Torn Diary Page', '📖');
          await flashback('Memory — The Diary of the Lady', [
            '"Day 1,001 of my reign. They call me the Violet Queen behind my back."',
            '"I have shut the doors to the gardens and the forge. I don\'t need anyone."',
            '"The witch at the gate asked for a single rose. I set the hounds on her."',
            '"She laughed. She said: then keep everything, my lady — forever."'
          ]);
          await say('A witch… a curse… and it was my fault.');
        } else await say('*Only torn binding remains on the step.');
      }
    },
    {
      id: 'up', x: 640, y: 290, ix: 615, iy: 375, r: 55, label: 'Look up the stairs',
      async act() { await say('The stairs curl up into darkness. The upper floors have collapsed — there\'s no way up.'); }
    }
  ],
  async enter() {
    if (!F('stairs.intro')) { setF('stairs.intro'); await say('A hidden staircase… I used to run up these steps as a little girl. How do I know that?'); }
  }
});

// ═════════════════════════════════════════════════════════════
//  ROOM 1 · PRIDE — THE HALL OF VANITY
// ═════════════════════════════════════════════════════════════
const PRIDE_STATUES = [
  { id: 'A', x: 232, y: 526, opts: { crown: true, rose: null, dir: 'down' }, desc: 'A stone queen with a crown upon her head. Her hands are empty. She faces the hall.' },
  { id: 'B', x: 480, y: 412, opts: { crown: true, rose: 'right', dir: 'up' }, desc: 'A stone queen, crowned, a rose in her hand — but she has turned her back on the hall.' },
  { id: 'C', x: 728, y: 526, opts: { crown: true, rose: 'right', dir: 'down' }, desc: 'A stone queen, crowned, holding a rose close. She faces the hall, as if waiting for others to kneel.' }
];
const PRIDE_SEQ = ['☾', '❦', '♛'];

// the eastern banner (painted into the room art) and the portrait hidden behind it
const BANNER = { x: 803, y: 0, w: 80, h: 254 };
G.bannerT = null;
function drawBrickWall(c, x, y, w, h) {
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
  c.fillStyle = '#1a1029'; c.fillRect(x, y, w, h);
  for (let row = 0, yy = y; yy < y + h; row++, yy += 10) {
    for (let xx = x - (row % 2 ? 9 : 0); xx < x + w; xx += 18) {
      const n = ((xx * 7 + yy * 13) % 9) / 9;
      c.fillStyle = `rgb(${46 + n * 10},${30 + n * 6},${74 + n * 12})`;
      c.fillRect(xx + 1, yy + 1, 16, 8);
      c.fillStyle = 'rgba(120,90,170,0.35)'; c.fillRect(xx + 1, yy + 1, 16, 1);
    }
  }
  const sh = c.createLinearGradient(0, y, 0, y + h);
  sh.addColorStop(0, 'rgba(10,4,20,0.55)'); sh.addColorStop(1, 'rgba(10,4,20,0.25)');
  c.fillStyle = sh; c.fillRect(x, y, w, h);
  c.restore();
}
function drawPrideBanner(c, t) {
  if (!F('pride.banner')) return;                      // untouched: the painted banner is all you see
  const k = G.bannerT == null ? 1 : Math.min(1, (G.t - G.bannerT) / 0.9);
  const e = 1 - Math.pow(1 - k, 3);
  const bg = G.imgs.pride, fr = G.imgs.portraitFrame;
  drawBrickWall(c, BANNER.x, BANNER.y, BANNER.w, BANNER.h);
  if (fr && fr.complete) {
    c.save(); c.imageSmoothingEnabled = false; c.globalAlpha = e;
    c.drawImage(fr, Math.round(BANNER.x + BANNER.w / 2 - fr.width / 2), 44);
    c.restore();
    if (F('pride.portrait') || k < 1) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(843, 120, 4, 843, 120, 70);
      g.addColorStop(0, `rgba(220,170,255,${0.18 + 0.08 * Math.sin(t * 2)})`); g.addColorStop(1, 'rgba(160,80,255,0)');
      c.fillStyle = g; c.fillRect(773, 50, 140, 140); c.restore();
    }
  }
  // the banner itself, gathered to the right like a pulled curtain
  if (bg && bg.complete) {
    const sx = bg.naturalWidth / 960, sy = bg.naturalHeight / 540;
    const wNow = BANNER.w * (1 - 0.72 * e);
    const xNow = BANNER.x + BANNER.w - wNow + 14 * e;
    c.save(); c.imageSmoothingEnabled = false;
    c.drawImage(bg, BANNER.x * sx, BANNER.y * sy, BANNER.w * sx, BANNER.h * sy, xNow, BANNER.y, wNow, BANNER.h - 18 * e);
    // folds
    c.fillStyle = 'rgba(10,4,20,0.35)';
    for (let i = 1; i < 4; i++) c.fillRect(Math.round(xNow + wNow * i / 4), BANNER.y, 2, BANNER.h - 18 * e);
    // gold tie-back
    if (e > 0.6) { c.fillStyle = '#e3bd63'; c.fillRect(Math.round(xNow - 2), 150, Math.round(wNow + 4), 4); c.fillStyle = '#9c7430'; c.fillRect(Math.round(xNow - 2), 153, Math.round(wNow + 4), 1); }
    c.restore();
  }
}

defineRoom({
  id: 'pride', name: 'Pride — The Hall of Vanity', img: 'pride',
  walk: [
    [[395, 250], [575, 250], [590, 330], [660, 345], [690, 400], [860, 470], [870, 540], [95, 540], [105, 470], [275, 400], [305, 345], [380, 330]],
    [[660, 338], [905, 338], [905, 470], [660, 470]],          // floor below the eastern banner
    [[55, 338], [300, 338], [300, 470], [55, 470]]             // floor below the western banner
  ],
  block: [
    [212, 290, 92, 118], [666, 290, 92, 118],                  // angel pedestals
    [812, 300, 76, 82], [66, 300, 86, 82],                     // rose urns
    [300, 330, 50, 66], [612, 330, 50, 66],                    // potted roses on posts
    ...PRIDE_STATUES.map(s => [s.x - 30, s.y - 30, 60, 30])
  ],
  spawns: { default: { x: 480, y: 515, dir: 'up' } },
  exits: [BACK_TO_HUB('pride')],
  props() {
    return PRIDE_STATUES.map(s => ({ y: s.y, draw: c => drawStatue(c, s.x, s.y, s.opts, F('pride.statue') && s.id === 'C') }));
  },
  draw(c, t) {
    // the royal portrait, hidden behind the eastern banner until it is pulled aside
    drawPrideBanner(c, t);
    // the vanity glass (western window)
    if (F('pride.statue')) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const a = 0.45 + 0.25 * Math.sin(t * 3);
      const g = c.createRadialGradient(300, 120, 6, 300, 120, 90);
      g.addColorStop(0, `rgba(230,180,255,${a})`); g.addColorStop(1, 'rgba(160,80,255,0)');
      c.fillStyle = g; c.fillRect(200, 20, 200, 200);
      c.restore();
    }
  },
  hotspots: [
    {
      id: 'banner', x: BANNER.x + BANNER.w / 2, y: 150, ix: 846, iy: 405, ixs: [[780, 420]], r: 70,
      label: 'Pull the banner aside', show: () => !F('pride.banner'),
      async act() {
        await say('*One royal banner hangs a little crooked, as if something behind it pushes it away from the wall.');
        SFX.door(); setF('pride.banner'); G.bannerT = G.t;
        await sleep(1100);
        await say('*Evelyn draws the heavy banner aside. Behind it, a gilded portrait has been hidden against the stone.', 'Wait… Is that woman… me?');
      }
    },
    {
      id: 'portrait', x: BANNER.x + BANNER.w / 2, y: 120, ix: 846, iy: 405, ixs: [[780, 420]], r: 70,
      label: 'Examine the portrait', show: () => F('pride.banner'),
      async act() {
        setF('pride.portrait');
        await say('*A queen in violet stares out of the gilded frame. A golden crown rests on her head, a purple rose is held close to her heart, and she gazes straight at the viewer — as though everyone should kneel.',
          'She looks so proud. And she has… my face.');
      }
    },
    ...PRIDE_STATUES.map(s => ({
      id: 'statue' + s.id, x: s.x, y: s.y - 110,
      ix: s.id === 'B' ? s.x : s.x + 52, iy: s.id === 'B' ? s.y + 32 : s.y - 6,
      ixs: s.id === 'B' ? [] : [[s.x - 52, s.y - 6]], r: 52,
      label: 'Examine the statue', show: () => !F('pride.statue'),
      async act() {
        await say('*' + s.desc);
        const pick = await choose('Press the rune on this statue\'s pedestal?', [{ label: 'Press the rune', value: true }, { label: 'Leave it', value: false }]);
        if (!pick) return;
        if (s.id === 'C') {
          setF('pride.statue'); SFX.right(); flashScreen('#d6a4ff');
          await say('*The statue\'s eyes flicker with violet light. Across the hall, the tall glass of the western window begins to glow.', 'It matches the portrait… The mirror is calling to me.');
        } else {
          SFX.wrong();
          await say('*The rune grinds but stays cold.', F('pride.portrait')
            ? 'Wrong one. The portrait showed a crown, a rose… and a queen who faces those who kneel.'
            : 'Nothing. Maybe a portrait of the queen is hidden somewhere in this hall.');
        }
      }
    })),
    {
      id: 'mirror', x: 300, y: 112, ix: 388, iy: 320, r: 62, label: 'Look into the vanity glass',
      async act() {
        if (!F('pride.statue')) { await say('Just dark glass. My reflection is too faint to see.'); return; }
        setF('pride.mirror');
        await panel({
          title: 'The Vanity Glass', cls: 'mirror',
          build(body) {
            body.innerHTML = '<p class="p-text">In the glowing glass, three symbols appear as if carved into the throne behind you:</p>' +
              // DOM order is the true order; the CSS mirror flip shows it reversed (♛ ❦ ☾)
              '<div class="mirror-glass"><span>☾</span><span>❦</span><span>♛</span></div>' +
              '<p class="p-text dim">Mirrors show the world… backwards.</p>';
          }
        });
        await say('A crown, a rose, a moon. The throne must use these symbols somehow.');
      }
    },
    {
      id: 'throne', x: 485, y: 210, ix: 485, iy: 268, r: 58, label: 'Inspect the throne',
      async act() {
        if (!F('pride.statue')) { await say('*The throne\'s armrests are carved with symbols, but they won\'t move.', 'Something in this room has to wake up first.'); return; }
        if (!F('pride.mirror')) { await say('Five symbols on the armrests. Which ones do I press? The glowing glass might show me.'); return; }
        const ok = await panel({
          title: 'The Throne Mechanism',
          build(body, close) {
            body.innerHTML = '<p class="p-text">Press three symbols in the correct order.</p>';
            const slots = document.createElement('div'); slots.className = 'slots'; body.appendChild(slots);
            const row = document.createElement('div'); row.className = 'p-row glyphs'; body.appendChild(row);
            const h = document.createElement('p'); h.className = 'p-hint'; body.appendChild(h);
            let seq = [];
            const draw = () => { slots.innerHTML = [0, 1, 2].map(i => `<span class="slot">${seq[i] || ''}</span>`).join(''); };
            draw();
            ['♛', '✦', '❦', '⚜', '☾'].forEach(gl => row.appendChild(btn(gl, () => {
              seq.push(gl); draw();
              if (seq.length === 3) {
                if (seq.join() === PRIDE_SEQ.join()) { SFX.right(); hint(h, 'The throne shudders…', true); setTimeout(() => close(true), 700); }
                else {
                  SFX.wrong();
                  hint(h, seq.join(' ') === '♛ ❦ ☾' ? 'Exactly as the mirror showed — and wrong. Mirrors show things backwards…' : 'The symbols sink back into the stone. Try again — remember the glass.');
                  seq = []; setTimeout(draw, 500);
                }
              }
            }, 'glyph')));
          }
        });
        if (!ok) return;
        flashScreen('#e7c4ff');
        await say('*The throne splits open with a sigh of violet light. A seal rises from the velvet seat.');
        await completeRoom('pride', 'Memory — The Throne', [
          'The hall is full of people. They bow as I pass. I do not look at them.',
          'I climb the steps and sit. The crown is cold. The throne is colder.',
          '"Everyone here exists to admire me," I tell my reflection.',
          '"I remember this throne… I used to sit here."'
        ]);
      }
    }
  ],
  triggers: [],
  async enter() {
    if (!F('pride.intro')) {
      setF('pride.intro');
      await say('This room looks familiar… Have I been here before?', '*Three stone statues of the same crowned woman stand in the hall. Royal banners hang from the walls — one of them slightly crooked — and an empty throne waits at the top of the stairs.');
    }
  }
});

// ═════════════════════════════════════════════════════════════
//  ROOM 2 · GREED — THE GILDED LIBRARY
// ═════════════════════════════════════════════════════════════
defineRoom({
  id: 'greed', name: 'Greed — The Gilded Library', img: 'greed', mote: '255,215,140',
  walk: [[150, 240], [225, 290], [300, 290], [390, 342], [570, 342], [645, 290], [720, 290], [800, 240], [880, 300], [900, 470], [870, 540], [90, 540], [60, 470], [80, 300]],
  block: [[18, 252, 128, 128], [85, 380, 118, 86], [738, 195, 124, 92], [752, 305, 96, 125], [640, 440, 96, 75], [228, 445, 104, 70], [174, 482, 40, 58], [338, 482, 40, 58], [584, 482, 40, 58], [744, 482, 46, 58]],
  spawns: { default: { x: 480, y: 515, dir: 'up' } },
  exits: [BACK_TO_HUB('greed')],
  draw(c, t) {
    if (F('greed.open')) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(800, 350, 4, 800, 350, 80);
      g.addColorStop(0, 'rgba(255,220,140,0.6)'); g.addColorStop(1, 'rgba(255,220,140,0)');
      c.fillStyle = g; c.fillRect(700, 250, 200, 200); c.restore();
    }
  },
  hotspots: [
    {
      id: 'shelf', x: 132, y: 150, ix: 172, iy: 278, r: 60, label: 'Search the bookshelf', show: () => !F('greed.key'),
      async act() {
        const ok = await panel({
          title: 'The Gilded Bookshelf', cls: 'books',
          build(body, close) {
            body.innerHTML = '<p class="p-text">Dusty ledgers and gilded tomes. One spine catches your eye.</p>';
            const shelf = document.createElement('div'); shelf.className = 'shelf'; body.appendChild(shelf);
            const h = document.createElement('p'); h.className = 'p-hint'; body.appendChild(h);
            const cols = ['#4a2a6e', '#6e3b2a', '#2e3f6b', '#5a2448', '#3d5a3a', '#7a5a22', '#38245c', '#5c3a6e', '#2a2a44', '#6a2a3a'];
            const titles = ['Accounts I', 'Taxes', 'Debts Owed', 'Rents', 'Tithes', 'Rose', 'Jewels', 'Accounts II', 'Gold', 'Ledger'];
            let state = 0; // 0 = upside down, 1 = upright, 2 = opened
            cols.forEach((col, i) => {
              const b = document.createElement('div');
              b.className = 'book' + (i === 5 ? ' special flipped' : '');
              b.style.background = col; b.style.height = (130 + (i * 37) % 40) + 'px';
              b.innerHTML = i === 5 ? '<span class="sym">❦</span><span class="t">Lady E.</span>' : `<span class="t">${titles[i]}</span>`;
              b.addEventListener('click', () => {
                SFX.click();
                if (i !== 5) { hint(h, `"${titles[i]}" — columns of numbers. Gold, gold and more gold.`, false); return; }
                if (state === 0) { state = 1; b.classList.remove('flipped'); hint(h, 'You turn the book the right way up. It sits loosely… as if it wants to be pushed in.', true); }
                else if (state === 1) {
                  state = 2; b.classList.add('pushed'); SFX.right();
                  hint(h, 'Click! Behind the shelf, a hidden compartment slides open.', true);
                  const comp = document.createElement('div'); comp.className = 'compartment';
                  comp.innerHTML = '<button class="btn gold">🗝 Take the golden key</button>';
                  comp.querySelector('button').onclick = () => { SFX.click(); close(true); };
                  body.appendChild(comp);
                }
              });
              shelf.appendChild(b);
            });
          }
        });
        if (!ok) return;
        setF('greed.key');
        gain('goldkey', 'Ancient Golden Key', '🗝');
        await flashback('Memory — The Locked Away', [
          'Chests of gold. Rooms of it. I counted every coin myself.',
          'A servant asks for bread for her children. I lock the cellar.',
          '"What is mine stays mine," I say, and turn the key.',
          '"I remember… I used to keep everything valuable locked away."'
        ]);
        await say('There must be a lock somewhere in this room that this key fits.');
      }
    },
    {
      id: 'shelfR', x: 830, y: 140, ix: 706, iy: 306, r: 62, label: 'Browse the shelves',
      async act() { await say('*Every book on this shelf is a ledger: debts, rents, taxes. Thousands of names, all owing her something.'); }
    },
    {
      id: 'cabinet', x: 800, y: 345, ix: 722, iy: 385, r: 62, label: () => F('greed.key') ? 'Unlock the cabinet' : 'Inspect the locked cabinet',
      show: () => !hasSeal('greed'),
      async act() {
        if (!hasItem('goldkey')) { await say('*A heavy cabinet of violet wood and gold. Its keyhole is shaped like an ornate golden key.', 'Locked tight. The key must be hidden somewhere nearby.'); return; }
        SFX.door();
        lose('goldkey'); setF('greed.open');
        await say('*The golden key turns with a heavy clunk. The cabinet doors swing open.',
          '*Inside: an old diary bound in violet leather, and a strange golden mechanism humming with magic.');
        gain('component', 'Magical Mechanism Component', '⚙');
        await say({ who: 'Diary', text: '"I have hidden the key inside my favourite book so no one else may have it. Not even my sister. Not even my own heart."' },
          'My favourite book… "Lady E." That was my diary all along.');
        await completeRoom('greed', 'Memory — The Treasury', [
          'Gold spills across the floor. I wade through it like water.',
          'Outside, the village is starving. I hear them at the gates.',
          'I close the shutters so I cannot hear them anymore.',
          'All this treasure, and I could not buy a single friend.'
        ]);
      }
    },
    {
      id: 'chest', x: 480, y: 250, ix: 480, iy: 362, r: 58, label: 'Look at the treasure',
      async act() { await say(byMem('So much gold… but it feels cold, like it was never meant to be touched.', 'All this gold, and none of it ever made me happy.', 'Gold. It was never what I was missing.')); }
    }
  ],
  triggers: [
    { id: 'symbol', x: 172, y: 285, r: 80, run: async () => { await say('This symbol… Why do I recognize it?', '*One book on the shelf bears a violet rose on its spine — and it has been shelved upside down.'); } }
  ],
  async enter() {
    if (!F('greed.intro')) { setF('greed.intro'); await say('These books… I feel like I\'ve read them before.', '*Gold lies everywhere, heaped against chests and shelves.'); }
  }
});

// ═════════════════════════════════════════════════════════════
//  ROOM 3 · ENVY — THE GALLERY OF REFLECTIONS
// ═════════════════════════════════════════════════════════════
const ENVY_MIRRORS = [
  { id: 'B', opts: { flip: true } },              // rose on the wrong side
  { id: 'D', opts: {}, truth: true },
  { id: 'A', opts: { eye: 'red' } },              // red eyes
  { id: 'C', opts: { crown: true } }              // wears a crown
];
defineRoom({
  id: 'envy', name: 'Envy — The Gallery of Reflections', img: 'envy',
  walk: [[250, 338], [710, 338], [770, 390], [800, 470], [770, 540], [190, 540], [165, 470], [195, 390]],
  block: [[258, 395, 50, 45], [660, 385, 52, 50], [745, 372, 120, 170]],
  spawns: { default: { x: 480, y: 515, dir: 'up' } },
  exits: [BACK_TO_HUB('envy')],
  draw(c, t) {
    if (F('envy.done')) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(485, 190, 6, 485, 190, 140);
      g.addColorStop(0, 'rgba(255,230,255,0.35)'); g.addColorStop(1, 'rgba(255,230,255,0)');
      c.fillStyle = g; c.fillRect(340, 40, 300, 300); c.restore();
    }
  },
  hotspots: [
    {
      id: 'letter', x: 140, y: 440, ix: 205, iy: 470, r: 62, label: 'Read the letter in the frame',
      async act() {
        setF('envy.letter');
        await say({ who: 'Letter', text: '"Turn every glass until each reflection stands upright. Only then will the false faces show themselves."' },
          { who: 'Letter', text: '"In the true reflection, the rose in my hair sits on the right. My eyes are violet, never red. And I wear no crown — only the proud one does."' },
          'Written in my own hand… to myself?');
      }
    },
    {
      id: 'mirror', x: 485, y: 170, ix: 485, iy: 355, r: 62, label: 'Approach the great mirror', show: () => !hasSeal('envy'),
      async act() {
        const ok = await panel({
          title: 'The Mirrors of Envy', cls: 'mirrors',
          build(body, close) {
            const intro = document.createElement('p'); intro.className = 'p-text';
            intro.textContent = 'Click a mirror to rotate it. Set every reflection upright.'; body.appendChild(intro);
            const row = document.createElement('div'); row.className = 'mirror-row'; body.appendChild(row);
            const sym = document.createElement('div'); sym.className = 'envy-symbol'; sym.textContent = '✧'; body.appendChild(sym);
            const h = document.createElement('p'); h.className = 'p-hint'; body.appendChild(h);
            const start = [1, 2, 3, 1];
            let rot = start.slice(), phase = 'rotate';
            const frames = ENVY_MIRRORS.map((m, i) => {
              const f = document.createElement('div'); f.className = 'mframe';
              const cvs = evelynCanvas('down', 0, m.opts);
              const img = document.createElement('canvas'); img.width = cvs.width; img.height = cvs.height;
              img.getContext('2d').drawImage(cvs, 0, 0);
              f.appendChild(img);
              f.addEventListener('click', () => {
                SFX.click();
                if (phase === 'rotate') {
                  rot[i] = (rot[i] + 1) % 4; paint();
                  if (rot.every(r => r === 0)) {
                    phase = 'choose'; SFX.right(); sym.classList.add('show');
                    intro.textContent = 'A hidden violet symbol shimmers between the glass. Now — which reflection is the real you?';
                    hint(h, 'All reflections stand upright. Choose the true one.', true);
                  }
                } else {
                  if (m.truth) { SFX.right(); f.classList.add('chosen'); hint(h, 'The glass sighs, and the false reflections crack away.', true); setTimeout(() => close(true), 900); }
                  else {
                    SFX.wrong();
                    hint(h, 'The false reflection laughs. The mirrors twist out of place again!', false);
                    phase = 'rotate'; rot = start.slice(); sym.classList.remove('show');
                    intro.textContent = 'Click a mirror to rotate it. Set every reflection upright.';
                    setTimeout(paint, 300);
                  }
                }
              });
              row.appendChild(f);
              return f;
            });
            function paint() { frames.forEach((f, i) => { f.querySelector('canvas').style.transform = `rotate(${rot[i] * 90}deg)`; }); }
            paint();
          }
        });
        if (!ok) return;
        setF('envy.done'); flashScreen('#ffffff');
        await say('*The illusion shatters. Every mirror now shows the same quiet girl with violet eyes.', 'That one is me. Only me.');
        await completeRoom('envy', 'Memory — The Other Girl', [
          'My sister Lilian laughs in the garden. Everyone loves her laugh.',
          'I stand at the window and compare: her hair, her smile, her friends.',
          'I order every mirror in the castle to show only me.',
          'I wanted to be the only one worth looking at.'
        ]);
      }
    }
  ],
  triggers: [
    { id: 'wrong', x: 485, y: 365, r: 75, run: async () => { await say('That reflection… It doesn\'t look right.', '*In the great mirror, a pale copy of Evelyn moves a moment too late.'); } }
  ],
  async enter() {
    if (!F('envy.intro')) { setF('envy.intro'); await say('Why are there so many reflections of me?'); }
  }
});

// ═════════════════════════════════════════════════════════════
//  ROOM 4 · GLUTTONY — THE ENDLESS BANQUET
// ═════════════════════════════════════════════════════════════
const DISHES = [
  { id: 'bread', name: 'Black Bread', icon: '🍞' },
  { id: 'wine', name: 'Violet Wine', icon: '🍷' },
  { id: 'roast', name: 'Roast of the Hunt', icon: '🍖' },
  { id: 'soup', name: 'Soup of Violet Roots', icon: '🍲' },
  { id: 'cake', name: 'Rose Cake', icon: '🎂' },
  { id: 'fish', name: 'Fish of the Moat', icon: '🐟' }
];
const FEAST = ['bread', 'soup', 'fish', 'roast', 'cake'];
const FEAST_HINT = {
  bread: 'The menu says to begin with what is broken before every meal.',
  soup: 'The bowl of violet roots must come before anything that swam or ran.',
  fish: 'What swims is served before what runs.',
  roast: 'The roast comes after the fish, but before the crown of the feast.',
  cake: 'The crown of the feast is always served last.'
};
defineRoom({
  id: 'gluttony', name: 'Gluttony — The Endless Banquet', img: 'gluttony',
  walk: [[105, 250], [172, 250], [176, 408], [790, 408], [795, 250], [860, 250], [885, 445], [885, 540], [75, 540], [75, 445]],
  block: [[60, 442, 186, 98], [712, 442, 180, 98]],
  spawns: { default: { x: 480, y: 515, dir: 'up' } },
  exits: [BACK_TO_HUB('gluttony')],
  draw(c, t) {
    if (F('gluttony.done')) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(485, 360, 6, 485, 360, 110);
      g.addColorStop(0, 'rgba(240,170,255,0.6)'); g.addColorStop(1, 'rgba(240,170,255,0)');
      c.fillStyle = g; c.fillRect(360, 250, 250, 220); c.restore();
    }
  },
  hotspots: [
    {
      id: 'menu', x: 160, y: 178, ix: 140, iy: 262, r: 60, label: 'Read the old menu',
      async act() {
        setF('gluttony.menu');
        await panel({
          title: 'The Feast of the Lady', cls: 'menu',
          build(body) {
            body.innerHTML = `<div class="parchment">
              <p><em>Five courses. Never fewer, never more.</em></p>
              <p>❧ Begin with what is broken before every meal.</p>
              <p>❧ The bowl of violet roots comes before anything that swam or ran.</p>
              <p>❧ What swims is served before what runs.</p>
              <p>❧ The crown of the feast is always served last.</p>
              <p>❧ Wine is poured only for guests who leave — and no one leaves.</p>
              <p class="sig">— E.</p></div>`;
          }
        });
      }
    },
    {
      id: 'table', x: 485, y: 300, ix: 485, iy: 420, r: 62, label: 'Set the banquet table', show: () => !hasSeal('gluttony'),
      async act() {
        if (!F('gluttony.menu')) await say('Five empty golden plates sit at the head of the table, marked I to V. There must be a correct order… maybe written somewhere.');
        const ok = await panel({
          title: 'Arrange the Feast', cls: 'feast',
          build(body, close) {
            body.innerHTML = '<p class="p-text">Place a dish on each plate, from course I to V. Click a plate to clear it.</p>';
            const plates = document.createElement('div'); plates.className = 'plates'; body.appendChild(plates);
            const dishes = document.createElement('div'); dishes.className = 'p-row dishes'; body.appendChild(dishes);
            const h = document.createElement('p'); h.className = 'p-hint'; body.appendChild(h);
            const row = document.createElement('div'); row.className = 'p-row'; body.appendChild(row);
            let set = [null, null, null, null, null];
            const draw = () => {
              plates.innerHTML = '';
              set.forEach((d, i) => {
                const p = document.createElement('div'); p.className = 'plate' + (d ? ' full' : '');
                const dish = DISHES.find(x => x.id === d);
                p.innerHTML = `<b>${['I', 'II', 'III', 'IV', 'V'][i]}</b><span>${dish ? dish.icon : ''}</span><small>${dish ? dish.name : 'empty'}</small>`;
                p.onclick = () => { SFX.click(); set[i] = null; draw(); };
                plates.appendChild(p);
              });
              dishes.querySelectorAll('button').forEach(b => { b.disabled = set.includes(b.dataset.id); });
            };
            DISHES.forEach(d => {
              const b = btn(`${d.icon} ${d.name}`, () => { const i = set.indexOf(null); if (i >= 0) { set[i] = d.id; draw(); } }, 'dish');
              b.dataset.id = d.id; dishes.appendChild(b);
            });
            row.appendChild(btn('Serve the feast', () => {
              if (set.includes(null)) { hint(h, 'Every plate must hold a dish before the feast can be served.', false); return; }
              const wrong = set.findIndex((d, i) => d !== FEAST[i]);
              if (wrong < 0) { SFX.right(); hint(h, 'The plates sink into the table with a satisfied click!', true); setTimeout(() => close(true), 800); return; }
              SFX.wrong();
              const d = set[wrong];
              hint(h, d === 'wine' ? 'The wine spills across the cloth. "Wine is only for guests who leave…"' : `Course ${['I', 'II', 'III', 'IV', 'V'][wrong]} feels wrong. ${FEAST_HINT[FEAST[wrong]]}`, false);
            }, 'gold'));
            draw();
          }
        });
        if (!ok) return;
        setF('gluttony.done'); flashScreen('#f0b8ff');
        await say('*With a low rumble, a hidden compartment opens beneath the table. A magical symbol of violet fire floats up from inside.');
        await completeRoom('gluttony', 'Memory — The Endless Banquet', [
          'Music, laughter, a hundred guests. The feast has lasted seven days.',
          '"More," I say. "Bring more." The servants are exhausted.',
          'No one is allowed to leave my table. No one is allowed to leave me.',
          'I filled every chair so I would never notice how empty I was.'
        ]);
      }
    }
  ],
  triggers: [
    { id: 'hand', x: 140, y: 265, r: 75, run: async () => { await say('This handwriting… I think I recognize it.'); } }
  ],
  async enter() {
    if (!F('gluttony.intro')) { setF('gluttony.intro'); await say('A banquet… But why does it feel like nobody has left this place?', '*The food has not rotted. The candles have not burned down. Time itself seems to be waiting at the table.'); }
  }
});

// ═════════════════════════════════════════════════════════════
//  ROOM 5 · LUST — THE VIOLET CONSERVATORY
// ═════════════════════════════════════════════════════════════
const FLOWERS = [
  { id: 'white', name: 'white rose', rose: 4, color: '#f3efff', x: 152, y: 236, ix: 192, iy: 318 },
  { id: 'crimson', name: 'red rose', rose: 2, color: '#ff3d5e', x: 612, y: 228, ix: 628, iy: 292 },
  { id: 'pink', name: 'pink rose', rose: 3, color: '#ffa8dc', x: 362, y: 228, ix: 322, iy: 295 },
  { id: 'gold', name: 'yellow rose', rose: 1, color: '#ffd45a', x: 395, y: 468, ix: 450, iy: 490 },
  { id: 'blue', name: 'blue rose', rose: 0, color: '#5ab8ff', x: 582, y: 468, ix: 518, iy: 490 }
];
const LUST_SEQ = ['white', 'crimson', 'gold', 'blue'];
let lustProgress = [];
defineRoom({
  id: 'lust', name: 'Lust — The Violet Conservatory', img: 'lust',
  walk: [[140, 302], [330, 265], [640, 265], [820, 300], [880, 360], [860, 470], [615, 470], [600, 540], [365, 540], [345, 470], [115, 470], [95, 372]],
  block: [[372, 262, 226, 128], [148, 358, 166, 112], [645, 355, 162, 105], [815, 350, 95, 130], [660, 222, 200, 86], [200, 220, 125, 72], [352, 448, 80, 92], [540, 448, 80, 92]],
  spawns: { default: { x: 485, y: 518, dir: 'up' } },
  exits: [BACK_TO_HUB('lust')],
  draw(c, t) {
    FLOWERS.forEach(f => drawRose(c, f.x, f.y, f.rose, t, lustProgress.includes(f.id) || F('lust.vines')));
    // vines over the fountain statue until released
    if (!F('lust.vines')) {
      c.save(); c.strokeStyle = '#1e3a24'; c.lineWidth = 4;
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.moveTo(450 + i * 14, 260);
        for (let y = 255; y > 150; y -= 12) c.lineTo(450 + i * 14 + Math.sin(y * 0.15 + i) * 10, y);
        c.stroke();
      }
      c.strokeStyle = '#3f7a46'; c.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.moveTo(450 + i * 14, 260);
        for (let y = 255; y > 150; y -= 12) c.lineTo(450 + i * 14 + Math.sin(y * 0.15 + i) * 10, y);
        c.stroke();
      }
      c.restore();
    } else {
      c.save(); c.globalCompositeOperation = 'lighter';
      const a = F('lust.done') ? 0.8 : 0.45 + 0.2 * Math.sin(t * 3);
      const g = c.createRadialGradient(462, 160, 4, 462, 160, 70);
      g.addColorStop(0, `rgba(220,120,255,${a})`); g.addColorStop(1, 'rgba(220,120,255,0)');
      c.fillStyle = g; c.fillRect(380, 80, 170, 170); c.restore();
      drawBloom(c, 462, 160, '#b14cff', t, true);
    }
  },
  hotspots: [
    ...FLOWERS.map(f => ({
      id: 'f_' + f.id, x: f.x, y: f.y, ix: f.ix, iy: f.iy, r: 50, hidden: true, label: `Touch the ${f.name}`,
      show: () => !F('lust.vines'),
      async act() {
        if (lustProgress.includes(f.id)) { await say('*This flower is already glowing.'); return; }
        const next = LUST_SEQ[lustProgress.length];
        if (f.id === next) {
          lustProgress.push(f.id); SFX.right();
          if (lustProgress.length === LUST_SEQ.length) {
            setF('lust.vines'); flashScreen('#d58bff');
            await say('*All four blossoms blaze at once. The vines coiled around the fountain statue shiver… and release their hold.', 'There\'s a rose in the statue\'s hands. Several, actually…');
          } else await say(`*The ${f.name} opens and glows.`);
        } else {
          SFX.wrong(); lustProgress = [];
          await say('*The blossoms dim all at once. Petals fall like ash.', 'Wrong order… The fountain\'s inscription might tell me the right one.');
        }
      }
    })),
    {
      id: 'fountain', x: 485, y: 300, ix: 485, iy: 410, r: 58, label: () => F('lust.vines') ? 'Reach for the rose' : 'Read the fountain inscription',
      show: () => !hasSeal('lust'),
      async act() {
        if (!F('lust.vines')) {
          setF('lust.inscr');
          await say('*Vines coil tightly around the statue\'s hands, hiding something purple. An inscription circles the basin:',
            { who: 'Inscription', text: '"When the moon rises, blood is spilled. The sun forgives. The sea forgets."' },
            'Moon, blood, sun, sea… The glowing flowers in this garden have those colours.');
          return;
        }
        const ok = await panel({
          title: 'Three Roses', cls: 'roses',
          build(body, close) {
            body.innerHTML = '<p class="p-text">Three purple roses rest in the statue\'s hands. Only one is real.</p>';
            const row = document.createElement('div'); row.className = 'rose-row'; body.appendChild(row);
            const h = document.createElement('p'); h.className = 'p-hint'; body.appendChild(h);
            [
              { t: 'A flawless rose that glows from within. Its stem is perfectly smooth.', ok: false, cls: 'r1' },
              { t: 'A small, ordinary rose. Its stem is covered in sharp thorns.', ok: true, cls: 'r2' },
              { t: 'A heavy, perfumed rose. Its petals are already blackening at the edges.', ok: false, cls: 'r3' }
            ].forEach(r => {
              const card = document.createElement('button'); card.className = 'rose-card ' + r.cls;
              card.innerHTML = `<span class="rose-ico">🌹</span><span>${r.t}</span>`;
              card.onclick = () => {
                if (r.ok) { SFX.right(); hint(h, 'The thorns prick your finger — and the rose blooms with light.', true); setTimeout(() => close(true), 900); }
                else {
                  SFX.wrong(); hint(h, 'The false rose crumbles to ash. The vines snap shut — the flower sequence must be repeated.', false);
                  setTimeout(() => close('reset'), 1500);
                }
              };
              row.appendChild(card);
            });
          }
        });
        if (ok === 'reset') { setF('lust.vines', false); lustProgress = []; await say('*The vines curl back around the statue. The glowing flowers fade.', 'A rose that only looks perfect… is not real. The vanity mirror said something about that.'); return; }
        if (!ok) return;
        setF('lust.done'); flashScreen('#ffd0ff');
        await say('*The real purple rose releases a wave of soft magical light. Every flower in the conservatory opens at once.');
        await completeRoom('lust', 'Memory — The Garden', [
          'I am small, kneeling in the soil beside my mother. We are planting roses.',
          '"Love is like a rose," she says. "If it has no thorns, it isn\'t real."',
          'Years later I fill this garden with suitors and flattery. None of it has thorns.',
          'I wanted to be adored. I forgot how to love.'
        ]);
      }
    },
    {
      id: 'vanity', x: 72, y: 232, ix: 132, iy: 346, r: 50, label: 'Look into the vanity mirror',
      async act() {
        setF('lust.mirror');
        await say('*Words are written across the glass in faded rouge:',
          { who: 'Mirror', text: '"Lies bloom without thorns. A love that is real always pricks."' });
      }
    }
  ],
  triggers: [
    { id: 'glow', rect: [140, 280, 560, 230], cond: () => F('lust.intro'), run: async () => { await sleep(1200); await say('I remember… There was always a purple rose in this garden.', '*Five strange blossoms glow among the roses: white as the moon, red as blood, gold as the sun, blue as the sea… and one pale pink.'); } }
  ],
  async enter() {
    lustProgress = [];
    if (!F('lust.intro')) { setF('lust.intro'); await say('These flowers… They are beautiful. Especially the purple roses.'); }
  }
});

// ═════════════════════════════════════════════════════════════
//  ROOM 6 · WRATH — THE CRIMSON FORGE
// ═════════════════════════════════════════════════════════════
const CHANNELS = [
  { id: 'right', name: 'eastern brazier', x: 815, y: 300, ix: 735, iy: 455 },
  { id: 'left', name: 'western brazier', x: 150, y: 300, ix: 232, iy: 445 },
  { id: 'heart', name: 'great furnace', x: 480, y: 160, ix: 480, iy: 275 }
];
const WRATH_SEQ = ['right', 'left', 'heart'];
const WRATH_LEVELS = [3, 1, 4];
let wrathProgress = [];
defineRoom({
  id: 'wrath', name: 'Wrath — The Crimson Forge', img: 'wrath', mote: '255,140,110', dark: 0.6,
  walk: [[330, 258], [630, 258], [700, 330], [760, 455], [790, 540], [170, 540], [200, 455], [260, 330]],
  block: [[210, 280, 100, 112], [640, 280, 96, 92], [328, 300, 28, 76], [652, 385, 80, 50], [304, 482, 46, 58], [606, 482, 44, 58]],
  spawns: { default: { x: 480, y: 515, dir: 'up' } },
  exits: [BACK_TO_HUB('wrath')],
  props() {
    return [{ y: 470, draw: c => {
      c.fillStyle = '#2b2233'; c.fillRect(226, 430, 50, 40);
      c.fillStyle = '#5d5068'; c.fillRect(229, 433, 44, 34);
      c.fillStyle = '#ff6a4a'; [[236, 440], [252, 440], [244, 452], [260, 452]].forEach(([x, y]) => c.fillRect(x, y, 6, 3));
    } }];
  },
  draw(c, t) {
    const all = F('wrath.done');
    CHANNELS.forEach(ch => {
      if (!(all || wrathProgress.includes(ch.id) || F('wrath.channels'))) return;
      c.save(); c.globalCompositeOperation = 'lighter';
      const a = 0.6 + 0.25 * Math.sin(t * 5 + ch.x);
      const g = c.createRadialGradient(ch.x, ch.y, 4, ch.x, ch.y, 70);
      g.addColorStop(0, `rgba(220,160,255,${a})`); g.addColorStop(1, 'rgba(160,80,255,0)');
      c.fillStyle = g; c.fillRect(ch.x - 80, ch.y - 80, 160, 160); c.restore();
    });
    if (F('wrath.channels')) {
      // energy lines flowing toward the engine circle
      c.save(); c.globalCompositeOperation = 'lighter'; c.lineWidth = 3;
      CHANNELS.forEach((ch, i) => {
        c.strokeStyle = `rgba(200,140,255,${0.35 + 0.25 * Math.sin(t * 6 + i)})`;
        c.setLineDash([10, 10]); c.lineDashOffset = -t * 40;
        c.beginPath(); c.moveTo(ch.x, ch.y + 20); c.lineTo(480, 345); c.stroke();
      });
      c.restore();
    }
    if (all) {
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(480, 345, 6, 480, 345, 130);
      g.addColorStop(0, 'rgba(230,180,255,0.7)'); g.addColorStop(1, 'rgba(160,80,255,0)');
      c.fillStyle = g; c.fillRect(340, 240, 280, 210); c.restore();
    }
  },
  hotspots: [
    {
      id: 'tablet', x: 251, y: 425, ix: 251, iy: 485, r: 55, label: 'Read the scorched tablet',
      async act() {
        setF('wrath.tablet');
        await say({ who: 'Tablet', text: '"To wake the forge, kindle the channels as anger is born: first the cold spark of the east, then the hot word of the west, and last the heart that burns them all."' },
          { who: 'Tablet', text: '"Then measure the flow: Ember three. Ash one. Blaze four. Too much, and the forge devours itself."' });
      }
    },
    ...CHANNELS.map(ch => ({
      id: 'ch_' + ch.id, x: ch.x, y: ch.y, ix: ch.ix, iy: ch.iy, r: 62, label: `Kindle the ${ch.name}`,
      show: () => !F('wrath.channels'),
      async act() {
        if (wrathProgress.includes(ch.id)) { await say('*It already burns with violet light.'); return; }
        if (ch.id === WRATH_SEQ[wrathProgress.length]) {
          wrathProgress.push(ch.id); SFX.right();
          if (wrathProgress.length === 3) {
            setF('wrath.channels'); flashScreen('#c890ff');
            await say('*All three channels roar to life. Violet energy streams toward the broken engine in the centre of the forge.', 'Now the engine itself — I have to set the flow.');
          } else await say(`*The ${ch.name} flares violet.`);
        } else {
          SFX.wrong(); wrathProgress = [];
          await say('*The flames gutter and die back to sullen red. The mechanism resets.', F('wrath.tablet') ? 'Wrong order. East, then west, then the heart.' : 'There must be an order. Something in this room might explain it.');
        }
      }
    })),
    {
      id: 'engine', x: 480, y: 330, ix: 480, iy: 400, r: 60, label: 'Adjust the arcane engine', show: () => !hasSeal('wrath'),
      async act() {
        if (!F('wrath.channels')) { await say('*Cracked runes circle the floor around a dead mechanism. Three empty channels lead into it.', 'The channels need power before this will do anything.'); return; }
        const ok = await panel({
          title: 'The Arcane Engine', cls: 'engine',
          build(body, close) {
            body.innerHTML = '<p class="p-text">Set the flow of each channel, then ignite the furnace.</p>';
            const row = document.createElement('div'); row.className = 'gauges'; body.appendChild(row);
            const h = document.createElement('p'); h.className = 'p-hint'; body.appendChild(h);
            const act = document.createElement('div'); act.className = 'p-row'; body.appendChild(act);
            let lv = [0, 0, 0];
            const names = ['Ember', 'Ash', 'Blaze'];
            const draw = () => {
              row.innerHTML = '';
              names.forEach((n, i) => {
                const g = document.createElement('div'); g.className = 'gauge';
                g.innerHTML = `<b>${n}</b><div class="bars">${[5, 4, 3, 2, 1].map(k => `<i class="${k <= lv[i] ? 'on' : ''}"></i>`).join('')}</div><span>${lv[i]}</span>`;
                const ctrl = document.createElement('div'); ctrl.className = 'ctrl';
                ctrl.appendChild(btn('▲', () => { lv[i] = Math.min(5, lv[i] + 1); draw(); }));
                ctrl.appendChild(btn('▼', () => { lv[i] = Math.max(0, lv[i] - 1); draw(); }));
                g.appendChild(ctrl); row.appendChild(g);
              });
            };
            act.appendChild(btn('Ignite the furnace', () => {
              if (lv.join() === WRATH_LEVELS.join()) { SFX.right(); hint(h, 'The engine hums. Energy flows evenly through every channel.', true); setTimeout(() => close(true), 900); }
              else {
                SFX.wrong();
                const over = lv.some((v, i) => v > WRATH_LEVELS[i]);
                hint(h, over ? 'Too much! The furnace coughs violently and the dials snap back.' : 'Too weak — the flame sputters and the dials snap back.', false);
                lv = [0, 0, 0]; setTimeout(draw, 300);
              }
            }, 'gold'));
            draw();
          }
        });
        if (!ok) return;
        setF('wrath.done'); flashScreen('#ffffff');
        await say('*The forge breathes in — and the castle\'s magical energy rushes back through the walls like a heartbeat.');
        await completeRoom('wrath', 'Memory — The Night of Fury', [
          'A woman at the gate, wrapped in grey, asks me for a single rose.',
          'I refuse. She asks again. I scream at her until the windows shake.',
          'My rage pours into the forge. The castle\'s magic twists and burns violet.',
          'The magic became unstable that night. Because of me.'
        ]);
      }
    }
  ],
  triggers: [
    { id: 'machine', x: 480, y: 360, r: 85, run: async () => { await say('I remember this machine… It was used to control the castle\'s magic.'); } }
  ],
  async enter() {
    wrathProgress = F('wrath.channels') ? WRATH_SEQ.slice() : [];
    if (!F('wrath.intro')) { setF('wrath.intro'); await say('What happened here? Everything looks destroyed.', '*Three braziers burn a sullen red: one to the west, one to the east, and the great furnace at the heart of the forge.'); }
  }
});

// ═════════════════════════════════════════════════════════════
//  ROOM 7 · SLOTH — THE SLEEPING SANCTUARY
// ═════════════════════════════════════════════════════════════
const PARTS = { gear: 'Brass Gear', pendulum: 'Silver Pendulum', hand: 'Clock Hand' };
const PART_ORDER = ['gear', 'pendulum', 'hand'];
let slothBloom = 0;
G.slothDoneT = null;

/** What the room's clock shows right now. */
function slothClock() {
  if (F('sloth.done')) {
    if (G.slothDoneT == null) G.slothDoneT = G.t;
    const total = 7 * 60 + 15 + (G.t - G.slothDoneT) * 2; // time moves again (2 min per second)
    return { hr: Math.floor(total / 60) % 12 || 12, mn: total % 60, minute: true };
  }
  if (F('sloth.placed')) return { hr: G.state.flags['sloth.hr'] || 12, mn: G.state.flags['sloth.mn'] || 0, minute: true };
  return { hr: 12, mn: 0, minute: false }; // the minute hand is missing
}
defineRoom({
  id: 'sloth', name: 'Sloth — The Sleeping Sanctuary', img: 'sloth',
  walk: [[205, 300], [620, 300], [650, 352], [880, 412], [892, 470], [820, 540], [140, 540], [55, 470], [75, 390], [200, 345]],
  block: [[70, 335, 226, 135], [612, 240, 280, 152], [598, 436, 92, 38], [678, 452, 74, 73], [855, 340, 75, 95]],
  spawns: { default: { x: 485, y: 508, dir: 'up' } },
  exits: [BACK_TO_HUB('sloth')],
  update(dt) { if (F('sloth.done') && slothBloom < 1) slothBloom = Math.min(1, slothBloom + dt / 3); },
  draw(c, t) {
    // the great clock (painted over the background so it matches the puzzle)
    drawPixelClock(c, 351, 122, 2, slothClock());
    if (F('sloth.done')) {
      // sleeping plants bloom
      [[40, 470], [80, 500], [905, 455], [930, 500], [30, 380], [880, 520], [610, 520], [240, 520]].forEach(([x, y], i) => {
        const k = Math.max(0, Math.min(1, slothBloom * 1.5 - i * 0.06));
        if (k > 0) drawBloom(c, x, y, ['#c77dff', '#ff9ed8', '#ffd45a'][i % 3], t, k > 0.9);
      });
    }
  },
  hotspots: [
    {
      id: 'diary', x: 632, y: 400, ix: 560, iy: 455, r: 60, label: 'Read the open diary',
      async act() {
        setF('sloth.diary');
        await say({ who: 'Diary', text: '"The great clock has stopped. I pulled out its heart, its weight and its hand and hid them about the room. Let time wait for me."' },
          { who: 'Diary', text: '"If anyone wishes to wake it: first the heart that turns, then the weight that keeps the rhythm, and only then may a hand move."' });
      }
    },
    {
      id: 'frame', x: 712, y: 478, ix: 640, iy: 505, r: 55, label: 'Look at the fallen portrait',
      async act() {
        setF('sloth.time');
        await say('*A portrait of a sleeping girl in violet, the paint cracked. Words are scratched into the frame:',
          { who: 'Frame', text: '"At a quarter past seven, I closed my eyes and let the world go on without me."' });
      }
    },
    {
      id: 'books', x: 585, y: 160, ix: 580, iy: 318, r: 58, label: 'Search the bookshelf', show: () => !hasItem('gear') && !F('sloth.placed'),
      async act() { await say('*Behind a row of unread books, something glints.'); gain('gear', PARTS.gear, '⚙'); await say('A brass gear… the heart of a clock.'); }
    },
    {
      id: 'bed', x: 775, y: 270, ix: 745, iy: 412, ixs: [[600, 340]], r: 70, label: 'Check the bed', show: () => !hasItem('hand') && !F('sloth.placed'),
      async act() { await say('*A white cat sleeps on the pillow and does not stir. Beneath the blanket, something long and thin…'); gain('hand', PARTS.hand, '➶'); await say('The clock\'s missing hand. Sorry, kitty.'); }
    },
    {
      id: 'hourglass', x: 130, y: 240, ix: 238, iy: 318, r: 60, label: 'Examine the hourglass', show: () => !hasItem('pendulum') && !F('sloth.placed'),
      async act() { await say('*The sand in the great hourglass has stopped mid-fall. Tangled in its brass frame hangs a silver weight.'); gain('pendulum', PARTS.pendulum, '⊚'); await say('A pendulum. This must belong to the big clock.'); }
    },
    {
      id: 'clock', x: 350, y: 125, ix: 350, iy: 316, r: 62, label: 'Examine the stopped clock', show: () => !hasSeal('sloth'),
      async act() {
        const have = PART_ORDER.filter(hasItem);
        if (!F('sloth.placed') && have.length < 3) {
          await say(`*The great clock is missing its parts. ${have.length ? `You carry ${have.length} of 3.` : 'Its heart, its weight and one of its hands are gone.'}`,
            have.length ? 'I still need to find the rest of the pieces in this room.' : 'Someone took this clock apart on purpose. The pieces must be hidden here somewhere.');
          return;
        }
        const ok = await panel({
          title: 'The Great Clock', cls: 'clock',
          build(body, close) {
            const h = document.createElement('p'); h.className = 'p-hint';
            const step1 = () => {
              body.innerHTML = '<p class="p-text">Place the components into the clock in the correct order.</p>';
              const slots = document.createElement('div'); slots.className = 'slots'; body.appendChild(slots);
              const row = document.createElement('div'); row.className = 'p-row'; body.appendChild(row);
              body.appendChild(h);
              let placed = [];
              const draw = () => {
                slots.innerHTML = [0, 1, 2].map(i => `<span class="slot wide">${placed[i] ? PARTS[placed[i]] : ''}</span>`).join('');
                row.querySelectorAll('button').forEach(b => { b.disabled = placed.includes(b.dataset.id); });
              };
              ['hand', 'gear', 'pendulum'].forEach(id => {
                const b = btn(PARTS[id], () => {
                  placed.push(id); draw();
                  const k = placed.length - 1;
                  if (placed[k] !== PART_ORDER[k]) {
                    SFX.wrong();
                    hint(h, k === 0 ? 'It won\'t fit. The heart that turns must go in first.' : 'The pieces jam and pop back out. Remember the diary\'s order.', false);
                    placed = []; setTimeout(draw, 500);
                  } else if (placed.length === 3) { SFX.right(); setF('sloth.placed'); PART_ORDER.forEach(lose); setTimeout(step2, 700); }
                  else SFX.click();
                });
                b.dataset.id = id; row.appendChild(b);
              });
              draw();
            };
            const step2 = () => {
              body.innerHTML = '<p class="p-text">The mechanism is whole. Set the hands to the hour the clock stopped — then wind it.</p>';
              const face = document.createElement('canvas'); face.width = 242; face.height = 242; face.className = 'clockface'; body.appendChild(face);
              const row = document.createElement('div'); row.className = 'p-row'; body.appendChild(row);
              body.appendChild(h);
              let hr = G.state.flags['sloth.hr'] || 12, mn = G.state.flags['sloth.mn'] || 0;
              const draw = () => {
                const g = face.getContext('2d');
                g.clearRect(0, 0, 242, 242);
                drawPixelClock(g, 121, 121, 2, { hr, mn, minute: true });
                setF('sloth.hr', hr); setF('sloth.mn', mn);
              };
              row.appendChild(btn('Hour +1', () => { hr = hr % 12 + 1; draw(); }));
              row.appendChild(btn('Minutes +15', () => { mn = (mn + 15) % 60; draw(); }));
              row.appendChild(btn('Wind the clock', () => {
                if (hr === 7 && mn === 15) { SFX.right(); hint(h, 'Tick… tock… The pendulum swings. Time moves again.', true); setTimeout(() => close(true), 1000); }
                else { SFX.wrong(); hint(h, F('sloth.time') ? 'The clock shudders and stops. That isn\'t the hour she fell asleep.' : 'The clock shudders and stops. When did it stop? Something in this room may say.', false); }
              }, 'gold'));
              draw();
            };
            if (F('sloth.placed')) step2(); else step1();
          }
        });
        if (!ok) return;
        setF('sloth.done'); slothBloom = 0; flashScreen('#ffe9b0');
        await say('*The great clock begins to tick. Across the room, the sleeping plants stir — and burst into bloom.');
        await sleep(1600);
        await completeRoom('sloth', 'Memory — The Long Sleep', [
          'The castle is crumbling. The servants beg me to act, to fix what I broke.',
          'I am so tired. Of the guilt. Of the whispers. Of myself.',
          'I stop the clock, lie down, and decide to let the world go on without me.',
          'I abandoned this sanctuary — and everyone in it — because waking up was too hard.'
        ]);
      }
    }
  ],
  triggers: [
    { id: 'clock', x: 350, y: 320, r: 75, run: async () => { await say('Time has stopped… How long has this place been asleep?'); } }
  ],
  async enter() {
    if (!F('sloth.intro')) { setF('sloth.intro'); await say('Why is everything so quiet here?', '*A great clock looms over the room, its hands frozen. Even the cat on the bed does not breathe.'); }
  }
});

// ═════════════════════════════════════════════════════════════
//  FINAL CHAPTER — THE CURSED CHAPEL
// ═════════════════════════════════════════════════════════════
G.ending = null;
defineRoom({
  id: 'chapel', name: 'The Cursed Chapel', img: 'chapel',
  walk: [[285, 336], [680, 336], [690, 386], [588, 386], [602, 540], [378, 540], [392, 386], [275, 386]],
  spawns: { default: { x: 485, y: 512, dir: 'up' } },
  exits: [{ rect: [380, 527, 200, 13], to: 'hub', at: 'center', cond: () => !G.ending }],
  draw(c, t) {
    const e = G.ending;
    if (!e) return;
    const k = Math.min(1, (G.t - e.t0) / 3);
    SINS.forEach((s, i) => {
      const a = i * Math.PI * 2 / 7 + G.t * 1.2;
      const rad = 150 * (1 - k * (e.merge ? 1 : 0.3));
      const x = 480 + Math.cos(a) * rad, y = 250 + Math.sin(a) * rad * 0.45;
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(x, y, 2, x, y, 26);
      g.addColorStop(0, 'rgba(255,230,170,0.95)'); g.addColorStop(1, 'rgba(190,90,255,0)');
      c.fillStyle = g; c.fillRect(x - 30, y - 30, 60, 60); c.restore();
      c.fillStyle = '#2a1040'; c.font = '18px serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(s.glyph, x, y + 1);
    });
    if (e.burst) {
      const b = Math.min(1, (G.t - e.burst) / 2.5);
      c.save(); c.globalCompositeOperation = 'lighter';
      const g = c.createRadialGradient(480, 260, 4, 480, 260, 40 + b * 600);
      g.addColorStop(0, `rgba(255,245,230,${1 - b * 0.6})`); g.addColorStop(1, 'rgba(220,170,255,0)');
      c.fillStyle = g; c.fillRect(0, 0, W, H); c.restore();
    }
  },
  hotspots: [
    {
      id: 'altar', x: 480, y: 300, ix: 480, iy: 372, r: 62, label: 'Place the seven seals on the altar', show: () => !G.ending,
      async act() {
        const go_on = await choose('Place all seven Cursed Seals into the altar?', [{ label: 'Place the seals', value: true }, { label: 'Not yet', value: false }]);
        if (!go_on) return;
        await finale();
      }
    }
  ],
  async enter() {
    if (!F('chapel.intro')) {
      setF('chapel.intro');
      await walkTo(485, 430);
      await say('I remember this place… I remember everything now.');
      await flashback('Memory — The Truth', [
        'This chapel. My chapel. I was crowned here, and I was cursed here.',
        'I am Evelyn, last Lady of the Violet Castle. This was my home.',
        'The witch at the gate gave me one last chance: a single rose, freely given. I refused.',
        '"Then keep everything you love, forever," she said, "and forget why it was never enough."',
        'Pride. Greed. Envy. Gluttony. Lust. Wrath. Sloth. Seven rooms… seven pieces of who I chose to be.',
        'The curse did not trap me here. I trapped myself — and forgot, so I would never have to face it.'
      ]);
      await say('No more forgetting. The altar is waiting.');
    }
  }
});

async function finale() {
  const p = G.player;
  await walkTo(480, 372);
  p.dir = 'up';
  await say('*Evelyn raises the seven Cursed Seals. They slip from her hands and circle the altar.');
  G.ending = { t0: G.t, merge: false };
  SFX.seal();
  await sleep(2600);
  await say('These were the worst parts of me. But they are still mine. I won\'t lock them away again.');
  G.ending.merge = true; G.ending.t0 = G.t;
  await sleep(2400);
  SFX.seal(); flashScreen('#ffffff');
  G.ending.burst = G.t;
  await say('*The seals sink into the altar one by one. The violet magic in the air begins to thin… then disappear.');
  $('cv').classList.add('restored');
  await sleep(1500);
  await say('*The curse is broken.', '*Colour seeps back into the stone. Candles burn gold instead of violet. Far above, the castle stretches like something waking from a long, long dream.',
    '*In the Grand Hall, the great purple rose blooms again.');
  await say('I cannot change my past, but I can choose what happens next.');
  await sleep(600);
  showVictory();
}
