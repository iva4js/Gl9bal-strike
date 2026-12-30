import { CONFIG } from '../config.js';

export class Player {
  constructor(camera, spawn) {
    this.camera = camera;
    this.spawn = spawn;
    this.position = { x: 0, y: 0, z: 0 };
    this.velocity = { x: 0, y: 0, z: 0 };
    this.respawn();
  }
  respawn() {
    const [x, y, z] = this.spawn.pos;
    Object.assign(this.position, { x, y, z });
    Object.assign(this.velocity, { x: 0, y: 0, z: 0 });
    this.yaw = this.spawn.yaw ?? 0;
    this.pitch = 0;
    this.onGround = false;
  }
  update(input, dt) {
    const c = CONFIG.player;
    const look = input.consumeLook();
    this.yaw -= look.x;
    this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch - look.y));

    const { x, y } = input.move(); // x — вправо, y — вперед
    const sin = Math.sin(this.yaw), cos = Math.cos(this.yaw);
    const k = 1 - Math.exp(-(this.onGround ? c.accel : c.airAccel) * dt);
    this.velocity.x += ((x * cos - y * sin) * c.speed - this.velocity.x) * k;
    this.velocity.z += ((-x * sin - y * cos) * c.speed - this.velocity.z) * k;

    if (input.consumeJump() && this.onGround) { this.velocity.y = c.jump; this.onGround = false; }
  }
  syncCamera() {
    if (this.position.y < -20) this.respawn();
    this.camera.position.set(this.position.x, this.position.y + CONFIG.player.eye, this.position.z);
    this.camera.rotation.set(this.pitch, this.yaw, 0);
  }
}
