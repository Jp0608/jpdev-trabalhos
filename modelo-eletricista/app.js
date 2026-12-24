{
const S = window.SITE, $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
const suave = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
const foto = n => `img/${n}.webp`;

/* ---------- personalização por link: ?nome=Elétrica Silva&quem=João&cidade=Santos&zap=5513999990000 ---------- */
const url = new URLSearchParams(location.search);
if (url.get('nome')) { S.marca = url.get('nome').slice(0, 40); S.primeiroNome = (url.get('quem') || '').slice(0, 30); }
if (url.get('cidade')) S.cidade = url.get('cidade').slice(0, 60);
if (url.get('zap')) S.whatsapp = url.get('zap').replace(/\D/g, '').slice(0, 15);
$$('[data-c]').forEach(e => e.textContent = S[e.dataset.c]);
document.title = `${S.marca}, ${S.profissao.toLowerCase()} em ${S.cidade}`;
document.documentElement.style.setProperty('--cobre', S.cobre);
if (!S.demonstracao) $('#aviso').textContent = '';

/* ---------- conteúdo ---------- */
S.fatos.forEach(([a, b]) => $('#fatos').append(el('div', {}, el('dt', { textContent: a }), el('dd', { textContent: b }))));
$('#acende').replaceChildren(...$('#acende').textContent.trim().split(/\s+/).flatMap(w => [el('span', { textContent: w }), ' ']));
const palavras = $$('#acende span');

function sanfona(alvo, itens, aoAbrir) {
  const linhas = itens.map(({ titulo, corpo }, i) => {
    const b = el('button', { type: 'button' }, el('span', { textContent: titulo }), el('i'));
    const d = el('div', { className: 'dobra' }, el('div', {}, ...corpo));
    const r = el('div', { className: 'abre' }, b, d);
    b.setAttribute('aria-expanded', 'false');
    b.onclick = () => abre(r.classList.contains('on') ? -1 : i);
    alvo.append(r); return r;
  });
  const abre = i => { linhas.forEach((r, k) => { r.classList.toggle('on', k === i); r.firstChild.setAttribute('aria-expanded', k === i); }); if (i >= 0) aoAbrir?.(i); };
  abre(0);
}
const painel = $('#fotoServico'); let z = 1;
S.servicos.forEach((s, i) => painel.append(el('img', { src: foto(s.foto), alt: '', loading: 'lazy' })));
sanfona($('#listaServicos'), S.servicos.map(s => {
  const a = el('a', { href: '#orcamento', textContent: 'Pedir orçamento deste serviço' }); a.onclick = () => escolheServico(s.nome);
  return { titulo: s.nome, corpo: [el('img', { src: foto(s.foto), alt: '', loading: 'lazy' }), el('p', { textContent: s.texto }), a] };
}), i => {
  const im = painel.children[i]; im.style.zIndex = ++z;
  if (!calmo) { im.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 620, easing: 'cubic-bezier(.77,0,.175,1)' }); im.animate([{ scale: 1.14 }, { scale: 1 }], { duration: 1000, easing: 'cubic-bezier(.23,1,.32,1)' }); }
});
sanfona($('#listaDuvidas'), S.perguntas.map(([titulo, r]) => ({ titulo, corpo: [el('p', { textContent: r })] })));

/* ---------- trabalhos ---------- */
const [destaque] = S.trabalhos, trilha = $('#trilha'), dlg = $('#detalhe');
const ver = el('i', { className: 'botao', textContent: 'Ver o trabalho' }); ver.style.fontStyle = 'normal';
$('#cartaz').append(el('img', { src: foto(destaque.foto), alt: '', loading: 'lazy' }), el('span', {}, el('b', { textContent: destaque.nome }), el('em', { textContent: destaque.texto }), ver));
$('#cartaz').onclick = () => abreTrabalho(destaque, $('#cartaz img'));
S.trabalhos.slice(1).forEach(t => {
  const im = el('img', { src: foto(t.foto), alt: '', loading: 'lazy' });
  const c = el('button', { className: 'carta', type: 'button' }, el('span', {}, im), el('b', { textContent: t.nome }), el('small', { textContent: `${t.tipo} · ${t.servico}` }));
  c.onclick = () => abreTrabalho(t, im); trilha.append(c);
});
const anda = d => trilha.scrollBy({ left: d * trilha.children[0].offsetWidth * 2, behavior: calmo ? 'auto' : 'smooth' });
$('#ant').onclick = () => anda(-1); $('#prox').onclick = () => anda(1);
trilha.onkeydown = e => { if (e.target === trilha && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); anda(e.key === 'ArrowLeft' ? -1 : 1); } };
const setas = () => { $('#ant').disabled = trilha.scrollLeft < 8; $('#prox').disabled = trilha.scrollLeft > trilha.scrollWidth - trilha.clientWidth - 8; };
trilha.addEventListener('scroll', setas, { passive: true }); addEventListener('resize', setas); setas();

/* o cartão clicado cresce até virar a página do trabalho (e volta para o mesmo lugar) */
let origem = null, fechando = false;
const encaixe = () => {
  const a = origem.getBoundingClientRect(), b = dlg.getBoundingClientRect(), s = Math.max(a.width / b.width, .1), alt = Math.min(1, a.height / s / b.height);
  return { transform: `translate(${a.left - b.left}px,${a.top - b.top}px) scale(${s})`, clipPath: `inset(0 0 ${(1 - alt) * 100}% 0 round ${18 / s}px)` };
};
function abreTrabalho(t, im) {
  if (dlg.open) return;
  origem = im.parentElement; $('#dFoto').src = foto(t.foto); $('#dFoto').alt = `Foto do trabalho ${t.nome}`;
  $('#dTipo').textContent = t.tipo; $('#dNome').textContent = t.nome; $('#dTexto').textContent = t.texto;
  $('#dItens').replaceChildren(...t.itens.map(i => el('li', { textContent: i })));
  $('#dQuero').onclick = () => { escolheServico(t.servico, t.nome); fechaTrabalho(true); };
  dlg.showModal(); dlg.scrollTop = 0; document.documentElement.style.overflow = 'hidden';
  if (calmo) return;
  dlg.style.transformOrigin = '0 0'; origem.style.visibility = 'hidden';
  dlg.animate([encaixe(), { transform: 'none', clipPath: 'inset(0 0 0% 0 round 30px)' }], { duration: 520, easing: 'cubic-bezier(.32,.72,0,1)' });
  $('.det-corpo').animate([{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: 170, fill: 'backwards', easing: 'cubic-bezier(.23,1,.32,1)' });
}
function fechaTrabalho(direto) {
  if (!dlg.open || fechando) return;
  const fim = () => { dlg.classList.remove('sai'); dlg.close(); origem.style.visibility = ''; document.documentElement.style.overflow = ''; fechando = false; };
  if (calmo || direto) return fim();
  fechando = true; dlg.classList.add('sai'); dlg.scrollTop = 0;
  dlg.animate([{ transform: 'none', clipPath: 'inset(0 0 0% 0 round 30px)' }, encaixe()], { duration: 360, easing: 'cubic-bezier(.32,.72,0,1)' }).finished.then(fim, fim);
}
$('#dFecha').onclick = () => fechaTrabalho(); dlg.oncancel = e => { e.preventDefault(); fechaTrabalho(); }; dlg.onclick = e => { if (e.target === dlg) fechaTrabalho(); };

/* ---------- orçamento: cada resposta escreve um pedaço da mensagem e acende a sala ---------- */
const ped = { local: '', servico: '', quando: '', nome: '', bairro: '', ref: '' }; let passo = 0;
const PASSOS = [
  { k: 'local', t: 'Onde é o serviço?', o: ['Casa', 'Apartamento', 'Comércio', 'Condomínio'] },
  { k: 'servico', t: 'O que você precisa?', o: [...S.servicos.map(s => s.nome), 'Ainda não sei'] },
  { k: 'quando', t: 'Para quando?', o: ['É urgente', 'Esta semana', 'Este mês', 'Só pesquisando'] },
  { k: 'nome', t: 'Para fechar, quem é você?' },
];
const FRASE = {
  local: { Casa: 'para a minha casa', Apartamento: 'para o meu apartamento', 'Comércio': 'para o meu comércio', 'Condomínio': 'para o meu condomínio' },
  quando: { 'É urgente': 'É urgente.', 'Esta semana': 'Queria resolver esta semana.', 'Este mês': 'Pode ser ainda este mês.', 'Só pesquisando': 'Por enquanto estou pesquisando.' },
};
const partes = () => [
  ['oi', `Oi${S.primeiroNome ? `, ${S.primeiroNome}` : ''}! Vim pelo seu site.`],
  ['local', ped.local ? `Preciso de um eletricista ${FRASE.local[ped.local]}.` : ''],
  ['servico', !ped.servico ? '' : ped.servico === 'Ainda não sei' ? 'Ainda não sei bem qual é o serviço e queria uma avaliação.' : `O serviço é: ${ped.servico.toLowerCase()}.`],
  ['ref', ped.ref ? `Gostei do trabalho ${ped.ref}.` : ''],
  ['quando', ped.quando ? FRASE.quando[ped.quando] : ''],
  ['nome', ped.nome.trim() ? `Meu nome é ${ped.nome.trim()}${ped.bairro.trim() ? `, ${ped.bairro.trim()}` : ''}.` : ''],
];
const antes = {};
function mensagem() {
  const ps = partes().filter(p => p[1]), b = $('#balao'); b.replaceChildren();
  ps.forEach(([k, t]) => { b.append(el('span', { textContent: t, className: antes[k] !== undefined && antes[k] === t || k === 'nome' ? '' : 'novo' }), ' '); antes[k] = t; });
  const feitos = [ped.local, ped.servico, ped.quando, ped.nome.trim()].filter(Boolean).length, pronto = feitos === 4;
  if (!pronto) b.append(el('span', { className: 'falta', textContent: '…' }));
  $('#sala').style.setProperty('--b', [.16, .34, .54, .76, 1][feitos]);
  const a = $('#enviar'); a.setAttribute('aria-disabled', !pronto);
  if (pronto) a.href = `https://wa.me/${S.whatsapp}?text=${encodeURIComponent(ps.map(p => p[1]).join(' '))}`; else a.removeAttribute('href');
  const vm = $('.verMsg'); if (vm) vm.hidden = !pronto;
  $$('.barra i').forEach((e, i) => e.classList.toggle('ok', !!ped[PASSOS[i].k].trim()));
  window.claude?.hot?.snapshot?.(() => ({ ped, passo }));
}
function desenha(dir = 1, foco = true) {
  const p = PASSOS[passo], cx = $('#passos'), f = el('fieldset', { className: 'pergunta' }, el('legend', { textContent: p.t }));
  if (p.o) f.append(el('div', { className: 'opcoes' }, ...p.o.map(o => {
    const b = el('button', { type: 'button', textContent: o }); b.setAttribute('aria-pressed', ped[p.k] === o);
    b.onclick = () => responde(p.k, o, b); return b;
  })));
  else f.append(el('div', { className: 'campos' }, ...[['nome', 'Seu nome', 'given-name'], ['bairro', 'Seu bairro (se quiser)', 'address-level3']].map(([k, l, ac]) => {
    const i = el('input', { id: `c-${k}`, value: ped[k], autocomplete: ac, maxLength: 60 }); i.oninput = () => { ped[k] = i.value; mensagem(); };
    return el('label', {}, l, i);
  })));
  if (ped.quando === 'É urgente' && passo === 3) f.append(el('p', { className: 'alerta', textContent: 'Cheiro de queimado ou faísca? Desligue o disjuntor geral antes de mandar a mensagem.' }));
  if (!p.o) { const m = el('button', { type: 'button', className: 'botao verMsg', textContent: 'Ver minha mensagem', hidden: true }); m.onclick = () => $('.zap').scrollIntoView({ behavior: calmo ? 'auto' : 'smooth', block: 'center' }); f.append(m); }
  if (passo) { const v = el('button', { type: 'button', className: 'volta', textContent: 'Voltar' }); v.onclick = () => { passo--; desenha(-1); }; f.append(v); }
  if (!$('.barra')) cx.append(el('div', { className: 'barra' }, ...PASSOS.map(() => el('i'))));
  $('.pergunta', cx)?.remove(); cx.append(f);
  if (!calmo) f.animate([{ opacity: 0, transform: `translateX(${dir * 26}px)`, filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'none' }], { duration: 340, easing: 'cubic-bezier(.23,1,.32,1)' });
  if (foco) ($('input,[aria-pressed=true],.opcoes button', f))?.focus({ preventScroll: true });
  mensagem();
}
let ocupado = false;
function responde(k, v, b) {
  if (ocupado) return; ocupado = true;
  $$('.opcoes button').forEach(x => x.setAttribute('aria-pressed', x === b));
  if (k === 'servico' && ped.servico !== v) ped.ref = '';
  const segue = () => { ped[k] = v; passo++; ocupado = false; desenha(); };
  const a = b.getBoundingClientRect(), d = $('#balao').getBoundingClientRect();
  if (calmo || d.top > innerHeight) return setTimeout(segue, 120);
  const c = el('div', { className: 'voa', textContent: v }); c.style.width = a.width + 'px'; c.style.height = a.height + 'px'; document.body.append(c);
  c.animate([{ transform: `translate(${a.left}px,${a.top}px)`, opacity: 1 }, { transform: `translate(${d.left + d.width / 2 - a.width / 2}px,${d.bottom - a.height}px) scale(.6)`, opacity: 0, filter: 'blur(3px)' }], { duration: 440, easing: 'cubic-bezier(.77,0,.175,1)', fill: 'forwards' }).finished.finally(() => c.remove());
  setTimeout(segue, 260);
}
function escolheServico(s, ref = '') { ped.servico = s; ped.ref = ref; passo = ped.local ? (ped.quando ? 3 : 2) : 0; desenha(1, false); }
/* quem escolheu o serviço antes não responde de novo */
const _des = desenha; desenha = (d, f) => { if (passo === 1 && d !== -1 && ped.servico && !ped.quando) passo = 2; _des(d, f); };
const inicia = d => { if (d?.ped) { Object.assign(ped, d.ped); passo = d.passo | 0; } desenha(1, false); };
window.claude?.hot?.ready ? window.claude.hot.ready(inicia) : inicia();

/* ---------- ilha ---------- */
const ilha = $('#ilha'), menu = $('#menu');
$$('a', menu).forEach((a, i) => { a.style.setProperty('--i', i); a.onclick = () => abreMenu(false); });
const abreMenu = v => { ilha.classList.toggle('aberta', v); menu.inert = !v; $('#abreMenu').setAttribute('aria-expanded', v); $('#abreMenu').setAttribute('aria-label', v ? 'Fechar menu' : 'Abrir menu'); };
$('#abreMenu').onclick = () => abreMenu(!ilha.classList.contains('aberta'));
addEventListener('pointerdown', e => { if (!ilha.contains(e.target)) abreMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape') abreMenu(false); });
const secoes = $$('section[data-nome]'); let atual = '';
function onde() {
  const s = secoes.findLast(x => x.getBoundingClientRect().top < innerHeight * .45) || secoes[0], n = s.dataset.nome;
  if (n === atual) return; atual = n; const o = $('#onde'); o.classList.add('troca'); setTimeout(() => { o.textContent = atual; o.classList.remove('troca'); }, 150);
}

/* ---------- entradas ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('foi'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
$$('.quem h2,.fatos>div,.servicos h2,.servicos .abre,.serv-foto,.trilha-topo h2,.carta,.duvidas h2,.duvidas .abre,.orcamento h2,.passos,.zap').forEach(e => { e.classList.add('vem'); if (e.matches('.fatos>div')) e.style.transitionDelay = [...e.parentNode.children].indexOf(e) * 70 + 'ms'; io.observe(e); });

/* ---------- a luz do hero ---------- */
const hero = $('.hero'), cv = $('#luz'), lamp = $('#lampada'), bulbo = $('#bulbo'), cabo = $('#cabo'), fil = $('#filamento'), brilho = $('#brilho'), dica = $('#dica');
const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); let U, pronto = 0;
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform sampler2D foto,masc;uniform vec2 res,lamp,foco;uniform float liga,cheia,t,ia;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
 vec2 px=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);
 float a=res.x/res.y;vec2 e=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);
 e/=1.+.06*(1.-cheia);
 vec2 uv=(px/res)*e+(1.-e)*foco;
 vec3 f=texture2D(foto,uv).rgb;vec3 p=pow(f,vec3(2.2));
 float j=texture2D(masc,uv).r;
 vec3 q=vec3(.299,.587,.114);vec2 o=vec2(2.2/1920.,0.);
 float gx=dot(texture2D(foto,uv+o).rgb-texture2D(foto,uv-o).rgb,q),gy=dot(texture2D(foto,uv+o.yx*1.6).rgb-texture2D(foto,uv-o.yx*1.6).rgb,q);
 vec3 n=normalize(vec3(-gx*1.6,-gy*1.6,1.));
 vec2 d=(lamp-px)/res.y;float dd=dot(d,d);
 vec3 L=normalize(vec3(d,.24));
 float dif=max(dot(n,L),0.)/(1.+dd*19.);
 float chao=smoothstep(.72,1.,uv.y);dif*=1.+chao*.5;
 vec3 noite=p*vec3(.022,.03,.05);
 vec3 c=noite+p*vec3(1.,.63,.31)*dif*liga*1.55;
 vec2 ab=(uv-vec2(.5552,.452))*vec2(ia,1.);float ad=dot(ab,ab);
 vec3 tudo=p*vec3(1.,.8,.58)*(.82+.9/(1.+ad*26.))+vec3(1.,.66,.32)*exp(-ad*900.)*.5;
 c=mix(c,tudo,cheia);
 vec3 fora=p*vec3(.05,.085,.15)+vec3(.002,.004,.008);
 c=mix(c,fora+p*vec3(1.,.63,.31)*dif*liga*.06,j);
 float r=sqrt(dd);c+=vec3(1.,.55,.22)*(exp(-r*15.)*.42+exp(-r*4.5)*.055)*liga;
 vec2 v=px/res-.5;c*=1.-dot(v,v)*.55;
 c=1.-exp(-c*1.5);c=pow(c,vec3(1./2.2));
 c+=(h(px+fract(t)*91.)-.5)*.032;
 gl_FragColor=vec4(c,1.);}`;
if (gl) {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
  if (gl.getProgramParameter(pr, gl.LINK_STATUS)) {
    gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); const l = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    U = Object.fromEntries(['foto', 'masc', 'res', 'lamp', 'foco', 'liga', 'cheia', 't', 'ia'].map(k => [k, gl.getUniformLocation(pr, k)])); gl.uniform1i(U.masc, 1);
    [['sala', 0], ['janelas', 1]].forEach(([n, u]) => { const i = new Image; i.onload = () => {
      gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i);
      for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
      if (!u) gl.uniform1f(U.ia, i.width / i.height); if (++pronto === 2) { document.documentElement.classList.add('tem-gl'); ligadaEm = performance.now() + 350; }
    }; i.src = foto(n); });
  }
}
const topo = {}; let ligadaEm = performance.now() + 500, W, H, cel, L, bh, px0, ang = .3, vang = 0, raio, vraio = 0, puxa = null, tocou = false, mx = null;
if (calmo) ang = 0;
function mede() {
  topo.heroH = hero.offsetHeight; topo.quadro = qs.getBoundingClientRect().top + scrollY; topo.quadroH = qs.offsetHeight;
  W = innerWidth; H = $('.palco').clientHeight; cel = W <= 860;
  bh = cel ? Math.min(H * .34, 300) : Math.min(H * .46, 460); L = cel ? H * .3 : H * .43; px0 = cel ? W * .56 : W * .7; raio ??= L;
  const s = bh / 940; bulbo.style.width = 360 * s + 'px'; bulbo.style.height = bh + 'px';
  cabo.style.height = '1000px'; cabo.style.width = 18 * s + 'px'; cabo.style.left = -9 * s + 'px'; if (calmo) dica.hidden = true; const q = Math.min(devicePixelRatio || 1, cel ? 1.5 : 1.25);
  if (cv.width !== Math.round(W * q) || cv.height !== Math.round(H * q)) { cv.width = Math.round(W * q); cv.height = Math.round(H * q); gl?.viewport(0, 0, cv.width, cv.height); }
}
bulbo.onpointerdown = e => { if (e.button) return; bulbo.setPointerCapture(e.pointerId); puxa = { x: e.clientX, y: e.clientY }; const b = pos(); puxa.dx = b.x - e.clientX; puxa.dy = b.y - e.clientY; tocou = true; dica.style.opacity = 0; };
bulbo.onpointermove = e => { if (puxa) { puxa.x = e.clientX; puxa.y = e.clientY; } };
bulbo.onpointerup = bulbo.onpointercancel = () => puxa = null;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !puxa && !calmo) { if (mx !== null && e.clientY < H && scrollY < H) vang -= clamp(e.clientX - mx, -40, 40) * .00045; mx = e.clientX; } }, { passive: true });
const pos = () => ({ x: px0 + Math.sin(ang) * raio, y: Math.cos(ang) * raio });
const pisca = t => { if (calmo) return 1; const s = (t - ligadaEm) / 1000; if (s < 0) return 0; if (s < .09) return .55; if (s < .2) return .05; if (s < .28) return .75; if (s < .42) return .18; return .18 + .82 * suave(.42, 1.5, s) + Math.sin(t * .011) * .008; };
let dtAc = 0;
function fisica(dt) {
  dtAc = Math.min(dtAc + dt, .05); const h = 1 / 240;
  while (dtAc >= h) { dtAc -= h;
    if (puxa) {
      const dx = puxa.x + puxa.dx - px0, dy = Math.max(30, puxa.y + puxa.dy), a = Math.atan2(dx, dy); let r = Math.hypot(dx, dy); const m = L * 1.08; if (r > m) r = m + (r - m) * .28;
      const na = ang + (a - ang) * .09, nr = raio + (r - raio) * .09; vang = mix(vang, (na - ang) / h, .12); vraio = mix(vraio, (nr - raio) / h, .12); ang = na; raio = nr;
    } else { vang += (-9.5 * Math.sin(ang) - .55 * vang) * h; ang += vang * h; vraio += (-210 * (raio - L) - 11 * vraio) * h; raio += vraio * h; }
  }
}
const heroTexto = $('#heroTexto'), heroFim = $('#heroFim');
function desenhaHero(t, dt) {
  if (scrollY > topo.heroH) return;
  const p = clamp(scrollY / (topo.heroH - H * 2)); // o último trecho fica por baixo da próxima seção
  if (!calmo) { if (p > .02 && !puxa) { vang *= 1 - Math.min(1, dt * 2); } fisica(dt); }
  const sobe = suave(.12, .72, p) * -(L + bh), cheia = suave(.3, .82, p), liga = pisca(t) * (1 - suave(.55, .85, p));
  const b = pos(), s = bh / 940;
  lamp.style.transform = `translate3d(${px0}px,${sobe}px,0) rotate(${-ang}rad)`;
  bulbo.style.transform = `translate3d(${-180 * s}px,${raio - 670 * s}px,0)`;
  cabo.style.transform = `translateY(${raio - 670 * s - 600 + 4}px)`; fil.style.opacity = brilho.style.opacity = liga;
  if (!tocou) { dica.style.transform = `translate(${b.x}px,${sobe + b.y + 270 * s + 16}px) translateX(-50%)`; dica.style.opacity = t > ligadaEm + 2600 ? 1 - suave(0, .06, p) : 0; }
  const some = suave(.03, .26, p); heroTexto.style.opacity = 1 - some; heroTexto.style.transform = `translateY(${-some * 50}px)`; heroTexto.style.visibility = some > .99 ? 'hidden' : '';
  $('.hero-sombra').style.opacity = 1 - suave(.2, .6, p);
  const f = suave(.62, .86, p); heroFim.style.opacity = f; heroFim.style.transform = `translateY(${(1 - f) * 40}px)`;
  if (pronto === 2) {
    const q = cv.width / W; gl.uniform2f(U.res, cv.width, cv.height); gl.uniform2f(U.lamp, b.x * q, (b.y + sobe) * q); gl.uniform2f(U.foco, cel ? mix(.42, .47, cheia) : .5, .62);
    gl.uniform1f(U.liga, liga); gl.uniform1f(U.cheia, cheia); gl.uniform1f(U.t, calmo ? 0 : t * .001 % 10); gl.drawArrays(gl.TRIANGLES, 0, 3);
  } else $('.hero-foto').style.filter = `brightness(${mix(.38, 1, cheia)})`;
}

/* ---------- quadro 3D: tempo real, na velocidade da tela. Sem WebGL, usa a sequência de imagens da pasta quadro/ ---------- */
const N = 60, qs = $('#quadro'), c3 = $('#cena3d'), seq = $('#seq'), quadros = [], leg = $$('#legendas>div'); let ctx, cena = null, qp = 0, qv = 0, qVisto = -1, legVista = -1;
function sequencia() {
  c3.hidden = true; seq.hidden = false; ctx = seq.getContext('2d');
  const ordem = [...new Set([0, ...[8, 4, 2, 1].flatMap(p => Array.from({ length: Math.ceil(N / p) }, (_, i) => i * p)), N - 1])]; let i = 0;
  const vai = () => { const k = ordem[i++]; if (k === undefined) return; const im = new Image; im.onload = () => { quadros[k] = im; qVisto = -1; vai(); }; im.onerror = vai; im.src = `quadro/${String(k).padStart(3, '0')}.webp`; };
  for (let c = 0; c < 6; c++) vai();
}
async function preparaQuadro() {
  try {
    const { criaQuadro } = await import('./quadro3d.js?v=2'); cena = await criaQuadro(c3, { calmo }); c3.classList.add('on'); window.quadro3d = cena;
    c3.addEventListener('webglcontextlost', () => { cena = null; sequencia(); });
  } catch (e) { console.info('Sem 3D em tempo real:', e.message); sequencia(); }
}
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); preparaQuadro(); } }, { rootMargin: '250% 0px' }).observe(qs);
function desenhaQuadro(t, dt) {
  const y = scrollY - topo.quadro; if (y < -innerHeight || y > topo.quadroH) return;
  const alvo = clamp(y / (topo.quadroH - innerHeight));
  /* mola sem repique: segue o scroll com velocidade contínua, em qualquer taxa de quadros */
  if (calmo || Math.abs(alvo - qp) > .5) { qp = alvo; qv = 0; }
  else { const w = 2 / .2, x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), d = qp - alvo, k = (qv + w * d) * dt; qv = (qv - w * k) * e; qp = clamp(alvo + (d + k) * e); }
  if (cena) cena.desenha(qp, t / 1000, dt);
  else if (ctx) {
    let k = Math.round(qp * (N - 1)); if (!quadros[k]) for (let d = 1; d < N; d++) { if (quadros[k - d]) { k -= d; break; } if (quadros[k + d]) { k += d; break; } }
    if (quadros[k] && k !== qVisto) { qVisto = k; ctx.clearRect(0, 0, 1200, 900); ctx.drawImage(quadros[k], 0, 0, 1200, 900); }
  }
  const i = qp < .11 ? 0 : qp < .335 ? 1 : qp < .55 ? 2 : qp < .79 ? 3 : 4; if (i !== legVista) { legVista = i; leg.forEach((e, x) => e.classList.toggle('ativa', x === i)); }
}

/* ---------- fio de cobre: um só caminho, do começo ao orçamento ---------- */
const main = $('#main'), svg = $('#fio'), base = $('.fio-base'), vivo = $('.fio-vivo'), ponta = $('.fio-ponta'); let tab = [], comp = 0, fAtual = 0, mTopo = 0;
function passaFio() {
  const m = main.getBoundingClientRect(); mTopo = m.top + scrollY; const w = m.width, g = cel ? 9 : Math.max(18, Math.min(46, (w - 1240) / 2 - 30));
  const pts = $$('[data-fio],[data-fio-fim]').map(e => { const b = e.getBoundingClientRect(), f = e.dataset.fio; return { x: f === undefined ? b.left - m.left : f === '0' ? g : f === '1' ? w - g : w * f, y: b.top - m.top, fim: f === undefined }; });
  if (pts.length < 2) return;
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], dx = b.x - a.x, R = Math.min(26, Math.abs(dx) / 2, 26);
    if (Math.abs(dx) < 2) { d += `V${b.y}`; continue; }
    const s = Math.sign(dx), my = i === 1 ? a.y + (cel ? 40 : 70) : b.fim ? b.y - (cel ? 26 : 60) : b.y - R;
    d += `V${my - R}q0 ${R} ${s * R} ${R}H${b.x - s * R}q${s * R} 0 ${s * R} ${R}V${Math.max(b.y, my + R)}`;
  }
  svg.setAttribute('viewBox', `0 0 ${w} ${m.height}`); base.setAttribute('d', d); vivo.setAttribute('d', d);
  comp = vivo.getTotalLength(); vivo.style.strokeDasharray = `${comp} ${comp}`;
  tab = []; const passoT = Math.max(12, comp / 900); let topo = -1; for (let l = 0; l <= comp; l += passoT) { const q = vivo.getPointAtLength(l); topo = Math.max(topo + .01, q.y); tab.push([topo, l, q.x, q.y]); }
}
function acendeFio(dt) {
  if (!tab.length) return; const y = scrollY - mTopo + innerHeight * .62; let a = 0, b = tab.length - 1;
  if (y <= tab[0][0]) b = 0; else while (b - a > 1) { const c = (a + b) >> 1; tab[c][0] < y ? a = c : b = c; }
  const alvo = b === 0 ? 0 : y >= tab.at(-1)[0] ? comp : mix(tab[a][1], tab[b][1], clamp((y - tab[a][0]) / (tab[b][0] - tab[a][0] || 1)));
  if (Math.abs(alvo - fAtual) < .3 && acendeFio.ok) return; acendeFio.ok = 1;
  fAtual = calmo ? alvo : mix(fAtual, alvo, 1 - Math.exp(-dt * 9)); vivo.style.strokeDashoffset = comp - fAtual;
  const g = Math.min(fAtual / (tab[1][1] || 1), tab.length - 1), i = Math.min(g | 0, tab.length - 2), A = tab[i], B = tab[i + 1], u = g - i; ponta.style.transform = `translate3d(${mix(A[2], B[2], u)}px,${mix(A[3], B[3], u)}px,0)`; ponta.style.opacity = fAtual > 2 ? 1 : 0;
}

/* ---------- laço ---------- */
const retrato = $('.retrato'), acendeP = $('#acende'), cartazImg = $('#cartaz img'), cartaz = $('#cartaz');
function rola() {
  if (!calmo) {
    let r = retrato.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { const p = suave(0, .7, 1 - r.top / innerHeight); retrato.style.setProperty('--abre', (1 - p) * 11 + '%'); retrato.style.setProperty('--zoom', 1.16 - p * .16); }
    r = cartaz.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) cartazImg.style.transform = `translate3d(0,${clamp(r.top / innerHeight, -1, 1) * 6}%,0)`;
  }
  const r = acendeP.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) { const p = clamp((innerHeight * .86 - r.top) / (innerHeight * .3 + r.height)) * (palavras.length + 6); palavras.forEach((w, i) => w.style.setProperty('--o', calmo ? 1 : clamp((p - i) / 6, .18, 1))); }
  onde();
}
let ult = performance.now(), yv = -1;
function laco(t) { const dt = Math.min(.05, (t - ult) / 1000); ult = t; if (scrollY !== yv) { yv = scrollY; rola(); } desenhaHero(t, dt); desenhaQuadro(t, dt); acendeFio(dt); requestAnimationFrame(laco); }
let alt = 0; const refaz = () => { mede(); cena?.mede(); yv = -1; passaFio(); acendeFio.ok = 0; };
new ResizeObserver(() => { const k = main.offsetHeight + main.offsetWidth * 1e5; if (k !== alt) { alt = k; refaz(); } }).observe(main);
mede(); document.fonts?.ready.then(refaz); requestAnimationFrame(laco);
}
