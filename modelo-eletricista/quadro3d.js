/* Quadro de luz em 3D, desenhado em tempo real. app.js chama criaQuadro() quando a seção chega perto. */
import * as T from 'three';
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';

const RAD = Math.PI / 180, X = 3.7, Y = 4.5, FUNDO = 1, LINHAS = [.95, -.85];
const CIRC = ['SALA', 'COZ', 'QTO 1', 'QTO 2', 'CHU 1', 'CHU 2', 'AR 1', 'AR 2', 'LAV', 'EXT', 'FORNO', 'RES'];
const AMP = ['C10', 'C10', 'C16', 'C16', 'C32', 'C32', 'C20', 'C20', 'C16', 'C10', 'C25', 'C16'];

/* ---------- roteiro: [momento do scroll, valor]. A curva passa por todos os pontos sem trancos ---------- */
const ROTEIRO = {
  porta:  [[0, 0], [.055, 0], [.23, 118], [.8, 118], [.955, 0], [1, 0]],
  tampaZ: [[0, 0], [.3, 0], [.4, 1.7], [.47, 2.6], [.62, 3.1], [.75, 3.1], [.89, 0], [1, 0]],
  tampaY: [[0, 0], [.33, 0], [.45, -5.6], [.5, -5.6], [.63, 0], [1, 0]],
  disj:   [[0, 0], [.33, 0], [.45, .5], [.62, 1.55], [.74, 1.55], [.87, 0], [1, 0]],
  prot:   [[0, 0], [.36, 0], [.46, .42], [.53, .42], [.62, 0], [1, 0]],
  cabos:  [[0, 0], [.46, 0], [.62, .55], [.74, .55], [.85, 0], [1, 0]],
  caixa:  [[0, 0], [.46, 0], [.63, -1.15], [.73, -1.15], [.85, 0], [1, 0]],
  pulso:  [[0, 0], [.52, 0], [.62, 1], [.76, 1], [.86, 0], [1, 0]],
  az:     [[0, -24], [.12, -13], [.25, -9], [.33, -13], [.47, -27], [.64, -57], [.75, -47], [.92, -6], [1, 0]],
  el:     [[0, 7], [.12, 4], [.25, 3], [.47, 9], [.64, 17], [.75, 13], [1, 0]],
  dist:   [[0, 14.4], [.12, 13], [.25, 8.4], [.32, 8.6], [.47, 8.1], [.64, 17.5], [.75, 16.8], [1, 12.4]],
  ax:     [[0, 0], [.25, -.1], [.47, -.12], [.64, 0], [1, 0]],
  ay:     [[0, 0], [.12, 0], [.25, -.85], [.32, -.7], [.47, .85], [.64, 0], [1, 0]],
  az2:    [[0, 0], [.3, 0], [.47, .7], [.64, .75], [.75, .75], [.9, 0], [1, 0]],
};
/* interpolação cúbica monotônica: velocidade contínua e sem passar do ponto */
function curva(pts) {
  const n = pts.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) { if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; } const a = pts[i][0] - pts[i - 1][0], b = pts[i + 1][0] - pts[i][0]; m[i] = 3 * (a + b) / ((2 * b + a) / d[i - 1] + (b + 2 * a) / d[i]); }
  return x => {
    if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
const R = Object.fromEntries(Object.entries(ROTEIRO).map(([k, v]) => [k, curva(v)]));

export async function criaQuadro(canvas, { calmo = false } = {}) {
  const gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap; gl.shadowMap.autoUpdate = false;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .5, 60);

  /* ---------- estúdio: os painéis de luz que aparecem refletidos ---------- */
  {
    const e = new T.Scene(), p = (w, h, x, y, z, cor, f) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(cor).multiplyScalar(f), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    e.background = new T.Color(.018, .016, .016);
    p(5, 4, -8, 7, 6, '#fff8f0', 4.5); p(1.4, 9, 9, 1, 2, '#ff8a3d', 9); p(1.4, 9, -9, 1, -3, '#7fa8ff', 5); p(10, 2, 0, -8, 5, '#ffe9d8', .35); p(8, 1.4, 1, 9, -3, '#ffffff', 3); p(3, 7, 5, 1, 13, '#f4f6ff', .6);
    const g = new T.PMREMGenerator(gl); cena.environment = g.fromScene(e, .025, .1, 60).texture; g.dispose();
  }
  /* refletor principal: luz concentrada no centro que cai para as bordas */
  const sol = new T.SpotLight('#fff4e6', 900, 0, .37, 1, 2); sol.position.set(-7.5, 8.5, 9); sol.target.position.set(-.3, .5, 0); sol.castShadow = true; cena.add(sol, sol.target);
  sol.shadow.mapSize.setScalar(Math.min(innerWidth, innerHeight) < 700 ? 1024 : 2048); sol.shadow.camera.near = 6; sol.shadow.camera.far = 24; sol.shadow.bias = -.0004; sol.shadow.normalBias = .02; sol.shadow.radius = 4;
  const contra = new T.DirectionalLight('#ff8a45', 1.3); contra.position.set(9, 1.5, -.6); cena.add(contra);
  const frio = new T.DirectionalLight('#aebfe6', .22); frio.position.set(-9, 0, 1); cena.add(frio);

  /* ---------- peças: junta tudo por camada e material, para desenhar em poucas chamadas ---------- */
  const COR = {
    branco: ['#cfd0d2', .36], casca: ['#a4a6aa', .46], corpo: ['#dcdcda', .3], preto: ['#0c0c0e', .34], aco: ['#c4c6ca', .32, .72], cobre: ['#f0894a', .34, 1], latao: ['#d0a257', .25, 1],
    azul: ['#1552b8', .32], verde: ['#0e7a35', .32], laranja: ['#d94a12', .36], etiqueta: ['#f4f1ea', .6], cinza: ['#6d6e72', .5],
  };
  const camadas = {}, pilha = {}, mats = {}, M4 = new T.Matrix4(), Q = new T.Quaternion(), E3 = new T.Euler(), V1 = new T.Vector3(1, 1, 1);
  for (const n of ['caixa', 'trilho', 'cabos', 'disj', 'prot', 'tampa', 'porta']) { camadas[n] = new T.Group(); cena.add(camadas[n]); }
  const material = (cam, k) => mats[cam + k] ??= new T.MeshStandardMaterial({ color: COR[k][0], roughness: COR[k][1], metalness: COR[k][2] || 0 });
  const poe = (c, k, g, x, y, z, rx = 0, ry = 0, rz = 0) => { if (g.index) g = g.toNonIndexed(); g.applyMatrix4(M4.compose(new T.Vector3(x, y, z), Q.setFromEuler(E3.set(rx, ry, rz)), V1)); ((pilha[c] ??= {})[k] ??= []).push(g); };
  const caixa = (c, k, x, y, z, w, h, d, r = .015, rx = 0) => poe(c, k, r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w * .45, h * .45, d * .45)) : new T.BoxGeometry(w, h, d), x, y, z, rx);
  const disco = (c, k, x, y, z, r, h, seg = 20) => poe(c, k, new T.CylinderGeometry(r, r, h, seg), x, y, z, Math.PI / 2);
  const parafuso = (c, x, y, z, r = .036, a = 0) => { disco(c, 'aco', x, y, z, r, .03); poe(c, 'preto', new T.BoxGeometry(r * 1.5, r * .3, .004), x, y, z + .016, 0, 0, a); };

  /* textos numa textura só */
  const at = document.createElement('canvas'); at.width = at.height = 1024; const ax = at.getContext('2d'); let slot = 0; const cel = {}; const textos = [];
  await Promise.race([document.fonts?.load('600 60px Onest'), new Promise(r => setTimeout(r, 1200))]).catch(() => 0);
  ax.font = '600 62px Onest, sans-serif'; ax.textAlign = 'center'; ax.textBaseline = 'middle'; ax.fillStyle = '#fff';
  const texto = (c, s, x, y, z, h) => {
    if (!(s in cel)) { cel[s] = slot++; ax.fillText(s, (cel[s] % 3) * 341 + 170, (cel[s] / 3 | 0) * 80 + 42, 330); }
    const i = cel[s], u = (i % 3) * 341 / 1024, v = 1 - ((i / 3 | 0) * 80 + 80) / 1024, g = new T.PlaneGeometry(h * 341 / 80, h), q = g.attributes.uv;
    for (let k = 0; k < 4; k++) q.setXY(k, u + q.getX(k) * 341 / 1024, v + q.getY(k) * 80 / 1024);
    poe(c, 'texto', g, x, y, z);
  };

  // caixa
  caixa('caixa', 'casca', 0, 0, -FUNDO / 2, X, Y, .05);
  for (const s of [-1, 1]) { caixa('caixa', 'casca', s * (X / 2 - .03), 0, 0, .06, Y, FUNDO); caixa('caixa', 'casca', 0, s * (Y / 2 - .03), 0, X - .1, .06, FUNDO); }
  for (let i = 0; i < 4; i++) poe('caixa', 'preto', new T.CylinderGeometry(.17, .18, .16, 28), -1.2 + i * .8, Y / 2 + .05, -.1);
  // trilhos e barramentos
  for (const y of LINHAS) { caixa('trilho', 'aco', 0, y, -.36, 3.3, .2, .03, .005); for (const q of [-1, 1]) caixa('trilho', 'aco', 0, y + q * .13, -.33, 3.3, .035, .07, .005); for (let q = 0; q < 12; q++) disco('trilho', 'preto', -1.45 + q * .264, y, -.342, .03, .01, 14); }
  for (const [x, k] of [[-1.56, 'azul'], [1.56, 'verde']]) { caixa('trilho', k, x, 0, -.36, .1, 1.1, .12); caixa('trilho', 'latao', x, 0, -.29, .07, 1.05, .07, .01); for (let i = 0; i < 8; i++) parafuso('trilho', x, -.44 + i * .125, -.245, .026, i); }

  // disjuntores
  const modulo = (c, x, y, n, tipo, t) => {
    const w = .18 * n;
    caixa(c, 'corpo', x, y, -.1, w - .008, .86, .42, .02); caixa(c, 'corpo', x, y, .17, w - .008, .46, .16, .02);
    for (let i = 0; i < n; i++) { const cx = x - w / 2 + .09 + .18 * i; for (const q of [-1, 1]) { disco(c, 'preto', cx, y + q * .33, .108, .052, .012); parafuso(c, cx, y + q * .33, .112, .036, i + q); caixa(c, 'preto', cx, y + q * .432, -.02, .09, .004, .13, 0); } }
    if (tipo === 'd') { caixa(c, 'preto', x, y - .03, .252, w - .05, .2, .02, .008); caixa(c, 'preto', x, y + .02, .31, w - .07, .075, .15, .02, -.35); texto(c, t, x, y + .155, .2535, .1); caixa(c, 'laranja', x, y - .17, .251, w - .05, .02, .004, 0); }
    if (tipo === 'dr') { caixa(c, 'preto', x - .18, y - .02, .252, .26, .2, .02, .008); caixa(c, 'azul', x - .18, y + .03, .31, .2, .075, .15, .02, -.35); disco(c, 'laranja', x + .17, y - .02, .27, .055, .06, 28); texto(c, 'DR 30 mA', x, y + .165, .2535, .1); texto(c, 'TESTE', x + .17, y - .125, .2535, .06); }
    if (tipo === 'dps') { for (let i = 0; i < n; i++) { const cx = x - w / 2 + .09 + .18 * i; caixa(c, 'laranja', cx, y + .03, .255, .12, .3, .03, .012); caixa(c, 'led', cx, y + .09, .272, .06, .05, .006, 0); } texto(c, 'DPS', x, y - .18, .2535, .09); }
  };
  modulo('disj', -1.17, LINHAS[0], 2, 'd', 'C63'); modulo('prot', -.45, LINHAS[0], 4, 'dr'); modulo('prot', .36, LINHAS[0], 3, 'dps');
  modulo('disj', .9, LINHAS[0], 1, 'd', 'C32'); modulo('disj', 1.08, LINHAS[0], 1, 'd', 'C32');
  AMP.forEach((t, i) => modulo('disj', -.99 + .18 * i, LINHAS[1], 1, 'd', t));
  caixa('disj', 'cobre', 0, LINHAS[1] + .47, 0, 2.2, .09, .03, .006); for (let i = 0; i < 12; i++) caixa('disj', 'cobre', -.99 + .18 * i, LINHAS[1] + .445, .05, .06, .025, .12, .004);

  // tampa: uma chapa só, com os rasgos recortados
  {
    const ret = (s, x, y, w, h, r) => { s.moveTo(x - w / 2 + r, y - h / 2); s.lineTo(x + w / 2 - r, y - h / 2); s.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r); s.lineTo(x + w / 2, y + h / 2 - r); s.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2); s.lineTo(x - w / 2 + r, y + h / 2); s.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r); s.lineTo(x - w / 2, y - h / 2 + r); s.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2); return s; };
    const chapa = (w, h, r, furos, e, b = .008) => { const s = ret(new T.Shape(), 0, 0, w, h, r); s.holes = furos.map(f => ret(new T.Path(), ...f)); return new T.ExtrudeGeometry(s, { depth: e - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6 }).translate(0, 0, -e / 2 + b); };
    poe('tampa', 'branco', chapa(X - .12, Y - .12, .04, [[-.04, LINHAS[0], 2.66, .5, .03], [0, LINHAS[1], 2.24, .5, .03]], .05), 0, 0, .24);
    CIRC.forEach((t, i) => { caixa('tampa', 'etiqueta', -.99 + .18 * i, LINHAS[1] - .345, .267, .168, .1, .006, .002); texto('tampa', t, -.99 + .18 * i, LINHAS[1] - .345, .272, .066); });
    for (const [x, t] of [[-1.17, 'GERAL'], [-.45, 'PROTEÇÃO'], [.36, 'SURTO'], [.99, 'RESERVA']]) texto('tampa', t, x, LINHAS[0] - .34, .2665, .085);
    for (const a of [-1, 1]) for (const b of [-1, 1]) parafuso('tampa', a * 1.68, b * 2.08, .275, .05, a + b);
    // porta: desenhada a partir da dobradiça (lado direito)
    const h = -(X / 2 + .02); poe('porta', 'branco', chapa(X + .08, Y + .08, .09, [[0, 0, X - .56, Y - .56, .07]], .1, .018), h, 0, 0);
    caixa('porta', 'aco', h - X / 2 + .15, 0, .085, .07, .46, .06, .025); for (const y of [-1.5, 1.5]) poe('porta', 'aco', new T.CylinderGeometry(.045, .045, .42, 18), 0, y, -.05);
  }
  camadas.porta.position.set(X / 2 + .02, 0, .57);
  const vidro = new T.Mesh(new T.PlaneGeometry(X - .54, Y - .54), new T.MeshPhysicalMaterial({ color: '#1b1f26', roughness: .04, metalness: 0, transparent: true, opacity: .2, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 1.6, side: T.DoubleSide, depthWrite: false }));
  vidro.position.x = -(X / 2 + .02); vidro.renderOrder = 5; camadas.porta.add(vidro);
  /* reflexo que corre pelo vidro conforme a câmera gira */
  const faixa = document.createElement('canvas'); faixa.width = 512; faixa.height = 8; { const c = faixa.getContext('2d'), g = c.createLinearGradient(0, 0, 512, 0); [[0, 0], [.3, 0], [.36, .5], [.52, .34], [.53, 0], [.57, 0], [.575, .3], [.62, .22], [.625, 0], [1, 0]].forEach(([a, b]) => g.addColorStop(a, `rgba(255,240,220,${b})`)); c.fillStyle = g; c.fillRect(0, 0, 512, 8); }
  const tf = new T.CanvasTexture(faixa); tf.wrapS = T.ClampToEdgeWrapping; tf.colorSpace = T.SRGBColorSpace;
  const reflexo = new T.Mesh(new T.PlaneGeometry(X - .54, Y - .54), new T.MeshBasicMaterial({ map: tf, transparent: true, opacity: .42, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
  { const u = reflexo.geometry.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * .8 + u.getY(i) * -.34 + .27); }
  reflexo.position.set(vidro.position.x, 0, .012); reflexo.renderOrder = 6; camadas.porta.add(reflexo);

  // monta
  const mTexto = new T.MeshBasicMaterial({ color: '#17171a', alphaMap: new T.CanvasTexture(at), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, toneMapped: false });
  { // a textura usa o branco como opacidade
    const f = document.createElement('canvas'); f.width = f.height = 1024; const c = f.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 1024, 1024); c.drawImage(at, 0, 0);
    mTexto.alphaMap = new T.CanvasTexture(f); mTexto.alphaMap.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
  }
  const mLed = new T.MeshBasicMaterial({ color: new T.Color('#4dff8a').multiplyScalar(1.6) });
  for (const [c, ks] of Object.entries(pilha)) for (const [k, gs] of Object.entries(ks)) {
    const m = new T.Mesh(mergeGeometries(gs), k === 'texto' ? mTexto : k === 'led' ? mLed : material(c, k));
    if (k !== 'texto' && k !== 'led') m.castShadow = m.receiveShadow = true; else m.renderOrder = 2; camadas[c].add(m); gs.length = 0;
  }

  // cabos, com a energia correndo por dentro
  const tempo = { value: 0 }, forca = { value: 0 }, tubos = {};
  const cabo = (k, r, ...p) => { const v = p.map(q => new T.Vector3(...q)), c = new T.CatmullRomCurve3(v, false, 'centripetal'), g = new T.TubeGeometry(c, Math.min(90, 14 * p.length), r, 9), u = g.attributes.uv, L = c.getLength(), f = Math.sin(p[0][0] * 91.7) * 3; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * L + f); (tubos[k] ??= []).push(g); };
  const y1 = LINHAS[1];
  for (let i = 0; i < 12; i++) {
    const x = -.99 + .18 * i, s = i < 6 ? -1 : 1, k = i < 6 ? i : 11 - i, ex = s * (1.3 + .067 * (5 - k)), z = -.12 - .05 * (k % 3), tx = s * (k % 2 ? 1.2 : .4) + (k - 2) * .035;
    cabo(i % 6 < 3 ? 'preto' : 'vermelho', .032, [x, y1 - .43, -.03], [x, y1 - .62 - .05 * k, -.05], [x + s * .12, y1 - .74 - .06 * k, z], [ex - s * .2, y1 - .76 - .06 * k, z], [ex, y1 - .55 - .03 * k, z], [ex, 0, z], [ex, 1.5, z], [ex - s * .1, 1.9, z], [tx, 2.2, -.1], [tx, 2.55, -.1]);
  }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const y = -.4 + i * .15; cabo(s < 0 ? 'azul' : 'verde', .029, [s * 1.5, y, -.24], [s * 1.42, y + .02, -.12], [s * (1.44 - .062 * i), y + .3, -.33], [s * (1.44 - .062 * i), 1.4, -.33], [s * (1.4 - .06 * i), 1.95, -.22], [s * (1.36 - .06 * i), 2.2, -.1], [s * (1.36 - .06 * i), 2.55, -.1]); }
  [[-1.26, 'vermelho'], [-1.08, 'azul'], [-.72, 'vermelho'], [-.54, 'azul'], [.18, 'vermelho'], [.36, 'azul'], [.54, 'verde']].forEach(([x, k], i) => cabo(k, .04, [x, 1.38, -.02], [x, 1.6, -.04], [x + .02, 1.9, -.1], [-.49 + i * .03, 2.2, -.1], [-.49 + i * .03, 2.55, -.1]));
  ['vermelho', 'azul', 'vermelho', 'azul', 'vermelho'].forEach((k, i) => cabo(k, .036, [-1.26 + .18 * i, .52, -.02], [-1.26 + .18 * i, .38 - .03 * i, -.02], [-1.1 + .3 * i, .2 - .04 * i, -.05], [-.9 + .36 * i, -.2, -.02], [-.9 + .36 * i, -.37, 0]));
  for (const [k, gs] of Object.entries(tubos)) {
    const m = new T.MeshStandardMaterial({ color: { preto: '#17171a', vermelho: '#c32a1c', azul: '#1d62d0', verde: '#0f8a3c' }[k], roughness: .36 }); m.defines = { USE_UV: '' };
    m.onBeforeCompile = s => { s.uniforms.tempo = tempo; s.uniforms.forca = forca; s.fragmentShader = 'uniform float tempo,forca;\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float onda=fract(vUv.x*.42-tempo*.55);float brilho=smoothstep(.74,.96,onda)*(1.-smoothstep(.96,1.,onda));totalEmissiveRadiance+=(vec3(1.,.34,.06)*brilho*1.5+vec3(1.,.72,.38)*pow(brilho,8.)*2.2)*forca;`); };
    const o = new T.Mesh(mergeGeometries(gs), m); o.castShadow = o.receiveShadow = true; camadas.cabos.add(o);
  }
  for (const y of [.55, -.1, -.6]) for (const s of [-1, 1]) { const m = new T.Mesh(new RoundedBoxGeometry(.42, .04, .2, 2, .015), material('trilho', 'preto')); m.position.set(s * 1.44, y, -.18); m.castShadow = true; camadas.cabos.add(m); }

  /* ---------- quadro a quadro ---------- */
  let W = 1, H = 1, celular = false, pr = 1, px = 0, py = 0, sx = 0, sy = 0, arr = 0, varr = 0, puxando = null, ultP = -1, lento = 0, somaT = 0;
  const alvo = new T.Vector3(), escuro = Object.entries(mats).filter(([k]) => /^(caixa|trilho)/.test(k)).map(e => e[1]);
  const mede = () => {
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; celular = W <= 860; pr ||= 1; gl.setPixelRatio(pr); gl.setSize(W, H, false);
    cam.aspect = W / H; const ox = celular ? 0 : -W * .165, oy = celular ? H * .115 : 0; cam.setViewOffset(W, H, ox, oy, W, H); cam.updateProjectionMatrix(); ultP = -1;
  };
  pr = Math.min(devicePixelRatio || 1, 2);
  if (!calmo) {
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; } if (puxando !== null && e.pointerId === puxando.id) { arr += (e.clientX - puxando.x) * .28; puxando.x = e.clientX; } }, { passive: true });
    canvas.addEventListener('pointerdown', e => { puxando = { id: e.pointerId, x: e.clientX }; });
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => puxando = null);
  }
  function desenha(p, t, dt) {
    const mudou = Math.abs(p - ultP) > 1e-5; ultP = p;
    if (mudou) {
      camadas.porta.rotation.y = R.porta(p) * RAD; camadas.tampa.position.set(0, R.tampaY(p), R.tampaZ(p));
      const d = R.disj(p); camadas.disj.position.z = d; camadas.prot.position.z = d + R.prot(p); camadas.cabos.position.z = R.cabos(p);
      const c = R.caixa(p); camadas.caixa.position.z = c; camadas.trilho.position.z = c * .45; camadas.porta.position.z = .57 + c;
      forca.value = R.pulso(p); const aberto = Math.min(1, R.tampaZ(p) / 1.7); for (const m of escuro) m.envMapIntensity = .3 + .45 * aberto;
      gl.shadowMap.needsUpdate = true;
    }
    tempo.value = t % 200;
    const k = 1 - Math.exp(-dt * 5); sx += (px - sx) * k; sy += (py - sy) * k;
    if (puxando === null) { varr += (-60 * arr - 11 * varr) * dt; arr += varr * dt; } else varr = 0;
    const vivo = calmo ? 0 : 1, a = (R.az(p) + sx * 4 * vivo + arr + Math.sin(t * .5) * 1.1 * vivo) * RAD, e = (R.el(p) + sy * 2.5 * vivo + Math.sin(t * .37 + 1) * .7 * vivo) * RAD;
    const perto = 1 - Math.min(1, (R.dist(p) - 7.4) / 5), D = R.dist(p) * (celular ? Math.max(1, (.74 + .1 * Math.min(1, Math.max(0, (R.dist(p) - 14.5) / 2.5)) - .06 * perto) / (W / H)) : Math.max(1, 1.34 / (W / H)));
    tf.offset.x = (a + camadas.porta.rotation.y * .8) * 1.5 + .28;
    alvo.set(R.ax(p), R.ay(p), R.az2(p)); cam.position.set(alvo.x + Math.sin(a) * Math.cos(e) * D, alvo.y + Math.sin(e) * D, alvo.z + Math.cos(a) * Math.cos(e) * D); cam.lookAt(alvo);
    gl.render(cena, cam);
    /* se o aparelho não der conta, baixa a nitidez antes de perder fluidez */
    if (dt > 0 && dt < .049) { somaT += dt; if (++lento === 24) { if (somaT / 24 > 1 / 52 && pr > .9) { pr = Math.max(.9, pr * .82); mede(); } lento = somaT = 0; } }
  }
  mede(); camadas.porta.rotation.y = .5; cam.position.set(0, 0, 13); cam.lookAt(0, 0, 0); await gl.compileAsync(cena, cam); desenha(0, 0, 0);
  return { mede, desenha, info: gl.info, get nitidez() { return pr; } };
}
