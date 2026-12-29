// Xe nước Cảo Tea dựng bằng code (Three.js)
import * as T from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
const sec = document.getElementById("xe"), canvas = sec.querySelector("canvas"), caps = [...sec.querySelectorAll(".xe__cap")];
const small = matchMedia("(max-width:720px)").matches, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
let R;
try { R = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch { sec.remove(); }
if (R) start();

async function start() {
  const logo = new Image(); logo.src = "assets/img/logo.png";
  await Promise.all([logo.decode().catch(() => {}), document.fonts.ready]);
  R.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 2));
  R.shadowMap.enabled = !small; R.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(32, 1, .1, 60), cart = new T.Group(); scene.add(cart);
  scene.add(new T.HemisphereLight("#fffaf0", "#b48a66", 1.1));
  const sun = new T.DirectionalLight("#ffe9c9", 2.4); sun.position.set(4, 7, 5); sun.shadow.radius = 4; sun.shadow.normalBias = .03; sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 6, bottom: -3 }); scene.add(sun);

  // Bầu trời + mây trôi (shader phủ kín phía sau)
  const sky = new T.ShaderMaterial({
    depthWrite: false, uniforms: { t: { value: 0 }, shift: { value: 0 }, ratio: { value: 1 } },
    vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, .9999, 1.); }",
    fragmentShader: `varying vec2 v; uniform float t, shift, ratio;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+1.), f.x), f.y); }
      float fbm(vec2 p){ float s = 0., a = .5; for (int i = 0; i < 5; i++) { s += a*n(p); p = p*2.03 + 7.1; a *= .5; } return s; }
      void main(){
        vec2 p = vec2(v.x*ratio + shift, v.y);
        vec3 col = mix(vec3(.80,.90,.96), vec3(.48,.70,.90), smoothstep(.45, 1., v.y));
        float far = fbm(p*vec2(2.2,4.5) + vec2(t*.012, 0.)), near = fbm(p*vec2(1.3,2.6) + vec2(t*.026 + 9., 3.));
        col = mix(col, vec3(.95,.97,.99), smoothstep(.46,.72,far)*.8);
        col = mix(col, mix(vec3(.86,.88,.93), vec3(1.), smoothstep(.5,.8,near)), smoothstep(.5,.74,near));
        col = mix(vec3(.984,.969,.941), col, smoothstep(.2,.56,v.y));
        gl_FragColor = vec4(col, 1.);
      }`
  });
  const back = new T.Mesh(new T.PlaneGeometry(2, 2), sky); back.frustumCulled = false; back.renderOrder = -1; scene.add(back);

  const mat = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .65, ...o });
  const cream = mat("#f9ead2"), white = mat("#fffaf1"), wood = mat("#b9824f"), dark = mat("#3a2314");
  const add = (geo, m, x, y, z, parent = cart) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o); return o; };
  const rbox = (w, h, d) => {
    const g = new T.BoxGeometry(w, h, d, 3, 3, 3), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv;
    const half = [w / 2, h / 2, d / 2], r = Math.min(.045, Math.min(w, h, d) * .35), v = [0, 0, 0];
    for (let i = 0; i < P.count; i++) {
      const raw = [P.getX(i), P.getY(i), P.getZ(i)];
      const inner = raw.map((c, k) => Math.sign(c) * (half[k] - (Math.abs(c) > half[k] * .9 ? 0 : r)));
      const core = inner.map((c, k) => T.MathUtils.clamp(c, r - half[k], half[k] - r));
      const n = new T.Vector3(...inner.map((c, k) => c - core[k])).normalize();
      core.forEach((c, k) => v[k] = c + n.getComponent(k) * r);
      const face = Math.floor(i / 16), lu = face < 2 ? d : w, lv = face < 2 ? h : face < 4 ? d : h;
      const fix = (t, len) => t < .01 || t > .99 ? t : t < .5 ? r / len : 1 - r / len;
      P.setXYZ(i, ...v); N.setXYZ(i, n.x, n.y, n.z); U.setXY(i, fix(U.getX(i), lu), fix(U.getY(i), lv));
    }
    return g;
  };
  const box = (w, h, d, m, x, y, z, p) => add(rbox(w, h, d), m, x, y, z, p);
  const cyl = (a, b, h, m, x, y, z, p) => add(new T.CylinderGeometry(a, b, h, 32), m, x, y, z, p);

  // Môi trường phản chiếu: trời trên, đất ấm dưới, hai tấm đèn mềm
  const env = new T.Scene(); env.background = new T.Color("#cfdcea");
  const panel = (c, w, h, x, y, z) => { const o = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide })); o.position.set(x, y, z); o.lookAt(0, 0, 0); env.add(o); };
  panel("#ffffff", 6, 4, 5, 6, 6); panel("#ffe7c4", 4, 6, -8, 2, 2); panel("#a8876a", 30, 30, 0, -5, 0);
  scene.environment = new T.PMREMGenerator(R).fromScene(env, .04).texture; scene.environmentIntensity = .55;
  R.toneMapping = T.NeutralToneMapping;
  const paint = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d")); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  wood.color.set("#fff"); wood.map = paint(256, 256, g => { g.fillStyle = "#b9824f"; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(90,48,20,${.05 + Math.random() * .22})`; g.lineWidth = .5 + Math.random() * 2.5; const y = Math.random() * 256; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + 8, 170, y - 8, 256, y + 3); g.stroke(); } });
  cream.roughness = .42; white.roughness = .25; dark.roughness = .35;

  // Bảng in: vẽ bằng canvas để logo và chữ đúng tên quán
  function print(w, h, draw) {
    const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
    g.fillStyle = "#f6d9b4"; g.fillRect(0, 0, w, h);
    [["#e4b47f", .76], ["#8a5530", .9]].forEach(([col, k]) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); g.lineTo(0, h * k); g.bezierCurveTo(w * .3, h * (k - .2), w * .65, h * (k + .2), w, h * (k - .12)); g.lineTo(w, h); g.fill(); });
    g.fillStyle = "#5e3418"; g.textAlign = "center"; draw(g);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return mat("#fff", { map: t });
  }
  const mark = (g, cx, y, w) => g.drawImage(logo, cx - w / 2, y, w, w * logo.height / logo.width);
  const font = px => `500 ${px}px "Jost","Be Vietnam Pro",sans-serif`;
  const front = print(1280, 640, g => { mark(g, 640, 40, 820); g.font = font(40); g.fillText("COFFEE  •  TEA  •  MILK TEA", 640, 400); g.font = font(52); g.fillText("0328 818 203", 640, 490); });
  const sign = print(1280, 320, g => { mark(g, 640, 6, 560); g.font = font(30); g.fillText("COFFEE  •  TEA  •  MILK TEA", 640, 272); });
  const side = print(512, 640, g => mark(g, 256, 180, 420));
  const faces = (s, f) => [s, s, cream, cream, f, f];

  // Thân xe, mặt quầy, kệ cánh, cột, mái, bánh xe
  box(4, 2, 1.6, faces(side, front), 0, 1.45, 0);
  box(4.2, .14, 1.85, white, 0, 2.52, 0);
  [-1, 1].forEach(s => {
    box(.95, .08, 1.3, white, s * 2.55, 2.15, 0);
    box(.06, .9, .06, cream, s * 2.3, 1.8, .4).rotation.z = -s * .75;
    [-.7, .7].forEach(z => box(.11, 1.75, .11, cream, s * 1.88, 3.45, z));
    [-.62, .62].forEach(z => {
      const w = cyl(.2, .2, .12, dark, s * 1.7, .2, z); w.rotation.x = Math.PI / 2;
      cyl(.08, .08, .14, white, s * 1.7, .2, z).rotation.x = Math.PI / 2;
      box(.1, .22, .1, cream, s * 1.7, .38, z);
    });
  });
  box(4.15, 1.04, 1.7, faces(cream, sign), 0, 4.82, 0);
  box(4.3, .08, 1.85, white, 0, 5.38, 0);

  // Ảnh thật dựng đứng trên quầy, luôn quay về phía camera và vẫn đổ bóng
  const loader = new T.TextureLoader(), cards = [];
  const photo = async (src, h, x, z) => {
    const map = await loader.loadAsync(src); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const geo = new T.PlaneGeometry(h * map.image.width / map.image.height, h); geo.translate(0, h / 2, 0);
    const o = add(geo, new T.MeshBasicMaterial({ map, transparent: true, alphaTest: .4, toneMapped: false }), x, 2.59, z);
    o.receiveShadow = false; o.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map, alphaTest: .5 }); cards.push(o);
  };
  await Promise.all([
    photo("assets/img/counter.png", 1.075, -1.33, .35),
    ...["latte", "chocolate", "matcha", "lemon-tea"].map((n, i) => photo(`assets/img/s-${n}.webp`, .78, -.27 + i * .43, .5 + (i % 2) * .08))
  ]);
  // Bảng menu nhỏ, món và giá lấy từ data.js
  const board = document.createElement("canvas"); board.width = 420; board.height = 540;
  const b = board.getContext("2d"); b.fillStyle = "#f9e3c2"; b.fillRect(0, 0, 420, 540); b.fillStyle = "#5e3418"; b.textAlign = "center"; b.font = '64px "Ballet",cursive'; b.fillText("Menu", 210, 90); b.font = font(28);
  ["Bạc Xỉu", "Cà Phê Muối", "Trà Đào", "Trà Tắc Xí Muội", "Trà Sữa Choco", "Matcha Latte"].forEach((n, i) => { const d = Object.values(MENU).flat().find(m => m.name === n); b.textAlign = "left"; b.fillText(n, 36, 170 + i * 58); b.textAlign = "right"; b.fillText(d.price + "k", 384, 170 + i * 58); });
  const bt = new T.CanvasTexture(board); bt.colorSpace = T.SRGBColorSpace;
  box(.82, 1.04, .08, [wood, wood, wood, wood, mat("#fff", { map: bt }), wood], 1.74, 3.11, .15).rotation.y = -.15;

  const fade = (g, c, inner) => { const gr = g.createRadialGradient(c, c, c * inner, c, c, c); gr.addColorStop(0, "#000"); gr.addColorStop(1, "#0000"); return gr; };
  const flat = (size, y, material) => { const o = new T.Mesh(new T.PlaneGeometry(size, size), material); o.rotation.x = -Math.PI / 2; o.position.y = y; o.receiveShadow = true; scene.add(o); };
  flat(22, -.01, new T.MeshStandardMaterial({ transparent: true, roughness: .95, map: paint(1024, 1024, g => {
    g.fillStyle = "#cfc2b2"; g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 26000; i++) { g.fillStyle = Math.random() > .5 ? "#ffffff30" : "#5a4a3a28"; g.fillRect(Math.random() * 1024, Math.random() * 1024, 2, 2); }
    g.globalCompositeOperation = "destination-in"; g.fillStyle = fade(g, 512, .25); g.fillRect(0, 0, 1024, 1024);
  }) }));
  flat(6, 0, new T.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .38, map: paint(256, 256, g => { g.translate(128, 128); g.scale(1, .45); g.translate(-128, -128); g.fillStyle = fade(g, 128, .35); g.fillRect(0, -160, 256, 576); }) }));
  const leafTex = new T.TextureLoader().load("assets/img/leaf.webp"); leafTex.colorSpace = T.SRGBColorSpace;
  const flying = Array.from({ length: small ? 6 : 12 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: leafTex, rotation: i * 2 })); s.scale.set(.18, .32, 1); s.position.set((i % 2 ? 1 : -1) * (2.8 + (i % 4) * .5), 1 + (i * 1.7) % 4.5, -1 + (i % 3)); scene.add(s); return s; });

  // Mốc camera theo tiến độ cuộn: [tiến độ, góc xoay, khoảng cách, độ cao nhìn, x nhìn]
  const keys = [[0, 0, 13, 2.8, 0], [.35, .75, 12, 2.8, 0], [.65, -.65, 11, 3, 0], [1, 0, 4.4, 2.98, .38]];
  const pose = p => { let i = 1; while (i < keys.length - 1 && p > keys[i][0]) i++; const a = keys[i - 1], c = keys[i], t = T.MathUtils.smoothstep(p, a[0], c[0]); return a.map((v, k) => v + (c[k] - v) * t); };
  let p = 0, drag = 0, downX = null, visible = true, born = performance.now();
  canvas.addEventListener("pointerdown", e => downX = e.clientX);
  addEventListener("pointerup", () => downX = null); addEventListener("pointercancel", () => downX = null);
  addEventListener("pointermove", e => { if (downX !== null) { drag += (e.clientX - downX) * .006; downX = e.clientX; } });
  new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(sec);
  const size = () => { R.setSize(canvas.clientWidth, canvas.clientHeight, false); cam.aspect = canvas.clientWidth / canvas.clientHeight; cam.updateProjectionMatrix(); };
  addEventListener("resize", size); size();
  R.setAnimationLoop(now => {
    if (!visible) return;
    const r = sec.getBoundingClientRect(), goal = T.MathUtils.clamp(-r.top / (r.height - innerHeight), 0, 1);
    p += (goal - p) * .08; if (downX === null) drag *= .95;
    const [, angle, dist, y, x] = pose(p), intro = calm ? 1 : 1 - Math.pow(1 - Math.min(1, (now - born) / 1800), 3);
    const d = dist * Math.max(1, (p > .8 ? .8 : 1.15) / cam.aspect), a = angle + drag;
    cam.position.set(x + Math.sin(a) * d, y + d * .08, Math.cos(a) * d); cam.lookAt(x, y, 0);
    cart.rotation.y = (1 - intro) * -1.6; cart.position.y = (1 - intro) * -.8;
    if (!calm) flying.forEach((s, i) => { s.position.y += Math.sin(now / 900 + i) * .003; s.material.rotation += .002; });
    caps.forEach((c, i) => c.classList.toggle("on", i === (p < .25 ? 0 : p < .75 ? 1 : 2)));
    const face = T.MathUtils.clamp(a, -.9, .9) - cart.rotation.y; cards.forEach(c => c.rotation.y = face);
    sky.uniforms.t.value = calm ? 0 : now / 1000; sky.uniforms.shift.value = a * .35; sky.uniforms.ratio.value = cam.aspect;
    R.render(scene, cam);
  });
}
