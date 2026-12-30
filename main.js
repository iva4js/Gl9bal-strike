import { createScene } from './core/scene.js';
import { AssetLoader } from './core/loader.js';
import { buildWorld } from './core/world.js';
import { Player } from './game/player.js';
import { createPhysics } from './game/physics.js';
import { createControls } from './input/controls.js';
import { createHud } from './ui/hud.js';
import { MAPS } from './maps/index.js';

async function start() {
  const hud = createHud();
  try {
    const { renderer, scene, camera, sky } = createScene(document.getElementById('game'));
    const map = MAPS[new URLSearchParams(location.search).get('map')] ?? MAPS.test;
    const assets = new AssetLoader(hud.progress);
    await assets.loadMap(map);
    const colliders = await buildWorld(scene, map, assets);
    const player = new Player(camera, map.spawn);
    const physics = createPhysics(player, colliders);
    const input = createControls();
    hud.ready(assets.errors);

    let last = performance.now();
    renderer.setAnimationLoop(now => {
      const dt = Math.min(Math.max((now - last) / 1000, 0), 0.1);
      last = now;
      player.update(input, dt);
      physics(dt);
      player.syncCamera();
      sky.position.copy(camera.position);
      renderer.render(scene, camera);
      hud.update(dt);
    });
  } catch (err) {
    console.error(err);
    hud.fail(err);
  }
}
start();
