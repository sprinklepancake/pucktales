// A 3D Stanley Cup built from lathe profiles, with real reflections from an
// environment map and champion names engraved into the bands (as bump maps,
// so they catch the light like cut metal instead of looking printed on).
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CUP_SECTIONS, CUP_WINNERS } from '../data/cup.js';

const SILVER = 0xe3e5e8;

// Section geometry, bottom to top. y0/y1 in metres, r0/r1 radius at bottom/top.
const LAYOUT = {
  band1: { y0: 0.335, y1: 0.415, r0: 0.191, r1: 0.19 },
  band2: { y0: 0.255, y1: 0.335, r0: 0.192, r1: 0.191 },
  band3: { y0: 0.175, y1: 0.255, r0: 0.193, r1: 0.192 },
  band4: { y0: 0.095, y1: 0.175, r0: 0.194, r1: 0.193 },
  band5: { y0: 0.015, y1: 0.095, r0: 0.195, r1: 0.194 },
  ring3: { y0: 0.43, y1: 0.49, r0: 0.165, r1: 0.162 },
  ring2: { y0: 0.497, y1: 0.557, r0: 0.142, r1: 0.139 },
  ring1: { y0: 0.564, y1: 0.624, r0: 0.118, r1: 0.115 },
};

function shortName(name) {
  return name
    .replace('Montr\u00e9al', 'Montreal')
    .replace(/\(|\)/g, '')
    .toUpperCase();
}

// Draws one band's engraving. Returns { bump, rough, color } canvas textures.
function engraveTexture(section, circumference, height) {
  const W = 2560;
  const H = Math.round((W * height) / circumference); // same pixel size both ways, so letters aren't stretched
  const seasons = [];
  for (let y = section.from; y <= section.to; y++) seasons.push(CUP_WINNERS.find((w) => w.year === y) || { year: y });

  const make = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    return c;
  };
  const bump = make();
  const b = bump.getContext('2d');
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W, H);

  const colW = W / seasons.length;
  const pad = colW * 0.08;
  const fontFamily = '"Big Shoulders Text", "Arial Narrow", sans-serif';

  seasons.forEach((s, i) => {
    const x = i * colW;
    // Engraved frame around each season, like the rectangles on the real bands.
    b.strokeStyle = '#3a3a3a';
    b.lineWidth = 3;
    b.strokeRect(x + pad * 0.5, H * 0.06, colW - pad, H * 0.88);

    b.fillStyle = '#262626';
    b.textAlign = 'center';
    const cx = x + colW / 2;
    const yearSize = H * 0.11;
    b.font = `700 ${yearSize}px ${fontFamily}`;
    b.fillText(String(s.year), cx, H * 0.06 + yearSize * 1.15);

    if (s.winner) {
      const words = shortName(s.winner).split(' ');
      const nameSize = H * 0.075;
      b.font = `700 ${nameSize}px ${fontFamily}`;
      words.forEach((w, j) => b.fillText(w, cx, H * 0.06 + yearSize * 1.25 + nameSize * (j + 1.1), colW - pad * 2));
      // Rows of tiny strokes stand in for the players' names cut beneath.
      const startY = H * 0.06 + yearSize * 1.25 + nameSize * (words.length + 1.6);
      b.fillStyle = '#4a4a4a';
      for (let row = 0; startY + row * H * 0.045 < H * 0.9; row++) {
        const yy = startY + row * H * 0.045;
        let xx = x + pad * 1.3;
        const end = x + colW - pad * 1.3;
        let k = 0;
        while (xx < end) {
          const len = colW * (0.12 + ((i * 7 + row * 3 + k * 5) % 9) * 0.025);
          b.fillRect(xx, yy, Math.min(len, end - xx), H * 0.012);
          xx += len + colW * 0.04;
          k++;
        }
      }
    } else if (s.note) {
      b.font = `500 ${H * 0.06}px ${fontFamily}`;
      const words = s.note.toUpperCase().split(' ');
      let line = '';
      let ly = H * 0.06 + yearSize * 1.25 + H * 0.08;
      for (const w of words) {
        const test = line ? `${line} ${w}` : w;
        if (b.measureText(test).width > colW - pad * 2.5 && line) {
          b.fillText(line, cx, ly);
          line = w;
          ly += H * 0.07;
        } else line = test;
      }
      if (line) b.fillText(line, cx, ly);
    }
  });

  const bumpTex = new THREE.CanvasTexture(bump);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.anisotropy = 8;

  // Colour map: letters slightly darker so they read even when the light is flat.
  const color = make();
  const cc = color.getContext('2d');
  cc.fillStyle = '#ffffff';
  cc.fillRect(0, 0, W, H);
  cc.globalAlpha = 0.45;
  cc.globalCompositeOperation = 'multiply';
  cc.drawImage(bump, 0, 0);
  const colorTex = new THREE.CanvasTexture(color);
  colorTex.wrapS = THREE.RepeatWrapping;
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;

  return { bumpTex, colorTex };
}

function profileLathe(points, segments = 128) {
  return new THREE.LatheGeometry(
    points.map(([r, y]) => new THREE.Vector2(r, y)),
    segments,
  );
}

// Fluted collar: a lathe whose radius is pushed in and out around the circumference.
function flutedCollar(material) {
  const pts = [];
  const y0 = 0.64;
  const y1 = 0.705;
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const bulge = Math.sin(t * Math.PI);
    pts.push(new THREE.Vector2(0.078 + bulge * 0.02, y0 + t * (y1 - y0)));
  }
  const geo = new THREE.LatheGeometry(pts, 192);
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const ang = Math.atan2(v.z, v.x);
    const t = (v.y - y0) / (y1 - y0);
    const flute = Math.cos(ang * 28) * 0.0035 * Math.sin(t * Math.PI);
    const r = Math.hypot(v.x, v.z) + flute;
    pos.setXYZ(i, Math.cos(ang) * r, v.y, Math.sin(ang) * r);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

function softShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, 'rgba(0,0,0,0.55)');
  grad.addColorStop(0.45, 'rgba(0,0,0,0.25)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export class CupScene {
  constructor(container, { onSelect } = {}) {
    this.container = container;
    this.onSelect = onSelect;
    this.sections = {};
    this.selected = null;
    this.running = false;

    const w = container.clientWidth;
    const h = container.clientHeight;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(w, h);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.setAttribute('aria-hidden', 'true');

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = this.envMap;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(32, w / h, 0.05, 20);
    this.camera.position.set(0.0, 0.62, 2.05);

    const key = new THREE.DirectionalLight(0xfff3e0, 1.6);
    key.position.set(1.5, 2.5, 1.8);
    const rim = new THREE.DirectionalLight(0xcfe1ff, 1.1);
    rim.position.set(-2, 1.2, -1.5);
    this.scene.add(key, rim, new THREE.AmbientLight(0xffffff, 0.15));

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.target.set(0, 0.44, 0);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 0.8;
    this.controls.maxDistance = 3.2;
    this.controls.minPolarAngle = 0.35;
    this.controls.maxPolarAngle = Math.PI / 2 + 0.12;
    this.controls.autoRotate = true;
    this.controls.autoRotateSpeed = 0.9;
    // On phones: sideways drag turns the Cup, up/down still scrolls the page.
    this.renderer.domElement.style.touchAction = 'pan-y';
    this.controls.addEventListener('start', () => {
      this.controls.autoRotate = false;
      this.tween = null;
    });

    this.build();
    this.bindPointer();

    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(container);
    this.visObs = new IntersectionObserver(([entry]) => (entry.isIntersecting ? this.start() : this.stop()));
    this.visObs.observe(container);
    this.onVisibility = () => (document.hidden ? this.stop() : this.start());
    document.addEventListener('visibilitychange', this.onVisibility);
  }

  build() {
    const metal = new THREE.MeshPhysicalMaterial({
      color: SILVER,
      metalness: 1,
      roughness: 0.17,
      clearcoat: 0.35,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.15,
    });
    this.metal = metal;
    const cup = new THREE.Group();
    this.cup = cup;

    // Base lip.
    cup.add(new THREE.Mesh(profileLathe([[0, 0], [0.203, 0], [0.207, 0.004], [0.205, 0.011], [0.197, 0.015], [0, 0.015]]), metal));

    // Shoulder from the barrel up into the bottom ring, and the steps between rings.
    cup.add(
      new THREE.Mesh(
        profileLathe([
          [0.19, 0.415], [0.193, 0.419], [0.186, 0.425], [0.17, 0.428], [0.165, 0.43],
        ]),
        metal,
      ),
    );
    cup.add(new THREE.Mesh(profileLathe([[0.162, 0.49], [0.164, 0.493], [0.145, 0.495], [0.142, 0.497]]), metal));
    cup.add(new THREE.Mesh(profileLathe([[0.139, 0.557], [0.141, 0.56], [0.121, 0.562], [0.118, 0.564]]), metal));
    cup.add(
      new THREE.Mesh(
        profileLathe([[0.115, 0.624], [0.117, 0.627], [0.1, 0.632], [0.085, 0.636], [0.078, 0.64]]),
        metal,
      ),
    );

    // Fluted collar under the bowl.
    cup.add(flutedCollar(metal));

    // Stem and bowl, including the inside of the bowl so you can look into it.
    cup.add(
      new THREE.Mesh(
        profileLathe([
          [0.078, 0.705], [0.06, 0.712], [0.045, 0.725], [0.04, 0.745], [0.046, 0.765],
          [0.07, 0.79], [0.1, 0.815], [0.126, 0.838], [0.142, 0.856], [0.15, 0.868],
          [0.153, 0.874], [0.151, 0.879], [0.146, 0.879], [0.142, 0.872], [0.128, 0.852],
          [0.1, 0.828], [0.06, 0.81], [0.02, 0.802], [0, 0.8],
        ]),
        metal,
      ),
    );

    // Beaded rim on the bowl.
    const bead = new THREE.Mesh(new THREE.TorusGeometry(0.1515, 0.0035, 12, 160), metal);
    bead.rotation.x = Math.PI / 2;
    bead.position.y = 0.874;
    cup.add(bead);

    // Engraved rings and barrel bands, each its own mesh so it can be tapped.
    for (const s of CUP_SECTIONS) {
      const L = LAYOUT[s.id];
      const h = L.y1 - L.y0;
      const r = (L.r0 + L.r1) / 2;
      const { bumpTex, colorTex } = engraveTexture(s, 2 * Math.PI * r, h);
      const mat = metal.clone();
      mat.map = colorTex;
      mat.bumpMap = bumpTex;
      mat.bumpScale = 1.2;
      mat.roughness = 0.22;
      mat.emissive = new THREE.Color(0x000000);
      const geo = new THREE.CylinderGeometry(L.r1, L.r0, h, 160, 1, true);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.y = L.y0 + h / 2;
      mesh.userData.sectionId = s.id;
      cup.add(mesh);
      this.sections[s.id] = mesh;

      // Thin raised ridge at the top edge of each band.
      const ridge = new THREE.Mesh(new THREE.TorusGeometry(L.r1 + 0.001, 0.0028, 10, 160), metal);
      ridge.rotation.x = Math.PI / 2;
      ridge.position.y = L.y1;
      cup.add(ridge);
    }

    this.scene.add(cup);

    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(1.1, 1.1),
      new THREE.MeshBasicMaterial({ map: softShadowTexture(), transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.001;
    this.scene.add(shadow);
  }

  bindPointer() {
    const el = this.renderer.domElement;
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let down = null;
    this.onDown = (e) => (down = { x: e.clientX, y: e.clientY, t: performance.now() });
    this.onUp = (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const quick = performance.now() - down.t < 450;
      down = null;
      if (moved > 8 || !quick) return; // that was a drag, not a tap
      const rect = el.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, this.camera);
      const hit = ray.intersectObjects(Object.values(this.sections), false)[0];
      if (hit) this.onSelect?.(hit.object.userData.sectionId);
    };
    el.addEventListener('pointerdown', this.onDown);
    el.addEventListener('pointerup', this.onUp);
  }

  select(id) {
    if (this.selected === id) return;
    if (this.selected) this.sections[this.selected].material.emissive.setHex(0x000000);
    this.selected = id;
    if (!id) return;
    const mesh = this.sections[id];
    mesh.material.emissive.setHex(0x3d2a00);
    mesh.material.emissiveIntensity = 0.9;

    // Swing the camera to look at the chosen band from slightly above.
    this.controls.autoRotate = false;
    const y = mesh.position.y;
    const dir = new THREE.Vector3().subVectors(this.camera.position, this.controls.target).setY(0).normalize();
    const dist = 1.25;
    this.tween = {
      fromPos: this.camera.position.clone(),
      toPos: new THREE.Vector3(dir.x * dist, y + 0.18, dir.z * dist),
      fromTarget: this.controls.target.clone(),
      toTarget: new THREE.Vector3(0, y, 0),
      t: 0,
    };
    this.start();
  }

  resetView() {
    this.select(null);
    this.tween = {
      fromPos: this.camera.position.clone(),
      toPos: new THREE.Vector3(0, 0.62, 2.05),
      fromTarget: this.controls.target.clone(),
      toTarget: new THREE.Vector3(0, 0.44, 0),
      t: 0,
      then: () => (this.controls.autoRotate = true),
    };
    this.start();
  }

  resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    // Pull back on tall, narrow phone screens so the whole Cup fits.
    this.camera.fov = w / h < 0.8 ? 40 : 32;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  start() {
    if (this.running || document.hidden) return;
    this.running = true;
    const loop = () => {
      if (!this.running) return;
      if (this.tween) {
        const tw = this.tween;
        tw.t = Math.min(1, tw.t + 0.035);
        const k = 1 - Math.pow(1 - tw.t, 3);
        this.camera.position.lerpVectors(tw.fromPos, tw.toPos, k);
        this.controls.target.lerpVectors(tw.fromTarget, tw.toTarget, k);
        if (tw.t >= 1) {
          this.tween = null;
          tw.then?.();
        }
      }
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.raf = requestAnimationFrame(loop);
    };
    loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  dispose() {
    this.stop();
    this.resizeObs.disconnect();
    this.visObs.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibility);
    const el = this.renderer.domElement;
    el.removeEventListener('pointerdown', this.onDown);
    el.removeEventListener('pointerup', this.onUp);
    this.controls.dispose();
    this.scene.traverse((o) => {
      o.geometry?.dispose();
      const m = o.material;
      if (m) {
        m.map?.dispose();
        m.bumpMap?.dispose();
        m.dispose();
      }
    });
    this.envMap.dispose();
    this.renderer.dispose();
    el.remove();
  }
}

export function webglAvailable() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}
