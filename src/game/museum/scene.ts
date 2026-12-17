/*
 * The Museum of Digital Art: a real-time 3D hall (three.js, WebGL), entered from the civic
 * plaza of First Light City. A long dark gallery with neon light lines, a mirror-gloss floor,
 * soft fog and bloom; NFT works hang along the walls and on two free-standing spines in two rows, each
 * with a frame, a light bar and a plaque. The resident walks through it as a human figure,
 * seen from behind (third person). In a headset (WebXR) the same hall is seen first person.
 */
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { Reflector } from "three/examples/jsm/objects/Reflector.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { ipfsImage, IPFS_GATEWAYS } from "@/game/heritage/api";
import type { Artwork } from "./art";
import { Human, nameTag } from "./human";

export const HALL = { width: 24, height: 8.5 };
const WALL_STEP = 4.2;
const ART_Y = 2.6;
const ART_MAX = 2.3;
const SPINE_HALF = 0.25;
const PLAZA_R = 2.6;

export interface Slot {
  /** centre of the picture */
  pos: THREE.Vector3;
  /** the way the picture faces (into the room) */
  normal: THREE.Vector3;
}

/** Two rows of free-standing spines, either side of the central aisle. */
export const SPINE_Z = 4.6;
export interface Spine {
  a: number;
  b: number;
  z: number;
}

/** Where works hang, for n works: long walls and both faces of the spines. Returns the hall length too. */
export function planHall(n: number): { length: number; slots: Slot[]; spines: Spine[] } {
  let length = 40;
  for (;;) {
    const half = length / 2;
    const wall: number[] = [];
    for (let x = -half + 5; x <= half - 4 + 1e-6; x += WALL_STEP) wall.push(x);
    // spines leave the entrance, the plaza in the middle and the far screen free
    const segs: [number, number][] = [[-half + 7, -PLAZA_R - 2.4], [PLAZA_R + 2.4, half - 6]].filter(([a, b]) => b - a >= 3) as [number, number][];
    const spineX: number[] = [];
    for (const [a, b] of segs) {
      const k = Math.floor((b - a - 0.6) / WALL_STEP) + 1;
      const start = (a + b) / 2 - ((k - 1) * WALL_STEP) / 2;
      for (let i = 0; i < k; i++) spineX.push(start + i * WALL_STEP);
    }
    const cap = wall.length * 2 + spineX.length * 4;
    if (cap >= n || length >= 180) {
      const slots: Slot[] = [];
      const z = HALL.width / 2;
      for (const x of wall) {
        slots.push({ pos: new THREE.Vector3(x, ART_Y, -z + 0.06), normal: new THREE.Vector3(0, 0, 1) });
        slots.push({ pos: new THREE.Vector3(x, ART_Y, z - 0.06), normal: new THREE.Vector3(0, 0, -1) });
      }
      for (const x of spineX) {
        for (const sz of [-SPINE_Z, SPINE_Z]) {
          slots.push({ pos: new THREE.Vector3(x, ART_Y, sz + SPINE_HALF + 0.06), normal: new THREE.Vector3(0, 0, 1) });
          slots.push({ pos: new THREE.Vector3(x, ART_Y, sz - SPINE_HALF - 0.06), normal: new THREE.Vector3(0, 0, -1) });
        }
      }
      // near the entrance first, so the first works (the resident's own) are seen at once
      slots.sort((p, q) => p.pos.x - q.pos.x || Math.abs(p.pos.z) - Math.abs(q.pos.z));
      const spines: Spine[] = segs.flatMap(([a, b]) => [-SPINE_Z, SPINE_Z].map((sz) => ({ a, b, z: sz })));
      return { length, slots, spines };
    }
    length += 8;
  }
}

export interface MuseumOptions {
  name: string;
  hue: number;
  quality: "high" | "low";
  sign: string;
  mineLabel: string;
  onFocus: (art: Artwork | null) => void;
  onNear: (art: Artwork | null) => void;
  onProgress: (loaded: number, total: number) => void;
}

interface Hung {
  art: Artwork;
  slot: Slot;
  canvas: THREE.Mesh;
  frame: THREE.Mesh;
  state: "idle" | "loading" | "done" | "failed";
  gw: number;
  /** set when the work is a film (the NICS AI Agents are short mp4 loops) */
  video?: HTMLVideoElement;
}

const neonMat = (color: THREE.ColorRepresentation, k = 3) =>
  new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, toneMapped: false });

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Dark concrete with faint panel joints. */
function wallTexture() {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = "#1a1c26";
    g.fillRect(0, 0, 512, 512);
    const img = g.getImageData(0, 0, 512, 512);
    for (let i = 0; i < img.data.length; i += 4) {
      const n = (Math.random() - 0.5) * 14;
      img.data[i] += n;
      img.data[i + 1] += n;
      img.data[i + 2] += n + 2;
    }
    g.putImageData(img, 0, 0);
    g.strokeStyle = "rgba(0,0,0,0.55)";
    g.lineWidth = 3;
    g.strokeRect(0, 0, 512, 512);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Polished dark stone tiles with a thin cyan grid. */
function floorTexture() {
  const t = canvasTex(512, 512, (g) => {
    g.fillStyle = "#0a0c14";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "rgba(80,230,255,0.22)";
    g.lineWidth = 2;
    g.strokeRect(1, 1, 510, 510);
    g.strokeStyle = "rgba(255,255,255,0.05)";
    g.beginPath();
    g.moveTo(256, 0);
    g.lineTo(256, 512);
    g.moveTo(0, 256);
    g.lineTo(512, 256);
    g.stroke();
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function plaqueTexture(art: Artwork, mineLabel: string) {
  return canvasTex(768, 256, (g) => {
    g.fillStyle = "rgba(10,12,22,0.92)";
    g.fillRect(0, 0, 768, 256);
    g.fillStyle = art.mine ? "#ffd27a" : "#5ee7ff";
    g.fillRect(0, 0, 8, 256);
    g.fillStyle = "#ffffff";
    g.font = "600 54px system-ui, sans-serif";
    g.fillText(art.title, 34, 78, 700);
    g.fillStyle = "rgba(255,255,255,0.72)";
    g.font = "34px system-ui, sans-serif";
    if (art.about) g.fillText(art.about, 34, 134, 700);
    g.fillStyle = "rgba(160,220,255,0.75)";
    g.font = "30px system-ui, sans-serif";
    g.fillText(`${art.collection} · #${art.tokenId}`, 34, 190, 700);
    if (art.mine) {
      g.fillStyle = "#ffd27a";
      g.font = "600 28px system-ui, sans-serif";
      g.fillText(mineLabel, 34, 236, 700);
    }
  });
}

function signTexture(text: string) {
  return canvasTex(2048, 256, (g) => {
    g.clearRect(0, 0, 2048, 256);
    g.font = "700 120px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.shadowColor = "#3df2ff";
    g.shadowBlur = 30;
    g.fillStyle = "#c9fbff";
    g.fillText(text, 1024, 128, 1960);
  });
}

/** The picture, downscaled to at most 1024 px so phones keep their memory. */
function loadPicture(url: string): Promise<THREE.Texture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * k));
      const h = Math.max(1, Math.round(img.naturalHeight * k));
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      c.getContext("2d")!.drawImage(img, 0, 0, w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      resolve(t);
    };
    img.onerror = () => reject(new Error("image"));
    img.src = url;
  });
}

/** What a URL holds: a film or a picture (HEAD is cheap; unknown means try a picture first). */
async function mediaKind(url: string): Promise<"video" | "image" | "unknown" | "missing"> {
  try {
    const r = await fetch(url, { method: "HEAD" });
    if (!r.ok) return "missing";
    const t = r.headers.get("content-type") ?? "";
    return t.startsWith("video/") ? "video" : t.startsWith("image/") ? "image" : "unknown";
  } catch {
    return "unknown";
  }
}

/** A looping silent film as a texture; resolves once the first frame is there. */
function loadFilm(url: string): Promise<{ tex: THREE.VideoTexture; video: HTMLVideoElement }> {
  return new Promise((resolve, reject) => {
    const v = document.createElement("video");
    v.crossOrigin = "anonymous";
    v.muted = true;
    v.loop = true;
    v.playsInline = true;
    v.preload = "auto";
    v.setAttribute("playsinline", "");
    const fail = () => {
      v.removeAttribute("src");
      v.load();
      reject(new Error("video"));
    };
    const timer = window.setTimeout(fail, 30000);
    v.onloadeddata = () => {
      window.clearTimeout(timer);
      const tex = new THREE.VideoTexture(v);
      tex.colorSpace = THREE.SRGBColorSpace;
      resolve({ tex, video: v });
    };
    v.onerror = () => {
      window.clearTimeout(timer);
      fail();
    };
    v.src = url;
  });
}

/** Films that play at once: the nearest ones only, so phones keep up. */
const PLAYING = { high: 6, low: 3 };
const LOAD_RADIUS = 26;
const UNLOAD_RADIUS = 44;

export class MuseumScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private rig = new THREE.Group();
  private composer: EffectComposer | null = null;
  private bloom: UnrealBloomPass | null = null;
  private reflector: Reflector | null = null;
  private clock = new THREE.Clock();
  private human: Human;
  private avatar = new THREE.Group();
  private hung: Hung[] = [];
  private length = 48;
  private spines: Spine[] = [];
  private screen: THREE.Mesh | null = null;
  private screenAt = 0;
  private screenIdx = 0;
  private holo = new THREE.Group();
  private raycaster = new THREE.Raycaster();
  private keys = new Set<string>();
  private yaw = 0;
  private pitch = 0.16;
  private dist = 3.4;
  private heading = Math.PI / 2;
  /** joystick input from the page, -1..1 */
  stick = { x: 0, y: 0 };
  private walkTo: THREE.Vector3 | null = null;
  private near: Artwork | null = null;
  private loadingCount = 0;
  private loaded = 0;
  private disposed = false;
  private quality: "high" | "low";

  constructor(private container: HTMLElement, private opts: MuseumOptions) {
    this.quality = opts.quality;
    const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.quality === "high" ? 1.75 : 1.25));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.xr.enabled = true;
    container.appendChild(r.domElement);
    r.domElement.style.display = "block";
    r.domElement.style.touchAction = "none";
    this.renderer = r;

    this.camera = new THREE.PerspectiveCamera(62, 1, 0.05, 260);
    this.rig.add(this.camera);
    this.scene.add(this.rig);
    this.scene.background = new THREE.Color("#05060c");
    this.scene.fog = new THREE.FogExp2("#090716", 0.018);
    const pmrem = new THREE.PMREMGenerator(r);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.32;
    pmrem.dispose();

    this.human = new Human({ hue: opts.hue });
    this.avatar.add(this.human.root);
    const tag = nameTag(opts.name, opts.hue);
    tag.position.y = 2.02;
    this.avatar.add(tag);
    // a soft dark pool under the feet instead of a costly shadow map
    const blob = new THREE.Mesh(
      new THREE.CircleGeometry(0.45, 32),
      new THREE.MeshBasicMaterial({
        map: canvasTex(128, 128, (g) => {
          const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64);
          gr.addColorStop(0, "rgba(0,0,0,0.6)");
          gr.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = gr;
          g.fillRect(0, 0, 128, 128);
        }),
        transparent: true,
        depthWrite: false,
      }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.y = 0.012;
    this.avatar.add(blob);
    this.scene.add(this.avatar);

    this.buildHall([]);
    this.setupPost();
    this.bind();
    this.resize();
    r.xr.addEventListener("sessionstart", () => this.onXr(true));
    r.xr.addEventListener("sessionend", () => this.onXr(false));
    r.setAnimationLoop(() => this.tick());
  }

  get domElement() {
    return this.renderer.domElement;
  }

  get xr() {
    return this.renderer.xr;
  }

  /** Hangs the works: rebuilds the hall to fit them. */
  setArt(art: Artwork[]) {
    this.buildHall(art);
  }

  setQuality(q: "high" | "low") {
    this.quality = q;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q === "high" ? 1.75 : 1.25));
    this.setupPost();
    this.resize();
  }

  /** Walk up to a work and stand in front of it. */
  goTo(art: Artwork) {
    const h = this.hung.find((x) => x.art.key === art.key);
    if (!h) return;
    this.walkTo = h.slot.pos.clone().addScaledVector(h.slot.normal, 2.4).setY(0);
    this.faceTo = Math.atan2(-h.slot.normal.x, -h.slot.normal.z);
    // and the camera comes round behind
    this.yaw = Math.atan2(h.slot.normal.z, -h.slot.normal.x);
  }
  private faceTo: number | null = null;

  private clearHall() {
    for (const h of this.hung) {
      if (!h.video) continue;
      h.video.pause();
      h.video.removeAttribute("src");
      h.video.load();
    }
    const keep = new Set<THREE.Object3D>([this.rig, this.avatar]);
    for (const o of [...this.scene.children]) {
      if (keep.has(o)) continue;
      this.scene.remove(o);
      o.traverse((m) => {
        const mesh = m as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        for (const x of Array.isArray(mat) ? mat : mat ? [mat] : []) {
          const map = (x as THREE.MeshBasicMaterial).map;
          if (map) map.dispose();
          x.dispose();
        }
      });
    }
    this.reflector = null;
    this.hung = [];
    this.screen = null;
  }

  private buildHall(art: Artwork[]) {
    this.clearHall();
    const plan = planHall(art.length);
    this.length = plan.length;
    this.spines = plan.spines;
    const L = plan.length;
    const W = HALL.width;
    const H = HALL.height;
    const s = this.scene;

    // light: a cool dim fill, warm and violet accents along the hall
    s.add(new THREE.HemisphereLight("#7d8cff", "#1a0f22", 0.5));
    for (let x = -L / 2 + 8; x < L / 2; x += 16) {
      const p = new THREE.PointLight(x % 32 === 0 ? "#ff3df0" : "#3df2ff", 9, 18, 1.6);
      p.position.set(x, H - 1.5, 0);
      s.add(p);
    }

    // floor: a real mirror under a dark glossy stone layer (high quality), or gloss only
    const fTex = floorTexture();
    fTex.repeat.set(L / 3, W / 3);
    if (this.quality === "high") {
      const geo = new THREE.PlaneGeometry(L, W);
      const refl = new Reflector(geo, { textureWidth: 1024, textureHeight: 1024, color: 0x7a7f8c, clipBias: 0.003 });
      refl.rotation.x = -Math.PI / 2;
      refl.position.y = -0.002;
      s.add(refl);
      this.reflector = refl;
    }
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(L, W),
      new THREE.MeshStandardMaterial({ map: fTex, color: "#ffffff", roughness: 0.5, metalness: 0.2, transparent: this.quality === "high", opacity: 0.8 }),
    );
    floor.rotation.x = -Math.PI / 2;
    s.add(floor);

    // walls and ceiling
    const wTex = wallTexture();
    wTex.repeat.set(L / 6, H / 6);
    const wallM = new THREE.MeshStandardMaterial({ map: wTex, roughness: 0.82, metalness: 0.05 });
    const endTex = wTex.clone();
    endTex.repeat.set(W / 6, H / 6);
    endTex.needsUpdate = true;
    const endM = new THREE.MeshStandardMaterial({ map: endTex, roughness: 0.82 });
    const longGeo = new THREE.PlaneGeometry(L, H);
    for (const side of [-1, 1]) {
      const w = new THREE.Mesh(longGeo, wallM);
      w.position.set(0, H / 2, side * (W / 2));
      w.rotation.y = side < 0 ? 0 : Math.PI;
      s.add(w);
      const e = new THREE.Mesh(new THREE.PlaneGeometry(W, H), endM);
      e.position.set(side * (L / 2), H / 2, 0);
      e.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      s.add(e);
    }
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(L, W), new THREE.MeshStandardMaterial({ color: "#07080e", roughness: 0.9 }));
    ceil.rotation.x = Math.PI / 2;
    ceil.position.y = H;
    s.add(ceil);

    // neon: ceiling light lines, skirting lines, wall pilasters
    const cyan = neonMat("#3df2ff", 1.7);
    const pink = neonMat("#ff3df0", 1.5);
    const gold = neonMat("#ffcf6b", 1.1);
    for (const z of [-W / 2 + 2.2, W / 2 - 2.2]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(L - 2, 0.05, 0.08), cyan);
      strip.position.set(0, H - 0.05, z);
      s.add(strip);
    }
    // light bars across the ceiling: the rhythm of the hall
    const across = new THREE.BoxGeometry(0.1, 0.05, W - 6);
    for (let x = -L / 2 + 4; x < L / 2 - 2; x += 8) {
      const bar = new THREE.Mesh(across, pink);
      bar.position.set(x, H - 0.05, 0);
      s.add(bar);
    }
    for (const side of [-1, 1]) {
      const skirt = new THREE.Mesh(new THREE.BoxGeometry(L, 0.04, 0.04), side < 0 ? cyan : pink);
      skirt.position.set(0, 0.08, side * (W / 2 - 0.03));
      s.add(skirt);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(L, 0.03, 0.03), side < 0 ? pink : cyan);
      cornice.position.set(0, 5.1, side * (W / 2 - 0.03));
      s.add(cornice);
    }
    const pilGeo = new THREE.BoxGeometry(0.5, H, 0.35);
    const pilM = new THREE.MeshStandardMaterial({ color: "#11131c", roughness: 0.4, metalness: 0.6 });
    const pilLine = new THREE.BoxGeometry(0.03, H - 0.4, 0.03);
    for (let x = -L / 2 + 5 + WALL_STEP / 2; x < L / 2 - 4; x += WALL_STEP * 2) {
      for (const side of [-1, 1]) {
        const p = new THREE.Mesh(pilGeo, pilM);
        p.position.set(x, H / 2, side * (W / 2 - 0.17));
        s.add(p);
        const l = new THREE.Mesh(pilLine, side < 0 ? cyan : pink);
        l.position.set(x, H / 2, side * (W / 2 - 0.36));
        s.add(l);
      }
    }

    // free-standing spines down the middle
    for (const { a, b, z } of this.spines) {
      const len = b - a;
      const sp = new THREE.Mesh(new THREE.BoxGeometry(len, 4.6, SPINE_HALF * 2), new THREE.MeshStandardMaterial({ color: "#151722", roughness: 0.55, metalness: 0.3 }));
      sp.position.set((a + b) / 2, 2.3, z);
      s.add(sp);
      const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.04, SPINE_HALF * 2 + 0.02), gold);
      top.position.set((a + b) / 2, 4.62, z);
      s.add(top);
    }

    // the plaza in the centre: a hologram of NICS over a ring of light
    this.holo = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(PLAZA_R - 0.4, 0.035, 8, 80), cyan);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.03;
    this.holo.add(ring);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.5, 48), new THREE.MeshStandardMaterial({ color: "#0e1018", metalness: 0.8, roughness: 0.25 }));
    base.position.y = 0.25;
    this.holo.add(base);
    const core = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.75, 1),
      new THREE.MeshStandardMaterial({ color: "#3df2ff", emissive: "#3df2ff", emissiveIntensity: 1.6, wireframe: true, toneMapped: false }),
    );
    core.position.y = 2.1;
    core.name = "core";
    this.holo.add(core);
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.32), neonMat("#ff3df0", 2));
    inner.position.y = 2.1;
    inner.name = "inner";
    this.holo.add(inner);
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.9, 1.05, 3.6, 40, 1, true),
      new THREE.MeshBasicMaterial({ color: "#3df2ff", transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }),
    );
    beam.position.y = 2.3;
    this.holo.add(beam);
    s.add(this.holo);

    // the entrance: a glowing portal and the name of the museum
    const portal = new THREE.Mesh(new THREE.TorusGeometry(1.9, 0.06, 10, 80, Math.PI), cyan);
    portal.position.set(-L / 2 + 0.05, 2.4, 0);
    portal.rotation.y = Math.PI / 2;
    s.add(portal);
    for (const z of [-1.9, 1.9]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.4, 0.12), cyan);
      post.position.set(-L / 2 + 0.05, 1.2, z);
      s.add(post);
    }
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(16, 2), new THREE.MeshBasicMaterial({ map: signTexture(this.signText), transparent: true, toneMapped: false }));
    sign.position.set(-L / 2 + 0.08, 6.3, 0);
    sign.rotation.y = Math.PI / 2;
    s.add(sign);
    // and the same name over the far wall, above a great screen that shows the works in turn
    const sign2 = sign.clone();
    sign2.position.set(L / 2 - 0.08, 7.2, 0);
    sign2.rotation.y = -Math.PI / 2;
    sign2.scale.setScalar(0.8);
    s.add(sign2);
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.4), new THREE.MeshBasicMaterial({ color: "#10131f", toneMapped: false }));
    screen.position.set(L / 2 - 0.1, 3.6, 0);
    screen.rotation.y = -Math.PI / 2;
    s.add(screen);
    this.screen = screen;
    // a thin frame of light around the screen
    for (const [w, h, y, z] of [[0.06, 9.3, 6.33, 0], [0.06, 9.3, 0.87, 0], [5.52, 0.06, 3.6, -4.65], [5.52, 0.06, 3.6, 4.65]] as number[][]) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.06, w, h), pink);
      bar.position.set(L / 2 - 0.15, y, z);
      s.add(bar);
    }
    screen.position.x = L / 2 - 0.22;

    // the works
    const frameM = new THREE.MeshStandardMaterial({ color: "#0c0d12", metalness: 0.85, roughness: 0.25 });
    const frameMine = new THREE.MeshStandardMaterial({ color: "#a37b2c", metalness: 0.95, roughness: 0.22 });
    art.forEach((a, i) => {
      const slot = plan.slots[i];
      if (!slot) return;
      const g = new THREE.Group();
      g.position.copy(slot.pos);
      g.lookAt(slot.pos.clone().add(slot.normal));
      const frame = new THREE.Mesh(new THREE.BoxGeometry(ART_MAX + 0.16, ART_MAX + 0.16, 0.08), a.mine ? frameMine : frameM);
      frame.position.z = 0.04;
      g.add(frame);
      const canvas = new THREE.Mesh(
        new THREE.PlaneGeometry(ART_MAX, ART_MAX),
        new THREE.MeshBasicMaterial({ color: "#1d2133", toneMapped: false }),
      );
      canvas.position.z = 0.085;
      canvas.userData.art = a;
      g.add(canvas);
      // a light bar above, a glow line below
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.16), a.mine ? gold : cyan);
      bar.position.set(0, ART_MAX / 2 + 0.38, 0.2);
      g.add(bar);
      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.4), new THREE.MeshBasicMaterial({ map: plaqueTexture(a, this.mineLabel), toneMapped: false }));
      plaque.position.set(ART_MAX / 2 - 0.6, -ART_MAX / 2 - 0.42, 0.03);
      g.add(plaque);
      this.scene.add(g);
      this.hung.push({ art: a, slot, canvas, frame, state: "idle", gw: 0 });
    });
    this.loaded = 0;
    this.opts.onProgress(0, this.hung.length);

    // stand at the entrance; again once the works come (the hall grows with them)
    if (!this.started || (art.length && !this.hasArt)) {
      this.avatar.position.set(-L / 2 + 3, 0, 0);
      this.heading = Math.PI / 2;
      this.yaw = 0;
      this.started = true;
      this.walkTo = null;
    }
    if (art.length) this.hasArt = true;
    this.clampAvatar();
  }
  private started = false;
  private hasArt = false;
  private get signText() {
    return this.opts.sign;
  }
  private get mineLabel() {
    return this.opts.mineLabel;
  }

  private setupPost() {
    this.composer?.dispose();
    this.composer = null;
    this.bloom = null;
    if (this.quality !== "high") return;
    const c = new EffectComposer(this.renderer);
    c.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.55, 0.4, 0.9);
    c.addPass(this.bloom);
    c.addPass(new OutputPass());
    this.composer = c;
    this.buildHall(this.hung.map((h) => h.art));
  }

  resize() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.composer) {
      this.composer.setPixelRatio(this.renderer.getPixelRatio());
      this.composer.setSize(w, h);
      this.bloom?.resolution.set(w / 2, h / 2);
    }
  }

  // ---------- input ----------
  private drag: { id: number; x: number; y: number; moved: number } | null = null;
  private onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA")) return;
    if (e.type === "keydown") this.keys.add(e.code);
    else this.keys.delete(e.code);
    if (e.type === "keydown" && /^(Arrow|Space)/.test(e.code)) e.preventDefault();
  };
  private onDown = (e: PointerEvent) => {
    if (this.drag) return;
    this.drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 };
    this.renderer.domElement.setPointerCapture(e.pointerId);
  };
  private onMove = (e: PointerEvent) => {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    const dx = e.clientX - this.drag.x;
    const dy = e.clientY - this.drag.y;
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
    this.drag.moved += Math.abs(dx) + Math.abs(dy);
    this.yaw -= dx * 0.006;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.004, -0.35, 0.9);
  };
  private onUp = (e: PointerEvent) => {
    if (!this.drag || this.drag.id !== e.pointerId) return;
    const click = this.drag.moved < 8;
    this.drag = null;
    if (click) this.pick(e.clientX, e.clientY);
  };
  private onWheel = (e: WheelEvent) => {
    e.preventDefault();
    this.dist = THREE.MathUtils.clamp(this.dist * (1 + Math.sign(e.deltaY) * 0.1), 1.6, 9);
  };
  private onResize = () => this.resize();

  private bind() {
    const el = this.renderer.domElement;
    window.addEventListener("keydown", this.onKey);
    window.addEventListener("keyup", this.onKey);
    el.addEventListener("pointerdown", this.onDown);
    el.addEventListener("pointermove", this.onMove);
    el.addEventListener("pointerup", this.onUp);
    el.addEventListener("pointercancel", this.onUp);
    el.addEventListener("wheel", this.onWheel, { passive: false });
    window.addEventListener("resize", this.onResize);
  }

  private pick(cx: number, cy: number) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(v, this.camera);
    const hit = this.raycaster.intersectObjects(this.hung.map((h) => h.canvas), false)[0];
    const art = (hit?.object.userData.art as Artwork | undefined) ?? null;
    if (art) {
      this.goTo(art);
      this.opts.onFocus(art);
    }
  }

  // ---------- movement ----------
  private blocked(x: number, z: number) {
    const L = this.length;
    const W = HALL.width;
    const m = 0.45;
    if (x < -L / 2 + m || x > L / 2 - m || z < -W / 2 + m || z > W / 2 - m) return true;
    for (const sp of this.spines) if (x > sp.a - m && x < sp.b + m && Math.abs(z - sp.z) < SPINE_HALF + m) return true;
    if (Math.hypot(x, z) < 1.3 + m) return true;
    return false;
  }

  private clampAvatar() {
    const p = this.avatar.position;
    const L = this.length;
    p.x = THREE.MathUtils.clamp(p.x, -L / 2 + 0.6, L / 2 - 0.6);
    p.z = THREE.MathUtils.clamp(p.z, -HALL.width / 2 + 0.6, HALL.width / 2 - 0.6);
  }

  private move(dt: number) {
    const k = this.keys;
    let fx = (k.has("KeyW") || k.has("ArrowUp") ? 1 : 0) - (k.has("KeyS") || k.has("ArrowDown") ? 1 : 0) + -this.stick.y;
    let fz = (k.has("KeyD") || k.has("ArrowRight") ? 1 : 0) - (k.has("KeyA") || k.has("ArrowLeft") ? 1 : 0) + this.stick.x;
    const run = k.has("ShiftLeft") || k.has("ShiftRight") || Math.hypot(this.stick.x, this.stick.y) > 0.92;
    let dir: THREE.Vector2 | null = null;
    const mag = Math.min(1, Math.hypot(fx, fz));
    if (mag > 0.08) {
      this.walkTo = null;
      fx /= Math.hypot(fx, fz) || 1;
      fz /= Math.hypot(fx, fz) || 1;
      // camera looks along yaw; forward is away from the camera
      const fwd = new THREE.Vector2(Math.cos(this.yaw), -Math.sin(this.yaw));
      const right = new THREE.Vector2(Math.sin(this.yaw), Math.cos(this.yaw));
      dir = fwd.multiplyScalar(fx).add(right.multiplyScalar(fz)).normalize();
    } else if (this.walkTo) {
      const d = new THREE.Vector2(this.walkTo.x - this.avatar.position.x, this.walkTo.z - this.avatar.position.z);
      if (d.length() < 0.15) {
        this.walkTo = null;
        // turn to face the work
        if (this.faceTo != null) this.heading = this.faceTo;
        this.faceTo = null;
      } else dir = d.normalize();
    }
    const speed = dir ? (run ? 4.2 : 1.7) * (this.walkTo ? 1.3 : Math.max(0.4, mag)) : 0;
    if (dir) {
      const p = this.avatar.position;
      const nx = p.x + dir.x * speed * dt;
      const tz = p.z + dir.y * speed * dt;
      if (!this.blocked(nx, p.z)) p.x = nx;
      else if (this.walkTo) this.walkTo = null;
      if (!this.blocked(p.x, tz)) p.z = tz;
      const want = Math.atan2(dir.x, dir.y);
      let d = want - this.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.heading += d * Math.min(1, dt * 10);
      // the camera follows round slowly when walking with keys
      if (!this.drag && mag > 0.08 && Math.abs(fz) > 0.2 && Math.abs(fx) < 0.3) this.yaw -= fz * dt * 0.9;
    }
    this.avatar.rotation.y = this.heading;
    this.human.setMotion(speed);
  }

  private placeCamera() {
    const t = this.avatar.position.clone().setY(1.55);
    const back = new THREE.Vector3(-Math.cos(this.yaw) * Math.cos(this.pitch), Math.sin(this.pitch), Math.sin(this.yaw) * Math.cos(this.pitch));
    let d = this.dist;
    // keep the camera inside the hall
    for (; d > 0.8; d -= 0.1) {
      const c = t.clone().addScaledVector(back, d);
      if (c.y < HALL.height - 0.3 && c.y > 0.2 && Math.abs(c.z) < HALL.width / 2 - 0.25 && Math.abs(c.x) < this.length / 2 - 0.25) break;
    }
    this.camera.position.copy(t).addScaledVector(back, d);
    this.camera.lookAt(t.x, t.y + 0.15, t.z);
  }

  private nearest(): Artwork | null {
    const p = this.avatar.position;
    let best: Hung | null = null;
    let bd = 3.6;
    for (const h of this.hung) {
      const d = Math.hypot(h.slot.pos.x - p.x, h.slot.pos.z - p.z);
      // only from the side the work faces
      const side = (p.x - h.slot.pos.x) * h.slot.normal.x + (p.z - h.slot.pos.z) * h.slot.normal.z;
      if (d < bd && side > 0.3) {
        bd = d;
        best = h;
      }
    }
    return best?.art ?? null;
  }

  // ---------- pictures ----------
  private pump() {
    const p = this.avatar.position.x;
    const dist = (h: Hung) => Math.abs(h.slot.pos.x - p);
    // films far behind give their memory back
    for (const h of this.hung) {
      if (h.state === "done" && h.video && dist(h) > UNLOAD_RADIUS && !this.onScreen(h)) this.unload(h);
    }
    // only the nearest films play
    const films = this.hung.filter((h) => h.state === "done" && h.video).sort((x, y) => dist(x) - dist(y));
    const k = PLAYING[this.quality];
    films.forEach((h, i) => {
      const v = h.video!;
      const play = i < k || this.onScreen(h);
      if (play && v.paused) void v.play().catch(() => undefined);
      else if (!play && !v.paused) v.pause();
    });
    if (this.loadingCount >= 4) return;
    const idle = this.hung.filter((h) => h.state === "idle" && dist(h) < LOAD_RADIUS).sort((x, y) => dist(x) - dist(y));
    for (const h of idle.slice(0, 4 - this.loadingCount)) void this.fetch(h);
  }

  private onScreen(h: Hung) {
    return !!this.screen && (this.screen.material as THREE.MeshBasicMaterial).map === (h.canvas.material as THREE.MeshBasicMaterial).map;
  }

  private unload(h: Hung) {
    const m = h.canvas.material as THREE.MeshBasicMaterial;
    m.map?.dispose();
    m.map = null;
    m.color.set("#1d2133");
    m.needsUpdate = true;
    if (h.video) {
      h.video.pause();
      h.video.removeAttribute("src");
      h.video.load();
      h.video = undefined;
    }
    h.state = "idle";
    this.loaded = Math.max(0, this.loaded - 1);
  }

  private hang(h: Hung, tex: THREE.Texture, w0: number, h0: number) {
    const a = w0 / h0;
    const w = a >= 1 ? ART_MAX : ART_MAX * a;
    const hh = a >= 1 ? ART_MAX / a : ART_MAX;
    h.canvas.scale.set(w / ART_MAX, hh / ART_MAX, 1);
    h.frame.scale.set((w + 0.16) / (ART_MAX + 0.16), (hh + 0.16) / (ART_MAX + 0.16), 1);
    const m = h.canvas.material as THREE.MeshBasicMaterial;
    m.map = tex;
    m.color.set("#e8e8e8");
    m.needsUpdate = true;
    h.state = "done";
    this.loaded++;
    this.opts.onProgress(Math.min(this.loaded, this.hung.length), this.hung.length);
  }

  private async fetch(h: Hung) {
    h.state = "loading";
    this.loadingCount++;
    const url = ipfsImage(h.art.image, h.gw);
    try {
      if (!url) throw new Error("no url");
      const kind = await mediaKind(url);
      // not on this gateway: try the next one at once
      if (kind === "missing") throw new Error("missing");
      if (kind === "video") {
        const { tex, video } = await loadFilm(url);
        if (this.disposed) return tex.dispose();
        h.video = video;
        this.hang(h, tex, video.videoWidth || 16, video.videoHeight || 9);
      } else {
        let tex: THREE.Texture;
        try {
          tex = await loadPicture(url);
        } catch (e) {
          if (kind === "image") throw e;
          // the type was not told: it may be a film after all
          const f = await loadFilm(url);
          if (this.disposed) return f.tex.dispose();
          h.video = f.video;
          this.hang(h, f.tex, f.video.videoWidth || 16, f.video.videoHeight || 9);
          return;
        }
        if (this.disposed) return tex.dispose();
        const img = tex.image as HTMLCanvasElement;
        this.hang(h, tex, img.width, img.height);
      }
    } catch {
      h.gw++;
      h.state = h.gw < IPFS_GATEWAYS.length ? "idle" : "failed";
    } finally {
      this.loadingCount--;
    }
  }

  // ---------- VR ----------
  private onXr(on: boolean) {
    if (on) {
      // first person: stand where the avatar stood, looking the same way
      this.avatar.visible = false;
      this.rig.position.copy(this.avatar.position);
      this.rig.rotation.set(0, this.heading + Math.PI, 0);
      this.camera.position.set(0, 0, 0);
      this.camera.rotation.set(0, 0, 0);
    } else {
      this.avatar.visible = true;
      this.rig.position.set(0, 0, 0);
      this.rig.rotation.set(0, 0, 0);
    }
  }

  private xrMove(dt: number) {
    const session = this.renderer.xr.getSession();
    if (!session) return;
    let x = 0;
    let y = 0;
    let turn = 0;
    for (const src of session.inputSources) {
      const a = src.gamepad?.axes;
      if (!a || a.length < 4) continue;
      if (src.handedness === "right") turn = a[2];
      else {
        x = a[2];
        y = a[3];
      }
    }
    if (Math.abs(turn) > 0.6) {
      if (!this.snapped) this.rig.rotation.y -= Math.sign(turn) * (Math.PI / 6);
      this.snapped = true;
    } else this.snapped = false;
    if (Math.hypot(x, y) < 0.15) return;
    const cam = this.renderer.xr.getCamera();
    const dir = new THREE.Vector3();
    cam.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    const right = new THREE.Vector3(-dir.z, 0, dir.x);
    const step = dir.multiplyScalar(-y).add(right.multiplyScalar(x)).multiplyScalar(1.8 * dt);
    const nx = this.rig.position.x + step.x;
    const nz = this.rig.position.z + step.z;
    if (!this.blocked(nx, this.rig.position.z)) this.rig.position.x = nx;
    if (!this.blocked(this.rig.position.x, nz)) this.rig.position.z = nz;
  }
  private snapped = false;

  // ---------- frame ----------
  private tick() {
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;
    const xr = this.renderer.xr.isPresenting;
    if (xr) this.xrMove(dt);
    else {
      this.move(dt);
      this.human.update(dt);
      this.placeCamera();
    }
    const core = this.holo.getObjectByName("core");
    const inner = this.holo.getObjectByName("inner");
    if (core) {
      core.rotation.y = t * 0.35;
      core.rotation.x = Math.sin(t * 0.3) * 0.3;
      core.position.y = 2.1 + Math.sin(t * 1.2) * 0.08;
    }
    if (inner) inner.rotation.y = -t * 1.1;
    // the great screen shows the loaded works in turn
    if (this.screen && t - this.screenAt > 6) {
      const done = this.hung.filter((h) => h.state === "done");
      if (done.length) {
        this.screenAt = t;
        this.screenIdx = (this.screenIdx + 1) % done.length;
        const m = this.screen.material as THREE.MeshBasicMaterial;
        m.map = (done[this.screenIdx].canvas.material as THREE.MeshBasicMaterial).map;
        m.color.set("#ffffff");
        m.needsUpdate = true;
        const img = m.map?.image as (HTMLCanvasElement & HTMLVideoElement) | undefined;
        if (img) {
          const a = (img.videoWidth || img.width) / (img.videoHeight || img.height);
          this.screen.scale.set(Math.min(1, (a * 5.4) / 9), Math.min(1, 9 / a / 5.4), 1);
        }
      }
    }
    this.pump();
    const n = this.nearest();
    if (n !== this.near) {
      this.near = n;
      this.opts.onNear(n);
    }
    if (this.composer && !xr) this.composer.render();
    else this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    this.renderer.setAnimationLoop(null);
    const el = this.renderer.domElement;
    window.removeEventListener("keydown", this.onKey);
    window.removeEventListener("keyup", this.onKey);
    el.removeEventListener("pointerdown", this.onDown);
    el.removeEventListener("pointermove", this.onMove);
    el.removeEventListener("pointerup", this.onUp);
    el.removeEventListener("pointercancel", this.onUp);
    el.removeEventListener("wheel", this.onWheel);
    window.removeEventListener("resize", this.onResize);
    this.clearHall();
    this.composer?.dispose();
    this.renderer.dispose();
    el.remove();
  }
}
