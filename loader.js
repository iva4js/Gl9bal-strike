import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Завантажує зовнішні моделі й текстури. Відсутній файл не зупиняє гру.
export class AssetLoader {
  constructor(onProgress) {
    this.onProgress = onProgress;
    this.gltf = new GLTFLoader();
    this.tex = new THREE.TextureLoader();
    this.cache = new Map();
    this.errors = [];
  }
  load(url, type) {
    if (!this.cache.has(url)) {
      const loader = type === 'model' ? this.gltf : this.tex;
      this.cache.set(url, loader.loadAsync(url).catch(() => { this.errors.push(url); return null; }));
    }
    return this.cache.get(url);
  }
  async loadMap(map) {
    const list = [
      ...Object.values(map.textures ?? {}).map(url => [url, 'texture']),
      ...(map.models ?? []).map(m => [m.url, 'model'])
    ];
    let done = 0;
    this.onProgress(list.length ? 0 : 1);
    await Promise.all(list.map(async ([url, type]) => {
      await this.load(url, type);
      this.onProgress(++done / list.length, url);
    }));
  }
}
