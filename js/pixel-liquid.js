/*
  Pixel liquid background: a plain-JS port of the PixelLiquidBg React
  component (Navier-Stokes fluid, Bayer dithering, pixelation, film grain,
  auto-demo that gives way to the cursor). Needs window.THREE (js/three.min.js).

  Usage: <div data-pixel-liquid></div> inside a position:relative parent.
  Optional attributes: data-palette="#fff,#ceebff,..." data-bg="#ffffff" data-pixel-size="18"
*/
(function () {
  'use strict';
  var THREE = window.THREE;
  if (!THREE) return;

  var face_vert = [
    'attribute vec3 position;uniform vec2 px;uniform vec2 boundarySpace;varying vec2 uv;precision highp float;',
    'void main(){vec3 pos=position;vec2 scale=1.0-boundarySpace*2.0;pos.xy=pos.xy*scale;uv=vec2(0.5)+pos.xy*0.5;gl_Position=vec4(pos,1.0);}'
  ].join('\n');

  var mouse_vert = [
    'precision highp float;attribute vec3 position;attribute vec2 uv;uniform vec2 center;uniform vec2 scale;uniform vec2 px;varying vec2 vUv;',
    'void main(){vec2 pos=position.xy*scale*2.0*px+center;vUv=uv;gl_Position=vec4(pos,0.0,1.0);}'
  ].join('\n');

  var advection_frag = [
    'precision highp float;uniform sampler2D velocity;uniform float dt;uniform vec2 fboSize;uniform vec2 px;varying vec2 uv;',
    'void main(){vec2 ratio=max(fboSize.x,fboSize.y)/fboSize;vec2 vel=texture2D(velocity,uv).xy;',
    'vec2 uv2=uv-vel*dt*ratio;gl_FragColor=vec4(texture2D(velocity,uv2).xy,0.0,0.0);}'
  ].join('\n');

  var color_frag = [
    'precision highp float;uniform sampler2D velocity;uniform sampler2D palette;uniform sampler2D uBayer;',
    'uniform vec4 bgColor;uniform float uTime;uniform vec2 uRes;uniform float uPixelSize;uniform float uGain;varying vec2 uv;',
    'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
    'float noise(vec2 p){vec2 i=floor(p);vec2 f=fract(p);vec2 u=f*f*(3.0-2.0*f);',
    ' return mix(mix(hash(i),hash(i+vec2(1.0,0.0)),u.x),mix(hash(i+vec2(0.0,1.0)),hash(i+vec2(1.0,1.0)),u.x),u.y);}',
    'void main(){vec2 pixGrid=uRes/uPixelSize;vec2 pixUV=(floor(uv*pixGrid)+0.5)/pixGrid;',
    ' vec2 vel=texture2D(velocity,pixUV).xy;float len=clamp(length(vel)*uGain,0.0,1.0);',
    ' vec2 bayerUV=(mod(floor(gl_FragCoord.xy),4.0)+0.5)/4.0;float dither=texture2D(uBayer,bayerUV).r-0.5;',
    ' float noiseVal=noise(uv*6.0+uTime*0.15)*0.06-0.03;',
    ' float t=clamp(len+dither*0.12+noiseVal,0.0,1.0);',
    ' vec3 fluidColor=texture2D(palette,vec2(t,0.5)).rgb;vec3 col=mix(bgColor.rgb,fluidColor,t);',
    ' float grain=hash(gl_FragCoord.xy+vec2(uTime*137.0,uTime*91.0));col+=(grain-0.5)*0.05*t;',
    ' gl_FragColor=vec4(clamp(col,0.0,1.0),mix(bgColor.a,1.0,t));}'
  ].join('\n');

  var divergence_frag = [
    'precision highp float;uniform sampler2D velocity;uniform float dt;uniform vec2 px;varying vec2 uv;',
    'void main(){float x0=texture2D(velocity,uv-vec2(px.x,0.0)).x;float x1=texture2D(velocity,uv+vec2(px.x,0.0)).x;',
    'float y0=texture2D(velocity,uv-vec2(0.0,px.y)).y;float y1=texture2D(velocity,uv+vec2(0.0,px.y)).y;',
    'gl_FragColor=vec4((x1-x0+y1-y0)/2.0/dt);}'
  ].join('\n');

  var externalForce_frag = [
    'precision highp float;uniform vec2 force;uniform vec2 center;uniform vec2 scale;uniform vec2 px;varying vec2 vUv;',
    'void main(){vec2 circle=(vUv-0.5)*2.0;float d=1.0-min(length(circle),1.0);d*=d;gl_FragColor=vec4(force*d,0.0,1.0);}'
  ].join('\n');

  var poisson_frag = [
    'precision highp float;uniform sampler2D pressure;uniform sampler2D divergence;uniform vec2 px;varying vec2 uv;',
    'void main(){float p0=texture2D(pressure,uv+vec2(px.x*2.0,0.0)).r;float p1=texture2D(pressure,uv-vec2(px.x*2.0,0.0)).r;',
    'float p2=texture2D(pressure,uv+vec2(0.0,px.y*2.0)).r;float p3=texture2D(pressure,uv-vec2(0.0,px.y*2.0)).r;',
    'gl_FragColor=vec4((p0+p1+p2+p3)/4.0-texture2D(divergence,uv).r);}'
  ].join('\n');

  var pressure_frag = [
    'precision highp float;uniform sampler2D pressure;uniform sampler2D velocity;uniform vec2 px;uniform float dt;varying vec2 uv;',
    'void main(){float p0=texture2D(pressure,uv+vec2(px.x,0.0)).r;float p1=texture2D(pressure,uv-vec2(px.x,0.0)).r;',
    'float p2=texture2D(pressure,uv+vec2(0.0,px.y)).r;float p3=texture2D(pressure,uv-vec2(0.0,px.y)).r;',
    'vec2 v=texture2D(velocity,uv).xy;v=v-vec2(p0-p1,p2-p3)*0.5*dt;gl_FragColor=vec4(v,0.0,1.0);}'
  ].join('\n');

  function paletteTexture(stops) {
    var data = new Uint8Array(stops.length * 4);
    stops.forEach(function (s, i) {
      var c = new THREE.Color(s.trim());
      data[i * 4] = Math.round(c.r * 255); data[i * 4 + 1] = Math.round(c.g * 255);
      data[i * 4 + 2] = Math.round(c.b * 255); data[i * 4 + 3] = 255;
    });
    var t = new THREE.DataTexture(data, stops.length, 1, THREE.RGBAFormat);
    t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
    return t;
  }

  function bayerTexture() {
    var raw = [0, 136, 34, 170, 204, 68, 238, 102, 51, 187, 17, 153, 255, 119, 221, 85];
    var data = new Uint8Array(64);
    raw.forEach(function (v, i) { data[i * 4] = data[i * 4 + 1] = data[i * 4 + 2] = v; data[i * 4 + 3] = 255; });
    var t = new THREE.DataTexture(data, 4, 4, THREE.RGBAFormat);
    t.magFilter = t.minFilter = THREE.NearestFilter;
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true;
    return t;
  }

  function pass(vert, frag, uniforms, extra) {
    var scene = new THREE.Scene();
    var mat = new THREE.RawShaderMaterial(Object.assign({ vertexShader: vert, fragmentShader: frag, uniforms: uniforms }, extra || {}));
    scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
    return { scene: scene, mat: mat, u: uniforms };
  }

  function start(el) {
    var phone = matchMedia('(max-width: 700px), (pointer: coarse)').matches;
    var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var opts = {
      resolution: phone ? 0.25 : 0.4,
      pixelSize: +(el.dataset.pixelSize || (phone ? 14 : 18)),
      mouseForce: 8, cursorSize: phone ? 70 : 110, dt: 0.008, poisson: phone ? 6 : 8
    };
    var stops = (el.dataset.palette || '#ffffff,#ceebff,#e6ffd9,#ffe8e2,#ffbfae').split(',');

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, premultipliedAlpha: false, powerPreference: 'low-power' });
    } catch (e) { return; }
    renderer.autoClear = false;
    renderer.setClearColor(new THREE.Color((el.dataset.bg || '#ffffff').trim()), 0);
    renderer.setPixelRatio(1);
    var canvas = renderer.domElement;
    canvas.setAttribute('aria-hidden', 'true');
    el.appendChild(canvas);

    var W = 1, H = 1;
    function measure() { var r = el.getBoundingClientRect(); W = Math.max(1, Math.floor(r.width)); H = Math.max(1, Math.floor(r.height)); }
    measure();
    renderer.setSize(W, H, false);

    var cell = new THREE.Vector2(), fboSize = new THREE.Vector2();
    function calc() { var w = Math.max(1, Math.round(opts.resolution * W)), h = Math.max(1, Math.round(opts.resolution * H)); cell.set(1 / w, 1 / h); fboSize.set(w, h); }
    calc();
    function fbo() {
      return new THREE.WebGLRenderTarget(fboSize.x, fboSize.y, {
        type: THREE.HalfFloatType, depthBuffer: false, stencilBuffer: false,
        minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter
      });
    }
    var f = { vel0: fbo(), vel1: fbo(), div: fbo(), p0: fbo(), p1: fbo() };

    var adv = pass(face_vert, advection_frag, { boundarySpace: { value: cell }, px: { value: cell }, fboSize: { value: fboSize }, velocity: { value: f.vel0.texture }, dt: { value: opts.dt } });
    var efScene = new THREE.Scene();
    var efU = { px: { value: cell }, force: { value: new THREE.Vector2() }, center: { value: new THREE.Vector2() }, scale: { value: new THREE.Vector2(opts.cursorSize, opts.cursorSize) } };
    efScene.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.RawShaderMaterial({ vertexShader: mouse_vert, fragmentShader: externalForce_frag, blending: THREE.AdditiveBlending, depthWrite: false, uniforms: efU })));
    var dv = pass(face_vert, divergence_frag, { boundarySpace: { value: cell }, velocity: { value: f.vel1.texture }, px: { value: cell }, dt: { value: opts.dt } });
    var po = pass(face_vert, poisson_frag, { boundarySpace: { value: cell }, pressure: { value: f.p0.texture }, divergence: { value: f.div.texture }, px: { value: cell } });
    var pr = pass(face_vert, pressure_frag, { boundarySpace: { value: cell }, pressure: { value: f.p0.texture }, velocity: { value: f.vel1.texture }, px: { value: cell }, dt: { value: opts.dt } });
    var palette = paletteTexture(stops), bayer = bayerTexture();
    var out = pass(face_vert, color_frag, {
      velocity: { value: f.vel0.texture }, palette: { value: palette }, uBayer: { value: bayer },
      bgColor: { value: (function () { var c = new THREE.Color((el.dataset.bg || '#ffffff').trim()); return new THREE.Vector4(c.r, c.g, c.b, 0); })() }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(W, H) },
      uPixelSize: { value: opts.pixelSize }, uGain: { value: 1.7 }, boundarySpace: { value: new THREE.Vector2() }, px: { value: new THREE.Vector2() }
    }, { transparent: true, depthWrite: false });
    var cam = new THREE.Camera();

    function draw(p, to) { renderer.setRenderTarget(to); renderer.render(p.scene || p, cam); renderer.setRenderTarget(null); }

    // pointer, with an auto-demo that drifts when nobody is moving it
    var coords = new THREE.Vector2(), old = new THREE.Vector2(), diff = new THREE.Vector2();
    var autoOn = false, last = -1e9, cur = new THREE.Vector2(), target = new THREE.Vector2(), lastT = performance.now();
    function pick() { target.set((Math.random() * 2 - 1) * 0.8, (Math.random() * 2 - 1) * 0.8); }
    pick();
    function setFrom(x, y) {
      var r = el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) return;
      last = performance.now();
      coords.set(((x - r.left) / r.width) * 2 - 1, -(((y - r.top) / r.height) * 2 - 1));
    }
    function onMove(e) { setFrom(e.clientX, e.clientY); }
    function onTouch(e) { if (e.touches.length === 1) setFrom(e.touches[0].clientX, e.touches[0].clientY); }
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('touchmove', onTouch, { passive: true });
    }
    function drive() {
      var now = performance.now();
      if (now - last < 1200) { autoOn = false; lastT = now; return; }
      autoOn = true;
      var dt = Math.min((now - lastT) / 1000, 0.05); lastT = now;
      var d = target.clone().sub(cur), dist = d.length();
      if (dist < 0.02) { pick(); return; }
      cur.addScaledVector(d.normalize(), Math.min(0.45 * dt, dist));
      coords.copy(cur);
    }

    var time = 0, clock = new THREE.Clock();
    function step(fixedDt) {
      drive();
      diff.subVectors(coords, old); old.copy(coords);
      if (autoOn) diff.multiplyScalar(2.4);
      time += fixedDt || clock.getDelta();

      draw(adv, f.vel1);
      var cs = opts.cursorSize, cx = cell.x, cy = cell.y;
      efU.force.value.set(diff.x / 2 * opts.mouseForce, diff.y / 2 * opts.mouseForce);
      efU.center.value.set(
        Math.min(Math.max(coords.x, -1 + cs * cx * 2 + cx * 2), 1 - cs * cx * 2 - cx * 2),
        Math.min(Math.max(coords.y, -1 + cs * cy * 2 + cy * 2), 1 - cs * cy * 2 - cy * 2));
      draw(efScene, f.vel1);
      draw(dv, f.div);
      var pin = f.p0, pout = f.p1;
      for (var i = 0; i < opts.poisson; i++) {
        pin = i % 2 ? f.p1 : f.p0; pout = i % 2 ? f.p0 : f.p1;
        po.u.pressure.value = pin.texture; draw(po, pout);
      }
      pr.u.pressure.value = pout.texture;
      draw(pr, f.vel0);
      out.u.uTime.value = time;
      renderer.setRenderTarget(null); renderer.clear(); renderer.render(out.scene, cam);
    }

    function resize() {
      measure(); renderer.setSize(W, H, false); calc();
      for (var k in f) f[k].setSize(fboSize.x, fboSize.y);
      out.u.uRes.value.set(W, H);
    }

    if (still) {
      // Reduced motion: let the demo stir the fluid out of sight, show one still frame.
      for (var n = 0; n < 150; n++) { lastT = performance.now() - 16; step(1 / 60); }
      el.classList.add('on');
      new ResizeObserver(function () { resize(); for (var m = 0; m < 150; m++) { lastT = performance.now() - 16; step(1 / 60); } }).observe(el);
      return;
    }

    var raf = 0, visible = true, onScreen = true;
    function loop() { raf = requestAnimationFrame(loop); step(); }
    function sync() {
      var want = visible && onScreen;
      if (want && !raf) { clock.getDelta(); lastT = performance.now(); loop(); }
      if (!want && raf) { cancelAnimationFrame(raf); raf = 0; }
    }
    new ResizeObserver(resize).observe(el);
    new IntersectionObserver(function (es) { onScreen = es[0].isIntersecting; sync(); }).observe(el);
    document.addEventListener('visibilitychange', function () { visible = !document.hidden; sync(); });
    sync();
    requestAnimationFrame(function () { el.classList.add('on'); });
  }

  document.querySelectorAll('[data-pixel-liquid]').forEach(start);
})();
