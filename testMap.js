// Тимчасова геометрія лише для перевірки фізики. pos — центр, size — ширина/висота/глибина.
const box = (pos, size, color) => ({ pos, size, color });
export default {
  spawn: { pos: [0, 0.1, 12], yaw: 0 },
  textures: {},  // { crate: 'assets/textures/crate.webp' } → box.texture: 'crate'
  models: [],    // { url: 'assets/models/crate.glb', pos: [0,0,0], rotY: 0, scale: 1 }
  objects: [{ type: 'container', pos: [8, 0, 5], rotY: -Math.PI / 2, color: '#7a442d' }],
  boxes: [
    box([0, -0.5, 0], [40, 1, 40], 0x8d8a7e),
    box([0, 1.5, -20], [40, 3, 1], 0x6f7c85), box([0, 1.5, 20], [40, 3, 1], 0x6f7c85),
    box([-20, 1.5, 0], [1, 3, 40], 0x6f7c85), box([20, 1.5, 0], [1, 3, 40], 0x6f7c85),
    // ящики: 0.8 м — застрибнути, 2.2 м — перешкода
    box([4, 0.4, 2], [2, 0.8, 2], 0xc98b3c), box([7, 1.1, -3], [2, 2.2, 2], 0xa0522d),
    // сходи по 0.3 м і платформа
    ...[1, 2, 3, 4, 5].map(i => box([-6, i * 0.15, 4 - i], [3, i * 0.3, 1], 0x5f8f7a)),
    box([-6, 0.75, -4], [3, 1.5, 6], 0x4f7f6a),
    // низька балка: прохід 1.5 м, гравець 1.75 м не пройде
    box([0, 1.75, -8], [6, 0.5, 1], 0xb04040)
  ]
};
