import * as THREE from 'three';
import { OBJECTS } from '../objects/index.js';

// Будує будь-яку карту з її опису. Нові карти не потребують змін тут.
export async function buildWorld(scene, map, assets) {
  const colliders = [];
  const geo = new THREE.BoxGeometry(1, 1, 1);
  const materials = new Map();

  async function material(box) {
    const key = `${box.color}|${box.texture}`;
    if (!materials.has(key)) {
      const url = map.textures?.[box.texture];
      const tex = url ? await assets.load(url, 'texture') : null;
      if (tex) { tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; }
      materials.set(key, new THREE.MeshLambertMaterial({ color: tex ? 0xffffff : box.color ?? 0x999999, map: tex }));
    }
    return materials.get(key);
  }

  for (const box of map.boxes ?? []) {
    const [x, y, z] = box.pos, [w, h, d] = box.size;
    colliders.push({ min: { x: x - w / 2, y: y - h / 2, z: z - d / 2 }, max: { x: x + w / 2, y: y + h / 2, z: z + d / 2 } });
    if (box.hidden) continue;
    const mesh = new THREE.Mesh(geo, await material(box));
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.castShadow = mesh.receiveShadow = true;
    scene.add(mesh);
  }

  // процедурні об'єкти; rotY — лише кратний 90°, бо колізії не повертаються
  for (const o of map.objects ?? []) {
    const { create, size } = OBJECTS[o.type];
    const [x, y, z] = o.pos, rotY = o.rotY ?? 0;
    const mesh = create(o.color);
    mesh.position.set(x, y, z);
    mesh.rotation.y = rotY;
    scene.add(mesh);
    const turned = Math.abs(Math.sin(rotY)) > 0.5;
    const hx = (turned ? size.width : size.length) / 2, hz = (turned ? size.length : size.width) / 2;
    colliders.push({ min: { x: x - hx, y, z: z - hz }, max: { x: x + hx, y: y + size.height, z: z + hz } });
  }

  for (const m of map.models ?? []) {
    const gltf = await assets.load(m.url, 'model');
    if (!gltf) continue;
    const obj = gltf.scene.clone(true); // для скелетних моделей знадобиться SkeletonUtils
    obj.position.fromArray(m.pos ?? [0, 0, 0]);
    obj.rotation.y = m.rotY ?? 0;
    obj.scale.setScalar(m.scale ?? 1);
    obj.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    scene.add(obj);
  }
  return colliders;
}
