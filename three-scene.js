import * as THREE from 'three';

const canvas = document.querySelector('#hero3d');
const host = canvas?.parentElement;
if (canvas && host && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(0, 0, 8);

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const group = new THREE.Group();
  scene.add(group);

  const geometry = new THREE.IcosahedronGeometry(1.55, 1);
  const material = new THREE.MeshStandardMaterial({
    color: 0x61dfcf, wireframe: true, transparent: true, opacity: 0.34
  });
  const wire = new THREE.Mesh(geometry, material);
  group.add(wire);

  const inner = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.02, 2),
    new THREE.MeshBasicMaterial({ color: 0x7da5ff, wireframe: true, transparent: true, opacity: 0.15 })
  );
  group.add(inner);

  const ringMaterial = new THREE.MeshBasicMaterial({ color: 0x6ce3d2, transparent: true, opacity: 0.28 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.008, 8, 180), ringMaterial);
  ring.rotation.set(1.05, 0.2, 0.3);
  group.add(ring);

  const points = new THREE.BufferGeometry();
  const pointCount = 260;
  const coords = new Float32Array(pointCount * 3);
  for (let i = 0; i < pointCount; i++) {
    const radius = 2.1 + Math.random() * 1.1;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    coords[i*3] = radius * Math.sin(phi) * Math.cos(theta);
    coords[i*3+1] = radius * Math.sin(phi) * Math.sin(theta);
    coords[i*3+2] = radius * Math.cos(phi);
  }
  points.setAttribute('position', new THREE.BufferAttribute(coords, 3));
  const stars = new THREE.Points(points, new THREE.PointsMaterial({ color: 0x8be9df, size: 0.018, transparent: true, opacity: 0.7 }));
  group.add(stars);

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const light = new THREE.PointLight(0x6ce3d2, 18, 15);
  light.position.set(3, 3, 5);
  scene.add(light);

  let pointerX = 0, pointerY = 0, targetX = 0, targetY = 0;
  host.addEventListener('pointermove', e => {
    const r = host.getBoundingClientRect();
    targetX = ((e.clientX-r.left)/r.width - 0.5) * 0.7;
    targetY = ((e.clientY-r.top)/r.height - 0.5) * 0.5;
  });
  host.addEventListener('pointerleave', () => { targetX = 0; targetY = 0; });

  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    const t = clock.getElapsedTime();
    pointerX += (targetX-pointerX)*0.035;
    pointerY += (targetY-pointerY)*0.035;
    group.rotation.y = t*0.12 + pointerX;
    group.rotation.x = Math.sin(t*0.25)*0.12 + pointerY;
    wire.rotation.z = t*0.08;
    inner.rotation.y = -t*0.16;
    ring.rotation.z = t*0.07;
    stars.rotation.y = -t*0.025;
    renderer.render(scene, camera);
  });
}
