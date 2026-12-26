// Cámara, luces y cuadro. Con cam(x,y,1) la pantalla mide 16x9 unidades en z=0.
import { THREE, mkc, tex, rng, clamp } from './lib.js';
const DIST = 24, HALF = 4.5;
export class Stage {
  constructor(canvas, W = 1920, H = 1080) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(W, H, false);
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#0b0d18');
    this.camera = new THREE.PerspectiveCamera(2 * Math.atan(HALF / DIST) * 180 / Math.PI, W / H, .1, 200); this.scene.add(this.camera);
    this.amb = new THREE.AmbientLight('#fff', 1.5); this.key = new THREE.DirectionalLight('#fff', 1.8); const k = this.key; k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.radius = 4; k.shadow.bias = -.0004; k.shadow.normalBias = 0;
    this.red = new THREE.PointLight('#ff2030', 0, 0, 1); this.blue = new THREE.PointLight('#2050ff', 0, 0, 1);
    this.scene.add(this.amb, k, k.target, this.red, this.blue);
    const v = mkc(480, 270), g = v.getContext('2d'), gr = g.createRadialGradient(240, 125, 90, 240, 135, 300); gr.addColorStop(0, 'rgba(4,4,16,0)'); gr.addColorStop(1, 'rgba(4,4,16,.5)'); g.fillStyle = gr; g.fillRect(0, 0, 480, 270);
    this.vig = this.hud(tex(v), 2000); 
    const b = mkc(4, 4); b.getContext('2d').fillStyle = '#000'; b.getContext('2d').fillRect(0, 0, 4, 4); this.black = this.hud(tex(b), 3000); this.black.material.opacity = 0; this.black.visible = false;
  }
  hud(t, order) { const d = 1, h = 2 * d * HALF / DIST, m = new THREE.Mesh(new THREE.PlaneGeometry(h * 16 / 9 * 1.01, h * 1.01), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false })); m.position.z = -d; m.renderOrder = 1e6 + order; const c = new THREE.Group(); c.renderOrder = 1000; c.add(m); this.camera.add(c); return m; }
  reset() { this.light(); this.siren(0); this.cam(0, 0, 1); this.fade(0); this.vig.material.opacity = 1; }
  light({ amb = '#dfe4ff', ambI = 1.75, key = '#fff0d8', keyI = 1.95, dir = [-.45, .6, 1] } = {}) { this.amb.color.set(amb); this.amb.intensity = ambI; this.key.color.set(key); this.key.intensity = keyI; this.dir = dir; }
  siren(k, t = 0, x = -7, y = 1) { const p = (Math.sin(t * 9) + 1) / 2; this.red.intensity = k * 26 * Math.pow(p, 3); this.blue.intensity = k * 34 * Math.pow(1 - p, 3); this.red.position.set(x, y, 5); this.blue.position.set(x + 1.5, y, 5); }
  cam(x, y, zoom = 1, roll = 0) {
    this.camera.position.set(x, y, DIST / zoom); this.camera.rotation.set(0, 0, roll); const k = this.key, s = k.shadow.camera, w = 11 / Math.min(zoom, 1.6); s.left = s.bottom = -w; s.right = s.top = w; s.near = 1; s.far = 60; s.updateProjectionMatrix();
    k.target.position.set(x, y, 0); const d = this.dir ?? [-.45, .6, 1]; k.position.set(x + d[0] * 20, y + d[1] * 20, d[2] * 20);
  }
  /** calidad 0..3: resolucion y sombras */
  calidad(q) { const [h, s] = [[540, 0], [720, 1024], [900, 1024], [1080, 2048]][q]; this.r.setSize(Math.round(h * 16 / 9), h, false); const k = this.key; k.castShadow = !!s; if (s && k.shadow.mapSize.x != s) { k.shadow.mapSize.set(s, s); k.shadow.map?.dispose(); k.shadow.map = null; } }
  fade(k) { this.black.material.opacity = clamp(k); this.black.visible = k > 0; }
  render() { this.r.render(this.scene, this.camera); }
}
