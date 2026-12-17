/*
 * The resident in the museum: a whole human figure with real proportions (about 1.75 m),
 * jointed at hips, knees, shoulders and elbows so it walks, runs and breathes. Built from
 * three.js shapes, no outside model: a jacket in the resident's own colour with neon seams,
 * dark trousers, boots, hair. A rigged glTF/VRM body can replace it later without changing
 * the scene: the scene only needs root, setMotion() and update().
 */
import * as THREE from "three";

export interface HumanLook {
  /** the resident's avatar hue, 0..360 */
  hue: number;
  skin?: string;
  hair?: string;
}

type Limb = { upper: THREE.Group; lower: THREE.Group };

const cap = (r: number, len: number, mat: THREE.Material) => {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), mat);
  m.castShadow = true;
  return m;
};

export class Human {
  readonly root = new THREE.Group();
  private body = new THREE.Group();
  private torso = new THREE.Group();
  private head = new THREE.Group();
  private legs: [Limb, Limb];
  private arms: [Limb, Limb];
  private phase = 0;
  private speed = 0;
  private t = 0;

  constructor(look: HumanLook) {
    const jacket = new THREE.Color().setHSL(look.hue / 360, 0.6, 0.16);
    const neon = new THREE.Color().setHSL(look.hue / 360, 1, 0.6);
    const skinM = new THREE.MeshStandardMaterial({ color: look.skin ?? "#c99a7c", roughness: 0.55 });
    const hairM = new THREE.MeshStandardMaterial({ color: look.hair ?? "#1c1a22", roughness: 0.4, metalness: 0.2 });
    const jacketM = new THREE.MeshStandardMaterial({ color: jacket, roughness: 0.55, metalness: 0.1, envMapIntensity: 0.4 });
    const shirtM = new THREE.MeshStandardMaterial({ color: "#16161d", roughness: 0.7 });
    const pantsM = new THREE.MeshStandardMaterial({ color: "#20222c", roughness: 0.6 });
    const bootM = new THREE.MeshStandardMaterial({ color: "#0d0d12", roughness: 0.3, metalness: 0.4 });
    const neonM = new THREE.MeshStandardMaterial({ color: neon, emissive: neon, emissiveIntensity: 1.0, toneMapped: false });
    const eyeM = new THREE.MeshStandardMaterial({ color: "#101018", roughness: 0.2 });

    // body hangs from the hips at 0.95 m
    this.body.position.y = 0.95;
    this.root.add(this.body);

    // pelvis
    const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.16, 0.2), pantsM);
    pelvis.castShadow = true;
    this.body.add(pelvis);
    // belt with a light
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.035, 0.21), bootM);
    belt.position.y = 0.08;
    this.body.add(belt);
    const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.01), neonM);
    buckle.position.set(0, 0.08, 0.106);
    this.body.add(buckle);

    // torso: chest + jacket, pivot at the waist
    this.torso.position.y = 0.08;
    this.body.add(this.torso);
    const chest = cap(0.17, 0.3, jacketM);
    chest.scale.set(1.15, 1, 0.68);
    chest.position.y = 0.3;
    this.torso.add(chest);
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.34, 0.04), shirtM);
    shirt.position.set(0, 0.32, 0.105);
    this.torso.add(shirt);
    // neon seams down the jacket front and across the shoulders
    for (const s of [-1, 1]) {
      const seam = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.36, 0.012), neonM);
      seam.position.set(s * 0.075, 0.31, 0.118);
      this.torso.add(seam);
    }
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 8, 20), jacketM);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.55;
    this.torso.add(collar);

    // neck and head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.1, 12), skinM);
    neck.position.y = 0.6;
    this.torso.add(neck);
    this.head.position.y = 0.64;
    this.torso.add(this.head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.11, 24, 18), skinM);
    skull.scale.set(0.9, 1.12, 1);
    skull.position.y = 0.12;
    skull.castShadow = true;
    this.head.add(skull);
    const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 12), skinM);
    jaw.scale.set(0.95, 0.8, 0.95);
    jaw.position.set(0, 0.06, 0.02);
    this.head.add(jaw);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.017, 0.045, 8), skinM);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 0.11, 0.105);
    this.head.add(nose);
    const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.006, 0.01), new THREE.MeshStandardMaterial({ color: "#7a4a44" }));
    mouth.position.set(0, 0.045, 0.098);
    this.head.add(mouth);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), eyeM);
      eye.position.set(s * 0.038, 0.135, 0.093);
      this.head.add(eye);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), skinM);
      ear.scale.set(0.5, 1, 0.8);
      ear.position.set(s * 0.1, 0.12, 0);
      this.head.add(ear);
    }
    // short hair: a cap over the back and top, a fringe
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.118, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hairM);
    hair.scale.set(0.93, 1.12, 1.04);
    hair.position.set(0, 0.135, -0.008);
    hair.rotation.x = -0.25;
    this.head.add(hair);
    // an earpiece of light: the AquaTerra touch
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.02, 16), neonM);
    ear.rotation.z = Math.PI / 2;
    ear.position.set(0.106, 0.12, 0);
    this.head.add(ear);

    // arms from the shoulders
    this.arms = [-1, 1].map((s) => {
      const upper = new THREE.Group();
      upper.position.set(s * 0.215, 0.5, 0);
      this.torso.add(upper);
      const sleeve = cap(0.055, 0.22, jacketM);
      sleeve.position.y = -0.14;
      upper.add(sleeve);
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16), neonM);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.27;
      upper.add(cuff);
      const lower = new THREE.Group();
      lower.position.y = -0.29;
      upper.add(lower);
      const fore = cap(0.045, 0.2, jacketM);
      fore.position.y = -0.12;
      lower.add(fore);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), skinM);
      hand.scale.set(0.8, 1.15, 0.55);
      hand.position.y = -0.28;
      lower.add(hand);
      upper.rotation.z = s * 0.06;
      return { upper, lower };
    }) as [Limb, Limb];

    // legs from the hips
    this.legs = [-1, 1].map((s) => {
      const upper = new THREE.Group();
      upper.position.set(s * 0.095, -0.05, 0);
      this.body.add(upper);
      const thigh = cap(0.075, 0.3, pantsM);
      thigh.position.y = -0.2;
      upper.add(thigh);
      const lower = new THREE.Group();
      lower.position.y = -0.43;
      upper.add(lower);
      const shin = cap(0.06, 0.3, pantsM);
      shin.position.y = -0.2;
      lower.add(shin);
      const boot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.27), bootM);
      boot.position.set(0, -0.42, 0.045);
      boot.castShadow = true;
      lower.add(boot);
      const sole = new THREE.Mesh(new THREE.BoxGeometry(0.112, 0.014, 0.272), neonM);
      sole.position.set(0, -0.47, 0.045);
      lower.add(sole);
      return { upper, lower };
    }) as [Limb, Limb];
  }

  /** speed in m/s: 0 standing, ~1.6 walking, ~4 running */
  setMotion(speed: number) {
    this.speed = speed;
  }

  update(dt: number) {
    this.t += dt;
    const s = this.speed;
    const walk = Math.min(1, s / 1.6);
    const run = Math.max(0, Math.min(1, (s - 1.8) / 2));
    // stride: faster steps at speed
    this.phase += dt * (s > 0.05 ? 2.2 + s * 1.9 : 0);
    const p = this.phase;
    const swing = (0.55 + run * 0.35) * walk;
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      const ph = p + (i === 0 ? 0 : Math.PI);
      const leg = this.legs[i];
      leg.upper.rotation.x = Math.sin(ph) * swing;
      // the knee bends when the leg swings forward through the air
      leg.lower.rotation.x = Math.max(0, -Math.cos(ph)) * (0.9 + run * 0.6) * walk + 0.04;
      const arm = this.arms[i];
      arm.upper.rotation.x = -Math.sin(ph) * swing * 0.85;
      arm.lower.rotation.x = -(0.15 + walk * 0.35 + run * 0.6);
      arm.upper.rotation.z = side * (0.06 + run * 0.05);
    }
    // bounce, lean into the run, breathe when still
    const bounce = Math.abs(Math.sin(p)) * 0.035 * walk;
    const breathe = Math.sin(this.t * 1.7) * 0.006 * (1 - walk);
    this.body.position.y = 0.95 + bounce - walk * 0.015 + breathe;
    this.torso.rotation.x = 0.05 * walk + run * 0.16;
    this.torso.rotation.y = Math.sin(p) * 0.1 * walk;
    this.head.rotation.x = -this.torso.rotation.x * 0.6;
    this.head.rotation.y = s < 0.05 ? Math.sin(this.t * 0.4) * 0.25 : 0;
  }
}

/** A name over a head: a sprite that always faces the camera. */
export function nameTag(text: string, hue: number): THREE.Sprite {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 96;
  const g = c.getContext("2d")!;
  g.font = "600 44px system-ui, sans-serif";
  const w = Math.min(500, g.measureText(text).width + 56);
  const x = (512 - w) / 2;
  g.fillStyle = "rgba(8,10,20,0.72)";
  g.beginPath();
  g.roundRect(x, 14, w, 68, 34);
  g.fill();
  g.strokeStyle = `hsl(${hue} 100% 62%)`;
  g.lineWidth = 3;
  g.stroke();
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, 256, 50, 470);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
  sp.scale.set(1.1, 0.206, 1);
  sp.renderOrder = 10;
  return sp;
}
