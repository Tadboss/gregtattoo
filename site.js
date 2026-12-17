const ZAP = '5583999319195'; // lido na placa da fachada: confirmar com o Greg
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches, cel = matchMedia('(max-width:768px)');
const num = i => String(i).padStart(2, '0');

gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (!calmo) {
  lenis = new Lenis();
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const irPra = e => lenis ? lenis.scrollTo(e) : e.scrollIntoView();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); irPra($(a.getAttribute('href'))); }));

/* ---------- vitrine, opções e mensagem ---------- */
const T = [['Lettering no antebraço', 1500, 1874], ['Anjo no braço', 896, 1120], ['Cristo com rosa', 1500, 1675], ['Rosto com lettering', 1500, 1799], ['Xadrez com olho vermelho', 1500, 1500], ['Guerreira e onça na perna', 1495, 2000], ['Pânico no antebraço', 1500, 1500], ['Lettering até o punho', 1500, 2000], ['Cristo em oração', 1147, 1155], ['Estátua no braço', 1499, 2000], ['Cristo na cruz', 1500, 2000], ['Dragon Ball no braço', 1500, 1905]];
const O = { tamanho: ['Até 10 cm', '10 a 20 cm', 'Mais de 20 cm', 'Fechamento', 'Ainda não sei'], lugar: ['Braço', 'Antebraço', 'Mão', 'Perna', 'Costas', 'Peito', 'Costela', 'Pescoço', 'Outro lugar', 'Ainda não sei'] };
$('.lista').innerHTML = T.map(([n, w, h], i) => `<button type="button" class="peca" data-i="${i}"><span><img src="img/t${num(i + 1)}.webp" width="${w}" height="${h}" style="aspect-ratio:${w}/${h}" alt="" loading="lazy"></span><em>Quero nessa pegada<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg></em><strong>${n.replace(/ (\S+)$/, '\u00a0$1')}</strong></button>`).join('');
$$('.ops').forEach(d => d.innerHTML = O[d.dataset.n].map(v => `<label><input type="radio" name="${d.dataset.n}" value="${v}"><span>${v}</span></label>`).join(''));

let ref = null;
const ideia = $('#ideia'), val = n => $(`input[name=${n}]:checked`)?.value;
function texto() {
  return 'Oi, Greg! Vim pelo site e quero um orçamento.\n\nIdeia: ' + (ideia.value.trim() || (ref !== null ? 'parecida com a referência' : '…'))
    + (ref !== null ? '\nReferência do site: ' + T[ref][0] : '') + '\nTamanho: ' + (val('tamanho') || '…') + '\nLugar: ' + (val('lugar') || '…');
}
function pinta() {
  const m = $('.msg');
  if (m.textContent !== texto()) { m.textContent = texto(); if (!calmo) m.animate([{ transform: 'scale(.96)' }, { transform: 'none' }], { duration: 220, easing: 'ease-out' }); m.parentNode.scrollTop = 1e5; }
  $('.zap').href = `https://wa.me/${ZAP}?text=` + encodeURIComponent(texto().replace(/: …/g, ': ainda não sei'));
  const r = $('.ref'); r.hidden = ref === null;
  if (ref !== null) { $('img', r).src = `img/t${num(ref + 1)}.webp`; $('span', r).textContent = T[ref][0]; }
  if (ideia.value.trim() || ref !== null) $('#erro').textContent = '';
}
$('form').addEventListener('input', pinta);
$('form').addEventListener('submit', e => e.preventDefault());
$('.ref button').onclick = () => { ref = null; pinta(); ideia.focus(); };
$('.zap').addEventListener('click', e => {
  if (ideia.value.trim() || ref !== null) return;
  e.preventDefault(); $('#erro').textContent = 'Conta a ideia em uma frase pro Greg entender o pedido.'; ideia.focus();
});
$('.lista').addEventListener('click', e => { const b = e.target.closest('.peca'); if (!b) return; ref = +b.dataset.i; pinta(); irPra($('#pedido')); });
pinta();

/* ---------- 1. busto: a mancha azul mostra o desenho ---------- */
(() => {
  const palco = $('#topo .palco'), cv = $('#tinta'), c = cv.getContext('2d'), busto = $('.busto'), halo = $('.halo'), haloImg = $('.halo img');
  const des = new Image(), aro = new Image(); des.src = cel.matches ? 'img/desenho-m.webp' : 'img/desenho.webp'; aro.src = 'img/aro.webp';
  const VIDA = 3000, curva = gsap.parseEase('power2.in');
  let W, H, k, B, A, p = 0, pts = [], ult = -1e9, sol = 0, vis = true;
  function mede() {
    k = Math.min(devicePixelRatio || 1, 1.5); W = palco.clientWidth; H = palco.clientHeight; cv.width = W * k; cv.height = H * k;
    busto.style.transform = halo.style.transform = ''; // mede sem o zoom da rolagem
    const r = palco.getBoundingClientRect(), b = busto.getBoundingClientRect(), a = halo.getBoundingClientRect();
    B = [b.left - r.left, b.top - r.top, b.width, b.height]; A = [a.left - r.left + a.width / 2, a.top - r.top + a.height / 2, a.width];
  }
  addEventListener('resize', mede); busto.addEventListener('load', mede); addEventListener('load', mede); mede();
  // spray de fat cap, igual às letras de referência: cada carimbo é quase transparente e mais forte na borda.
  // muitos carimbos juntos viram um tubo de fumaça, que soma onde o traço cruza e afina quando a mão corre
  const sprite = (L, alfa) => {
    const v = document.createElement('canvas'), g = v.getContext('2d'); v.width = v.height = L;
    const im = g.createImageData(L, L), M = L / 2;
    for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) im.data[(y * L + x) * 4 + 3] = 255 * Math.min(1, alfa(Math.hypot(x + .5 - M, y + .5 - M) / M));
    g.putImageData(im, 0, 0); return v;
  };
  const bico = sprite(256, d => d >= 1 ? 0 : (d < .86 ? .2 + .8 * (d / .86) ** 5 : ((1 - d) / .14) ** 1.1) * (.45 + Math.random() * 1.1));
  const nevoa = sprite(440, d => Math.random() < Math.max(0, 1 - d) ** 1.5 * .8 ? 1 : 0);
  const FORCA = .23;
  let pingos = [], para = 0;
  const mao = { r: 0 }, passeio = { r: 0 }; // quem está segurando a lata: o visitante ou a mancha sozinha
  const bocal = () => cel.matches ? W * .15 : Math.min(W * .058, 96);
  function passa(m, x, y, R) {
    const t = performance.now(), novo = m.x === undefined || t - m.t > 400;
    if (novo) { m.x = x; m.y = y; m.r = R * .85; m.sobra = 0; m.t = t; pts.push({ x, y, r: m.r, t }); return; }
    const dx = x - m.x, dy = y - m.y, d = Math.hypot(dx, dy); if (d < 1) return;
    const v = d / Math.max(8, t - m.t), alvo = R * (1 - .78 * Math.min(1, Math.max(0, v - .5) / 3)), r0 = m.r, r1 = r0 + (alvo - r0) * Math.min(.6, d / 90);
    let a = m.sobra, n = 0;
    while (a < d && n++ < 90) { const u = a / d, r = r0 + (r1 - r0) * u; pts.push({ x: m.x + dx * u, y: m.y + dy * u, r, t }); if (v < 1.6 && Math.random() < .08) escorre(m.x + dx * u, m.y + dy * u, r); a += Math.max(2.5, r * .16); }
    m.sobra = Math.max(0, a - d); m.x = x; m.y = y; m.r = r1; m.t = t;
    if (pts.length > 800) pts.splice(0, pts.length - 800);
  }
  // tinta demais escorre: sai de dentro do traço, desce devagar e para com a gota na ponta
  function escorre(x, y, R) {
    if (calmo || pingos.length > 24) return;
    const px = x + (Math.random() - .5) * R * 1.2; if (pingos.some(q => Math.abs(q.x - px) < R * .2)) return;
    pingos.push({ x: px, y: y + R * .15, R, l: R * (1.3 + Math.random() ** 1.5 * 2.6), w: Math.max(1.1, R * (.016 + Math.random() * .026)), d: 1500 + Math.random() * 1500, t: performance.now() });
  }
  palco.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = palco.getBoundingClientRect(); passa(mao, e.clientX - r.left, e.clientY - r.top, bocal()); ult = performance.now();
  });
  // no celular o dedo faz o papel do mouse, até enquanto a página rola
  const dedo = e => {
    const r = palco.getBoundingClientRect(), q = e.touches[0]; if (e.type === 'touchstart') mao.x = undefined;
    passa(mao, q.clientX - r.left, q.clientY - r.top, bocal()); ult = performance.now();
  };
  palco.addEventListener('touchstart', dedo, { passive: true }); palco.addEventListener('touchmove', dedo, { passive: true });
  new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(palco);
  ScrollTrigger.create({ trigger: '#topo', start: 'top top', end: 'bottom bottom', onUpdate: s => { p = s.progress; $('#topo').classList.toggle('azulou', p > .3); } });
  gsap.ticker.add(() => {
    if (!vis) return;
    const t = performance.now(), ang = calmo ? 0 : t / 90 + p * 120;
    haloImg.style.transform = `rotate(${ang}deg)`;
    // na rolagem o Greg vem pra frente e a coroa quase não sai do lugar: é a diferença que dá o 3D
    const z = calmo ? 1 : 1 + p * .14, zh = calmo ? 1 : 1 + p * .03;
    busto.style.transform = `translateX(-50%) scale(${z})`; halo.style.transform = `translate(-50%,50%) scale(${zh})`;
    // mouse parado = lata apertada no mesmo lugar: a bola de tinta enche e escorre
    if (!calmo && mao.x !== undefined && t - ult > 90 && t - ult < 1100 && t - para > 75 && p < .3) { para = t; mao.r += (bocal() - mao.r) * .22; mao.t = t; pts.push({ x: mao.x, y: mao.y, r: mao.r, t }); if (Math.random() < .3) escorre(mao.x, mao.y, mao.r); }
    // sem mouse em cima, o spray passeia sozinho pelo rosto
    if (!calmo && t - ult > 1800 && p < .05 && t - sol > 30) { sol = t; const s = t / 1000; passa(passeio, B[0] + B[2] * (.5 + .15 * Math.sin(s * 1.7)), B[1] + B[3] * (.4 + .2 * Math.sin(s * 1.2 + 1)), bocal() * (.9 + .25 * Math.sin(s * 3))); }
    c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    pts = pts.filter(q => t - q.t < VIDA);
    const cheio = curva(Math.min(1, p / .85));
    pingos = pingos.filter(q => t - q.t < 3700);
    if (!pts.length && !pingos.length && !cheio) return;
    if (cheio) {
      // a borda do azul que cresce na rolagem também é névoa de spray
      const x = B[0] + B[2] / 2, y = B[1] + B[3] * .4, r = cheio * Math.hypot(W, H), s = Math.min(230, r * .6), N = 44;
      const g = c.createRadialGradient(x, y, Math.max(0, r - s * .7), x, y, r + s * .15); g.addColorStop(0, '#000'); g.addColorStop(1, '#0000');
      c.fillStyle = g; c.beginPath(); c.arc(x, y, r + s * .15, 0, 7); c.fill();
      for (let i = 0; i < N; i++) { const a = i / N * 6.283, jx = x + Math.cos(a) * r, jy = y + Math.sin(a) * r; if (jx > -s && jx < W + s && jy > -s && jy < H + s) c.drawImage(nevoa, jx - s, jy - s, s * 2, s * 2); }
    }
    for (const q of pts) { const u = (t - q.t) / VIDA; c.globalAlpha = FORCA * (u < .4 ? 1 : ((1 - u) / .6) ** 1.4); c.drawImage(bico, q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); }
    c.globalAlpha = 1;
    for (const q of pingos) {
      const i = t - q.t, desce = 1 - Math.pow(1 - Math.min(1, i / q.d), 2.2), seca = Math.max(0, (i - 1700) / 2000), y1 = q.y + q.l * desce, y0 = q.y + (y1 - q.y) * seca, w = q.w * (1 - seca * .5), b = w * 1.5;
      const g = c.createLinearGradient(0, y0, 0, y0 + q.R * 1.1), f = .85 * (1 - seca * .6); g.addColorStop(0, '#0000'); g.addColorStop(1, `rgba(0,0,0,${f})`); c.fillStyle = g;
      c.beginPath(); c.moveTo(q.x - w, y0); c.lineTo(q.x - w * .85, y1 - b * 2.4); c.quadraticCurveTo(q.x - b, y1 - b, q.x - b, y1); c.arc(q.x, y1, b, Math.PI, 0, true); c.quadraticCurveTo(q.x + b, y1 - b, q.x + w * .85, y1 - b * 2.4); c.lineTo(q.x + w, y0); c.fill();
    }
    // até aqui é só a força da tinta; agora entra a cor
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#5CC8FF'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'source-atop';
    if (aro.naturalWidth) { c.save(); c.translate(A[0], A[1]); c.rotate(ang * Math.PI / 180); c.scale(zh, zh); c.drawImage(aro, -A[2] / 2, -A[2] / 2, A[2], A[2]); c.restore(); }
    if (des.naturalWidth) c.drawImage(des, B[0] - B[2] * (z - 1) / 2, B[1] - B[3] * (cel.matches ? .07 : .6) * (z - 1), B[2] * z, B[3] * z);
  });
})();

/* ---------- 2. frase: bloco azul passa e deixa a palavra ---------- */
(() => {
  const P = $('#frase p');
  const quebra = n => [...n.childNodes].forEach(x => {
    if (x.nodeType !== 3) return quebra(x);
    const f = document.createDocumentFragment();
    x.textContent.split(/(\s+)/).forEach(w => {
      if (!w) return; if (/^\s+$/.test(w)) return f.append(w.includes('\u00a0') ? '\u00a0' : ' ');
      const s = document.createElement('span'), b = document.createElement('b'); s.className = 'pal'; b.textContent = w; s.append(b); f.append(s);
    });
    x.replaceWith(f);
  });
  quebra(P);
  const tl = gsap.timeline({ scrollTrigger: { trigger: P, start: 'top 82%', end: 'bottom 62%', scrub: .4 } });
  $$('.pal').forEach((s, i) => {
    const a = i * .6;
    tl.fromTo(s, { '--s': 0 }, { '--s': 1, duration: 1, ease: 'none' }, a).set(s, { '--o': 'right' }, a + 1)
      .fromTo(s.firstChild, { opacity: 0 }, { opacity: 1, duration: .01 }, a + 1).to(s, { '--s': 0, duration: 1, ease: 'none' }, a + 1.02);
  });
})();

/* ---------- 3. luz: pisca e apaga ---------- */
(() => {
  const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#luz', start: 'top top', end: 'bottom bottom', scrub: true } });
  if (calmo) tl.to('#luz .palco', { '--d': 1, duration: .2 }, .35);
  else tl.to('#luz .palco', { '--d': .85, duration: .03 }, .38).to('#luz .palco', { '--d': .1, duration: .03 }, .42).to('#luz .palco', { '--d': 1, duration: .05 }, .47);
  tl.to({}, { duration: .001 }, 1);
})();

/* ---------- 4. fotos em velocidades diferentes ---------- */
if (!calmo) $$('#mao [data-v]').forEach(e => {
  const v = () => +e.dataset.v * (cel.matches ? .55 : 1);
  gsap.fromTo(e, { y: v }, { y: () => -v(), ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
});

/* ---------- 4b. arame farpado amarrando as fotos ---------- */
(() => {
  const sec = $('#mao'), cv = $('#arame'), c = cv.getContext('2d'), h2 = $('#mao h2'), F = ['.f1', '.f2', '.f3', '.f4'].map(s => $('#mao ' + s));
  let W, H, k, u, tit, cx, vis = false, ponta = 0, velho = '', mx = -1e4, my = -1e4, forca = 0, alvoForca = 0, sx = 0, sy = 0;
  function mede() {
    W = sec.clientWidth; H = sec.clientHeight; u = cel.matches ? .58 : Math.min(1.15, Math.max(.8, W / 1440));
    k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(9e6 / (W * H))); cv.width = W * k; cv.height = H * k;
    const r = document.createRange(); r.selectNodeContents(h2); const a = r.getBoundingClientRect(), s = sec.getBoundingClientRect();
    tit = { l: a.left - s.left, r: a.right - s.left, t: a.top - s.top, b: a.bottom - s.top };
    cx = F.map(e => ({ l: e.offsetLeft, t: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight })); velho = '';
  }
  // cada foto é presa pelas quinas; o resto do fio contorna o título
  function pontos() {
    const [a, b, d, e] = cx.map((q, i) => { const y = q.t + (+gsap.getProperty(F[i], 'y') || 0); return { l: q.l, r: q.l + q.w, t: y, b: y + q.h }; });
    const x = 34 * u, g = 120 * u, esq = cel.matches ? -30 : Math.min(W * .07, tit.l * .45);
    return [[-60, a.t + g * 1.6], [a.l - x * .2, a.t + g * .7], [a.l + g, a.t - x], [(a.l + a.r) / 2, a.t - x * 2], [a.r - g, a.t - x], [a.r + x, a.t + g],
      [a.r * .5 + b.l * .5, Math.max(a.t + g * 2.4, b.t - g * .2)], [b.l - x, b.t + g], [b.l + g, b.t - x], [b.r - g * .3, b.t - x * 2], [b.r + x * 1.8, b.t + g * 1.2], [b.r + x * 1.8, b.b - g * 1.3], [b.r - g, b.b + x],
      [W * .62, Math.max(b.b, a.b) * .35 + tit.t * .65 - 40 * u], [W * .3, tit.t - 90 * u], [esq, tit.t + (tit.b - tit.t) * .3], [esq + 10 * u, tit.b + 20 * u], [W * .3, tit.b + 95 * u], [W * .5, tit.b + 70 * u],
      [e.l + g * 1.1, e.t - x], [e.l - x, e.t + g], [(d.r + e.l) / 2, (e.t + g + d.t) / 2 + g * .3], [d.r + x * .4, d.t + g], [d.r - g, d.t - x], [d.l + g, d.t - x], [d.l - x * 1.2, d.t + g], [d.l - x * 1.9, (d.t + d.b) / 2], [d.l - x * 1.2, d.b - g], [d.l + g, d.b + x],
      [(d.r + e.l) / 2, Math.max(d.b, e.b) + x * 1.6], [e.l + g * .2, e.b + x * 2.2], [(e.l + e.r) / 2, e.b + x * 1.9], [e.r - g * 1.4, e.b + x * 1.7], [e.r + x * .5, e.b - g * .6], [W + 70, e.b - g * 1.5]];
  }
  function amostra(P) { // curva suave pelos pontos, em passos de 5 px
    const S = []; let L = 0, px, py, topo = -1e9;
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || p2, n = Math.max(6, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 5));
      const d1 = Math.sqrt(Math.hypot(p1[0] - p0[0], p1[1] - p0[1])) || 1, d2 = Math.sqrt(Math.hypot(p2[0] - p1[0], p2[1] - p1[1])) || 1, d3 = Math.sqrt(Math.hypot(p3[0] - p2[0], p3[1] - p2[1])) || 1;
      const tg = j => { const v1 = (p1[j] - p0[j]) / d1 - (p2[j] - p0[j]) / (d1 + d2) + (p2[j] - p1[j]) / d2, v2 = (p2[j] - p1[j]) / d2 - (p3[j] - p1[j]) / (d2 + d3) + (p3[j] - p2[j]) / d3; return [v1 * d2, v2 * d2]; };
      const [ax, bx] = tg(0), [ay, by] = tg(1);
      for (let m = 0; m < n; m++) {
        const t = m / n, t2 = t * t, t3 = t2 * t, A = 2 * t3 - 3 * t2 + 1, B = t3 - 2 * t2 + t, C = 3 * t2 - 2 * t3, D = t3 - t2;
        let x = A * p1[0] + B * ax + C * p2[0] + D * bx, y = A * p1[1] + B * ay + C * p2[1] + D * by;
        if (px !== undefined) L += Math.hypot(x - px, y - py); px = x; py = y; topo = Math.max(topo, y);
        if (forca > .01) { const dx = x - sx, dy = y - sy, q = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - q / 170); x += dx / q * f * f * 46 * forca; y += dy / q * f * f * 46 * forca; }
        S.push({ x, y, L, topo });
      }
    }
    for (let i = 0; i < S.length; i++) { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)]; S[i].a = Math.atan2(b.y - a.y, b.x - a.x); }
    return S;
  }
  // farpa igual à da logo: rolinho com duas pontas em cada lado
  const farpa = new Path2D('M-30-6Q-30-15-23-15Q-18-15-18-11Q-17-18-11-18Q-6-18-6-13Q-5-19 1-19Q6-19 6-13Q7-18 13-18Q18-18 18-11Q19-15 24-15Q30-15 30-6L30 6Q30 15 23 15Q18 15 18 11Q17 18 11 18Q6 18 6 13Q5 19-1 19Q-6 19-6 13Q-7 18-13 18Q-18 18-18 11Q-19 15-24 15Q-30 15-30 6ZM15-10L30-60L33-58L29-8ZM-29-6L-58-30L-56-33L-20-13ZM-15 10L-30 60L-33 58L-29 8ZM29 6L58 30L56 33L20 13Z');
  function fio(S, ate, cor, extra, y0, y1) {
    c.strokeStyle = c.fillStyle = cor; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 5.5 * u + extra;
    const PASSO = 210 * u;
    for (const lado of [1, -1]) {
      c.beginPath(); let solto = true;
      for (const s of S) {
        if (s.L > ate) break; if (s.y < y0 || s.y > y1) { solto = true; continue; }
        const o = lado * 7 * u * Math.cos(s.L / PASSO * Math.PI * 2), x = s.x - Math.sin(s.a) * o, y = s.y + Math.cos(s.a) * o;
        solto ? c.moveTo(x, y) : c.lineTo(x, y); solto = false;
      }
      c.stroke();
    }
    let n = 1;
    for (const s of S) {
      if (s.L < n * PASSO) continue; n++; if (s.L > ate) break; if (s.y < y0 || s.y > y1) continue;
      const e = Math.min(1, (ate - s.L) / (90 * u)), z = u * .8 * (e < 1 ? e * (1.6 - .6 * e) : 1); // a farpa brota quando o fio passa
      c.save(); c.translate(s.x, s.y); c.rotate(s.a + (1 - e) * 1.6); c.scale(z, z); c.fill(farpa); if (extra) { c.lineWidth = extra / z; c.stroke(farpa); } c.restore();
    }
  }
  function desenha() {
    if (!vis || !W) return;
    const r = sec.getBoundingClientRect(), vh = innerHeight; forca += (alvoForca - forca) * .1; sx += (mx - sx) * .2; sy += (my - sy) * .2;
    const P = pontos(), chave = P.map(p => p[0].toFixed(1) + p[1].toFixed(1)).join() + r.top.toFixed(1) + (forca > .01 ? sx.toFixed(0) + sy.toFixed(0) + forca.toFixed(2) : '');
    const S = amostra(P), fim = S[S.length - 1].L, linha = vh * .82 - r.top;
    let alvo = 0; for (const s of S) { if (s.topo > linha) break; alvo = s.L; }
    const antes = ponta, d = (alvo - ponta) * .085; ponta += Math.abs(d) < .3 ? alvo - ponta : d;
    if (chave === velho && ponta === antes) return; velho = chave;
    const y0 = -r.top - 160, y1 = -r.top + vh + 160;
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, W, H);
    fio(S, ponta, '#000', 0, y0, y1);
    // em cima das fotos o fio fica branco com contorno preto, pra aparecer na clara e na escura
    c.save(); c.beginPath(); cx.forEach((q, i) => c.rect(q.l, q.t + (+gsap.getProperty(F[i], 'y') || 0), q.w, q.h)); c.clip();
    fio(S, ponta, '#000', 5 * u, y0, y1); fio(S, ponta, '#fff', 0, y0, y1); c.restore();
  }
  sec.addEventListener('pointermove', e => { if (calmo || e.pointerType === 'touch') return; const r = sec.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; if (!alvoForca) { sx = mx; sy = my; } alvoForca = 1; });
  sec.addEventListener('pointerleave', () => alvoForca = 0);
  const dedo = e => { if (calmo) return; const r = sec.getBoundingClientRect(), q = e.touches[0]; mx = q.clientX - r.left; my = q.clientY - r.top; if (!alvoForca) { sx = mx; sy = my; } alvoForca = 1; };
  sec.addEventListener('touchstart', dedo, { passive: true }); sec.addEventListener('touchmove', dedo, { passive: true });
  ['touchend', 'touchcancel'].forEach(n => sec.addEventListener(n, () => alvoForca = 0));
  new IntersectionObserver(([e]) => vis = e.isIntersecting, { rootMargin: '20% 0px' }).observe(sec);
  new ResizeObserver(mede).observe(sec); document.fonts.ready.then(mede); mede();
  gsap.ticker.add(desenha);
})();

/* ---------- 5. vitrine: no PC a rolagem empurra, no celular é arrastar ---------- */
gsap.matchMedia().add('(min-width:769px)', () => {
  const t = $('.trilho'), palco = $('#tattoos .palco'), d = () => t.scrollWidth - innerWidth;
  const st = gsap.to(t, { x: () => -d(), ease: 'none', scrollTrigger: { trigger: palco, start: 'top top', end: () => '+=' + d(), pin: true, scrub: true, invalidateOnRefresh: true } }).scrollTrigger;
  const foco = e => {
    const b = e.target.closest('.peca'); if (!b || !b.matches(':focus-visible')) return;
    palco.scrollLeft = 0; const y = st.start + gsap.utils.clamp(0, d(), b.offsetLeft - innerWidth / 2 + b.offsetWidth / 2);
    lenis ? lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y);
  };
  palco.addEventListener('focusin', foco);
  return () => palco.removeEventListener('focusin', foco);
});

// no celular a fila de tattoos entra deslizando da direita conforme rola, e depois é arrastar
if (!calmo) gsap.matchMedia().add('(max-width:768px)', () => { gsap.fromTo('.lista', { x: () => innerWidth * .7 }, { x: 0, ease: 'none', scrollTrigger: { trigger: '.lista', start: 'top 95%', end: 'top 35%', scrub: .3, invalidateOnRefresh: true } }); });

/* ---------- 5b. Cristo quadro a quadro ---------- */
(() => {
  const N = 60, cv = $('#perto canvas'), c = cv.getContext('2d'), q = []; let at = 0;
  const desenha = () => { let i = at; while (i > 0 && !q[i]?.naturalWidth) i--; if (q[i]?.naturalWidth) c.drawImage(q[i], 0, 0, 576, 1024); };
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return; o.disconnect();
    for (let i = 0; i < N; i++) { const m = q[i] = new Image(); m.onload = () => { if (i <= at) desenha(); }; m.src = `img/cristo/${num(i)}.webp`; }
  }, { rootMargin: '200% 0px' }).observe(cv);
  ScrollTrigger.create({ trigger: '#perto', start: 'top top', end: 'bottom bottom', onUpdate: s => { const i = Math.round(Math.min(1, s.progress / .85) * (N - 1)); if (i !== at) { at = i; desenha(); } } });
  gsap.timeline({ scrollTrigger: { trigger: '#perto', start: 'top top', end: 'bottom bottom', scrub: true } }).fromTo('#perto .longe', { opacity: 0 }, { opacity: 1, duration: .15, ease: 'none' }, .4).to({}, { duration: .45 });
})();

/* ---------- 7. aro girando ---------- */
if (!calmo) gsap.to('.gira', { rotation: 360, ease: 'none', scrollTrigger: { trigger: '#estudio', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });

/* ---------- cor do topo fixo ---------- */
const cab = $('header'), secs = $$('section[data-tema]');
// logo e botão fixos somem quando um título passa por baixo deles
const titulos = $$('h1,h2').map(t => { const r = document.createRange(); r.selectNodeContents(t); return [t, r]; });
function tampa(e) {
  const a = e.getBoundingClientRect(), f = 12;
  return titulos.some(([t, r]) => {
    const b = t.getBoundingClientRect(); if (b.top > a.bottom + 40 || b.bottom < a.top - 40) return false;
    return [...r.getClientRects()].some(c => c.left < a.right + f && c.right > a.left - f && c.top < a.bottom + f && c.bottom > a.top - f);
  });
}
function tema() {
  const y = 60; let s = 'escuro';
  for (const e of secs) { const r = e.getBoundingClientRect(); if (r.top <= y && r.bottom > y) s = e.dataset.tema; if (e.id === 'luz' && r.top <= y && r.bottom > y && +getComputedStyle($('#luz .palco')).getPropertyValue('--d') > .5) s = 'escuro'; }
  const a = $('#topo').getBoundingClientRect();
  if (a.bottom > y && -a.top / (a.height - innerHeight) > .72) s = 'azul';
  cab.dataset.tema = s;
  const pd = $('#pedido').getBoundingClientRect();
  const ed = $('#estudio').getBoundingClientRect(), mao = $('#mao').getBoundingClientRect();
  cab.classList.toggle('limpo', (pd.top < -10 && pd.bottom > y) || ed.top < -10 || (cel.matches && mao.top < 90 && mao.bottom > 0) || tampa(cab.children[0]));
  cab.classList.toggle('some', scrollY < innerHeight * .95 || (pd.top < innerHeight * .4 && pd.bottom > 200) || tampa(cab.children[1]));
}
gsap.ticker.add(tema);
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());
