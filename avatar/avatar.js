/* 3D body: loads body.json (base64 of a packed mesh), colours each muscle group, follows weight / fat / muscle numbers. */
{
const VERT = `
attribute vec2 ga; uniform vec3 uCol[25]; uniform float uInf[25]; uniform float uHot[25]; uniform float uFat, uFem;
varying vec3 vN, vV, vC, vP; varying float vA, vH, vY, vK;
float belly(vec3 p){ float a=exp(-pow((p.y-1.02)/.15,2.)), h=exp(-pow((p.y-.86)/.17,2.))*.75, c=exp(-pow((p.y-1.28)/.1,2.))*.4; return (a*(p.z>0.?1.:.72)+h+c)*step(abs(p.x),.2); }
float bell(float y,float c,float w){ return exp(-pow((y-c)/w,2.)); }
// female proportions: narrower shoulders and waist, wider hips (same maths as warp() below)
vec3 fem(vec3 p, inout vec3 n){
  float d=.03*bell(p.y,1.36,.13)+.02*bell(p.y,1.08,.1)-.016*bell(p.y,.86,.12)+.004*bell(p.y,.35,.2), s=sign(p.x), a=abs(p.x);
  p.x-=s*d*smoothstep(0.,.17,a); p.x*=1.-.06*smoothstep(1.42,1.5,p.y); p.z*=1.-.07*bell(p.y,1.1,.12)+.05*bell(p.y,.88,.1)*step(p.z,0.);
  if(p.z>.0&&a<.17){ vec2 q=vec2((a-.074)/.05,(p.y-1.235)/.052); float h=.03*exp(-dot(q,q)); p.z+=h; n=normalize(n-vec3(-2.*h*q.x/.05*s,-2.*h*q.y/.052,0.)*max(n.z,0.)*.8); }
  return p;
}
void main(){
  int g=int(ga.x+.5); float inf=uInf[g]; vec3 p=position, nn=normal; if(uFem>.5) p=fem(p,nn);
  float soft=g<3?0.:1.;
  p+=nn*(inf+(g==24?uFat*(.35+belly(p)):uFat*.55*belly(p)*soft));
  vec4 m=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*nn); vV=normalize(-m.xyz);
  vC=uCol[g]; vH=uHot[g]; vA=ga.y/255.; vY=position.y; vK=float(g); vP=position; gl_Position=projectionMatrix*m;
}`;
const FRAG = `
precision highp float; varying vec3 vN, vV, vC, vP; varying float vA, vH, vY, vK; uniform float uT, uDef, uShow, uDim;
void main(){
  if(((vK>20.5&&vK<21.5)||(vK<.5&&vP.y>1.12&&vP.y<1.25))&&abs(vP.x)>.14+max(0.,vP.y-1.24)*.6&&abs(vP.x)<.19) discard;
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float f=pow(1.-clamp(dot(n,vV),0.,1.),2.4);
  float key=clamp(dot(n,normalize(vec3(-.45,.75,.7))),0.,1.), fill=clamp(dot(n,normalize(vec3(.8,.1,.45))),0.,1.);
  float spec=pow(clamp(dot(reflect(-normalize(vec3(-.35,.9,.8)),n),vV),0.,1.),26.);
  float ao=mix(1.,pow(vA,1.35),uDef);
  vec3 tint=mix(vC,vec3(.74,.9,.96),vK<3.5?.0:.2);
  vec3 c=tint*(.2+.72*key+.22*fill)*ao;
  c+=vec3(.62,.86,1.)*spec*.34*ao + vec3(.2,.6,1.)*f*(.95+.25*ao);
  c+=vC*vH*(.5+.18*sin(uT*3.));
  c=mix(c,c*.34+vec3(.0,.02,.05),uDim*(1.-step(.01,vH)));
  float scan=smoothstep(.0,.05,uShow*1.9-vY)*1.; float edge=exp(-pow((uShow*1.9-vY)/.03,2.))*step(uShow,.999);
  if(scan<=0.) discard;
  gl_FragColor=vec4(c+vec3(.3,.9,1.)*edge,1.);
}`;
const SHELL = `
precision highp float; varying vec3 vN, vV; varying float vY; uniform float uShow;
void main(){ float f=pow(1.-clamp(dot(normalize(vN),vV),0.,1.),3.2); if(uShow*1.9<vY) discard; gl_FragColor=vec4(vec3(.25,.68,1.)*f*.62,0.); }`;

const hex = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255].map(c => c ** 1.3); };
const BASE = { core: '#3d6f8f', skin: '#b9d4e2', bone: '#8fb0c4', other: '#7fa3b8', neck: '#a5c3d3', shell: '#ffffff' };

window.Avatar = async function (box, { onPick, onFrame, onProgress } = {}) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const res = await fetch('body.json'); if (!res.ok) throw new Error('model');
  const total = 1790313, rd = res.body.getReader(), chunks = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress?.(Math.min(1, got / total)); }
  const raw = atob(JSON.parse(await new Blob(chunks).text()).data), buf = new Uint8Array(raw.length); for (let i = 0; i < raw.length; i++) buf[i] = raw.charCodeAt(i);
  const hl = new DataView(buf.buffer).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(buf.subarray(4, 4 + hl)));
  const up = n => Math.ceil(n / 4) * 4; let at = 4 + up(hl);
  const q = new Int16Array(buf.buffer, at, H.v * 3); at += up(H.v * 6);
  const n8 = new Int8Array(buf.buffer, at, H.v * 4); at += H.v * 4;
  const ga = new Uint8Array(buf.buffer, at, H.v * 2); at += up(H.v * 2);
  const idx = H.v < 65536 ? new Uint16Array(buf.buffer, at, H.i) : new Uint32Array(buf.buffer, at, H.i);
  const pos = new Float32Array(H.v * 3); for (let i = 0; i < pos.length; i++) pos[i] = q[i] / 32767 * .9 + (i % 3 === 1 ? .86 : 0);

  const G = H.groups, gi = Object.fromEntries(G.map((g, i) => [g, i]));
  for (let i = 0; i < H.v; i++) if (ga[i * 2] === gi.lowback && Math.abs(pos[i * 3]) > .055 && pos[i * 3 + 1] > 1.13) ga[i * 2] = gi.core;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(n8, 4), 3, 0, true));
  geo.setAttribute('ga', new THREE.BufferAttribute(ga, 2));
  geo.setIndex(new THREE.BufferAttribute(idx, 1));
  geo.addGroup(0, H.body, 0); geo.addGroup(H.body, H.i - H.body, 1);

  const U = { uCol: { value: G.map(g => new THREE.Vector3(...hex(BASE[g] || '#7cc6e8'))) }, uInf: { value: G.map(() => 0) }, uHot: { value: G.map(() => 0) }, uFat: { value: 0 }, uFem: { value: 0 }, uT: { value: 0 }, uDef: { value: 1 }, uShow: { value: still ? 1 : 0 }, uDim: { value: 0 } };
  const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: U, side: THREE.DoubleSide });
  const shell = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: SHELL, uniforms: U, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false });
  const body = new THREE.Mesh(geo, [mat, shell]), scene = new THREE.Scene(), root = new THREE.Group(); root.add(body); scene.add(root);

  // floor: a soft disc and two rings
  const ring = (r, w, a) => { const m = new THREE.Mesh(new THREE.RingGeometry(r, r + w, 120), new THREE.MeshBasicMaterial({ color: 0x7fd4ff, transparent: true, opacity: a, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; scene.add(m); };
  ring(.36, .0045, .75); ring(.4, .002, .3);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(.36, 80), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float d=length(u)*2.;gl_FragColor=vec4(.12,.55,.95,.42*(1.-d)*(1.-d)+.05);}' })); disc.rotation.x = -Math.PI / 2; disc.position.y = -.002; scene.add(disc);

  const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }); R.setPixelRatio(Math.min(2, devicePixelRatio)); R.outputColorSpace = THREE.SRGBColorSpace;
  // ShaderMaterial writes display values itself, so keep the output untouched
  R.outputColorSpace = THREE.LinearSRGBColorSpace; box.prepend(R.domElement);
  const cam = new THREE.PerspectiveCamera(19, 1, .1, 30);

  // one surface anchor per group, side and facing
  const anchor = {};
  G.forEach((g, k) => { const c = H.centers[k]; if (!c || k < 4) return; for (const face of [1, -1]) for (const s of [1, -1]) { let best = -1e9, b = 0; for (let i = 0; i < H.v; i += 2) { if (ga[i * 2] !== k || pos[i * 3] * s < 0) continue; const d = Math.hypot(pos[i * 3] - s * c[0], pos[i * 3 + 1] - c[1]), v = n8[i * 4 + 2] / 127 * face * .05 - d; if (v > best) { best = v; b = i; } } anchor[g + face + s] = new THREE.Vector3(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]); } });

  const VIEWS = { front: { r: 0, y: .86, h: 1.98 }, back: { r: Math.PI, y: .86, h: 1.98 }, close: { r: 0, y: 1.3, h: 1.06 } };
  let view = 'front', goal = { ...VIEWS.front }, cur = { r: -.7, y: .86, h: 1.98 }, W = 1, Hh = 1, drag = null, spin = 0, dirty = true, seen = true, last = 0, hot = null, t0 = performance.now();
  const size = () => { W = box.clientWidth || 1; Hh = box.clientHeight || 1; R.setSize(W, Hh); R.domElement.style.width = '100%'; R.domElement.style.height = '100%'; cam.aspect = W / Hh; dirty = true; };
  const ro = new ResizeObserver(size); ro.observe(box); size();
  const io = new IntersectionObserver(e => { seen = e[0].isIntersecting; dirty = true; }); io.observe(box);

  const place = () => { const fit = Math.max(cur.h, view === 'close' ? .72 / cam.aspect : .78 / cam.aspect), d = fit / 2 / Math.tan(cam.fov * Math.PI / 360); cam.position.set(0, cur.y + d * .045, d); cam.lookAt(0, cur.y, 0); cam.updateProjectionMatrix(); };
  const v3 = new THREE.Vector3(), bell = (y, c, w) => Math.exp(-(((y - c) / w) ** 2));
  const warp = p => { if (U.uFem.value) { const a = Math.min(1, Math.abs(p.x) / .17), d = .03 * bell(p.y, 1.36, .13) + .02 * bell(p.y, 1.08, .1) - .016 * bell(p.y, .86, .12) + .004 * bell(p.y, .35, .2); p.x -= Math.sign(p.x) * d * a * a * (3 - 2 * a); } return p; };
  const project = p => { warp(v3.copy(p)).applyMatrix4(root.matrixWorld).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * Hh]; };
  const api = {
    groups: G,
    colors(map) { for (const g in map) if (g in gi) U.uCol.value[gi[g]].set(...hex(map[g])); dirty = true; },
    shape({ sex = 'm', fat = 18, ffmi = 19.5, bmi = 23, focus = {} } = {}) { // millimetres of fat over the muscles, muscle volume, overall frame
      const f = sex === 'f'; U.uFem.value = f ? 1 : 0; if (f) { fat -= 9; ffmi += 3; }
      U.uFat.value = Math.max(0, Math.min(.034, (fat - 9) * .00115)); U.uDef.value = Math.max(.45, Math.min(1.15, 1.2 - (fat - 9) * .022));
      const base = Math.max(-.004, Math.min(.0065, (ffmi - 19.5) * .0013)); G.forEach((g, k) => { if (k > 3 && k < 23) U.uInf.value[k] = base + (focus[g] || 0) * .0022 - (f ? ({ biceps: .004, triceps: .004, forearm: .003, traps: .003, fdelt: .003, sdelt: .004, rdelt: .003 }[g] || .0008) : 0); });
      const w = Math.max(.93, Math.min(1.12, 1 + (bmi - 23) * .008)); root.scale.set(w, f ? .975 : 1, w); dirty = true;
    },
    hot(g) { if (g === hot) return; hot = g; G.forEach((x, k) => U.uHot.value[k] = x === g ? 1 : 0); U.uDim.value = g ? 1 : 0; dirty = true; },
    view(v) { view = v; const g = VIEWS[v], k = Math.round((cur.r - g.r) / (2 * Math.PI)); goal = { ...g, r: g.r + k * 2 * Math.PI }; spin = 0; dirty = true; },
    point(g, side) { const c = Math.cos(cur.r), face = c >= 0 ? 1 : -1, a = anchor[g + face + (face * side)]; return a ? project(a) : null; }
  };

  const ray = new THREE.Raycaster(), el = R.domElement; el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
  const hit = e => { const r = el.getBoundingClientRect(); ray.setFromCamera({ x: (e.clientX - r.left) / r.width * 2 - 1, y: 1 - (e.clientY - r.top) / r.height * 2 }, cam); const h = ray.intersectObject(body).find(h => h.faceIndex * 3 < H.body); return h ? G[ga[idx[h.faceIndex * 3] * 2]] : null; };
  el.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, r: goal.r, moved: 0 }; try { el.setPointerCapture(e.pointerId); } catch {} el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x; drag.moved = Math.max(drag.moved, Math.hypot(dx, e.clientY - drag.y)); goal.r = drag.r + dx * .011; dirty = true; });
  const end = e => { if (!drag) return; el.style.cursor = 'grab'; if (e.type === 'pointerup' && drag.moved < 6) { const g = hit(e); onPick?.(g && gi[g] > 3 && g !== 'neck' ? g : null, [e.offsetX, e.offsetY]); } drag = null; dirty = true; };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);

  const frame = t => {
    requestAnimationFrame(frame); if (!seen || document.hidden) return;
    const intro = U.uShow.value < 1; if (intro) { U.uShow.value = Math.min(1, (t - t0) / 1500); dirty = true; }
    const idle = !still && !drag; if (!dirty && t - last < (idle ? 40 : 1e9)) return;
    const dt = Math.min(.05, (t - last) / 1000) || .016; last = t;
    const sway = idle ? Math.sin(t / 2600) * .07 : 0, k = still ? 1 : 1 - Math.exp(-dt * 7);
    let far = 0; for (const p of ['r', 'y', 'h']) { const d = goal[p] + (p === 'r' ? sway : 0) - cur[p]; cur[p] += d * k; far = Math.max(far, Math.abs(d)); }
    dirty = intro || far > .004 && !still || !!hot && !still; U.uT.value = t / 1000; root.rotation.y = cur.r; root.updateMatrixWorld(); place(); R.render(scene, cam); onFrame?.(api);
  };
  requestAnimationFrame(t => { t0 = t; frame(t); });
  return api;
};
}
