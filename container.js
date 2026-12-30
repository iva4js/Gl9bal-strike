// Процедурний 20-футовий контейнер. Довжина по X, двері на +X, опора по центру знизу.
// Одна геометрія з кольорами вершин = 1 draw call, без текстур.
import * as THREE from 'three';

export const CONTAINER_SIZE = { length: 6.06, height: 2.59, width: 2.44 };
const FRAME = 0.12, DEPTH = 0.06;
const GRAPHITE = '#25292e', HAZARD = '#d4a62a';

export function createContainer(color = '#7a442d') {
  const pos = [], col = [];
  const c = new THREE.Color();
  const { length: L, height: H, width: W } = CONTAINER_SIZE;

  // a, b, c, d — проти годинникової стрілки, якщо дивитися ззовні
  function quad(a, b, d2, d, hex) {
    c.set(hex);
    for (const v of [a, b, d2, a, d2, d]) { pos.push(...v); col.push(c.r, c.g, c.b); }
  }

  function box(x, y, z, w, h, d, hex) {
    const x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2, z0 = z - d / 2, z1 = z + d / 2;
    quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], hex);
    quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], hex);
    quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], hex);
    quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], hex);
    quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], hex);
    quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], hex);
  }

  // гофрована стінка: (cx, cz) — центр, (nx, nz) — зовнішня нормаль
  function wall(cx, cz, nx, nz, len, ribs) {
    const ux = nz, uz = -nx, step = len / ribs;
    const profile = [[0, 0], [0.3, 0], [0.5, 1], [0.8, 1], [1, 0]];
    const point = (u, d, y) => [cx + ux * u - nx * d * DEPTH, y, cz + uz * u - nz * d * DEPTH];
    for (let i = 0; i < ribs; i++) {
      for (let k = 0; k < 4; k++) {
        const [t0, d0] = profile[k], [t1, d1] = profile[k + 1];
        const u0 = -len / 2 + (i + t0) * step, u1 = -len / 2 + (i + t1) * step;
        quad(point(u0, d0, FRAME), point(u1, d1, FRAME), point(u1, d1, H - FRAME), point(u0, d0, H - FRAME), color);
      }
    }
  }

  const x = L / 2 - FRAME / 2, z = W / 2 - FRAME / 2;
  wall(0, W / 2 - 0.02, 0, 1, L - 2 * FRAME, 13);
  wall(0, -W / 2 + 0.02, 0, -1, L - 2 * FRAME, 13);
  wall(-L / 2 + 0.02, 0, -1, 0, W - 2 * FRAME, 5);

  // дах
  const r = H - 0.03;
  quad([-x, r, z], [x, r, z], [x, r, -z], [-x, r, -z], color);

  // каркас: стійки та балки
  for (const sx of [-x, x]) for (const sz of [-z, z]) box(sx, H / 2, sz, FRAME, H, FRAME, GRAPHITE);
  for (const y of [FRAME / 2, H - FRAME / 2]) {
    for (const sz of [-z, z]) box(0, y, sz, L - 2 * FRAME, FRAME, FRAME, GRAPHITE);
    for (const sx of [-x, x]) box(sx, y, 0, FRAME, FRAME, W - 2 * FRAME, GRAPHITE);
  }

  // двері, щілина, запірні штанги та ручки
  const f = L / 2 - 0.06, dz = W / 2 - FRAME;
  quad([f, FRAME, dz], [f, FRAME, -dz], [f, H - FRAME, -dz], [f, H - FRAME, dz], color);
  box(f, H / 2, 0, 0.02, H - 2 * FRAME, 0.03, GRAPHITE);
  for (const rz of [-0.75, -0.3, 0.3, 0.75]) {
    box(f + 0.03, H / 2, rz, 0.04, H - 2 * FRAME, 0.04, GRAPHITE);
    box(f + 0.05, 1.1, rz + 0.1, 0.03, 0.05, 0.25, HAZARD);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
