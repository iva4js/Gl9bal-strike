import { CONFIG } from '../config.js';

export function createControls() {
  const $ = id => document.getElementById(id);
  const stick = $('stick'), knob = $('knob'), keys = new Set();
  const joy = { id: null, x: 0, y: 0, cx: 0, cy: 0 };
  const look = { id: null, x: 0, y: 0, px: 0, py: 0 };
  let jump = false;
  const R = 55;
  const capture = (el, e) => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {} };

  function drag(e) {
    let dx = e.clientX - joy.cx, dy = e.clientY - joy.cy;
    const s = Math.min(1, R / (Math.hypot(dx, dy) || 1));
    dx *= s; dy *= s;
    joy.x = dx / R; joy.y = -dy / R;
    knob.style.transform = `translate(${dx}px,${dy}px)`;
  }
  function release() {
    joy.id = null; joy.x = joy.y = 0;
    knob.style.transform = stick.style.left = stick.style.top = stick.style.bottom = '';
  }
  const bind = (el, down, move, up) => {
    el.addEventListener('pointerdown', down);
    if (move) el.addEventListener('pointermove', move);
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, up);
  };

  // джойстик з'являється під великим пальцем
  bind($('move'), e => {
    if (joy.id !== null) return;
    capture($('move'), e);
    Object.assign(joy, { id: e.pointerId, cx: e.clientX, cy: e.clientY });
    Object.assign(stick.style, { left: `${e.clientX - 60}px`, top: `${e.clientY - 60}px`, bottom: 'auto' });
  }, e => e.pointerId === joy.id && drag(e), e => e.pointerId === joy.id && release());

  bind($('look'), e => {
    if (e.pointerType === 'mouse') { $('game').requestPointerLock?.(); return; }
    if (look.id !== null) return;
    capture($('look'), e);
    Object.assign(look, { id: e.pointerId, px: e.clientX, py: e.clientY });
  }, e => {
    if (e.pointerId !== look.id) return;
    look.x += (e.clientX - look.px) * CONFIG.lookTouch;
    look.y += (e.clientY - look.py) * CONFIG.lookTouch;
    look.px = e.clientX; look.py = e.clientY;
  }, e => { if (e.pointerId === look.id) look.id = null; });

  $('jump').addEventListener('pointerdown', e => { e.preventDefault(); jump = true; });

  // клавіатура й миша для перевірки на ПК
  addEventListener('keydown', e => { keys.add(e.code); if (e.code === 'Space') jump = true; });
  addEventListener('keyup', e => keys.delete(e.code));
  addEventListener('mousemove', e => {
    if (!document.pointerLockElement) return;
    look.x += e.movementX * CONFIG.lookMouse;
    look.y += e.movementY * CONFIG.lookMouse;
  });
  const reset = () => { keys.clear(); release(); look.id = null; jump = false; };
  addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset);
  addEventListener('contextmenu', e => e.preventDefault());

  return {
    move() {
      let x = joy.x + keys.has('KeyD') - keys.has('KeyA');
      let y = joy.y + keys.has('KeyW') - keys.has('KeyS');
      const len = Math.max(1, Math.hypot(x, y));
      return { x: x / len, y: y / len };
    },
    consumeLook() { const d = { x: look.x, y: look.y }; look.x = look.y = 0; return d; },
    consumeJump() { const j = jump; jump = false; return j; }
  };
}
