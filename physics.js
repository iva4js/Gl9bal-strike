import { findHit } from './collision.js';
import { CONFIG } from '../config.js';

const STEP = 1 / 120;

function moveAxis(body, axis, delta, boxes) {
  if (!delta) return;
  const { position: p, velocity: v } = body;
  const { radius: r, height: h, step } = CONFIG.player;
  p[axis] += delta;
  let hit;
  while ((hit = findHit(p, r, h, boxes))) {
    if (axis === 'y') {
      if (delta < 0) { p.y = hit.max.y; body.onGround = true; } else p.y = hit.min.y - h;
      v.y = 0;
    } else {
      // автопідйом на низькі сходинки
      const rise = hit.max.y - p.y;
      if (body.onGround && rise > 0 && rise <= step && !findHit({ x: p.x, y: hit.max.y, z: p.z }, r, h, boxes)) {
        p.y = hit.max.y;
        continue;
      }
      p[axis] = delta > 0 ? hit.min[axis] - r : hit.max[axis] + r;
      v[axis] = 0;
    }
  }
}

function tick(body, boxes) {
  body.velocity.y -= CONFIG.gravity * STEP;
  moveAxis(body, 'x', body.velocity.x * STEP, boxes);
  moveAxis(body, 'z', body.velocity.z * STEP, boxes);
  body.onGround = false;
  moveAxis(body, 'y', body.velocity.y * STEP, boxes);
}

// Фіксований крок: однакова поведінка на будь-якому FPS.
export function createPhysics(body, boxes) {
  let acc = 0;
  return dt => {
    acc += Math.min(dt, 0.1);
    while (acc >= STEP) { tick(body, boxes); acc -= STEP; }
  };
}
