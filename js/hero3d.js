/*
  Hero centrepiece: a glossy, bevelled 3D letter "A" (for Anu) that floats,
  turns slowly and leans toward the pointer. Needs window.THREE
  (js/three.min.js, r149). Static single frame when reduced motion is on.
*/
(() => {
  const T = window.THREE, stage = document.getElementById('stage');
  if (!T || !stage) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (T.ColorManagement) T.ColorManagement.legacyMode = false;

  let renderer;
  try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); }
  catch (e) { return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.NoToneMapping;
  renderer.toneMappingExposure = 1;
  stage.appendChild(renderer.domElement);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(32, 1, 0.1, 50);
  cam.position.set(0, 0, 8.2);

  /* a tiny studio for reflections: soft boxes around a dark green room */
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new T.Scene();
  room.background = new T.Color('#0F2A22');
  const box = (w, h, x, y, z, c, ry = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); m.rotation.z += ry; room.add(m);
  };
  box(6, 3, 0, 6, 2, '#ffffff');
  box(3, 6, -6, 1, 3, '#fff2e6');
  box(3, 5, 6, -1, 2, '#F5D547');
  box(8, 2, 0, -5, 3, '#5EB8FF');
  box(3, 3, 0, 0, 8, '#7a9c8c');
  scene.environment = pmrem.fromScene(room, 0.04).texture;

  /* the letter */
  const s = new T.Shape();
  s.moveTo(-1.0, -1.2); s.lineTo(-0.34, 1.2); s.lineTo(0.34, 1.2); s.lineTo(1.0, -1.2);
  s.lineTo(0.56, -1.2); s.lineTo(0.42, -0.68); s.lineTo(-0.42, -0.68); s.lineTo(-0.56, -1.2); s.closePath();
  const hole = new T.Path();
  hole.moveTo(-0.27, -0.28); hole.lineTo(0.27, -0.28); hole.lineTo(0, 0.6); hole.closePath();
  s.holes.push(hole);
  const geo = new T.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.09, bevelSegments: 10, curveSegments: 8 });
  geo.center();
  const mat = new T.MeshPhysicalMaterial({ color: '#FF7A59', metalness: 0.0, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 0.55 });
  const letter = new T.Mesh(geo, mat);
  const group = new T.Group(); group.add(letter); scene.add(group);

  /* a thin chalk ring orbiting it */
  const ring = new T.Mesh(new T.TorusGeometry(1.95, 0.045, 24, 160),
    new T.MeshPhysicalMaterial({ color: '#F1F4EC', metalness: 0.2, roughness: 0.2, clearcoat: 1 }));
  ring.rotation.set(1.2, 0.3, 0); group.add(ring);
  const dot = new T.Mesh(new T.SphereGeometry(0.16, 32, 32),
    new T.MeshPhysicalMaterial({ color: '#F5D547', roughness: 0.15, clearcoat: 1 }));
  ring.add(dot);

  scene.add(new T.AmbientLight('#ffffff', 0.35));
  const key = new T.DirectionalLight('#ffffff', 1.4); key.position.set(3, 4, 5); scene.add(key);
  const rim = new T.DirectionalLight('#5EB8FF', 0.8); rim.position.set(-4, -2, -3); scene.add(rim);

  const size = () => {
    const r = stage.getBoundingClientRect();
    renderer.setSize(r.width, r.height, false);
    cam.aspect = r.width / r.height; cam.updateProjectionMatrix();
  };
  size(); addEventListener('resize', size);

  let px = 0, py = 0, vx = 0, vy = 0;
  addEventListener('pointermove', e => { px = e.clientX / innerWidth - 0.5; py = e.clientY / innerHeight - 0.5; }, { passive: true });

  let visible = true;
  new IntersectionObserver(es => { visible = es[0].isIntersecting; }).observe(stage);

  const clock = new T.Clock();
  const frame = () => {
    const t = clock.getElapsedTime();
    vx += (px - vx) * 0.06; vy += (py - vy) * 0.06;
    group.rotation.y = Math.sin(t * 0.5) * 0.45 + vx * 0.9;
    group.rotation.x = Math.sin(t * 0.37) * 0.12 + vy * 0.6;
    group.position.y = Math.sin(t * 0.9) * 0.12;
    ring.rotation.z = t * 0.6;
    dot.position.set(Math.cos(t * 1.1) * 1.95, Math.sin(t * 1.1) * 1.95, 0);
    renderer.render(scene, cam);
  };
  const loop = () => { requestAnimationFrame(loop); if (visible && !document.hidden) frame(); };

  if (still) { group.rotation.set(0.08, -0.35, 0); dot.position.set(1.95, 0, 0); renderer.render(scene, cam); }
  else loop();
  stage.classList.add('live');
})();
