import * as THREE from 'three';
import { CONFIG } from '../config.js';

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, CONFIG.maxPixelRatio));
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xbfd9ee, 40, 140);

  // небо: градієнтна сфера без текстур
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(180, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: 'varying vec3 v; void main(){ v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: 'varying vec3 v; void main(){ float h=max(normalize(v).y,0.); gl_FragColor=vec4(mix(vec3(.75,.85,.93),vec3(.22,.45,.78),pow(h,.6)),1.); }'
    })
  );
  scene.add(sky);
  scene.add(new THREE.HemisphereLight(0xdcecff, 0x7a6a55, 1.6));
  const sun = new THREE.DirectionalLight(0xfff0d8, 2);
  sun.position.set(20, 35, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 90 });
  sun.shadow.bias = -0.001;
  scene.add(sun);

  const camera = new THREE.PerspectiveCamera(75, 1, 0.05, 220);
  camera.rotation.order = 'YXZ';

  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  addEventListener('resize', resize);
  resize();

  return { renderer, scene, camera, sky };
}
