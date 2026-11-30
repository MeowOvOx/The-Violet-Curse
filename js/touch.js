// ─────────────────────────────────────────────────────────────
//  The Violet Curse — touch / mobile support
//  Virtual D-pad (drag or tap), action button, tap-to-continue,
//  fullscreen toggle and portrait/landscape layout.
// ─────────────────────────────────────────────────────────────
// phones & tablets (finger is the primary pointer); touchscreen laptops keep the keyboard layout
const IS_TOUCH = matchMedia('(pointer: coarse)').matches || new URLSearchParams(location.search).has('touch');
if (IS_TOUCH) document.body.classList.add('touch');

(function setupTouch() {
  const pad = $('pad'), knob = $('knob'), act = $('actbtn');
  let padId = null, dir = null;

  const setDir = d => {
    if (d === dir) return;
    if (dir) { G.keys[dir] = false; G.keyOrder = G.keyOrder.filter(k => k !== dir); }
    dir = d;
    if (d) { G.keys[d] = true; G.keyOrder.push(d); }
    pad.querySelectorAll('.arrow').forEach(a => a.classList.toggle('on', a.classList.contains(d)));
  };
  const track = e => {
    const r = pad.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    const max = r.width * 0.32, d = Math.hypot(dx, dy);
    const k = d > max ? max / d : 1;
    knob.style.transform = `translate(calc(-50% + ${dx * k}px), calc(-50% + ${dy * k}px))`;
    if (d < r.width * 0.12) { setDir(null); return; }        // dead zone
    setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
  };
  const release = e => {
    if (e.pointerId !== padId) return;
    padId = null; setDir(null);
    knob.style.transform = 'translate(-50%,-50%)';
  };
  pad.addEventListener('pointerdown', e => {
    e.preventDefault(); audio();
    padId = e.pointerId;
    try { pad.setPointerCapture(e.pointerId); } catch (err) { /* capture unsupported */ }
    track(e);
  });
  pad.addEventListener('pointermove', e => { if (e.pointerId === padId) track(e); });
  pad.addEventListener('pointerup', release);
  pad.addEventListener('pointercancel', release);
  pad.addEventListener('lostpointercapture', release);

  act.addEventListener('pointerdown', e => {
    e.preventDefault(); audio();
    act.classList.add('on'); onAction();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => act.addEventListener(ev, () => act.classList.remove('on')));

  // tap anywhere on the game to continue dialogue
  $('stage').addEventListener('click', e => {
    if (!G.advance) return;
    if (e.target.closest('#dialog, #flash, #panel, button')) return; // those handle themselves
    onAction();
  });

  // fullscreen (Android / desktop; iPhone Safari doesn't support it for pages)
  const fs = $('fsbtn');
  const canFs = document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen;
  if (!IS_TOUCH || !canFs) fs.style.display = 'none';
  fs.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } else {
        await (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen).call(document.documentElement);
        if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => {});
      }
    } catch (err) { /* fullscreen refused */ }
    setTimeout(fit, 300);
  });

  // stop pinch-zoom, double-tap zoom and pull-to-refresh on mobile
  document.addEventListener('gesturestart', e => e.preventDefault());
  document.addEventListener('dblclick', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || !e.target.closest('#panel')) e.preventDefault(); }, { passive: false });

  // touch wording for the help text
  if (IS_TOUCH) {
    $('controls').innerHTML = '<div>Drag the <b>pad</b> to move · tap <kbd>E</kbd> to interact</div><div>Tap the screen to continue dialogue</div><div class="dim">Glowing sparkles mark things worth examining.</div>';
    document.querySelector('#title .keys').innerHTML = 'Drag the pad to move · Tap <kbd>E</kbd> to interact · Tap to continue';
    $('flash-next').textContent = 'tap to remember…';
  }
  addEventListener('orientationchange', () => setTimeout(fit, 250));
  fit();
})();
