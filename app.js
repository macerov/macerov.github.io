/* ============================================================================
   ROV MAN METAL SHARP — Interactive Scroll-Driven 3D Journey
   Uses Three.js (local vendor/) + GLTFLoader + OrbitControls + RoomEnvironment
   + Lenis smooth wheel scrolling (local vendor/).
   ============================================================================ */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { COMPONENT_INFO, STATUS_META, EVO_DATA } from './content.js?v=6';

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

// ---------------- DOM Refs ----------------
const introEl = document.getElementById('intro');
const introFill = document.getElementById('intro-fill');
const introStatus = document.getElementById('intro-status');
const headerEl = document.getElementById('site-header');
const stageEl = document.getElementById('stage');
const canvas = document.getElementById('rov-canvas');
const railItems = [...document.querySelectorAll('[data-rail]')];
const railProgress = document.getElementById('rail-progress');
const hudBar = document.getElementById('hud-bar');
const hudChapter = document.getElementById('hud-chapter');
const hudExplode = document.getElementById('hud-explode');
const hudScroll = document.getElementById('hud-scroll');
const chapterSections = [...document.querySelectorAll('section[data-chapter-idx]')];
const brollSectionEl = document.getElementById('broll');
const brollFlashEl = document.getElementById('broll-flash');
const brollFeatureEl = document.getElementById('broll-feature');
const brollFeatureNum = document.getElementById('broll-feature-num');
const brollFeatureTitle = document.getElementById('broll-feature-title');
const brollFeatureDesc = document.getElementById('broll-feature-desc');
const brollShotIndicators = [...document.querySelectorAll('.broll-feature__shot')];
const revealEls = [...document.querySelectorAll('[data-reveal]')];
const teamSectionEl = document.getElementById('team');
const teamTrackEl = teamSectionEl?.querySelector('.team-track');
const teamMemberEls = [...(teamSectionEl?.querySelectorAll('.team-member') || [])];
const teamDotEls = [...(teamSectionEl?.querySelectorAll('.team-dot') || [])];
const teamCounterEl = document.getElementById('team-counter');
const teamHintEl = document.getElementById('team-scroll-hint');
const calloutsLayer = document.getElementById('callouts-layer');
const calloutEls = {
  cover: document.querySelector('[data-callout="cover"]'),
  thruster: document.querySelector('[data-callout="thruster"]'),
  holder: document.querySelector('[data-callout="holder"]'),
  core: document.querySelector('[data-callout="core"]'),
  battery: document.querySelector('[data-callout="battery"]'),
  sensor: document.querySelector('[data-callout="sensor"]'),
};

// Index dialog
const indexDialog = document.getElementById('chapter-index');
const indexLinks = [...document.querySelectorAll('#index-list a')];
const previewImgs = [...document.querySelectorAll('.index__preview img')];
const previewVer = document.getElementById('preview-ver');

// Inspect controls
const inspectDock = document.getElementById('inspect-dock');
const btnEnvToggle = document.getElementById('btn-env-toggle');
const btnInspectToggle = document.getElementById('btn-inspect-toggle');
const btnHeroInspect = document.getElementById('btn-hero-inspect');
const btnLaunchInspect = document.getElementById('btn-launch-inspect');
const btnClosingInspect = document.getElementById('btn-closing-inspect');
const btnExitInspect = document.getElementById('btn-exit-inspect');
const sliderExplode = document.getElementById('slider-explode');
const sliderExplodeVal = document.getElementById('slider-explode-val');
const btnAutoRotate = document.getElementById('btn-autorotate');
const btnResetCam = document.getElementById('btn-reset-cam');
const lightButtons = [document.getElementById('btn-lights-toggle'), document.getElementById('btn-lights')].filter(Boolean);
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const partToast = document.getElementById('part-toast');
const partToastName = document.getElementById('part-toast-name');
const partInfoPanel = document.getElementById('part-info-panel');
const partInfoStatus = document.getElementById('part-info-status');
const partInfoRole = document.getElementById('part-info-role');
const partInfoMaterial = document.getElementById('part-info-material');
const partInfoRationale = document.getElementById('part-info-rationale');
const btnClosePartInfo = document.getElementById('btn-close-part-info');

// ---------------- Lenis Smooth Scroll ----------------
let lenis = null;
if (!reduceMotion && typeof window.Lenis === 'function') {
  lenis = new window.Lenis({
    duration: 0.95,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.0,
  });
  // Handle anchor links smoothly through Lenis
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (indexDialog.open) indexDialog.close();
      if (isInspecting) setInspectMode(false);
      lenis.scrollTo(target, { offset: 0, duration: 1.15 });
    });
  });
}

// ---------------- Three.js Setup ----------------
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
// Deep ocean navy far fog blending floor edges seamlessly
scene.fog = new THREE.Fog(0x060b12, 2.2, 5.4);

const camera = new THREE.PerspectiveCamera(window.innerWidth < 720 ? 44 : 38, window.innerWidth / window.innerHeight, 0.01, 20);
camera.position.set(0.96, 0.70, -0.54);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.minDistance = 0.22;
controls.maxDistance = 2.6;
controls.target.set(0.13, -0.10, 0.26);
controls.enabled = false;
controls.autoRotate = false;
controls.autoRotateSpeed = 0.85;

// Minimal Neutral Studio Environment — clean white/grey softboxes over charcoal
// so the dark-red ROV stands out crisply with natural metallic reflections (zero red wash).
function buildDarkStudioEnv(rendererRef) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x0e0f12);

  const addPanel = (w, h, color, intensity, pos, lookAt) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Broad overhead neutral softbox
  addPanel(7.5, 3.0, 0xf4f4f6, 2.9, [0.3, 4.2, 0.7], [0, 0, 0]);
  // Front-right neutral key box
  addPanel(2.8, 3.8, 0xffffff, 2.6, [4.0, 1.8, 2.8], [0, 0, 0]);
  // Front-left cool-grey fill box
  addPanel(4.0, 2.8, 0xc8ccd4, 1.7, [-3.8, 1.2, 2.9], [0, 0, 0]);
  // Rear-left crisp neutral edge strip
  addPanel(1.9, 4.0, 0xe8eaef, 2.3, [-4.0, 1.1, -2.7], [0, 0, 0]);
  // Rear-right soft silver rim strip
  addPanel(2.2, 3.2, 0xd4d6dc, 1.8, [3.6, 1.0, -3.2], [0, 0, 0]);
  // Neutral low bounce card
  addPanel(5.0, 1.8, 0x6c7078, 0.75, [0.0, -3.2, 1.5], [0, 0, 0]);

  const pmrem = new THREE.PMREMGenerator(rendererRef);
  const tex = pmrem.fromScene(envScene, 0.04).texture;
  envScene.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  pmrem.dispose();
  return tex;
}
scene.environment = buildDarkStudioEnv(renderer);

// Clean neutral studio light rig — keeps dark-red ROV colors true & sharp
const hemiLight = new THREE.HemisphereLight(0xd8dae0, 0x16161a, 0.54);
scene.add(hemiLight);

const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(1.6, 2.5, 1.8);
scene.add(keyLight);

const fillLight = new THREE.DirectionalLight(0xbcc0c8, 1.0);
fillLight.position.set(-1.8, 0.7, 1.6);
scene.add(fillLight);

const rimLight = new THREE.DirectionalLight(0xeef0f4, 1.65);
rimLight.position.set(-1.8, 1.1, -1.7);
scene.add(rimLight);

const backLight = new THREE.DirectionalLight(0xd8dce4, 1.05);
backLight.position.set(1.3, 0.9, -2.0);
scene.add(backLight);

// ---------------- AUV Lumen Lights ----------------
// Spotlights stay in the scene at zero intensity when off so toggling never
// forces a shader recompile of every model material.
const auvLights = [];
let auvLightsOn = false;
let auvLightsLevel = 0;
const lumenGlowTexture = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(225,242,255,0.9)');
  grd.addColorStop(0.5, 'rgba(160,205,255,0.22)');
  grd.addColorStop(1, 'rgba(160,205,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
})();
const lumenBeamMaterial = new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(0xdcefff) }, uOpacity: { value: 0 } },
  vertexShader: `varying float vT; varying vec3 vN; varying vec3 vV;
    void main() {
      vT = uv.y;
      vec4 mv = modelViewMatrix * vec4(position, 1.0);
      vN = normalize(normalMatrix * normal);
      vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv;
    }`,
  fragmentShader: `uniform vec3 uColor; uniform float uOpacity; varying float vT; varying vec3 vN; varying vec3 vV;
    void main() {
      float edge = pow(abs(dot(vN, vV)), 1.6);
      gl_FragColor = vec4(uColor, uOpacity * vT * vT * edge);
    }`,
  transparent: true,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});

function buildAuvLights(groups) {
  const box = new THREE.Box3();
  const size = new THREE.Vector3();
  const forwardSum = new THREE.Vector3();
  groups.forEach(({ all, lens }, node) => {
    if (!lens.length) return;
    box.makeEmpty();
    all.forEach((m) => box.expandByObject(m));
    const bodyCenter = box.getCenter(new THREE.Vector3());
    const scale = Math.max(...box.getSize(size).toArray());
    box.makeEmpty();
    lens.forEach((m) => box.expandByObject(m));
    const lensCenter = box.getCenter(new THREE.Vector3());
    const dir = lensCenter.clone().sub(bodyCenter).normalize();

    const rig = new THREE.Group();
    rig.position.copy(lensCenter).addScaledVector(dir, scale * 0.04);
    rig.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), dir);

    const reach = scale * 6;
    const spot = new THREE.SpotLight(0xe8f3ff, 0, scale * 16, Math.PI / 7, 0.6, 2);
    spot.target.position.set(0, -1, 0);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({
      map: lumenGlowTexture, color: 0xeef7ff, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    }));
    glow.scale.setScalar(scale * 1.5);
    const beamLength = scale * 7;
    const beamGeo = new THREE.CylinderGeometry(scale * 0.2, scale * 1.9, beamLength, 48, 1, true);
    beamGeo.translate(0, -beamLength / 2, 0);
    const beam = new THREE.Mesh(beamGeo, lumenBeamMaterial);
    beam.renderOrder = 20;
    glow.renderOrder = 21;
    glow.visible = beam.visible = false;
    rig.add(spot, spot.target, glow, beam);
    node.attach(rig);
    auvLights.push({ spot, glow, beam, peak: 10 * reach * reach });
    forwardSum.add(dir);
  });
  if (forwardSum.lengthSq() > 0) auvForward.copy(forwardSum).transformDirection(rovRoot.matrixWorld.clone().invert());
}

function setAuvLights(on) {
  auvLightsOn = on;
  lightButtons.forEach((b) => {
    b.classList.toggle(b.classList.contains('chip') ? 'is-active' : 'btn--lights-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
}
lightButtons.forEach((b) => b.addEventListener('click', () => setAuvLights(!auvLightsOn)));

function updateAuvLights(dt) {
  const target = auvLightsOn ? 1 : 0;
  auvLightsLevel = reduceMotion ? target : auvLightsLevel + (target - auvLightsLevel) * (1 - Math.pow(0.002, dt));
  if (Math.abs(auvLightsLevel - target) < 0.001) auvLightsLevel = target;
  const lvl = auvLightsLevel;
  lumenBeamMaterial.uniforms.uOpacity.value = lvl * (isSubsea ? 0.34 : 0.16);
  auvLights.forEach(({ spot, glow, beam, peak }) => {
    spot.intensity = peak * lvl;
    glow.material.opacity = lvl;
    glow.visible = beam.visible = lvl > 0;
  });
}

// ---------------- Thruster Propellers ----------------
// The CAD export batches each U2_Mini's blades into its motor/duct meshes.
// Split the real blade triangles out at load and spin them on the detected
// shaft axis; thrust is mixed from the vehicle's own motion.
const PROP_BAND = { halfLength: 0.0097, rMin: 0.0115, rMax: 0.0295 };
const PROP_MAX_OMEGA = 32;
const WAKE_COUNT = 22;
const thrusterRigs = [];
const auvForward = new THREE.Vector3(1, 0, 0);
const auvUp = new THREE.Vector3(0, 0, -1);
let prevFloatY = 0;

const propBlurMaterial = () => new THREE.ShaderMaterial({
  uniforms: { uPhase: { value: 0 }, uAmount: { value: 0 }, uDir: { value: 1 }, uColor: { value: new THREE.Color(0xd9e8f3) } },
  vertexShader: `varying vec2 vP;
    void main() { vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform float uPhase; uniform float uAmount; uniform float uDir; uniform vec3 uColor; varying vec2 vP;
    void main() {
      float r = length(vP);
      float band = smoothstep(${PROP_BAND.rMin.toFixed(4)}, ${(PROP_BAND.rMin + 0.004).toFixed(4)}, r)
        * (1.0 - smoothstep(${(PROP_BAND.rMax - 0.004).toFixed(4)}, ${PROP_BAND.rMax.toFixed(4)}, r));
      float s = fract(uDir * (uPhase - atan(vP.y, vP.x)) * 0.4774648 + 0.08);
      float trail = exp(-3.5 * s);
      gl_FragColor = vec4(uColor, uAmount * band * (0.2 + 0.8 * trail));
    }`,
  transparent: true,
  depthWrite: false,
  side: THREE.DoubleSide,
});

function leastNormalAxis(c) {
  const tr = c[0] + c[3] + c[5];
  const x = new THREE.Vector3(0.31, 0.52, 0.79);
  for (let i = 0; i < 80; i++) {
    x.set(
      tr * x.x - (c[0] * x.x + c[1] * x.y + c[2] * x.z),
      tr * x.y - (c[1] * x.x + c[3] * x.y + c[4] * x.z),
      tr * x.z - (c[2] * x.x + c[4] * x.y + c[5] * x.z),
    ).normalize();
  }
  return x;
}

function buildThrusterRigs(root, coreCenterWorld) {
  const thrusters = [];
  root.traverse((o) => {
    if (!o.isMesh && norm(o.name).startsWith('u2mini') && o.children.some((c) => c.isMesh)) thrusters.push(o);
  });
  const toRoot = root.matrixWorld.clone().invert();
  const rootCenter = coreCenterWorld.clone().applyMatrix4(toRoot);
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  const e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), n = new THREE.Vector3();

  thrusters.forEach((group) => {
    const parts = group.children.filter((m) => m.isMesh && m.geometry.index).map((mesh) => {
      const pos = mesh.geometry.attributes.position;
      const pts = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i++) a.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrix).toArray(pts, i * 3);
      return { mesh, pts, idx: mesh.geometry.index.array };
    });
    const forTris = (fn) => parts.forEach((part) => {
      const { pts, idx } = part;
      for (let t = 0; t < idx.length; t += 3) {
        a.fromArray(pts, idx[t] * 3); b.fromArray(pts, idx[t + 1] * 3); c.fromArray(pts, idx[t + 2] * 3);
        fn(part, t);
      }
    });

    const cov = [0, 0, 0, 0, 0, 0];
    forTris(() => {
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a));
      const len = n.length();
      if (len < 1e-14) return;
      n.divideScalar(len);
      cov[0] += len * n.x * n.x; cov[1] += len * n.x * n.y; cov[2] += len * n.x * n.z;
      cov[3] += len * n.y * n.y; cov[4] += len * n.y * n.z; cov[5] += len * n.z * n.z;
    });
    const axis = leastNormalAxis(cov);
    const u = new THREE.Vector3(Math.abs(axis.x) < 0.9 ? 1 : 0, Math.abs(axis.x) < 0.9 ? 0 : 1, 0);
    u.addScaledVector(axis, -u.dot(axis)).normalize();
    const w = new THREE.Vector3().crossVectors(axis, u);

    // Shaft line: least-squares point closest to every radial surface normal.
    let s00 = 0, s01 = 0, s11 = 0, b0 = 0, b1 = 0, hMin = Infinity, hMax = -Infinity;
    forTris(() => {
      n.crossVectors(e1.subVectors(b, a), e2.subVectors(c, a));
      const len = n.length();
      e1.addVectors(a, b).add(c).divideScalar(3);
      const h = e1.dot(axis);
      hMin = Math.min(hMin, h); hMax = Math.max(hMax, h);
      if (len < 1e-14 || Math.abs(n.dot(axis)) > 0.15 * len) return;
      let du = n.dot(u), dw = n.dot(w);
      const dl = Math.hypot(du, dw); du /= dl; dw /= dl;
      const pu = e1.dot(u), pw = e1.dot(w);
      const p00 = 1 - du * du, p01 = -du * dw, p11 = 1 - dw * dw;
      s00 += len * p00; s01 += len * p01; s11 += len * p11;
      b0 += len * (p00 * pu + p01 * pw); b1 += len * (p01 * pu + p11 * pw);
    });
    const det = s00 * s11 - s01 * s01;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-20) return;
    const center = new THREE.Vector3()
      .addScaledVector(u, (s11 * b0 - s01 * b1) / det)
      .addScaledVector(w, (s00 * b1 - s01 * b0) / det)
      .addScaledVector(axis, (hMin + hMax) / 2);

    const inBand = (v) => {
      e1.subVectors(v, center);
      const h = e1.dot(axis);
      const r = Math.hypot(e1.dot(u), e1.dot(w));
      return Math.abs(h) < PROP_BAND.halfLength && r > PROP_BAND.rMin && r < PROP_BAND.rMax;
    };
    const blades = new Map();
    forTris((part, t) => {
      if (!inBand(a) || !inBand(b) || !inBand(c)) return;
      if (!blades.has(part)) blades.set(part, []);
      blades.get(part).push(t);
    });
    if (!blades.size) return;

    const pivot = new THREE.Group();
    pivot.name = `${group.name}_propeller`;
    pivot.position.copy(center);
    pivot.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
    const spinner = new THREE.Group();
    pivot.add(spinner);
    group.add(pivot);
    const toPivot = new THREE.Matrix4().compose(center, pivot.quaternion, new THREE.Vector3(1, 1, 1)).invert();
    let c3 = 0, s3 = 0;

    blades.forEach((tris, { mesh, pts, idx }) => {
      const nrm = mesh.geometry.attributes.normal;
      const nMat = new THREE.Matrix3().getNormalMatrix(new THREE.Matrix4().multiplyMatrices(toPivot, mesh.matrix));
      const bladePos = new Float32Array(tris.length * 9);
      const bladeNrm = new Float32Array(tris.length * 9);
      const drop = new Uint8Array(idx.length / 3);
      tris.forEach((t, k) => {
        drop[t / 3] = 1;
        for (let q = 0; q < 3; q++) {
          const vi = idx[t + q];
          a.fromArray(pts, vi * 3).applyMatrix4(toPivot).toArray(bladePos, k * 9 + q * 3);
          const ang = Math.atan2(a.y, a.x) * 3;
          c3 += Math.cos(ang); s3 += Math.sin(ang);
          if (nrm) b.fromBufferAttribute(nrm, vi).applyMatrix3(nMat).normalize().toArray(bladeNrm, k * 9 + q * 3);
        }
      });
      const kept = new (idx.constructor)(idx.length - tris.length * 3);
      for (let t = 0, o = 0; t < idx.length; t += 3) {
        if (drop[t / 3]) continue;
        kept[o++] = idx[t]; kept[o++] = idx[t + 1]; kept[o++] = idx[t + 2];
      }
      mesh.geometry = mesh.geometry.clone();
      mesh.geometry.setIndex(new THREE.BufferAttribute(kept, 1));

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(bladePos, 3));
      if (nrm) geo.setAttribute('normal', new THREE.BufferAttribute(bladeNrm, 3));
      else geo.computeVertexNormals();
      const bladeMesh = new THREE.Mesh(geo, mesh.material);
      bladeMesh.name = `${mesh.name}_blades`;
      spinner.add(bladeMesh);
      const meta = meshMeta.get(mesh.uuid);
      if (meta) meshMeta.set(bladeMesh.uuid, { ...meta, mesh: bladeMesh, label: 'U2_Mini Propeller' });
      pickableMeshes.push(bladeMesh);
    });

    const rootMat = toRoot.clone().multiply(group.matrixWorld);
    const rootAxis = axis.clone().transformDirection(rootMat);
    const rel = center.clone().applyMatrix4(rootMat).sub(rootCenter);
    const yawArm = new THREE.Vector3().crossVectors(rel, rootAxis).dot(auvUp) / Math.max(rel.length(), 1e-6);
    const duplicate = thrusterRigs.some((r) => r.rel.distanceTo(rel) < 0.02 && Math.abs(r.rootAxis.dot(rootAxis)) > 0.95);

    const rig = {
      spinner, rel, rootAxis, omega: 0, angle: 0,
      angle0: Math.atan2(s3, c3) / 3,
      surgeK: rootAxis.dot(auvForward),
      yawK: yawArm,
      heaveK: rootAxis.dot(auvUp),
      blur: null, wake: null,
    };
    if (!duplicate) {
      rig.blur = new THREE.Mesh(new THREE.RingGeometry(PROP_BAND.rMin, PROP_BAND.rMax, 64, 1), propBlurMaterial());
      rig.blur.renderOrder = 12;
      rig.blur.visible = false;
      const wakeGeo = new THREE.BufferGeometry();
      wakeGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(WAKE_COUNT * 3), 3));
      wakeGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(WAKE_COUNT * 3), 3));
      rig.wake = new THREE.Points(wakeGeo, new THREE.PointsMaterial({
        size: 0.0065, map: lumenGlowTexture, vertexColors: true, transparent: true,
        depthWrite: false, blending: THREE.AdditiveBlending, color: 0xa8dcf5,
      }));
      rig.wake.frustumCulled = false;
      rig.wake.visible = false;
      rig.wakeLife = Float32Array.from({ length: WAKE_COUNT }, () => Math.random());
      rig.wakeSeed = Float32Array.from({ length: WAKE_COUNT * 2 }, () => Math.random());
      pivot.add(rig.blur, rig.wake);
    }
    thrusterRigs.push(rig);
  });
}

function updateThrusters(dt) {
  if (!thrusterRigs.length) return;
  const clamp = THREE.MathUtils.clamp;
  const vy = (rovPivot.position.y - prevFloatY) / Math.max(dt, 1e-3);
  prevFloatY = rovPivot.position.y;
  const active = !reduceMotion;
  const yaw = active && modelSpinEnabled ? 0.55 : 0;
  const surge = active ? clamp((lenis?.velocity || 0) / 28, -1, 1) : 0;
  const heave = active ? 0.26 + clamp(-vy / 0.006, -1, 1) * 0.3 : 0;
  const wakeGain = isSubsea ? 1 : 0.55;
  const ramp = 1 - Math.pow(0.05, dt);

  thrusterRigs.forEach((rig) => {
    const demand = clamp(rig.surgeK * surge + rig.yawK * yaw + rig.heaveK * heave, -1, 1);
    rig.omega += (demand * PROP_MAX_OMEGA - rig.omega) * ramp;
    rig.angle = (rig.angle + rig.omega * dt) % (Math.PI * 2);
    rig.spinner.rotation.z = rig.angle;
    const amount = Math.min(1, Math.abs(rig.omega) / PROP_MAX_OMEGA);
    const dir = Math.sign(rig.omega) || 1;
    if (!rig.blur) return;

    const blurAmount = THREE.MathUtils.smoothstep(amount, 0.12, 0.9) * 0.5;
    const u = rig.blur.material.uniforms;
    u.uPhase.value = rig.angle + rig.angle0;
    u.uDir.value = dir;
    u.uAmount.value = blurAmount;
    rig.blur.visible = blurAmount > 0.005;

    rig.wake.visible = amount > 0.04;
    if (!rig.wake.visible) return;
    const posAttr = rig.wake.geometry.attributes.position;
    const colAttr = rig.wake.geometry.attributes.color;
    for (let i = 0; i < WAKE_COUNT; i++) {
      let life = rig.wakeLife[i] + dt * (0.35 + 1.5 * amount);
      if (life >= 1) {
        life %= 1;
        rig.wakeSeed[i * 2] = Math.random();
        rig.wakeSeed[i * 2 + 1] = Math.random();
      }
      rig.wakeLife[i] = life;
      const ang = rig.wakeSeed[i * 2] * Math.PI * 2 + rig.angle * 0.35 + life * 2.4 * dir;
      const rad = PROP_BAND.rMin + rig.wakeSeed[i * 2 + 1] * (PROP_BAND.rMax - PROP_BAND.rMin) * 0.85;
      const spread = rad * (1 + life * 0.7);
      posAttr.setXYZ(i, Math.cos(ang) * spread, Math.sin(ang) * spread, -dir * (0.014 + life * (0.05 + 0.07 * amount)));
      const glow = wakeGain * amount * Math.min(1, life * 6) * (1 - life);
      colAttr.setXYZ(i, glow, glow, glow);
    }
    posAttr.needsUpdate = true;
    colAttr.needsUpdate = true;
  });
}

// Subtle telemetry radar floor
function makeRadarFloor() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 1024, 1024);
  const cx = 512, cy = 512;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.lineWidth = 1;
  [140, 260, 380].forEach((r) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Minimal hairline axis ticks
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.beginPath();
  ctx.moveTo(cx - 420, cy); ctx.lineTo(cx + 420, cy);
  ctx.moveTo(cx, cy - 420); ctx.lineTo(cx, cy + 420);
  ctx.stroke();

  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 420);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.42)');
  grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.12)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalCompositeOperation = 'destination-over';
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), mat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.15;
  return floor;
}
const radarFloor = makeRadarFloor();
scene.add(radarFloor);

// Ambient neutral micro-particles (very subtle depth cue)
const particleCount = 90;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(particleCount * 3);
for (let i = 0; i < particleCount; i++) {
  pPos[i * 3] = (Math.random() - 0.5) * 2.8;
  pPos[i * 3 + 1] = (Math.random() - 0.5) * 1.4;
  pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.8;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
const pMat = new THREE.PointsMaterial({
  color: 0xa6a8b0,
  size: 0.0045,
  transparent: true,
  opacity: 0.14,
  depthWrite: false,
});
const particles = new THREE.Points(pGeo, pMat);
scene.add(particles);

// ---------------- Model Loading & Explode Rig ----------------
const rovPivot = new THREE.Group();
scene.add(rovPivot);

let rovRoot = null;
const modelCoreCenter = new THREE.Vector3();
const explodeEntries = []; // { node, origLocal, worldDir, offsetMag, delay, parentGroup }
const meshMeta = new Map(); // mesh.uuid -> { origMat, origColor, isAcrylic, isOuter, label }
const pickableMeshes = [];
const calloutAnchors = {}; // key -> THREE.Object3D
const calloutCenterLocal = new Map(); // Object3D -> bbox center in its local space

let isInspecting = false;
let isSubsea = false;
let modelSpinEnabled = !reduceMotion;
let modelSpinAngle = 0;
let prevScrollY = window.scrollY;
btnAutoRotate.classList.toggle('is-active', modelSpinEnabled);
btnAutoRotate.setAttribute('aria-pressed', String(modelSpinEnabled));
let currentRenderMode = 'solid';
let currentExplode = 0;
let targetExplode = 0;
let currentCoreReveal = 0; // fades outer frame slightly in Chapter 05
let selectedMesh = null;
let selectedOrigEmissive = 0;
let partToastTimer = 0;

function norm(name) {
  return (name || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function cleanLabel(name) {
  return (name || 'Assembly Component')
    .replace(/^=>\[.*?\]$/, 'Hull Sub-Component')
    .replace(/^01168$/, 'Dorsal Mount Bracket')
    .replace(/^01122$/, 'Acrylic Pressure Tube')
    .replace(/_+/g, ' ')
    .replace(/(\d+)$/, ' #$1')
    .trim();
}

function tuneMaterial(mat, isAcrylic = false) {
  if (!isAcrylic) {
    const finish = mat.clone();
    if (['mat2', 'mat8', 'mat13'].includes(norm(mat.name))) {
      finish.color.setHex(0x7d111c);
      finish.metalness = 0.28;
      finish.roughness = 0.3;
      finish.envMapIntensity = 1.18;
      return { mat: finish, isAcrylic: false };
    }

    const r = finish.color.r, g = finish.color.g, b = finish.color.b;
    const high = Math.max(r, g, b);
    const low = Math.min(r, g, b);
    const saturation = high > 0 ? (high - low) / high : 0;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (saturation < 0.14 && luminance < 0.12) {
      finish.color.setHex(0x191b20);
      finish.metalness = 0.25;
      finish.roughness = 0.32;
      finish.envMapIntensity = 1.2;
      return { mat: finish, isAcrylic: false };
    }
    finish.metalness = saturation < 0.14 ? 0.62 : 0.22;
    finish.roughness = saturation < 0.14 ? 0.3 : 0.38;
    finish.envMapIntensity = 1.15;
    return { mat: finish, isAcrylic: false };
  }

  const glass = new THREE.MeshPhysicalMaterial({
    name: mat.name,
    color: mat.color.clone(),
    map: mat.map || null,
    metalness: 0.01,
    roughness: 0.055,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return { mat: glass, isAcrylic: true };
}

function getExplodeOffsetWorld(name, worldCtr, coreCtr, modelRight, modelUp, fallbackIndex) {
  const radial = worldCtr.clone().sub(coreCtr);
  const n = norm(name);
  const movesSideways = n.includes('sidecoversharp') || n.startsWith('u2mini') || n.startsWith('cchannel');
  const sideProjection = radial.dot(modelRight);
  const verticalProjection = radial.dot(modelUp);
  const sidewaysSign = Math.abs(sideProjection) > 0.015
    ? Math.sign(sideProjection)
    : (fallbackIndex % 2 === 0 ? -1 : 1);
  const verticalSign = Math.abs(verticalProjection) > 0.015
    ? Math.sign(verticalProjection)
    : (fallbackIndex % 2 === 0 ? 1 : -1);
  const direction = movesSideways
    ? modelRight.clone().multiplyScalar(sidewaysSign)
    : modelUp.clone().multiplyScalar(verticalSign);

  if (n.startsWith('tube')) {
    return { vec: direction.clone().multiplyScalar(0.23), delay: 0.05 };
  }
  if (n.includes('sidecoversharp')) {
    return { vec: direction.clone().multiplyScalar(0.26), delay: 0.08 };
  }
  if (n.includes('lumenasm')) {
    return { vec: direction.clone().multiplyScalar(0.18), delay: 0.18 };
  }
  if (n.startsWith('u2mini')) {
    return { vec: direction.clone().multiplyScalar(0.21), delay: 0.12 };
  }
  if (n.includes('elhousing')) {
    return { vec: direction.clone().multiplyScalar(0.20), delay: 0.24 };
  }
  if (n.startsWith('arm')) {
    return { vec: direction.clone().multiplyScalar(0.18), delay: 0.13 };
  }
  if (n.startsWith('cchannel')) {
    return { vec: direction.clone().multiplyScalar(0.18), delay: 0.16 };
  }
  if (n.startsWith('clamp')) {
    return { vec: direction.clone().multiplyScalar(0.16), delay: 0.10 };
  }
  if (n.startsWith('holdermain')) {
    return { vec: direction.clone().multiplyScalar(0.18), delay: 0.14 };
  }
  return { vec: direction.multiplyScalar(0.16), delay: 0.10 };
}

const loader = new GLTFLoader();
const showModelError = (err) => {
  console.error('GLB load failed:', err);
  introStatus.textContent = 'Could not load optimized model — serve via local HTTP server.';
};

fetch('assets/models/rov.glb.gz?v=2')
  .then((response) => {
    if (!response.ok) throw new Error(`Model request failed (${response.status})`);
    if (!window.DecompressionStream) throw new Error('This browser cannot decode the compressed model.');
    introStatus.textContent = 'Downloading optimized 3D assembly…';
    const decoded = response.body.pipeThrough(new DecompressionStream('gzip'));
    return new Response(decoded).arrayBuffer();
  })
  .then((buffer) => loader.parse(
    buffer,
    new URL('assets/models/', window.location.href).href,
    (gltf) => {
    rovRoot = gltf.scene;
    // The Pixhawk is on the source model's -Z side. Map that side to Three.js
    // +Y so the flight controller sits above the frame in the presentation.
    rovRoot.rotation.x = Math.PI / 2;
    rovPivot.add(rovRoot);

    // Preserve the uploaded CAD colors and component groups. Apply clear acrylic
    // only to the pressure housing and the matching light-lens material.
    const matCache = new Map();
    const coreAcrylicMeshes = [];
    const lumenGroups = new Map();
    const outerKeywords = ['sidecover', 'arm', 'holdermain', 'cchannel', 'component18', 'component72'];
    let triangleCount = 0;
    let meshCount = 0;

    rovRoot.traverse((obj) => {
      if (!obj.isMesh) return;
      const orig = obj.material;
      const ancestorNames = [];
      let p = obj;
      while (p && p !== rovRoot) {
        ancestorNames.push(p.name || '');
        p = p.parent;
      }
      const hasAcrylicPart = ancestorNames.some((nm) => {
        const name = norm(nm);
        return name.includes('elhousing') || name.includes('lumenasm');
      });
      const isCoreAcrylic = ancestorNames.some((nm) => norm(nm).includes('elhousing'))
        && norm(orig.name) === 'mat5';
      if (isCoreAcrylic) coreAcrylicMeshes.push(obj);
      const isAcrylic = hasAcrylicPart && norm(orig.name) === 'mat5';
      let lumenNode = null;
      for (let q = obj; q && q !== rovRoot; q = q.parent) if (norm(q.name).includes('lumenasm')) lumenNode = q;
      if (lumenNode) {
        const group = lumenGroups.get(lumenNode) || { all: [], lens: [] };
        group.all.push(obj);
        if (isAcrylic) group.lens.push(obj);
        lumenGroups.set(lumenNode, group);
      }
      const key = `${orig.uuid}:${isAcrylic}`;
      let tuned = matCache.get(key);
      if (!tuned) {
        tuned = tuneMaterial(orig, isAcrylic);
        matCache.set(key, tuned);
      }
      const isOuter = ancestorNames.some((nm) => {
        const k = norm(nm);
        return outerKeywords.some((kw) => k.includes(kw));
      });
      const matInstance = tuned.mat.clone();
      obj.material = matInstance;
      obj.castShadow = false;
      obj.receiveShadow = false;
      meshCount += 1;
      triangleCount += obj.geometry.index
        ? obj.geometry.index.count / 3
        : obj.geometry.attributes.position.count / 3;

      if (tuned.isAcrylic) obj.renderOrder = 10;
      meshMeta.set(obj.uuid, {
        mesh: obj,
        origColor: matInstance.color.clone(),
        origOpacity: matInstance.opacity,
        origTransparent: matInstance.transparent,
        origDepthWrite: matInstance.depthWrite,
        isAcrylic: tuned.isAcrylic,
        isOuter,
        label: cleanLabel(ancestorNames[1] || ancestorNames[0] || obj.name),
      });
      pickableMeshes.push(obj);
    });

    // Explode only whole components from the uploaded assembly. No mirrored,
    // hidden, or reconstructed pieces are added by the viewer.
    rovPivot.updateMatrixWorld(true);
    const modelAssembly = rovRoot.children.find((node) => norm(node.name).includes('rovmanmetalsharp')) || rovRoot;
    const assemblyNodes = modelAssembly.children.length ? [...modelAssembly.children] : [modelAssembly];
    const assemblyBounds = new THREE.Box3().setFromObject(modelAssembly);
    const assemblyCenter = assemblyBounds.getCenter(new THREE.Vector3());
    const coreNode = assemblyNodes.find((node) => norm(node.name).includes('elhousing')) || null;
    const acrylicBounds = new THREE.Box3();
    coreAcrylicMeshes.forEach((mesh) => acrylicBounds.expandByObject(mesh));
    const coreBounds = !acrylicBounds.isEmpty()
      ? acrylicBounds
      : (coreNode ? new THREE.Box3().setFromObject(coreNode) : new THREE.Box3());
    const coreCenter = coreBounds.isEmpty() ? assemblyCenter : coreBounds.getCenter(new THREE.Vector3());
    modelCoreCenter.copy(coreCenter);
    // Keep the acrylic pressure housing fixed and frame the explosion around it.
    if (coreNode) {
      const mechanicalTarget = coreCenter.clone();
      const mechanicalViews = [
        new THREE.Vector3(1.16, 0.54, -1.02),
        new THREE.Vector3(1.06, 0.54, -1.13),
      ];
      [3, 4].forEach((keyIndex, i) => {
        CAM_KEYS[keyIndex].target.copy(mechanicalTarget);
        CAM_KEYS[keyIndex].pos.copy(mechanicalTarget).add(mechanicalViews[i]);
      });
    }
    const modelRotation = rovRoot.getWorldQuaternion(new THREE.Quaternion());
    // Source +Y is the ROV's lateral axis; source -Z is up after presentation rotation.
    const modelRight = new THREE.Vector3(0, 1, 0).applyQuaternion(modelRotation).normalize();
    const modelUp = new THREE.Vector3(0, 0, -1).applyQuaternion(modelRotation).normalize();
    const box = new THREE.Box3();
    const ctr = new THREE.Vector3();

    assemblyNodes.forEach((node, nodeIndex) => {
      const nm = node.name || '';
      const nk = norm(nm);
      box.setFromObject(node);
      if (box.isEmpty()) return;
      box.getCenter(ctr);

      if (nk.includes('sidecoversharp') && !calloutAnchors.cover) calloutAnchors.cover = node;
      if (nk.startsWith('u2mini') && !calloutAnchors.thruster) calloutAnchors.thruster = node;
      if (nk.startsWith('holdermain') && !calloutAnchors.holder) calloutAnchors.holder = node;
      if (nk.includes('elhousing')) calloutAnchors.core ||= node;
      if (nk.includes('4500orange')) calloutAnchors.battery = node;
      if (nk.includes('hallsensor')) calloutAnchors.sensor = node;

      // The acrylic pressure hull is the fixed datum for every other component.
      if (node === coreNode) return;

      const spec = getExplodeOffsetWorld(nm, ctr, coreCenter, modelRight, modelUp, nodeIndex);
      const origWorld = new THREE.Vector3();
      node.getWorldPosition(origWorld);
      const targetWorld = origWorld.clone().add(spec.vec);
      const origLocal = node.position.clone();
      const targetLocal = node.parent.worldToLocal(targetWorld.clone());
      explodeEntries.push({
        node,
        origLocal,
        localDelta: targetLocal.sub(origLocal),
        delay: spec.delay,
      });
    });

    buildAuvLights(lumenGroups);
    buildThrusterRigs(rovRoot, modelCoreCenter);
    brollTargetCenters.set('hull', modelCoreCenter.clone());
    Object.entries(calloutAnchors).forEach(([key, node]) => {
      const targetBounds = new THREE.Box3().setFromObject(node);
      if (!targetBounds.isEmpty()) brollTargetCenters.set(key, targetBounds.getCenter(new THREE.Vector3()));
    });

    // Finish intro loader cleanly
    introFill.style.transform = 'scaleX(1)';
    introStatus.textContent = `Ready · ${Math.round(triangleCount).toLocaleString()} triangles · ${assemblyNodes.length} assembly groups`;
    setTimeout(() => {
      introEl.classList.add('is-done');
    }, 320);

    // Trigger initial layout read
    onScrollUpdate();
    },
    showModelError,
  ))
  .catch(showModelError);

// ---------------- Render Modes & Explode Application ----------------
function applyExplode(amount) {
  for (let i = 0; i < explodeEntries.length; i++) {
    const e = explodeEntries[i];
    const localT = smoothstep(e.delay * 0.65, 1.0 - (0.3 - e.delay) * 0.35, amount);
    e.node.position.copy(e.origLocal).addScaledVector(e.localDelta, localT);
  }

}

function applyMaterialMode(mode, coreFade = 0) {
  meshMeta.forEach((meta) => {
    const mat = meta.mesh.material;
    const prevTrans = mat.transparent;

    mat.color.copy(meta.origColor);
    if (mode === 'xray') {
      if (meta.isAcrylic) {
        mat.transparent = true;
        mat.opacity = 0.08;
        mat.depthWrite = false;
      } else if (meta.isOuter) {
        mat.transparent = true;
        mat.opacity = 0.22;
        mat.depthWrite = false;
      } else {
        mat.transparent = false;
        mat.opacity = 1.0;
        mat.depthWrite = true;
      }
    } else {
      // Solid mode (with subtle outer fade during Pressure Core chapter)
      if (meta.isAcrylic) {
        mat.transparent = true;
        mat.opacity = lerp(meta.origOpacity, 0.14, coreFade);
        mat.depthWrite = false;
      } else if (meta.isOuter && coreFade > 0.01) {
        mat.transparent = true;
        mat.opacity = lerp(1.0, 0.28, coreFade);
        mat.depthWrite = coreFade < 0.2;
      } else {
        mat.transparent = meta.origTransparent;
        mat.opacity = meta.origOpacity;
        mat.depthWrite = meta.origDepthWrite;
      }
    }

    if (mat.transparent !== prevTrans) {
      mat.needsUpdate = true;
    }
  });
}

// ---------------- Scroll Choreography (Asymmetric Split Framing) ----------------
const CAM_KEYS = [
  // 01 Hero: keep the vehicle clear of the headline on the left.
  { pos: new THREE.Vector3(0.96, 0.70, -0.54), target: new THREE.Vector3(0.13, -0.10, 0.26) },
  // 03 At a Glance: lift and scale back the top view above the specification strip.
  { pos: new THREE.Vector3(0.246, 0.96, -0.454), target: new THREE.Vector3(0.18, -0.14, 0.03) },
  // 04 Propulsion: front 3/4 from the light end, with the ROV left of the copy.
  { pos: new THREE.Vector3(0.80, 0.41, -0.72), target: new THREE.Vector3(-0.20, -0.07, -0.24) },
  // 05 Mechanical Explode Start: place the assembly right of the feature copy.
  { pos: new THREE.Vector3(1.28, 0.96, -0.82), target: new THREE.Vector3(0.12, 0.42, 0.20) },
  // 05 Mechanical Explode End: maintain the clear right-side composition on orbit.
  { pos: new THREE.Vector3(1.18, 0.96, -0.93), target: new THREE.Vector3(0.12, 0.42, 0.20) },
  // 06 Pressure Hull: keep the acrylic housing visible beside the left copy.
  { pos: new THREE.Vector3(0.79, 0.15, -0.48), target: new THREE.Vector3(0.06, -0.11, 0.15) },
  // 09 Interactive 3D Explorer prompt: centered showcase
  { pos: new THREE.Vector3(0.68, 0.72, -0.76), target: new THREE.Vector3(0.0, -0.07, 0.0) },
];

const desiredCamPos = CAM_KEYS[0].pos.clone();
const desiredTarget = CAM_KEYS[0].target.clone();
let activeChapterIdx = 0;
let overallScrollPct = 0;
let stageDimmed = false;

function sectionProgress(el) {
  const r = el.getBoundingClientRect();
  const total = Math.max(1, r.height - window.innerHeight);
  return clamp(-r.top / total, 0, 1);
}

function sectionPresence(el) {
  const r = el.getBoundingClientRect();
  const vh = window.innerHeight;
  return r.top < vh * 0.62 && r.bottom > vh * 0.38;
}

const solidSections = ['mission', 'faculty', 'team', 'electronics', 'evolution', 'specs', 'closing']
  .map((id) => document.getElementById(id))
  .filter(Boolean);
let isBrollActive = false;
let brollStartedAt = 0;
let lastBrollShot = -1;
const BROLL_SHOTS = [
  {
    offset: new THREE.Vector3(1.16, 0.34, -1.12),
    target: 'hull',
    title: 'Eight-Thruster Array',
    desc: 'Four vertical heave plus four corner-vectored pods for full 6-DOF manoeuvrability.'
  },
  {
    offset: new THREE.Vector3(-1.2, 0.28, -1.0),
    target: 'hull',
    title: 'Twin-Plate Skeleton',
    desc: 'Open-frame design with C-channel cross-bracing balances rigidity with reduced drag.'
  },
  {
    offset: new THREE.Vector3(0.2, 1.44, -0.84),
    target: 'hull',
    title: 'Top-Mount Architecture',
    desc: 'Buoyancy tubes positioned above core hull for stable ballast and payload integration.'
  },
  {
    offset: new THREE.Vector3(-0.45, 0.28, 1.35),
    target: 'hull',
    title: 'Forward Profile',
    desc: 'Streamlined front with viewport and lighting for navigation and target acquisition.'
  },
  {
    offset: new THREE.Vector3(0.9, 0.36, -0.78),
    target: 'core',
    title: 'Pressure Enclosure',
    desc: '280 mm clear acrylic tube protects Pixhawk, compute, and power systems.'
  },
  {
    offset: new THREE.Vector3(-0.9, 0.3, -0.8),
    target: 'thruster',
    title: 'U2_Mini Propulsion',
    desc: 'Brushless thruster pods deliver precise thrust for station-keeping and control.'
  },
  {
    offset: new THREE.Vector3(0.88, 0.34, 0.83),
    target: 'cover',
    title: 'Corner Protection',
    desc: 'Angled guards shield thrusters from collision while maintaining water flow.'
  },
  {
    offset: new THREE.Vector3(-0.88, 0.2, 0.88),
    target: 'sensor',
    title: 'Internal Sensing',
    desc: 'Hall Sensor and perception modules inside hull for environmental data.'
  },
];
const brollTargetCenters = new Map();
const BROLL_SHOT_RADII = BROLL_SHOTS.map((shot) => shot.offset.length());
const BROLL_HOLD_MS = 3000;
const BROLL_MOVE_MS = 1400;
const BROLL_SHOT_MS = BROLL_HOLD_MS + BROLL_MOVE_MS;
const brollCameraOffset = new THREE.Vector3();
const brollNextDirection = new THREE.Vector3();
const brollCameraTarget = new THREE.Vector3();
const brollNextTarget = new THREE.Vector3();
const brollCameraDestination = new THREE.Vector3();
const brollWorldUp = new THREE.Vector3(0, 1, 0);

function onScrollUpdate() {
  const y = window.scrollY;
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  overallScrollPct = clamp(y / maxScroll, 0, 1);

  headerEl.classList.toggle('is-scrolled', y > 32);
  railProgress.style.transform = `scaleY(${overallScrollPct})`;
  hudScroll.textContent = `${Math.round(overallScrollPct * 100)}%`;

  // Determine active chapter
  let current = 0;
  for (let i = 0; i < chapterSections.length; i++) {
    if (sectionPresence(chapterSections[i])) {
      current = i;
      break;
    }
    const r = chapterSections[i].getBoundingClientRect();
    if (r.top <= window.innerHeight * 0.4) current = i;
  }

  if (current !== activeChapterIdx) {
    activeChapterIdx = current;
    hudChapter.textContent = chapterSections[current].dataset.chapterName || '';
    railItems.forEach((el, idx) => el.classList.toggle('is-active', idx === current));
    indexLinks.forEach((el, idx) => el.classList.toggle('is-active', idx === current));
  }

  // Faculty & Team showcases: map section scroll progress to snapped member index
  showcases.forEach((sc) => {
    if (!sc.section || !sc.members.length) return;
    const tp = sectionProgress(sc.section);
    sc.targetIdx = clamp(Math.round(tp * (sc.members.length - 1)), 0, sc.members.length - 1);
    sc.hint?.classList.toggle('is-hidden', tp > 0.02);
  });

  // Dim 3D stage behind any solid editorial section
  const vh = window.innerHeight;
  const brollRect = brollSectionEl?.getBoundingClientRect();
  const shouldPlayBroll = Boolean(!isInspecting && brollRect
    && brollRect.top < vh * 0.68 && brollRect.bottom > vh * 0.32);
  if (shouldPlayBroll && !isBrollActive) {
    brollStartedAt = performance.now();
    lastBrollShot = -1;
  }
  isBrollActive = shouldPlayBroll;
  document.body.classList.toggle('broll-active', isBrollActive);
  stageDimmed = !isInspecting && !isBrollActive && solidSections.some((el) => {
    const r = el.getBoundingClientRect();
    return r.top < vh * 0.58 && r.bottom > vh * 0.42;
  });
  stageEl.classList.toggle('is-dimmed', stageDimmed);
  hudBar.classList.toggle('is-hidden', stageDimmed || isInspecting);
  calloutsLayer.style.opacity = stageDimmed || isInspecting ? '0' : '1';

  // Reveal overlay text panels
  revealEls.forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top < vh * 0.88 && r.bottom > vh * 0.08) {
      el.classList.add('is-in');
    } else if (r.top > vh * 1.05 || r.bottom < -vh * 0.2) {
      el.classList.remove('is-in');
    }
  });

  if (isInspecting) return;

  // Compute scroll-driven camera & explode targets
  const sGlance = document.getElementById('glance');
  const sProp = document.getElementById('propulsion');
  const sExplode = document.getElementById('exploded');
  const sCore = document.getElementById('core');
  const sInspect = document.getElementById('inspect');

  const rGlance = sGlance.getBoundingClientRect();
  const rProp = sProp.getBoundingClientRect();
  const rExplode = sExplode.getBoundingClientRect();
  const rCore = sCore.getBoundingClientRect();
  const rInspect = sInspect.getBoundingClientRect();

  // Default hero
  desiredCamPos.copy(CAM_KEYS[0].pos);
  desiredTarget.copy(CAM_KEYS[0].target);
  let exp = 0;
  let coreFade = 0;

  // Transition -> 03 At a Glance
  if (rGlance.top < vh) {
    const t = smoothstep(vh, 0, rGlance.top);
    desiredCamPos.lerpVectors(CAM_KEYS[0].pos, CAM_KEYS[1].pos, t);
    desiredTarget.lerpVectors(CAM_KEYS[0].target, CAM_KEYS[1].target, t);
  }

  // Transition -> 04 Propulsion
  if (rProp.top < vh) {
    const t = smoothstep(vh, 0, rProp.top);
    desiredCamPos.lerpVectors(CAM_KEYS[1].pos, CAM_KEYS[2].pos, t);
    desiredTarget.lerpVectors(CAM_KEYS[1].target, CAM_KEYS[2].target, t);
  }

  // Transition -> 05 Mechanical Explode
  if (rExplode.top < vh) {
    const tEnter = smoothstep(vh, 0, rExplode.top);
    desiredCamPos.lerpVectors(CAM_KEYS[2].pos, CAM_KEYS[3].pos, tEnter);
    desiredTarget.lerpVectors(CAM_KEYS[2].target, CAM_KEYS[3].target, tEnter);
    exp = lerp(0, 0.14, tEnter);

    if (rExplode.top <= 0) {
      const p = sectionProgress(sExplode);
      exp = smoothstep(0.0, 0.58, p);
      desiredCamPos.lerpVectors(CAM_KEYS[3].pos, CAM_KEYS[4].pos, p);
      desiredTarget.lerpVectors(CAM_KEYS[3].target, CAM_KEYS[4].target, p);
    }
  }

  // Transition -> 06 Pressure Core
  if (rCore.top < vh && activeChapterIdx >= 5) {
    const t = smoothstep(vh, 0, rCore.top);
    desiredCamPos.lerpVectors(CAM_KEYS[4].pos, CAM_KEYS[5].pos, t);
    desiredTarget.lerpVectors(CAM_KEYS[4].target, CAM_KEYS[5].target, t);
    exp = lerp(exp, 0.0, t);
    coreFade = t * 0.88;
  }

  // Transition -> 09 Interactive 3D Explorer
  if (rInspect.top < vh) {
    const t = smoothstep(vh, 0, rInspect.top);
    desiredCamPos.lerpVectors(CAM_KEYS[5].pos, CAM_KEYS[6].pos, t);
    desiredTarget.lerpVectors(CAM_KEYS[5].target, CAM_KEYS[6].target, t);
    exp = 0;
    coreFade = lerp(0.88, 0.0, t);
  }

  targetExplode = exp;
  currentCoreReveal = coreFade;
}

let scrollDirty = true;
window.addEventListener('scroll', () => { scrollDirty = true; }, { passive: true });
window.addEventListener('resize', () => {
  scrollDirty = true;
  camera.fov = window.innerWidth < 720 ? 44 : 38;
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  measureTeamStep();
  onScrollUpdate();
});

// ---------------- Callout Pin Projection ----------------
const projVec = new THREE.Vector3();
function updateCallouts() {
  if (isInspecting || stageDimmed || !rovRoot) {
    Object.values(calloutEls).forEach((el) => el && el.classList.remove('is-visible'));
    return;
  }

  const showPropPins = activeChapterIdx === 3;
  const showExplodePins = activeChapterIdx === 4 && currentExplode > 0.28;
  const showCorePins = activeChapterIdx === 5;

  const pinVisibility = {
    cover: showExplodePins || showPropPins,
    thruster: showExplodePins || showPropPins,
    holder: showExplodePins,
    core: showExplodePins || showCorePins,
    battery: showCorePins || (showExplodePins && currentExplode > 0.55),
    sensor: showCorePins || (showExplodePins && currentExplode > 0.55),
  };

  const w = window.innerWidth;
  const h = window.innerHeight;

  Object.entries(calloutEls).forEach(([key, el]) => {
    if (!el) return;
    const anchor = calloutAnchors[key];
    const vis = Boolean(pinVisibility[key] && anchor);
    el.classList.toggle('is-visible', vis);
    if (!vis) return;

    let lc = calloutCenterLocal.get(anchor);
    if (!lc) {
      anchor.updateWorldMatrix(true, false);
      lc = anchor.worldToLocal(new THREE.Box3().setFromObject(anchor).getCenter(new THREE.Vector3()));
      calloutCenterLocal.set(anchor, lc);
    }
    projVec.copy(lc).applyMatrix4(anchor.matrixWorld);
    projVec.project(camera);
    if (projVec.z > 1) {
      el.classList.remove('is-visible');
      return;
    }
    const sx = clamp((projVec.x * 0.5 + 0.5) * w, 24, w - 210);
    const sy = clamp((-projVec.y * 0.5 + 0.5) * h, 88, h - 72);
    el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-5px, -50%)`;
  });
}

// ---------------- Inspect Mode & Raycasting ----------------
const INSPECT_TARGET_OFFSET = new THREE.Vector3(0, 0, 0);
const INSPECT_CAMERA_OFFSET = new THREE.Vector3(1.16, 0.54, -1.02);
function frameInspectCameraAtHull() {
  controls.target.copy(modelCoreCenter).add(INSPECT_TARGET_OFFSET);
  camera.position.copy(controls.target).add(INSPECT_CAMERA_OFFSET);
  camera.lookAt(controls.target);
  controls.update();
}

function setInspectMode(enable) {
  isInspecting = enable;
  stageEl.classList.toggle('is-interactive', enable);
  stageEl.classList.toggle('is-dimmed', enable ? false : stageDimmed);
  inspectDock.classList.toggle('is-open', enable);
  hudBar.classList.toggle('is-hidden', enable || stageDimmed);
  btnInspectToggle.classList.toggle('btn--active', enable);
  btnInspectToggle.setAttribute('aria-pressed', String(enable));
  btnInspectToggle.textContent = enable ? 'Exit 3D' : 'Explore 3D';
  controls.enabled = enable;

  if (enable) {
    if (lenis) lenis.stop();
    document.body.style.overflow = 'hidden';
    controls.autoRotate = false;
    btnAutoRotate.classList.toggle('is-active', modelSpinEnabled);
    btnAutoRotate.setAttribute('aria-pressed', String(modelSpinEnabled));
    frameInspectCameraAtHull();
    currentCoreReveal = 0;
    applyMaterialMode(currentRenderMode, 0);
    sliderExplode.value = String(Math.round(currentExplode * 100));
    sliderExplodeVal.textContent = `${Math.round(currentExplode * 100)}%`;
  } else {
    if (lenis) lenis.start();
    document.body.style.overflow = '';
    partInfoPanel?.classList.remove('is-open');
    clearSelection();
    onScrollUpdate();
  }
}

[btnInspectToggle, btnHeroInspect, btnLaunchInspect, btnClosingInspect].forEach((b) => {
  b?.addEventListener('click', () => {
    if (b === btnInspectToggle) setInspectMode(!isInspecting);
    else setInspectMode(true);
  });
});
btnExitInspect.addEventListener('click', () => setInspectMode(false));
btnClosePartInfo?.addEventListener('click', () => {
  partInfoPanel?.classList.remove('is-open');
  clearSelection();
});

sliderExplode.addEventListener('input', () => {
  const val = Number(sliderExplode.value);
  targetExplode = val / 100;
  sliderExplodeVal.textContent = `${val}%`;
});

modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentRenderMode = btn.dataset.mode;
    modeButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
    applyMaterialMode(currentRenderMode, 0);
  });
});

btnAutoRotate.addEventListener('click', () => {
  modelSpinEnabled = !modelSpinEnabled;
  btnAutoRotate.classList.toggle('is-active', modelSpinEnabled);
  btnAutoRotate.setAttribute('aria-pressed', String(modelSpinEnabled));
});

btnResetCam.addEventListener('click', () => {
  frameInspectCameraAtHull();
});
// ---------------- Subsea Underwater Mode Toggle ----------------
function setSubseaMode(enable) {
  isSubsea = enable;
  stageEl.classList.toggle('is-subsea', enable);
  btnEnvToggle.classList.toggle('btn--subsea-active', enable);
  btnEnvToggle.setAttribute('aria-pressed', String(enable));
  btnEnvToggle.textContent = enable ? 'Studio' : 'Subsea';

  if (enable) {
    scene.fog.color.setHex(0x05212f);
    scene.fog.near = 1.05;
    scene.fog.far = 3.2;
    hemiLight.color.setHex(0x6ad4e6);
    hemiLight.groundColor.setHex(0x04151f);
    hemiLight.intensity = 0.82;
    keyLight.color.setHex(0xb8f0fa);
    keyLight.intensity = 2.0;
    fillLight.color.setHex(0x2d8da6);
    fillLight.intensity = 1.15;
    rimLight.color.setHex(0x7be8f6);
    rimLight.intensity = 2.1;
    pMat.color.setHex(0xa8effa);
    pMat.size = 0.0075;
    pMat.opacity = 0.48;
    radarFloor.material.opacity = 0.72;
  } else {
    scene.fog.color.setHex(0x060b12);
    scene.fog.near = 2.2;
    scene.fog.far = 5.4;
    hemiLight.color.setHex(0xcde2f7);
    hemiLight.groundColor.setHex(0x0d1826);
    hemiLight.intensity = 0.56;
    keyLight.color.setHex(0xffffff);
    keyLight.intensity = 2.2;
    fillLight.color.setHex(0x9fc2e6);
    fillLight.intensity = 1.05;
    rimLight.color.setHex(0xbae6fd);
    rimLight.intensity = 1.7;
    pMat.color.setHex(0x93c5fd);
    pMat.size = 0.0045;
    pMat.opacity = 0.16;
    radarFloor.material.opacity = 0.48;
  }
}
btnEnvToggle?.addEventListener('click', () => setSubseaMode(!isSubsea));
setSubseaMode(true);

// Raycast part picking inside Inspect Mode
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

function clearSelection() {
  if (selectedMesh && selectedMesh.material && selectedMesh.material.emissive) {
    selectedMesh.material.emissive.setHex(selectedOrigEmissive);
    selectedMesh.material.emissiveIntensity = 0;
  }
  selectedMesh = null;
}

canvas.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

function lookupComponentInfo(label, rawName) {
  const key = norm(`${rawName || ''} ${label || ''}`);
  for (const [k, info] of Object.entries(COMPONENT_INFO)) {
    if (key.includes(k)) return info;
  }
  return {
    name: label || 'Assembly Component',
    role: 'Structural or mechanical sub-component of the MACE ROV CAD assembly.',
    material: 'See CAD Assembly tab in Specifications for verified material data.',
    rationale: 'Positioned per the ROV_MAN_METAL_SHARP.step assembly layout.',
    status: 'integrated',
  };
}

canvas.addEventListener('pointerup', (e) => {
  if (!isInspecting || !rovRoot) return;
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return; // dragged

  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(pickableMeshes, false);

  clearSelection();
  if (hits.length > 0) {
    const mesh = hits[0].object;
    const meta = meshMeta.get(mesh.uuid);
    if (mesh.material && mesh.material.emissive) {
      selectedOrigEmissive = mesh.material.emissive.getHex();
      mesh.material.emissive.setHex(0x38bdf8);
      mesh.material.emissiveIntensity = 0.55;
      selectedMesh = mesh;
    }
    const label = meta ? meta.label : cleanLabel(mesh.name);
    const info = lookupComponentInfo(label, mesh.name);
    const st = STATUS_META[info.status] || STATUS_META.integrated;
    partToastName.textContent = info.name;
    partToast.textContent = info.name;
    if (partInfoStatus) {
      partInfoStatus.textContent = st.label;
      partInfoStatus.className = `status-badge ${st.cls}`;
    }
    if (partInfoRole) partInfoRole.textContent = info.role;
    if (partInfoMaterial) partInfoMaterial.textContent = info.material;
    if (partInfoRationale) partInfoRationale.textContent = info.rationale;
    partInfoPanel?.classList.add('is-open');
  }
});

// ---------------- Chapter Index Dialog ----------------
document.getElementById('btn-open-index').addEventListener('click', () => {
  indexDialog.showModal();
  if (lenis) lenis.stop();
});
document.getElementById('btn-close-index').addEventListener('click', () => {
  indexDialog.close();
});
indexDialog.addEventListener('close', () => {
  if (lenis && !isInspecting) lenis.start();
});
indexDialog.addEventListener('click', (e) => {
  if (e.target === indexDialog) indexDialog.close();
});
document.querySelectorAll('[data-close-nav]').forEach((a) => {
  a.addEventListener('click', () => indexDialog.close());
});

const previewLabels = [
  'VERSION 01 · INITIAL CONCEPT',
  'VERSION 02 · REFINED BODY',
  'VERSION 03 · STRUCTURAL DETAIL',
  'VERSION 04 · LATEST FRAME',
];
indexLinks.forEach((link) => {
  link.addEventListener('mouseenter', () => {
    const pIdx = Number(link.dataset.preview);
    previewImgs.forEach((img, i) => img.classList.toggle('is-on', i === pIdx));
    previewVer.textContent = previewLabels[pIdx] || previewLabels[3];
  });
});

// Escape closes inspect mode
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isInspecting) setInspectMode(false);
});

// ---------------- Design Evolution Interactive Section ----------------
// Loaded from ./content.js (EVO_DATA)

const evoCards = [...document.querySelectorAll('[data-evo]')];
const compareRange = document.getElementById('compare-range');
const compareBefore = document.getElementById('compare-before');
const compareHandle = document.getElementById('compare-handle');
const compareLeftLbl = document.getElementById('compare-left-lbl');
const compareButtons = [...document.querySelectorAll('[data-compare]')];
const evoNoteVer = document.getElementById('evo-note-ver');
const evoNoteTitle = document.getElementById('evo-note-title');
const evoNoteDesc = document.getElementById('evo-note-desc');
const evoNoteList = document.getElementById('evo-note-list');
const evoSq = document.getElementById('evo-sq');

function setCompareSource(idx) {
  const d = EVO_DATA[idx];
  if (!d) return;
  compareBefore.src = d.img;
  compareLeftLbl.textContent = d.shortLbl;
  compareButtons.forEach((b) => b.classList.toggle('is-active', Number(b.dataset.compare) === idx));
}

function updateCompareSplit(pct) {
  compareBefore.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
  compareHandle.style.left = `${pct}%`;
}
compareRange.addEventListener('input', () => updateCompareSplit(Number(compareRange.value)));
compareButtons.forEach((b) => b.addEventListener('click', () => setCompareSource(Number(b.dataset.compare))));

evoCards.forEach((card) => {
  card.addEventListener('click', () => {
    const idx = Number(card.dataset.evo);
    const d = EVO_DATA[idx];
    evoCards.forEach((c) => {
      const sel = c === card;
      c.classList.toggle('is-selected', sel);
      c.setAttribute('aria-selected', String(sel));
    });
    evoNoteVer.textContent = d.ver;
    evoNoteTitle.textContent = d.title;
    evoNoteDesc.textContent = d.desc;
    evoSq.className = d.accentCyan ? 'sq sq--cyan' : 'sq';
    evoNoteList.innerHTML = d.points.map((pt) => `<li>${pt}</li>`).join('');
    if (idx < 3) setCompareSource(idx);
  });
});

// ---------------- Spec Tabs ----------------
const tabButtons = [...document.querySelectorAll('.tab-btn')];
const specPanels = [...document.querySelectorAll('.spec-panel')];
tabButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const targetId = btn.getAttribute('aria-controls');
    tabButtons.forEach((b) => b.setAttribute('aria-selected', String(b === btn)));
    specPanels.forEach((p) => { p.hidden = p.id !== targetId; });
  });
});

// ---------------- Horizontal member showcases (Faculty + Team) ----------------
function createShowcase(sectionEl, counterEl, hintEl) {
  const track = sectionEl?.querySelector('.team-track');
  const members = [...(sectionEl?.querySelectorAll('.team-member') || [])];
  const dots = [...(sectionEl?.querySelectorAll('.team-dot') || [])];
  const sc = { section: sectionEl, track, members, dots, counter: counterEl, hint: hintEl, step: 0, x: 0, targetIdx: 0, activeIdx: -1 };
  dots.forEach((dot) => {
    dot.addEventListener('click', () => {
      if (!sectionEl || members.length < 2) return;
      const i = Number(dot.dataset.member);
      const range = Math.max(0, sectionEl.offsetHeight - window.innerHeight);
      const top = sectionEl.getBoundingClientRect().top + window.scrollY;
      const y = top + (i / (members.length - 1)) * range;
      if (lenis) lenis.scrollTo(y, { duration: 1.4 });
      else window.scrollTo({ top: y, behavior: 'smooth' });
    });
  });
  return sc;
}

const showcases = [
  createShowcase(document.getElementById('faculty'), document.getElementById('faculty-counter'), document.getElementById('faculty-scroll-hint')),
  createShowcase(teamSectionEl, teamCounterEl, teamHintEl),
];

function measureTeamStep() {
  showcases.forEach((sc) => {
    sc.step = sc.members.length > 1
      ? sc.members[1].offsetLeft - sc.members[0].offsetLeft
      : 0;
  });
}

measureTeamStep();

// ---------------- Animation Loop ----------------
let lastTime = performance.now();
let prevCoreFade = -1;
let lastDimmedRender = -Infinity;
let pendingScrollYaw = 0;
const swayedCamPos = new THREE.Vector3();

function tick(now) {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - lastTime) * 0.001);
  lastTime = now;

  if (lenis) lenis.raf(now);
  if (scrollDirty) {
    scrollDirty = false;
    onScrollUpdate();
  }

  // Horizontal showcase tracks (Faculty + Team): glide toward snapped member position
  showcases.forEach((sc) => {
    if (!sc.track || !sc.members.length || sc.step <= 0) return;
    const targetX = -sc.targetIdx * sc.step;
    const k = reduceMotion ? 1 : 1 - Math.pow(0.0009, dt);
    sc.x += (targetX - sc.x) * k;
    if (Math.abs(targetX - sc.x) < 0.1) sc.x = targetX;
    sc.track.style.transform = `translate3d(${sc.x}px,0,0)`;
    if (sc.targetIdx !== sc.activeIdx) {
      sc.activeIdx = sc.targetIdx;
      sc.members.forEach((m, i) => m.classList.toggle('is-active', i === sc.activeIdx));
      sc.dots.forEach((d, i) => {
        const on = i === sc.activeIdx;
        d.classList.toggle('is-active', on);
        d.setAttribute('aria-current', on ? 'true' : 'false');
      });
      if (sc.counter) sc.counter.textContent = String(sc.activeIdx + 1).padStart(2, '0');
    }
  });

  // Ambient model motion — cheap, keeps the dimmed backdrop alive too
  const tSec = now * 0.001;
  if (rovRoot && !reduceMotion) {
    const floatAmp = isInspecting ? 0.0025 : 0.005;
    rovPivot.position.y = Math.sin(tSec * 1.15) * floatAmp;
    rovPivot.rotation.z = Math.sin(tSec * 0.72) * 0.01;
  }
  const dyScroll = window.scrollY - prevScrollY;
  prevScrollY = window.scrollY;
  if (modelSpinEnabled && !reduceMotion) {
    // Ambient rev + scroll-coupled yaw: the vehicle turns while the page moves,
    // so no chapter ever looks frozen — including dimmed backdrops
    pendingScrollYaw = clamp(pendingScrollYaw + dyScroll * 0.00035, -0.6, 0.6);
    const yawStep = pendingScrollYaw * (1 - Math.exp(-dt * 7));
    pendingScrollYaw -= yawStep;
    modelSpinAngle = (modelSpinAngle + dt * Math.PI * 2 / 60 + yawStep) % (Math.PI * 2);
  }
  rovPivot.rotation.y = modelSpinAngle;
  updateAuvLights(dt);
  updateThrusters(dt);
  particles.rotation.y = tSec * (isSubsea ? 0.032 : 0.014);
  if (isSubsea && !reduceMotion) {
    particles.position.y = Math.sin(tSec * 0.45) * 0.04;
  } else {
    particles.position.y = 0;
  }

  // Smoothly lerp explode state
  const expLerp = reduceMotion ? 1 : 1 - Math.pow(0.0015, dt);
  if (Math.abs(targetExplode - currentExplode) > 0.0004) {
    currentExplode = lerp(currentExplode, targetExplode, expLerp);
    if (rovRoot) applyExplode(currentExplode);
    hudExplode.textContent = `${Math.round(currentExplode * 100)}%`;
  }

  // Smooth material opacity fade during Pressure Core chapter
  if (!isInspecting && currentRenderMode === 'solid' && rovRoot) {
    if (Math.abs(currentCoreReveal - prevCoreFade) > 0.005) {
      applyMaterialMode('solid', currentCoreReveal);
      prevCoreFade = currentCoreReveal;
    }
  } else {
    prevCoreFade = -1;
  }

  // Camera follow vs interactive orbit
  if (isInspecting) {
    controls.update();
  } else if (isBrollActive && rovRoot) {
    const elapsed = reduceMotion ? 0 : (now - brollStartedAt) % (BROLL_SHOT_MS * BROLL_SHOTS.length);
    const shotIndex = Math.floor(elapsed / BROLL_SHOT_MS);
    const shotTime = elapsed - shotIndex * BROLL_SHOT_MS;
    const nextShot = (shotIndex + 1) % BROLL_SHOTS.length;
    const move = smoothstep(0, 1, clamp((shotTime - BROLL_HOLD_MS) / BROLL_MOVE_MS, 0, 1));
    const currentShot = BROLL_SHOTS[shotIndex];
    const upcomingShot = BROLL_SHOTS[nextShot];
    const shotRadius = lerp(BROLL_SHOT_RADII[shotIndex], BROLL_SHOT_RADII[nextShot], move);
    brollNextDirection.copy(upcomingShot.offset).normalize();
    brollCameraOffset.copy(currentShot.offset).normalize()
      .lerp(brollNextDirection, move)
      .normalize()
      .multiplyScalar(shotRadius);
    const drift = reduceMotion ? 0 : Math.sin(now * 0.00028) * 0.035;
    brollCameraOffset.applyAxisAngle(brollWorldUp, drift);
    if (!reduceMotion) {
      brollCameraOffset.multiplyScalar(1 + Math.sin(now * 0.0002) * 0.012);
      brollCameraOffset.y += Math.sin(now * 0.00037) * 0.018;
    }
    if (window.innerWidth < 720) brollCameraOffset.multiplyScalar(1.2);
    const currentAnchor = brollTargetCenters.get(currentShot.target) || modelCoreCenter;
    const upcomingAnchor = brollTargetCenters.get(upcomingShot.target) || modelCoreCenter;
    const focusWeight = currentShot.target === 'hull' ? 0 : 0.22;
    const nextFocusWeight = upcomingShot.target === 'hull' ? 0 : 0.22;
    brollCameraTarget.copy(modelCoreCenter).lerp(currentAnchor, focusWeight);
    brollNextTarget.copy(modelCoreCenter).lerp(upcomingAnchor, nextFocusWeight);
    brollCameraTarget.lerp(brollNextTarget, move);
    if (!reduceMotion) brollCameraTarget.y += Math.sin(now * 0.00032 + 0.8) * 0.012;
    if (shotIndex !== lastBrollShot) {
      lastBrollShot = shotIndex;
      // Update feature callout
      if (brollFeatureEl && brollFeatureNum && brollFeatureTitle && brollFeatureDesc) {
        const shot = BROLL_SHOTS[shotIndex];
        brollFeatureNum.textContent = `0${shotIndex + 1}`;
        brollFeatureTitle.textContent = shot.title;
        brollFeatureDesc.textContent = shot.desc;
      }
      // Update shot indicators
      brollShotIndicators.forEach((el, idx) => {
        el.classList.toggle('is-active', idx === shotIndex);
      });
    }
    const camLerp = reduceMotion ? 1 : 1 - Math.pow(0.0008, dt);
    brollCameraDestination.copy(modelCoreCenter).add(brollCameraOffset);
    camera.position.lerp(brollCameraDestination, camLerp);
    controls.target.lerp(brollCameraTarget, camLerp);
    camera.lookAt(controls.target);
  } else {
    const camLerp = reduceMotion ? 1 : 1 - Math.pow(0.0008, dt);
    swayedCamPos.copy(desiredCamPos);
    if (!reduceMotion) {
      swayedCamPos.x += Math.sin(now * 0.00042) * 0.03;
      swayedCamPos.y += Math.sin(now * 0.00057 + 1.7) * 0.02;
    }
    camera.position.lerp(swayedCamPos, camLerp);
    controls.target.lerp(desiredTarget, camLerp);
    camera.lookAt(controls.target);
  }

  // Render every frame while visible; throttle to ~30fps while dimmed
  // so the ghosted backdrop keeps drifting instead of freezing on a stale frame
  const dimmed = stageDimmed && !isInspecting;
  if (!dimmed || now - lastDimmedRender > 30) {
    lastDimmedRender = dimmed ? now : lastDimmedRender;
    renderer.render(scene, camera);
    updateCallouts();
  }
}

onScrollUpdate();
requestAnimationFrame(tick);

// ---------------- Underwater Fluid Pointer & Sonar Reticle ----------------
(() => {
  const reticle = document.getElementById('cursor-reticle');
  const ring = document.getElementById('cursor-ring');
  const dot = document.getElementById('cursor-dot');
  const wakeCanvas = document.getElementById('cursor-wake');
  if (!reticle || !ring || !dot || reduceMotion) return;
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  reticle.classList.add('is-active');
  document.documentElement.classList.add('has-custom-cursor');

  const ctx = wakeCanvas ? wakeCanvas.getContext('2d') : null;
  let w = window.innerWidth;
  let h = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

  const resizeWake = () => {
    if (!wakeCanvas || !ctx) return;
    w = window.innerWidth;
    h = window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    wakeCanvas.width = Math.round(w * dpr);
    wakeCanvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  if (wakeCanvas && ctx) {
    wakeCanvas.classList.add('is-active');
    resizeWake();
    window.addEventListener('resize', resizeWake, { passive: true });
  }

  let tx = -100, ty = -100, rx = -100, ry = -100;
  let prevX = -100, prevY = -100;
  let isHover = false;
  let rafId = 0;

  const trail = [];   // { x, y, t }
  const bubbles = []; // { x, y, vx, vy, r, t, life, phase }
  const ripples = []; // { x, y, t, life }
  const TRAIL_LIFE = 420;

  const loop = (now) => {
    // Hydrodynamic damping on outer ring (feels like moving through water)
    rx += (tx - rx) * 0.14;
    ry += (ty - ry) * 0.14;
    dot.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    ring.style.transform = `translate3d(${rx.toFixed(2)}px, ${ry.toFixed(2)}px, 0)`;

    let active = Math.abs(tx - rx) > 0.15 || Math.abs(ty - ry) > 0.15;

    if (ctx) {
      ctx.clearRect(0, 0, w, h);

      // Prune expired points
      while (trail.length && now - trail[0].t > TRAIL_LIFE) trail.shift();

      // 1. Minimal silky fluid wake ribbon
      if (trail.length > 2) {
        active = true;
        const rgb = isHover ? '255, 110, 128' : isSubsea ? '94, 234, 212' : '56, 189, 248';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const age = 1 - (now - p1.t) / TRAIL_LIFE;
          if (age <= 0) continue;
          const ease = age * age;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.strokeStyle = `rgba(${rgb}, ${(ease * 0.24).toFixed(3)})`;
          ctx.lineWidth = 0.6 + ease * 3.0;
          ctx.stroke();
        }
      }

      // 2. Micro-bubbles rising gently from movement wake
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        const u = (now - b.t) / b.life;
        if (u >= 1) {
          bubbles.splice(i, 1);
          continue;
        }
        active = true;
        b.x += b.vx + Math.sin(now * 0.008 + b.phase) * 0.18;
        b.y += b.vy;
        b.vx *= 0.96;
        const alpha = (1 - u) * (1 - u) * 0.42;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // 3. Minimal sonar click ripple
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        const u = (now - rp.t) / rp.life;
        if (u >= 1) {
          ripples.splice(i, 1);
          continue;
        }
        active = true;
        const ease = 1 - Math.pow(1 - u, 3);
        const rad = 12 + ease * 34;
        const alpha = (1 - u) * 0.38;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rad, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(94, 234, 212, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
    }

    if (active) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = 0;
    }
  };

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const now = performance.now();
    tx = e.clientX;
    ty = e.clientY;
    if (prevX < 0) { prevX = tx; prevY = ty; rx = tx; ry = ty; }

    const dx = tx - prevX;
    const dy = ty - prevY;
    const dist = Math.hypot(dx, dy);
    prevX = tx;
    prevY = ty;

    reticle.classList.add('is-visible');
    const target = e.target instanceof Element ? e.target : null;
    const isTextEntry = Boolean(target?.closest?.('textarea, [contenteditable="true"], input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="color"]):not([type="file"])'));
    isHover = Boolean(target?.closest?.('a, button, [role="button"], [role="tab"], [role="switch"], input[type="range"], input[type="checkbox"], input[type="radio"], select, summary, label[for], .evo-card'));
    reticle.classList.toggle('is-native', isTextEntry);
    reticle.classList.toggle('is-hover', isHover);

    if (ctx && !isTextEntry && dist > 1.5) {
      trail.push({ x: tx, y: ty, t: now });
      if (trail.length > 26) trail.shift();

      // Shed 1 subtle micro-bubble on brisk motion, capped at 14 active
      if (dist > 10 && bubbles.length < 14 && Math.random() < 0.45) {
        bubbles.push({
          x: tx + (Math.random() - 0.5) * 6,
          y: ty + (Math.random() - 0.5) * 6,
          vx: -dx * 0.03 + (Math.random() - 0.5) * 0.25,
          vy: -0.45 - Math.random() * 0.55,
          r: 1.1 + Math.random() * 1.5,
          t: now,
          life: 520 + Math.random() * 360,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }

    if (!rafId) rafId = requestAnimationFrame(loop);
  }, { passive: true });

  window.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    reticle.classList.add('is-down');

    const ripple = document.createElement('span');
    ripple.className = 'cursor-reticle__ripple';
    ripple.style.left = `${e.clientX}px`;
    ripple.style.top = `${e.clientY}px`;
    ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    reticle.appendChild(ripple);
  }, { passive: true });

  window.addEventListener('pointerup', () => reticle.classList.remove('is-down'), { passive: true });
  document.addEventListener('mouseleave', () => {
    reticle.classList.remove('is-visible');
    prevX = -100;
    prevY = -100;
  });
})();
