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
  $('.msg').textContent = texto();
  $('#zap').href = `https://wa.me/${ZAP}?text=` + encodeURIComponent(texto().replace(/: …/g, ': ainda não sei'));
  const r = $('.ref'); r.hidden = ref === null;
  if (ref !== null) { $('img', r).src = `img/t${num(ref + 1)}.webp`; $('span', r).textContent = T[ref][0]; }
  if (ideia.value.trim() || ref !== null) $('#erro').textContent = '';
}
$('form').addEventListener('input', pinta);
$('form').addEventListener('submit', e => e.preventDefault());
$('.ref button').onclick = () => { ref = null; pinta(); ideia.focus(); };
$('#zap').addEventListener('click', e => {
  if (ideia.value.trim() || ref !== null) return;
  e.preventDefault(); $('#erro').textContent = 'Conta a ideia em uma frase pro Greg entender o pedido.'; ideia.focus();
});
$('.lista').addEventListener('click', e => { const b = e.target.closest('.peca'); if (!b) return; ref = +b.dataset.i; pinta(); irPra($('#pedido')); });
pinta();

/* ---------- 1. busto: a mancha azul mostra o desenho ---------- */
(() => {
  const palco = $('#topo .palco'), cv = $('#tinta'), c = cv.getContext('2d'), busto = $('.busto'), halo = $('.halo'), haloImg = $('.halo img');
  const des = new Image(), aro = new Image(); des.src = cel.matches ? 'img/desenho-m.webp' : 'img/desenho.webp'; aro.src = 'img/aro.webp';
  const VIDA = 1100, curva = gsap.parseEase('power2.in');
  let W, H, k, B, A, p = 0, pts = [], ult = -1e9, sol = 0, vis = true, lx, ly;
  function mede() {
    k = Math.min(devicePixelRatio || 1, 1.5); W = palco.clientWidth; H = palco.clientHeight; cv.width = W * k; cv.height = H * k;
    const r = palco.getBoundingClientRect(), b = busto.getBoundingClientRect(), a = halo.getBoundingClientRect();
    B = [b.left - r.left, b.top - r.top, b.width, b.height]; A = [a.left - r.left + a.width / 2, a.top - r.top + a.height / 2, a.width];
  }
  addEventListener('resize', mede); busto.addEventListener('load', mede); addEventListener('load', mede); mede();
  const poe = (x, y, r) => pts.push({ x, y, r, t: performance.now() });
  palco.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const r = palco.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, d = lx === undefined ? 0 : Math.hypot(x - lx, y - ly), n = Math.min(12, Math.ceil(d / 22) || 1);
    for (let i = 1; i <= n; i++) poe(d ? lx + (x - lx) * i / n : x, d ? ly + (y - ly) * i / n : y, Math.min(W * .11, 150) * (.8 + Math.random() * .35));
    lx = x; ly = y; ult = performance.now();
  });
  new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(palco);
  if (!calmo) ScrollTrigger.create({ trigger: '#topo', start: 'top top', end: 'bottom bottom', onUpdate: s => { p = s.progress; $('#topo').classList.toggle('azulou', p > .3); } });
  gsap.ticker.add(() => {
    if (!vis) return;
    const t = performance.now(), ang = calmo ? 0 : t / 90 + p * 120;
    haloImg.style.transform = `rotate(${ang}deg)`;
    // sem mouse em cima, a mancha passeia sozinha pelo rosto
    if (!calmo && t - ult > 1800 && p < .05 && t - sol > 45) { sol = t; const s = t / 1000; poe(B[0] + B[2] * (.5 + .13 * Math.sin(s * 1.1)), B[1] + B[3] * (.4 + .2 * Math.sin(s * .8 + 1)), B[2] * (.085 + .02 * Math.sin(s * 3))); }
    c.setTransform(k, 0, 0, k, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, W, H);
    pts = pts.filter(q => t - q.t < VIDA);
    const cheio = curva(Math.min(1, p / .85));
    if (!pts.length && !cheio) return;
    c.fillStyle = '#5CC8FF'; c.beginPath();
    for (const q of pts) { const i = Math.max(0, t - q.t), a = i / VIDA, r = q.r * Math.min(1, i / 90) * (1 - a * a); c.moveTo(q.x + r, q.y); c.arc(q.x, q.y, r, 0, 7); }
    if (cheio) { const x = B[0] + B[2] / 2, y = B[1] + B[3] * .4, r = cheio * Math.hypot(W, H); c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }
    c.fill(); c.globalCompositeOperation = 'source-atop';
    if (aro.naturalWidth) { c.save(); c.translate(A[0], A[1]); c.rotate(ang * Math.PI / 180); c.drawImage(aro, -A[2] / 2, -A[2] / 2, A[2], A[2]); c.restore(); }
    if (des.naturalWidth) c.drawImage(des, ...B);
  });
})();

/* ---------- 2. frase: bloco azul passa e deixa a palavra ---------- */
if (!calmo) (() => {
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
  const v = () => +e.dataset.v * (cel.matches ? .35 : 1);
  gsap.fromTo(e, { y: v }, { y: () => -v(), ease: 'none', scrollTrigger: { trigger: e, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
});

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

/* ---------- 5b. Cristo quadro a quadro ---------- */
(() => {
  const N = 60, cv = $('#perto canvas'), c = cv.getContext('2d'), q = []; let at = 0;
  const desenha = () => { let i = at; while (i > 0 && !q[i]?.naturalWidth) i--; if (q[i]?.naturalWidth) c.drawImage(q[i], 0, 0, 576, 1024); };
  new IntersectionObserver((e, o) => {
    if (!e[0].isIntersecting) return; o.disconnect();
    for (let i = 0; i < N; i++) { const m = q[i] = new Image(); m.onload = () => { if (i <= at) desenha(); }; m.src = `img/cristo/${num(i)}.webp`; }
  }, { rootMargin: '200% 0px' }).observe(cv);
  ScrollTrigger.create({ trigger: '#perto', start: 'top top', end: 'bottom bottom', onUpdate: s => { const i = Math.round(Math.min(1, s.progress / .85) * (N - 1)); if (i !== at) { at = i; desenha(); } } });
  if (!calmo) gsap.timeline({ scrollTrigger: { trigger: '#perto', start: 'top top', end: 'bottom bottom', scrub: true } }).fromTo('#perto .longe', { opacity: 0 }, { opacity: 1, duration: .15, ease: 'none' }, .4).to({}, { duration: .45 });
})();

/* ---------- 7. aro girando ---------- */
if (!calmo) gsap.to('.gira', { rotation: 360, ease: 'none', scrollTrigger: { trigger: '#estudio', start: 'top bottom', end: 'bottom bottom', scrub: .6 } });

/* ---------- cor do topo fixo ---------- */
const cab = $('header'), secs = $$('section[data-tema]');
function tema() {
  const y = 60; let s = 'escuro';
  for (const e of secs) { const r = e.getBoundingClientRect(); if (r.top <= y && r.bottom > y) s = e.dataset.tema; if (e.id === 'luz' && r.top <= y && r.bottom > y && +getComputedStyle($('#luz .palco')).getPropertyValue('--d') > .5) s = 'escuro'; }
  const a = $('#topo').getBoundingClientRect();
  if (!calmo && a.bottom > y && -a.top / (a.height - innerHeight) > .72) s = 'azul';
  cab.dataset.tema = s;
  const pd = $('#pedido').getBoundingClientRect();
  const ed = $('#estudio').getBoundingClientRect();
  cab.classList.toggle('limpo', (pd.top < -60 && pd.bottom > y) || ed.top < -60);
  cab.classList.toggle('some', scrollY < innerHeight * .95 || (pd.top < innerHeight * .4 && pd.bottom > 200));
}
gsap.ticker.add(tema);
addEventListener('load', () => ScrollTrigger.refresh());
document.fonts.ready.then(() => ScrollTrigger.refresh());
