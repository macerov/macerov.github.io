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
const revealEls = [...document.querySelectorAll('[data-reveal]')];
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
const modeButtons = [...document.querySelectorAll('[data-mode]')];
const thrustButtons = [...document.querySelectorAll('[data-thrust]')];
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
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 3),
    smoothWheel: true,
    wheelMultiplier: 0.9,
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
  antialias: false,
  alpha: true,
  powerPreference: 'high-performance',
});
// The final CAD export is much denser than the previous web model. Render at
// native-ish resolution to keep the scene responsive on laptops and phones.
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.15));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;

const scene = new THREE.Scene();
// Deep ocean navy far fog blending floor edges seamlessly
scene.fog = new THREE.Fog(0x060b12, 2.2, 5.4);

const camera = new THREE.PerspectiveCamera(35, window.innerWidth / window.innerHeight, 0.01, 20);
camera.position.set(0.72, 0.36, 0.78);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.minDistance = 0.22;
controls.maxDistance = 2.6;
controls.target.set(-0.08, -0.05, 0);
controls.enabled = false;
controls.autoRotate = true;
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
  floor.position.y = -0.095;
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
const explodeEntries = []; // { node, origLocal, worldDir, offsetMag, delay, parentGroup }
const guideLinesGroup = new THREE.Group();
rovPivot.add(guideLinesGroup);
let guideLinePairs = []; // { lineMat, posAttr, startWorldLocalToPivot, node }
const meshMeta = new Map(); // mesh.uuid -> { origMat, origColor, isAcrylic, isOuter, label }
const pickableMeshes = [];
const calloutAnchors = {}; // key -> THREE.Object3D

let isInspecting = false;
let isSubsea = false;
let thrustMode = 'off'; // 'off' | 'hover' | 'forward' | 'dive'
const thrusterRigs = [];
let _blurDiscTex = null;
let _wakeTex = null;

function getBlurDiscTexture() {
  if (_blurDiscTex) return _blurDiscTex;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const cx = 128, cy = 128;
  // Soft radial ring matching blade sweep (R=14..30mm normalized)
  const g = ctx.createRadialGradient(cx, cy, 46, cx, cy, 126);
  g.addColorStop(0.0, 'rgba(180,235,250,0)');
  g.addColorStop(0.28, 'rgba(160,225,245,0.22)');
  g.addColorStop(0.75, 'rgba(120,210,238,0.16)');
  g.addColorStop(0.95, 'rgba(100,195,228,0.28)');
  g.addColorStop(1.0, 'rgba(100,195,228,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  // Subtle 3-blade swirl streaks
  for (let i = 0; i < 3; i++) {
    const a0 = (i / 3) * Math.PI * 2;
    ctx.strokeStyle = 'rgba(210,245,255,0.28)';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(cx, cy, 92, a0, a0 + 0.9);
    ctx.stroke();
  }
  _blurDiscTex = new THREE.CanvasTexture(c);
  return _blurDiscTex;
}

function getWakeTexture() {
  if (_wakeTex) return _wakeTex;
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, 'rgba(110,220,245,0.0)');
  g.addColorStop(0.18, 'rgba(110,220,245,0.42)');
  g.addColorStop(0.55, 'rgba(70,190,225,0.14)');
  g.addColorStop(1.0, 'rgba(40,150,190,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  // Subtle flow streak lines
  for (let x = 8; x < 128; x += 18) {
    ctx.fillStyle = 'rgba(190,242,255,0.12)';
    ctx.fillRect(x, 12, 3, 220);
  }
  _wakeTex = new THREE.CanvasTexture(c);
  return _wakeTex;
}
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

function tuneMaterial(mat) {
  const nm = (mat.name || '').toLowerCase();
  const c = mat.color ? mat.color.clone() : new THREE.Color(0.62, 0.64, 0.66);

  // New final export: mat_1 is the dark thruster housing material, not acrylic.
  if (nm === 'mat_1') {
    return {
      mat: new THREE.MeshStandardMaterial({
      name: mat.name,
      color: new THREE.Color(0x1d1f24),
      metalness: 0.54,
      roughness: 0.34,
      envMapIntensity: 0.98,
      }),
      isAcrylic: false,
    };
  }

  // New final export: mat_2 is the red frame material.
  if (nm === 'mat_2') {
    return {
      mat: new THREE.MeshStandardMaterial({
        name: mat.name,
        color: new THREE.Color(0x941a20),
        metalness: 0.42,
        roughness: 0.3,
        envMapIntensity: 0.95,
      }),
      isAcrylic: false,
    };
  }

  // New final export: mat_3 is the neutral structural metal.
  if (nm === 'mat_3') {
    return {
      mat: new THREE.MeshStandardMaterial({
        name: mat.name,
        color: new THREE.Color(0x9096a0),
        metalness: 0.78,
        roughness: 0.28,
        envMapIntensity: 0.95,
      }),
      isAcrylic: false,
    };
  }

  // Thrusters & dark collars (mat_0, mat_4, mat_6, mat_9) — true neutral satin charcoal-black
  if (nm === 'mat_0' || nm === 'mat_4' || nm === 'mat_6') {
    return {
      mat: new THREE.MeshStandardMaterial({
        name: mat.name,
        color: new THREE.Color(nm === 'mat_4' ? 0x1d1f24 : 0x262930),
        metalness: 0.54,
        roughness: 0.34,
        envMapIntensity: 0.98,
      }),
      isAcrylic: false,
    };
  }

  // Fasteners, steel pods & neutral hardware — pure untinted brushed stainless steel
  const lum = c.r * 0.299 + c.g * 0.587 + c.b * 0.114;
  // Preserve CAD-exported base colors for components without a specific
  // viewer override. The previous grayscale pass washed out the hull details.
  return {
    mat: new THREE.MeshStandardMaterial({
      name: mat.name,
      color: c,
      metalness: lum > 0.3 ? 0.82 : 0.5,
      roughness: 0.27,
      envMapIntensity: 0.95,
    }),
    isAcrylic: false,
  };
}

function getExplodeOffsetWorld(name, worldCtr) {
  const n = norm(name);
  const sx = worldCtr.x >= 0 ? 1 : -1;
  const sy = worldCtr.y >= 0 ? 1 : -1;
  const sz = worldCtr.z >= 0 ? 1 : -1;

  // Inner EL_HOUSING parts
  if (n.includes('endcap3mm')) return { vec: new THREE.Vector3(0.20, 0, 0), delay: 0.08 };
  if (n.includes('endcap241126')) return { vec: new THREE.Vector3(-0.20, 0, 0), delay: 0.08 };
  if (n.includes('4500orange')) return { vec: new THREE.Vector3(-0.02, -0.095, 0), delay: 0.28 };
  if (n.includes('hallsensor')) return { vec: new THREE.Vector3(-0.03, 0.115, 0), delay: 0.30 };
  if (n.includes('component13')) return { vec: new THREE.Vector3(0, 0.055, 0), delay: 0.24 };
  if (n.startsWith('plate')) return { vec: new THREE.Vector3(0.035, -0.035, 0), delay: 0.20 };

  // Outer armor & frame
  if (n.includes('sidecoversharp')) {
    return { vec: new THREE.Vector3(sx * 0.175, 0.0, sz * 0.175), delay: 0.0 };
  }
  if (n.startsWith('u2mini')) {
    if (Math.abs(worldCtr.x) > 0.12) {
      // Corner horizontal thrusters
      return { vec: new THREE.Vector3(sx * 0.125, 0.015 * sy, sz * 0.125), delay: 0.05 };
    }
    // Inner vertical heave thrusters
    return { vec: new THREE.Vector3(sx * 0.045, -0.095, sz * 0.115), delay: 0.12 };
  }
  if (n.startsWith('arm')) {
    return { vec: new THREE.Vector3(0, sy * 0.145, sz * 0.065), delay: 0.04 };
  }
  if (n.startsWith('holdermain')) {
    return { vec: new THREE.Vector3(worldCtr.x * 0.22, sy * 0.13, 0), delay: 0.14 };
  }
  if (n.startsWith('component18')) {
    return { vec: new THREE.Vector3(worldCtr.x * 0.32, 0.04, 0), delay: 0.22 };
  }
  if (n.startsWith('cchannel')) {
    return { vec: new THREE.Vector3(sx * 0.05, 0.035, sz * 0.095), delay: 0.16 };
  }
  if (n.includes('component72')) {
    return { vec: new THREE.Vector3(-0.02, 0.185, 0), delay: 0.10 };
  }
  if (n.includes('01168')) {
    return { vec: new THREE.Vector3(-0.02, 0.145, 0), delay: 0.14 };
  }
  if (n.includes('screw') || n.startsWith('nut')) {
    return { vec: new THREE.Vector3(sx * 0.08, sy * 0.175, sz * 0.08), delay: 0.02 };
  }
  return null;
}

const loader = new GLTFLoader();
// The updated CAD export uses dense per-part meshes whose blade geometry no
// longer matches the old viewer's hard-coded propeller split coordinates.
const enableLegacyPropellerDeformation = false;
loader.load(
  'assets/models/rov.glb',
  (gltf) => {
    rovRoot = gltf.scene;
    // STEP export uses Y as the long hull axis; the viewer expects Y-up with
    // the vehicle's long axis along Z. Rotate and slightly reduce for framing.
    rovRoot.rotation.x = Math.PI / 2;
    rovRoot.scale.setScalar(0.72);
    rovPivot.add(rovRoot);

    const addViewerPart = (mesh, label, isAcrylic = false) => {
      mesh.name = label;
      mesh.userData.viewerAdded = true;
      mesh.traverse((part) => {
        if (!part.isMesh) return;
        part.userData.viewerAdded = true;
        meshMeta.set(part.uuid, {
          mesh: part,
          origColor: part.material.color.clone(),
          origOpacity: part.material.opacity,
          origTransparent: part.material.transparent,
          origDepthWrite: part.material.depthWrite,
          isAcrylic,
          isOuter: false,
          label,
        });
        pickableMeshes.push(part);
      });
      rovRoot.add(mesh);
    };

    // This STEP export omits the central acrylic cylinder. Recreate its known
    // 280 x 100 mm envelope so the end caps enclose a visible hull again.
    const hullMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x9fb4c0,
      metalness: 0.02,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.28, 48, 1, true), hullMaterial);
    hull.rotation.z = Math.PI / 2; // source hull axis is X; viewer rotation maps it along Z
    hull.renderOrder = 9;
    addViewerPart(hull, 'Main Acrylic Hull', true);

    // Add the four separate red buoyancy-tube clamps visible in the final design.
    const clampMaterial = new THREE.MeshStandardMaterial({ color: 0x941a20, metalness: 0.42, roughness: 0.3 });
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.0045, 10, 32), clampMaterial.clone());
      clamp.position.set(sx * 0.052, sy * 0.073, sx * 0.084);
      clamp.rotation.y = Math.PI / 2;
      addViewerPart(clamp, `Buoyancy Tube Clamp ${sx > 0 ? 'R' : 'L'}${sy > 0 ? 'F' : 'A'}`);
    }

    // Upgrade materials once per shared material name
    const matCache = new Map();
    const outerKeywords = ['sidecover', 'arm', 'holdermain', 'cchannel', 'component18', 'component72'];

    rovRoot.traverse((obj) => {
      if (!obj.isMesh || obj.userData.viewerAdded) return;
      const orig = obj.material;
      const key = orig.name || orig.uuid;
      let tuned = matCache.get(key);
      if (!tuned) {
        tuned = tuneMaterial(orig);
        matCache.set(key, tuned);
      }
      const ancestorNames = [];
      let p = obj;
      while (p && p !== rovRoot) {
        ancestorNames.push(p.name || '');
        p = p.parent;
      }
      // In the final STEP export the acrylic shell is unnamed and carries
      // mat_5 under EL_HOUSING. Keep lamp lenses elsewhere fully opaque.
      const acrylicShell = key.toLowerCase() === 'mat_5' && ancestorNames.some((nm) => norm(nm).includes('elhousing'));
      if (acrylicShell) {
        tuned = {
          mat: new THREE.MeshPhysicalMaterial({
            name: 'Acrylic Hull',
            color: orig.color ? orig.color.clone().lerp(new THREE.Color(0xdce6f0), 0.35) : new THREE.Color(0xdce6f0),
            metalness: 0.02,
            roughness: 0.08,
            clearcoat: 1,
            clearcoatRoughness: 0.05,
            transparent: true,
            opacity: 0.3,
            depthWrite: false,
            side: THREE.DoubleSide,
          }),
          isAcrylic: true,
        };
      }
      const isOuter = ancestorNames.some((nm) => {
        const k = norm(nm);
        return outerKeywords.some((kw) => k.includes(kw));
      });
      const matInstance = tuned.mat.clone();
      obj.material = matInstance;
      obj.castShadow = false;
      obj.receiveShadow = false;

      if (tuned.isAcrylic) {
        obj.renderOrder = 10;
      }

      meshMeta.set(obj.uuid, {
        mesh: obj,
        origColor: matInstance.color.clone(),
        origOpacity: matInstance.opacity,
        origTransparent: matInstance.transparent,
        origDepthWrite: matInstance.depthWrite,
        isAcrylic: tuned.isAcrylic,
        isOuter,
        label: cleanLabel(ancestorNames[0] || obj.name),
      });
      pickableMeshes.push(obj);
    });

    // Update matrices before measuring world centroids
    rovPivot.updateMatrixWorld(true);

    // The optimized export batches each thruster assembly. Add lightweight
    // three-blade spinners at the eight duct faces so the existing thrust
    // preview controls still have a visible moving propeller.
    const spinnerMat = new THREE.MeshStandardMaterial({
      color: 0xaeb8c2, metalness: 0.62, roughness: 0.28, side: THREE.DoubleSide,
    });
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0.004, 0.004);
    bladeShape.quadraticCurveTo(0.014, 0.008, 0.032, 0.021);
    bladeShape.quadraticCurveTo(0.027, 0.006, 0.010, -0.002);
    bladeShape.lineTo(0.004, 0.004);
    const bladeGeo = new THREE.ShapeGeometry(bladeShape, 8);
    const thrusterGroups = [];
    rovRoot.traverse((obj) => {
      if (!obj.isGroup || !norm(obj.name).startsWith('u2mini')) return;
      if (norm(obj.name).includes('mirror2mirror')) return;
      thrusterGroups.push(obj);
    });
    thrusterGroups.forEach((thruster, index) => {
      const tb = new THREE.Box3().setFromObject(thruster);
      if (tb.isEmpty()) return;
      const worldCenter = tb.getCenter(new THREE.Vector3());
      const center = rovRoot.worldToLocal(worldCenter.clone());
      const isVertical = Math.abs(center.x) < 0.12;
      const axis = isVertical
        ? new THREE.Vector3(0, 0, 1)
        : new THREE.Vector3(Math.sign(center.x) || 1, 0, Math.sign(center.y) || 1).normalize();
      const spinner = new THREE.Group();
      spinner.name = `Thruster Spinner ${index + 1}`;
      spinner.position.copy(center).addScaledVector(axis, 0.041);
      spinner.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), axis);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.012, 16), spinnerMat);
      hub.rotation.x = Math.PI / 2;
      spinner.add(hub);
      for (let blade = 0; blade < 3; blade++) {
        const prop = new THREE.Mesh(bladeGeo, spinnerMat);
        prop.rotation.z = blade * (Math.PI * 2 / 3);
        spinner.add(prop);
      }
      addViewerPart(spinner, spinner.name);
      thrusterRigs.push({ propPivot: spinner, omega: 0, isVertical, isNegSide: center.x < 0 });
    });

    // Collect top-level parts + EL_HOUSING children for clean engineering disassembly
    const assemblyNodes = [];
    rovRoot.children.forEach((child) => {
      const ck = norm(child.name);
      if (ck.includes('rovmanmetalsharp')) {
        child.children.forEach((sub) => {
          if (norm(sub.name).includes('elhousing')) {
            sub.children.forEach((coreSub) => assemblyNodes.push(coreSub));
          } else {
            assemblyNodes.push(sub);
          }
        });
      } else if (ck.includes('elhousing')) {
        child.children.forEach((coreSub) => assemblyNodes.push(coreSub));
      } else {
        assemblyNodes.push(child);
      }
    });

    const box = new THREE.Box3();
    const ctr = new THREE.Vector3();
    const guideMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });

    assemblyNodes.forEach((node) => {
      const nm = node.name || '';
      const nk = norm(nm);
      box.setFromObject(node);
      if (box.isEmpty()) return;
      box.getCenter(ctr);

      // Save key callout anchor objects (works with sanitized GLTF node names)
      if (nk.includes('sidecoversharp') && !calloutAnchors.cover && ctr.x > 0 && ctr.z > 0) {
        calloutAnchors.cover = node;
      }
      if (nk.startsWith('u2mini') && !calloutAnchors.thruster && ctr.x > 0.12 && ctr.z > 0.12) {
        calloutAnchors.thruster = node;
      }
      if (nk.startsWith('holdermain') && !calloutAnchors.holder && ctr.y > 0 && Math.abs(ctr.x) < 0.05) {
        calloutAnchors.holder = node;
      }
      if (nk.includes('endcap3mm')) calloutAnchors.core = node;
      if (nk.includes('4500orange')) calloutAnchors.battery = node;
      if (nk.includes('hallsensor')) calloutAnchors.sensor = node;

      const spec = getExplodeOffsetWorld(nm, ctr);
      if (!spec) return;

      // Split the ACTUAL CAD 3-blade propeller out of each U2_Mini mesh so the real blades spin!
      if (nk.startsWith('u2mini') && enableLegacyPropellerDeformation) {
        const isDuplicateCorner = nk.includes('mirror2mirror');
        if (isDuplicateCorner) {
          // Hide accidental overlapping duplicate corner thruster at (-180, 0, 190)mm
          // so the symmetric (-173, 0, 194)mm pod renders cleanly with no intersecting blades.
          node.visible = false;
          return;
        }
        const u2Meshes = [];
        node.traverse((m) => {
          if (m.isMesh && m.geometry && m.geometry.index) u2Meshes.push(m);
        });
        u2Meshes.forEach((mesh) => {
          if (!mesh.geometry || !mesh.geometry.index) return;
          // CRITICAL: GLTFLoader shares BufferGeometry across mirrored/reused U2_Mini nodes
          // (mesh 26/29/30 and 32/33). Clone per instance before mutating index so NO thruster
          // loses its propeller blades or wake cone!
          const geo = mesh.geometry.clone();
          mesh.geometry = geo;
          const pos = geo.attributes.position;
          const idx = geo.index;
          if (!pos || !idx) return;

          // Verified exact local axis & blade band for every U2_Mini thruster in rov.glb
          const cx = 0.17719;
          const cy = -0.00083;
          let zMin = Infinity;
          let zMax = -Infinity;
          for (let i = 0; i < pos.count; i++) {
            const zv = pos.getZ(i);
            if (zv < zMin) zMin = zv;
            if (zv > zMax) zMax = zv;
          }
          const isNegSide = (zMin + zMax) * 0.5 < 0;
          const bandMin = isNegSide ? -0.0285 : 0.0095;
          const bandMax = isNegSide ? -0.0095 : 0.0285;
          const cz = isNegSide ? -0.0183 : 0.0183;
          const rMaxLimit = 0.0308;

          const statorIdx = [];
          const propIdx = [];
          for (let i = 0; i < idx.count; i += 3) {
            const a = idx.getX(i);
            const b = idx.getX(i + 1);
            const c = idx.getX(i + 2);
            const za = pos.getZ(a), zb = pos.getZ(b), zc = pos.getZ(c);
            const tZMin = Math.min(za, zb, zc);
            const tZMax = Math.max(za, zb, zc);
            if (tZMin >= bandMin && tZMax <= bandMax) {
              const ra = Math.hypot(pos.getX(a) - cx, pos.getY(a) - cy);
              const rb = Math.hypot(pos.getX(b) - cx, pos.getY(b) - cy);
              const rc = Math.hypot(pos.getX(c) - cx, pos.getY(c) - cy);
              if (Math.max(ra, rb, rc) <= rMaxLimit) {
                propIdx.push(a, b, c);
                continue;
              }
            }
            statorIdx.push(a, b, c);
          }

          if (propIdx.length < 300) return;

          // Keep only stationary shroud, mounting flange, stators & nose cones on original mesh
          geo.setIndex(statorIdx);
          geo.computeBoundingSphere();

          // Create dedicated propeller geometry centered at (0, 0, 0) on the exact shaft axis
          const propGeo = geo.clone();
          propGeo.setIndex(propIdx);
          propGeo.translate(-cx, -cy, -cz);
          propGeo.computeBoundingSphere();

          // Pivot lives INSIDE mesh at exact shaft center (cx, cy, cz) so it inherits
          // mesh's exact GLTF [mat] rotation/translation (zero offset or misalignment!)
          const propPivot = new THREE.Group();
          propPivot.name = `${mesh.name}_propeller`;
          propPivot.position.set(cx, cy, cz);
          mesh.add(propPivot);

          // Satin brushed titanium finish so all 3 spinning blades remain clearly legible inside the shroud
          const propMat = mesh.material.clone();
          propMat.color.setHex(0x8e9aab);
          propMat.metalness = 0.65;
          propMat.roughness = 0.28;
          propMat.envMapIntensity = 1.3;
          propMat.emissive.setHex(0x101820);
          propMat.emissiveIntensity = 0.42;
          propMat.side = THREE.DoubleSide;

          const propMesh = new THREE.Mesh(propGeo, propMat);
          propMesh.name = `${mesh.name}_blades`;
          propPivot.add(propMesh);

          meshMeta.set(propMesh.uuid, {
            mesh: propMesh,
            origColor: propMat.color.clone(),
            origOpacity: propMat.opacity,
            origTransparent: propMat.transparent,
            origDepthWrite: propMat.depthWrite,
            isAcrylic: false,
            isOuter: false,
            label: 'U2_Mini 3-Blade Propeller',
          });
          pickableMeshes.push(propMesh);

          // Determine exact world orientation of this thruster's shaft axis
          mesh.updateWorldMatrix(true, false);
          const worldAxis = new THREE.Vector3(0, 0, 1).transformDirection(mesh.matrixWorld);
          const isVertical = Math.abs(worldAxis.y) > 0.7;

          // Subtle motion-blur disc on the blade plane (visible only while spinning fast)
          const blurTex = getBlurDiscTexture();
          const blurMat = new THREE.MeshBasicMaterial({
            map: blurTex,
            color: 0x9de6f5,
            transparent: true,
            opacity: 0.0,
            side: THREE.DoubleSide,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
          });
          const blurDisc = new THREE.Mesh(new THREE.CircleGeometry(0.030, 32), blurMat);
          blurDisc.visible = false;
          propPivot.add(blurDisc);

          // Soft gradient slipstream wake cone aligned dead-center on local Z shaft axis
          let wakeGroup = null;
          let wakeMat = null;
          if (!isDuplicateCorner) {
            const wakeLen = 0.095;
            const wakeGeo = new THREE.CylinderGeometry(0.038, 0.025, wakeLen, 24, 1, true);
            // Align cylinder height (Y) onto local Z axis: narrow end at duct exit, flaring outward
            wakeGeo.rotateX(Math.PI / 2);
            wakeGeo.translate(0, 0, wakeLen * 0.5 + 0.022);
            wakeMat = new THREE.MeshBasicMaterial({
              map: getWakeTexture(),
              color: 0x5bd8f0,
              transparent: true,
              opacity: 0.0,
              side: THREE.DoubleSide,
              depthWrite: false,
              blending: THREE.AdditiveBlending,
            });
            wakeGroup = new THREE.Group();
            // Attached directly to mesh at (cx, cy, cz) so it fires straight out the exact duct axis
            wakeGroup.position.set(cx, cy, cz);
            const wakeMesh = new THREE.Mesh(wakeGeo, wakeMat);
            wakeGroup.add(wakeMesh);
            wakeGroup.visible = false;
            mesh.add(wakeGroup);
          }

          thrusterRigs.push({
            propPivot,
            blurDisc,
            blurMat,
            wakeGroup,
            wakeMat,
            isVertical,
            isNegSide,
            omega: 0,
          });
        });
      }

      // Convert world offset vector into node.parent's local space so mirror/rotated parents stay exact
      const origWorld = new THREE.Vector3();
      node.getWorldPosition(origWorld);
      const targetWorld = origWorld.clone().add(spec.vec);
      const origLocal = node.position.clone();
      const targetLocal = node.parent.worldToLocal(targetWorld.clone());
      const localDelta = targetLocal.sub(origLocal);

      explodeEntries.push({
        node,
        origLocal,
        localDelta,
        delay: spec.delay,
      });

      // Add subtle guide line for major components (skip tiny screws/nuts)
      if (!nk.includes('screw') && !nk.startsWith('nut') && !nk.startsWith('component18') && !nk.startsWith('cchannel')) {
        const startLocal = rovPivot.worldToLocal(ctr.clone());
        const arr = new Float32Array([
          startLocal.x, startLocal.y, startLocal.z,
          startLocal.x, startLocal.y, startLocal.z,
        ]);
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        const line = new THREE.Line(g, guideMat);
        guideLinesGroup.add(line);
        guideLinePairs.push({
          posAttr: g.getAttribute('position'),
          origCtr: startLocal.clone(),
          node,
          localBoxCenter: node.worldToLocal(ctr.clone()),
        });
      }
    });

    guideLinesGroup.userData.mat = guideMat;

    // Finish intro loader cleanly
    introFill.style.transform = 'scaleX(1)';
    introStatus.textContent = 'Ready · 461,908 triangles';
    setTimeout(() => {
      introEl.classList.add('is-done');
    }, 320);

    // Trigger initial layout read
    onScrollUpdate();
  },
  (evt) => {
    if (evt.total) {
      const pct = Math.min(99, Math.round((evt.loaded / evt.total) * 100));
      introFill.style.transform = `scaleX(${pct / 100})`;
      introStatus.textContent = `Loading 3D assembly · ${pct}%`;
    } else {
      const mb = (evt.loaded / (1024 * 1024)).toFixed(1);
      introStatus.textContent = `Streaming 3D assembly · ${mb} MB`;
    }
  },
  (err) => {
    console.error('GLB load failed:', err);
    introStatus.textContent = 'Could not load rov.glb — serve via local HTTP server.';
  }
);

// ---------------- Render Modes & Explode Application ----------------
function applyExplode(amount) {
  for (let i = 0; i < explodeEntries.length; i++) {
    const e = explodeEntries[i];
    const localT = smoothstep(e.delay * 0.65, 1.0 - (0.3 - e.delay) * 0.35, amount);
    e.node.position.copy(e.origLocal).addScaledVector(e.localDelta, localT);
  }

  // Update guide lines connecting assembled center to exploded center
  const gMat = guideLinesGroup.userData.mat;
  if (gMat) {
    const show = smoothstep(0.06, 0.25, amount) * (currentRenderMode === 'solid' ? 0.38 : 0.2);
    gMat.opacity = show;
    guideLinesGroup.visible = show > 0.01;
    if (guideLinesGroup.visible) {
      const tmpW = new THREE.Vector3();
      for (let i = 0; i < guideLinePairs.length; i++) {
        const pair = guideLinePairs[i];
        tmpW.copy(pair.localBoxCenter);
        pair.node.localToWorld(tmpW);
        const endL = rovPivot.worldToLocal(tmpW);
        pair.posAttr.setXYZ(1, endL.x, endL.y, endL.z);
        pair.posAttr.needsUpdate = true;
      }
    }
  }
}

function applyMaterialMode(mode, coreFade = 0) {
  meshMeta.forEach((meta) => {
    const mat = meta.mesh.material;
    const prevTrans = mat.transparent;

    if (mode === 'wireframe') {
      mat.wireframe = true;
      mat.transparent = true;
      mat.opacity = meta.isAcrylic ? 0.25 : 0.72;
      mat.depthWrite = false;
      mat.color.setHex(meta.isAcrylic ? 0x38bdf8 : meta.isOuter ? 0x7dd3fc : 0x2dd4bf);
    } else {
      mat.wireframe = false;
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
    }

    if (mat.transparent !== prevTrans) {
      mat.needsUpdate = true;
    }
  });
}

// ---------------- Scroll Choreography (Asymmetric Split Framing) ----------------
const CAM_KEYS = [
  // 01 Hero: ROV framed cleanly right-of-center leaving left open for headline
  { pos: new THREE.Vector3(0.72, 0.34, 0.78), target: new THREE.Vector3(-0.20, -0.02, 0.08) },
  // 03 At a Glance: elevated architectural top-3/4, bottom clear for glance strip
  { pos: new THREE.Vector3(0.06, 0.92, 0.44), target: new THREE.Vector3(0.0, -0.08, 0.0) },
  // 04 Propulsion: crisp low 3/4 view highlighting thrusters while copy sits right
  { pos: new THREE.Vector3(0.46, 0.22, 0.62), target: new THREE.Vector3(0.18, -0.01, 0.08) },
  // 05 Mechanical Explode Start
  { pos: new THREE.Vector3(0.86, 0.48, 0.96), target: new THREE.Vector3(-0.08, -0.02, 0.0) },
  // 05 Mechanical Explode End
  { pos: new THREE.Vector3(-0.68, 0.46, 0.94), target: new THREE.Vector3(-0.05, 0.0, 0.0) },
  // 06 Pressure Hull: clear acrylic tube focus on right while copy sits left
  { pos: new THREE.Vector3(0.44, 0.18, 0.44), target: new THREE.Vector3(-0.09, -0.01, -0.02) },
  // 09 Interactive 3D Explorer prompt: centered showcase
  { pos: new THREE.Vector3(0.68, 0.34, 0.76), target: new THREE.Vector3(0.0, -0.07, 0.0) },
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

const solidSections = ['mission', 'electronics', 'evolution', 'specs', 'closing']
  .map((id) => document.getElementById(id))
  .filter(Boolean);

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

  // Dim 3D stage behind any solid editorial section
  const vh = window.innerHeight;
  stageDimmed = !isInspecting && solidSections.some((el) => {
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
  if (rCore.top < vh) {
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

window.addEventListener('scroll', onScrollUpdate, { passive: true });
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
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
  const box = new THREE.Box3();

  Object.entries(calloutEls).forEach(([key, el]) => {
    if (!el) return;
    const anchor = calloutAnchors[key];
    const vis = Boolean(pinVisibility[key] && anchor);
    el.classList.toggle('is-visible', vis);
    if (!vis) return;

    box.setFromObject(anchor);
    box.getCenter(projVec);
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
    controls.target.copy(desiredTarget);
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
  controls.autoRotate = !controls.autoRotate;
  btnAutoRotate.classList.toggle('is-active', controls.autoRotate);
});

btnResetCam.addEventListener('click', () => {
  camera.position.set(0.68, 0.34, 0.76);
  controls.target.set(0, -0.01, 0);
  controls.update();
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

// ---------------- Thruster Propulsion Test Buttons ----------------
thrustButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    thrustMode = btn.dataset.thrust || 'off';
    thrustButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
  });
});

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

// ---------------- Animation Loop ----------------
let lastTime = performance.now();
let lastRenderAt = 0;
let prevCoreFade = -1;

function tick(now) {
  requestAnimationFrame(tick);
  if (now - lastRenderAt < 33) return;
  lastRenderAt = now;
  const dt = Math.min(0.05, (now - lastTime) * 0.001);
  lastTime = now;

  if (lenis) lenis.raf(now);

  // Subtle buoyancy float
  const tSec = now * 0.001;
  if (rovRoot && isInspecting && !reduceMotion) {
    const floatAmp = isInspecting ? 0.0025 : 0.005;
    rovPivot.position.y = Math.sin(tSec * 1.15) * floatAmp;
    rovPivot.rotation.z = Math.sin(tSec * 0.72) * 0.01;
  }
  particles.rotation.y = tSec * (isSubsea ? 0.032 : 0.014);
  if (isSubsea && !reduceMotion) {
    particles.position.y = Math.sin(tSec * 0.45) * 0.04;
  } else {
    particles.position.y = 0;
  }

  // Spin the real 3-blade CAD propellers with realistic inertia, blade-blur disc & shaft-aligned wake
  if (thrusterRigs.length > 0) {
    for (let i = 0; i < thrusterRigs.length; i++) {
      const r = thrusterRigs[i];
      let power = 0;
      let dir = r.isNegSide ? 1 : -1;
      if (thrustMode === 'hover') {
        power = r.isVertical ? 0.92 : 0.18;
      } else if (thrustMode === 'forward') {
        power = r.isVertical ? 0.22 : 1.0;
      } else if (thrustMode === 'dive') {
        power = r.isVertical ? 1.0 : 0.15;
        dir = -dir;
      }

      const targetOmega = power * 28.0 * dir;
      r.omega = lerp(r.omega, targetOmega, 1 - Math.pow(0.08, dt));
      if (r.propPivot && Math.abs(r.omega) > 0.02) {
        r.propPivot.rotation.z += r.omega * dt;
      }

      const normSpd = Math.min(1, Math.abs(r.omega) / 26.0);
      // Motion-blur disc fades in subtly only as RPM ramps up
      const blurOp = normSpd > 0.14 ? normSpd * 0.28 : 0;
      if (r.blurMat && r.blurDisc) {
        r.blurMat.opacity = blurOp;
        r.blurDisc.visible = blurOp > 0.01;
      }

      if (r.wakeGroup && r.wakeMat) {
        const wakeOp = normSpd > 0.1 ? normSpd * (isSubsea ? 0.36 : 0.22) : 0;
        r.wakeMat.opacity = wakeOp;
        r.wakeGroup.visible = wakeOp > 0.01;
        if (r.wakeGroup.visible) {
          const pulse = 0.94 + Math.sin(tSec * 16 + i * 1.7) * 0.08;
          const flip = (r.isNegSide ? -1 : 1) * (thrustMode === 'dive' && r.isVertical ? -1 : 1);
          r.wakeGroup.scale.set(1, 1, flip * (0.55 + normSpd * 0.55) * pulse);
        }
      }
    }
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
  } else {
    const camLerp = reduceMotion ? 1 : 1 - Math.pow(0.0008, dt);
    camera.position.lerp(desiredCamPos, camLerp);
    controls.target.lerp(desiredTarget, camLerp);
    camera.lookAt(controls.target);
  }

  // Skip heavy render when completely covered by solid sections
  if (!stageDimmed || isInspecting) {
    renderer.render(scene, camera);
    updateCallouts();
  }
}

onScrollUpdate();
requestAnimationFrame(tick);
