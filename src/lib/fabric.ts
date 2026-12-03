import * as THREE from "three";
import { LOGO_PATH, LOGO_W, LOGO_H } from "./logo";

const vert = /* glsl */ `
uniform float uTime;
uniform vec2 uMouse;
uniform float uHover;
uniform float uScroll;
uniform float uIntro;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vPos;

float h(vec2 p){
  float t = uTime * 0.32;
  float w = sin(p.x * 1.5 + t * 1.3) * 0.09
          + sin(p.y * 2.2 - t * 1.05 + p.x * 0.6) * 0.06
          + sin((p.x + p.y) * 3.6 + t * 1.7) * 0.02;
  w += sin(p.x * 0.85 - t * 0.6) * 0.16 * (0.6 + 0.4 * sin(p.y * 0.7 + t * 0.3));
  vec2 d = p - uMouse;
  float r2 = dot(d, d);
  w += -0.26 * uHover * exp(-r2 * 1.9) * (1.0 + 0.22 * sin(sqrt(r2) * 9.0 - uTime * 3.6));
  w *= mix(0.0, 1.0, uIntro);
  w += uScroll * sin(p.x * 1.1 + p.y * 0.8 + t) * 0.42;
  return w;
}

void main(){
  vUv = uv;
  vec3 p = position;
  float e = 0.012;
  float z = h(p.xy);
  float zx = h(p.xy + vec2(e, 0.0));
  float zy = h(p.xy + vec2(0.0, e));
  vN = normalize(vec3(-(zx - z) / e, -(zy - z) / e, 1.0));
  p.z += z;
  vPos = p;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}
`;

const frag = /* glsl */ `
precision highp float;
uniform sampler2D uLogo;
uniform vec3 uGreen;
uniform vec3 uGold;
uniform float uTime;
uniform float uAspect;
uniform vec4 uLogoRect; // center.xy, size.xy in uv
uniform float uReveal;
uniform float uScroll;
uniform float uDensity;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vPos;

float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main(){
  // twill weave
  vec2 q = vUv * vec2(uAspect, 1.0) * uDensity;
  vec2 id = floor(q);
  vec2 c = fract(q);
  float over = step(2.0, mod(id.x + id.y, 4.0));
  float warp = 1.0 - pow(abs(c.x - 0.5) * 2.0, 2.0);
  float weft = 1.0 - pow(abs(c.y - 0.5) * 2.0, 2.0);
  float thread = mix(weft, warp, over);
  float slub = noise(vec2(id.x * 0.07, vUv.y * 3.0)) * 0.5 + noise(vec2(vUv.x * 3.0, id.y * 0.07)) * 0.5;
  vec3 base = uGreen * (0.78 + 0.3 * thread + (slub - 0.5) * 0.16);

  // embroidered monogram
  vec2 lu = (vUv - uLogoRect.xy) / uLogoRect.zw + 0.5;
  float inside = step(0.0, lu.x) * step(lu.x, 1.0) * step(0.0, lu.y) * step(lu.y, 1.0);
  float a = texture2D(uLogo, lu).a * inside;
  float px = 1.5 / 1024.0;
  float ax = texture2D(uLogo, lu + vec2(px, 0.0)).a * inside;
  float ay = texture2D(uLogo, lu + vec2(0.0, px)).a * inside;
  float stitchOrder = noise(lu * 6.0) * 0.35 + lu.x * 0.65;
  float revealed = smoothstep(stitchOrder - 0.04, stitchOrder, uReveal * 1.1);
  a *= revealed;

  vec3 n = normalize(vN + vec3((a - ax), (a - ay), 0.0) * 1.4 * revealed);
  vec3 l = normalize(vec3(-0.45, 0.65, 0.85));
  vec3 v = vec3(0.0, 0.0, 1.0);
  float diff = max(dot(n, l), 0.0);
  float spec = pow(max(dot(reflect(-l, n), v), 0.0), 28.0);

  // satin stitch sheen
  float ang = 0.9;
  float st = sin((lu.x * cos(ang) + lu.y * sin(ang)) * 900.0);
  vec3 gold = uGold * (0.82 + 0.22 * st);
  vec3 col = mix(base, gold, a);
  float specAmt = mix(0.07, 0.75, a);
  col = col * (0.32 + 0.86 * diff) + spec * specAmt * mix(vec3(0.6, 0.75, 0.6), vec3(1.0, 0.9, 0.65), a);


  // vignette + grain
  vec2 vv = vUv - 0.5;
  col *= 1.0 - dot(vv, vv) * 1.25;
  col *= 1.0 - uScroll * 0.55;
  col += (hash(gl_FragCoord.xy + fract(uTime) * 61.0) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`;

function makeLogoTexture() {
  const size = 1024;
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d")!;
  const s = (size * 0.9) / Math.max(LOGO_W, LOGO_H);
  ctx.translate((size - LOGO_W * s) / 2, (size - LOGO_H * s) / 2);
  ctx.scale(s, s);
  ctx.fillStyle = "#fff";
  ctx.fill(new Path2D(LOGO_PATH), "evenodd");
  const tex = new THREE.CanvasTexture(cv);
  tex.flipY = true;
  tex.anisotropy = 4;
  return tex;
}

export type LogoArea = { cx: number; cy: number; h: number }; // fractions of the canvas (cy from top)

export type FabricHandle = {
  setScroll: (v: number) => void;
  setLogoArea: (a: LogoArea | null) => void;
  reveal: () => void;
  dispose: () => void;
};

export function createFabric(container: HTMLElement, opts: { reduced: boolean }): FabricHandle | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  const mobile = window.matchMedia("(max-width: 760px)").matches;
  let dpr = Math.min(window.devicePixelRatio, mobile ? 1.5 : 1.6);
  renderer.setPixelRatio(dpr);
  renderer.setClearColor(0x0c1a16, 1);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 6);

  const uniforms = {
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(9, 9) },
    uHover: { value: 0 },
    uScroll: { value: 0 },
    uIntro: { value: opts.reduced ? 1 : 0 },
    uReveal: { value: opts.reduced ? 1 : 0 },
    uLogo: { value: makeLogoTexture() },
    uGreen: { value: new THREE.Color("#1d3a30") },
    uGold: { value: new THREE.Color("#e2c27e") },
    uAspect: { value: 1 },
    uLogoRect: { value: new THREE.Vector4(0.68, 0.56, 0.36, 0.5) },
    uDensity: { value: mobile ? 120 : 170 },
  };
  // colours are authored in sRGB; keep them as-is in the shader
  uniforms.uGreen.value.convertLinearToSRGB();
  uniforms.uGold.value.convertLinearToSRGB();
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;

  const mat = new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, uniforms });
  let mesh: THREE.Mesh | null = null;
  let logoArea: LogoArea | null = null;
  const OVER = 1.22; // plane is 22% larger than the viewport
  let halfW = 1, halfH = 1;

  function layout() {
    const w = container.clientWidth, h = container.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const vh = 2 * Math.tan((camera.fov * Math.PI) / 360) * camera.position.z;
    const vw = vh * camera.aspect;
    halfW = vw / 2; halfH = vh / 2;
    const pw = vw * OVER, ph = vh * OVER;
    if (mesh) { mesh.geometry.dispose(); scene.remove(mesh); }
    const seg = mobile ? 90 : 170;
    mesh = new THREE.Mesh(new THREE.PlaneGeometry(pw, ph, seg, Math.round(seg * (ph / pw))), mat);
    scene.add(mesh);
    uniforms.uAspect.value = pw / ph;
    placeLogo();
  }

  function placeLogo() {
    const aspect = uniforms.uAspect.value;
    if (logoArea) {
      // convert a screen-space box (measured from the page layout) into plane UVs;
      // the monogram fills ~90% of its square texture, so scale up slightly
      const logoH = (logoArea.h / 0.9) / OVER;
      const cx = 0.5 + (logoArea.cx - 0.5) / OVER;
      const cy = 0.5 + (0.5 - logoArea.cy) / OVER;
      uniforms.uLogoRect.value.set(cx, cy, logoH / aspect, logoH);
      return;
    }
    const logoH = 0.38;
    uniforms.uLogoRect.value.set(0.7, 0.63, logoH / aspect, logoH);
  }
  layout();

  const target = new THREE.Vector2(9, 9);
  let hoverTarget = 0;
  const onMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
    const ny = -(((e.clientY - r.top) / r.height) * 2 - 1);
    target.set(nx * halfW, ny * halfH);
    hoverTarget = 1;
  };
  const onLeave = () => { hoverTarget = 0; };
  const host = container.parentElement ?? container;
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", onLeave);

  let visible = true;
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }, { threshold: 0 });
  io.observe(container);
  // rebuild only on real size changes (mobile URL bars fire tiny resizes while scrolling)
  let lastW = container.clientWidth, lastH = container.clientHeight;
  const ro = new ResizeObserver(() => {
    const w = container.clientWidth, h = container.clientHeight;
    if (Math.abs(w - lastW) < 2 && Math.abs(h - lastH) < 120) return;
    lastW = w; lastH = h; layout();
  });
  ro.observe(container);

  let prev = performance.now();
  let raf = 0;
  let scroll = 0;
  let revealAt = 0;
  let slowAvg = 1 / 60, frames = 0;
  const tick = () => {
    raf = requestAnimationFrame(tick);
    if (!visible || document.hidden) { prev = performance.now(); return; }
    const nowT = performance.now();
    const raw = (nowT - prev) / 1000;
    const dt = Math.min(raw, 0.05);
    prev = nowT;
    // adaptive quality: if frames run slow, drop the pixel ratio once
    slowAvg = slowAvg * 0.95 + raw * 0.05;
    // only on genuinely struggling devices: step down gently, never below 1.25x
    if (++frames > 240 && slowAvg > 1 / 35 && dpr > 1.25) {
      dpr = Math.max(1.25, dpr - 0.25); renderer.setPixelRatio(dpr); layout(); frames = 0;
    }
    if (!opts.reduced) uniforms.uTime.value += dt;
    uniforms.uMouse.value.lerp(target, 0.08);
    uniforms.uHover.value += (hoverTarget - uniforms.uHover.value) * 0.05;
    uniforms.uScroll.value += (scroll - uniforms.uScroll.value) * 0.1;
    if (revealAt) {
      // wall-clock based so slow devices still finish the stitch-in on time
      const e = (nowT - revealAt) / 1000;
      uniforms.uIntro.value = Math.min(1, e / 1.4);
      uniforms.uReveal.value = Math.min(1, Math.max(0, (e - 0.2) / 1.8));
    }
    renderer.render(scene, camera);
  };
  tick();

  return {
    setScroll: (v) => { scroll = v; },
    setLogoArea: (a) => { logoArea = a; placeLogo(); },
    reveal: () => { if (!revealAt && !opts.reduced) revealAt = performance.now(); },
    dispose: () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      mesh?.geometry.dispose(); mat.dispose(); uniforms.uLogo.value.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
