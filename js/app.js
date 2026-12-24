/* Mobilya · Alterna Timur — interactions (vanilla, no deps) */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const rnd = n => Math.floor(Math.random() * n);
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------------- toast ---------------- */
let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => (t.hidden = true), 2600);
}

/* ---------------- speech (tr-TR) ---------------- */
const synth = 'speechSynthesis' in window ? window.speechSynthesis : null;
let trVoice = null, warned = false;
function pickVoice() {
  if (!synth) return;
  const v = synth.getVoices();
  trVoice = v.find(x => /^tr[-_]TR/i.test(x.lang)) || v.find(x => /^tr/i.test(x.lang)) || null;
}
if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
function say(text, btn) {
  if (!synth) { toast('Браузер не умеет озвучку. Попробуйте Chrome или Safari.'); return; }
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'tr-TR'; u.rate = 0.88;
  if (trVoice) u.voice = trVoice;
  else if (!warned) { warned = true; toast('Турецкого голоса нет в системе — прочитаем как получится.'); }
  if (btn) { btn.classList.add('is-on'); u.onend = u.onerror = () => btn.classList.remove('is-on'); }
  synth.speak(u);
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-say]');
  if (b) say(b.dataset.say, b.matches('.say,.phrase') ? b : null);
});

/* ---------------- reveal on scroll ---------------- */
const io = new IntersectionObserver(ents => {
  ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
}, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
$$('.reveal').forEach(n => io.observe(n));

/* ---------------- blob letters jiggle ---------------- */
$$('.blob').forEach(blob => {
  const letters = $$(':scope > span[data-l]', blob);
  const jig = s => { s.classList.remove('jig'); void s.offsetWidth; s.classList.add('jig'); };
  letters.forEach(s => {
    s.addEventListener('pointerenter', () => jig(s));
    s.addEventListener('click', () => jig(s));
    s.addEventListener('animationend', () => s.classList.remove('jig'));
  });
  const wave = new IntersectionObserver(([en]) => {
    if (en.isIntersecting && !reduced) letters.forEach((s, i) => setTimeout(() => jig(s), 250 + i * 90));
  }, { threshold: 0.6 });
  wave.observe(blob);
});

/* ---------------- marquee ---------------- */
const MQ = [['masa','стол'],['koltuk','кресло'],['kanepe','диван'],['dolap','шкаф'],['yatak','кровать'],['halı','ковёр'],['perde','штора'],['ayna','зеркало'],['buzdolabı','холодильник'],['şofben','газовая колонка'],['eşyalı','с мебелью'],['kiralık','сдаётся'],['tezgah','столешница'],['çaydanlık','чайник'],['avize','люстра'],['sehpa','столик']];
const mq = $('#marquee');
if (mq) { const html = MQ.map(([t, r]) => `<span><b>${t}</b>${r}</span>`).join(''); mq.innerHTML = html + html; }

/* ---------------- progress + sticky ---------------- */
const progFill = $('#progFill'), progPct = $('#progPct'), prog = $('.progress');
const sticky = $('#sticky'), hero = $('.hero'), priceSec = $('#price'), finalSec = $('#final');
let ticking = false;
function onScroll() {
  const h = document.documentElement;
  const max = h.scrollHeight - innerHeight;
  const p = max > 0 ? Math.min(1, scrollY / max) : 0;
  progFill.style.width = (p * 100).toFixed(1) + '%';
  progPct.textContent = Math.round(p * 100);
  const pastHero = scrollY > hero.offsetHeight * 0.75;
  prog.classList.toggle('show', pastHero && innerWidth >= 700);
  const r1 = priceSec.getBoundingClientRect(), r2 = finalSec.getBoundingClientRect();
  const nearBuy = (r1.top < innerHeight * 0.85 && r1.bottom > 80) || (r2.top < innerHeight * 0.7);
  sticky.classList.toggle('show', pastHero && !nearBuy);
  parallax();
  ticking = false;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener('resize', onScroll);

/* parallax for decorative stuff */
const parEls = [['.scribble--hero', 0.25], ['.kiralik', -0.06], ['.bigfolder .a1', -0.12], ['.bigfolder .a2', 0.1], ['.price__folder .p2', -0.1]]
  .map(([s, k]) => [$(s), k]).filter(([n]) => n);
function parallax() {
  if (reduced) return;
  parEls.forEach(([n, k]) => {
    const r = n.getBoundingClientRect();
    const off = (r.top + r.height / 2 - innerHeight / 2) * k;
    n.style.translate = `0 ${off.toFixed(1)}px`;
  });
}

/* ---------------- dock magnification (desktop) ---------------- */
const dock = $('#dock');
if (dock && matchMedia('(hover:hover)').matches) {
  const items = $$(':scope > a', dock);
  dock.addEventListener('pointermove', e => {
    items.forEach(a => {
      const r = a.getBoundingClientRect();
      const d = Math.abs(e.clientX - (r.left + r.width / 2));
      const s = 1 + Math.max(0, 1 - d / 140) * 0.45;
      a.style.transform = `scale(${s.toFixed(3)}) translateY(${(-(s - 1) * 22).toFixed(1)}px)`;
    });
  });
  dock.addEventListener('pointerleave', () => items.forEach(a => (a.style.transform = '')));
}

/* ---------------- tilt on folders ---------------- */
if (matchMedia('(hover:hover)').matches && !reduced) {
  $$('.manila--price, .kiralik__sign, .timur__cert').forEach(n => {
    n.addEventListener('pointermove', e => {
      const r = n.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      n.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg)`;
    });
    n.addEventListener('pointerleave', () => (n.style.transform = ''));
  });
}

/* =========================================================
   Turkish morphology helpers
   ========================================================= */
const VOW = 'aeıioöuü';
const lastVowel = w => { for (let i = w.length - 1; i >= 0; i--) if (VOW.includes(w[i])) return w[i]; return 'a'; };
const endsVowel = w => VOW.includes(w[w.length - 1]);
const h2 = w => ('aıou'.includes(lastVowel(w)) ? 'a' : 'e');
const h4 = w => ({ a: 'ı', ı: 'ı', e: 'i', i: 'i', o: 'u', u: 'u', ö: 'ü', ü: 'ü' })[lastVowel(w)];
const SOFT = { p: 'b', ç: 'c', t: 'd', k: 'ğ' };

/* ---------------- -lı / -sız listing ---------------- */
const FEATS = [
  { w: 'eşya', ru: ['с мебелью', 'без мебели'], s: 1 },
  { w: 'balkon', ru: ['с балконом', 'без балкона'], s: 1 },
  { w: 'asansör', ru: ['с лифтом', 'без лифта'], s: 2 },
  { w: 'klima', ru: ['с кондиционером', 'без кондиционера'], s: 0 },
  { w: 'otopark', ru: ['с парковкой', 'без парковки'], s: 0 },
  { w: 'bahçe', ru: ['с садом', 'без сада'], s: 0 },
  { w: 'havuz', ru: ['с бассейном', 'без бассейна'], s: 0 },
  { w: 'doğalgaz', ru: ['с газом', 'без газа'], s: 0 },
];
const ROOMS = { '1+1': ['bir artı bir', 'одна комната + салон'], '2+1': ['iki artı bir', 'две комнаты + салон'], '3+1': ['üç artı bir', 'три комнаты + салон'] };
let rooms = '2+1';
const withSuf = w => 'l' + h4(w);
const withoutSuf = w => 's' + h4(w) + 'z';
function renderListing() {
  const box = $('#feats'); if (!box) return;
  box.innerHTML = '';
  FEATS.forEach((f, i) => {
    const b = el('button', 'feat');
    b.dataset.s = f.s;
    b.textContent = f.s === 1 ? f.w + withSuf(f.w) : f.s === 2 ? f.w + withoutSuf(f.w) : f.w;
    b.title = 'Нажмите: с / без / убрать';
    b.addEventListener('click', () => { f.s = (f.s + 1) % 3; renderListing(); });
    box.appendChild(b);
  });
  const on = FEATS.filter(f => f.s);
  const trParts = on.map(f => `<span class="wd">${f.w}<span class="suf${f.s === 2 ? ' suf--no' : ''}">${f.s === 1 ? withSuf(f.w) : withoutSuf(f.w)}</span></span>`);
  $('#listTr').innerHTML = `${rooms} ${trParts.join(', ')}${on.length ? ' ' : ''}daire`;
  const ruParts = on.map(f => f.ru[f.s - 1]);
  $('#listRu').textContent = `Квартира ${rooms} (${ROOMS[rooms][1]})${ruParts.length ? ', ' + ruParts.join(', ') : ''}.`;
  $('#listSay').onclick = e => say(`${ROOMS[rooms][0]}, ${on.map(f => f.w + (f.s === 1 ? withSuf(f.w) : withoutSuf(f.w))).join(', ')} daire`, e.currentTarget);
}
$$('.listing__rooms button').forEach(b => b.addEventListener('click', () => {
  $$('.listing__rooms button').forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); });
  b.classList.add('on'); b.setAttribute('aria-checked', 'true'); rooms = b.dataset.rooms; renderListing();
}));
renderListing();

/* ---------------- 8 cards in folder ---------------- */
const ICON = {
  masa: '<svg viewBox="0 0 80 64"><rect x="6" y="16" width="68" height="10" rx="3" fill="#ffd84a" stroke="#111" stroke-width="3"/><path d="M14 26v32M66 26v32" stroke="#111" stroke-width="6" stroke-linecap="round"/></svg>',
  sandalye: '<svg viewBox="0 0 80 64"><rect x="24" y="4" width="32" height="28" rx="4" fill="#6fe0d0" stroke="#111" stroke-width="3"/><rect x="20" y="32" width="40" height="9" rx="3" fill="#6fe0d0" stroke="#111" stroke-width="3"/><path d="M26 41v19M54 41v19" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>',
  koltuk: '<svg viewBox="0 0 80 64"><rect x="18" y="8" width="44" height="30" rx="10" fill="#ff7ad9" stroke="#111" stroke-width="3"/><rect x="10" y="30" width="60" height="20" rx="8" fill="#ff9be3" stroke="#111" stroke-width="3"/><rect x="6" y="22" width="14" height="32" rx="6" fill="#ff7ad9" stroke="#111" stroke-width="3"/><rect x="60" y="22" width="14" height="32" rx="6" fill="#ff7ad9" stroke="#111" stroke-width="3"/></svg>',
  kanepe: '<svg viewBox="0 0 80 64"><rect x="10" y="12" width="60" height="24" rx="8" fill="#7b6cff" stroke="#111" stroke-width="3"/><rect x="4" y="30" width="72" height="18" rx="7" fill="#9d92ff" stroke="#111" stroke-width="3"/><path d="M12 48v8M68 48v8" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>',
  dolap: '<svg viewBox="0 0 80 64"><rect x="16" y="2" width="48" height="58" rx="3" fill="#ffa31a" stroke="#111" stroke-width="3"/><path d="M40 2v58" stroke="#111" stroke-width="3"/><path d="M34 26v10M46 26v10" stroke="#111" stroke-width="4" stroke-linecap="round"/></svg>',
  yatak: '<svg viewBox="0 0 80 64"><rect x="6" y="14" width="10" height="42" rx="3" fill="#8b5a2b" stroke="#111" stroke-width="3"/><rect x="14" y="32" width="62" height="16" rx="4" fill="#9fc3ff" stroke="#111" stroke-width="3"/><rect x="18" y="22" width="20" height="12" rx="5" fill="#fff" stroke="#111" stroke-width="3"/><path d="M72 48v8" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>',
  raf: '<svg viewBox="0 0 80 64"><path d="M8 30h64" stroke="#111" stroke-width="6" stroke-linecap="round"/><path d="M16 30l6 12M64 30l-6 12" stroke="#111" stroke-width="3"/><rect x="18" y="8" width="8" height="22" fill="#ff4d4d" stroke="#111" stroke-width="2"/><rect x="28" y="12" width="8" height="18" fill="#8be04e" stroke="#111" stroke-width="2"/><path d="M50 30c-6-10 2-20 8-20s12 10 6 20z" fill="#6fe0d0" stroke="#111" stroke-width="2"/></svg>',
  sehpa: '<svg viewBox="0 0 80 64"><ellipse cx="40" cy="26" rx="32" ry="9" fill="#8be04e" stroke="#111" stroke-width="3"/><path d="M22 32v24M58 32v24M40 35v22" stroke="#111" stroke-width="5" stroke-linecap="round"/></svg>',
};
const CARDS8 = [
  ['masa', 'стол', '#fff3c2', 'masa · masam · masada', 'Не tablo. Tablo — картина.'],
  ['sandalye', 'стул', '#dcfbf6', 'Bir sandalye daha lazım.', 'Нужен ещё один стул. Турецкое застолье — это всегда «ещё один стул».'],
  ['koltuk', 'кресло', '#ffe0f6', 'üçlü koltuk', 'А «трёхместный koltuk» — уже диван.'],
  ['kanepe', 'диван', '#e6e2ff', 'Kanepede uyudum.', 'Я спал на диване. Классика гостей.'],
  ['dolap', 'шкаф', '#ffe8c7', 'dolap → dolabım', 'p → b перед гласной. Dolap çevirmek — ещё и «плести интриги».'],
  ['yatak', 'кровать', '#e0ecff', 'yatak odası', 'Спальня — дословно «комната кровати».'],
  ['raf', 'полка', '#ffe3e3', 'Kitaplar rafta.', 'Книги на полке. raf + ta: после f хвост глухой.'],
  ['sehpa', 'журнальный столик', '#e9ffd8', 'orta sehpa · yan sehpa', 'Центральный и приставной. Не сейф.'],
];
const cards8 = $('#cards8'), bigFolder = $('#bigFolder');
if (cards8) {
  CARDS8.forEach(([tr, ru, c, ex, note], i) => {
    const card = el('div', 'card');
    card.style.setProperty('--cc', c);
    card.style.transitionDelay = (i * 60) + 'ms';
    card.setAttribute('role', 'button'); card.tabIndex = 0;
    card.setAttribute('aria-label', `${tr} — ${ru}`);
    card.innerHTML = `<div class="card__in">
      <div class="card__f">${ICON[tr]}<b>${tr}</b><small>тап — перевернуть</small></div>
      <div class="card__b"><b>${ru}</b><span><i>${ex}</i></span><span>${note}</span></div>
    </div><button class="card__say" aria-label="Послушать ${tr}"><svg><use href="#speaker"/></svg></button>`;
    card.addEventListener('click', e => {
      if (e.target.closest('.card__say')) { say(tr); return; }
      card.classList.toggle('flip');
      if (card.classList.contains('flip')) say(tr);
    });
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } });
    cards8.appendChild(card);
  });
  const openFolder = () => {
    bigFolder.classList.add('open'); bigFolder.setAttribute('aria-expanded', 'true');
    setTimeout(() => cards8.classList.add('show'), 250);
  };
  bigFolder.addEventListener('click', openFolder);
  bigFolder.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openFolder(); } });
  new IntersectionObserver(([en], ob) => { if (en.isIntersecting) { setTimeout(openFolder, 1400); ob.disconnect(); } }, { threshold: 0.7 }).observe(bigFolder);
}

/* ---------------- possessive builder ---------------- */
const PW = [
  { w: 'masa', ru: 'стол', g: 'm' }, { w: 'koltuk', ru: 'кресло', g: 'n' }, { w: 'dolap', ru: 'шкаф', g: 'm' },
  { w: 'yatak', ru: 'кровать', g: 'f' }, { w: 'sandalye', ru: 'стул', g: 'm' }, { w: 'kanepe', ru: 'диван', g: 'm' },
  { w: 'raf', ru: 'полка', g: 'f' }, { w: 'halı', ru: 'ковёр', g: 'm' }, { w: 'ayna', ru: 'зеркало', g: 'n' },
  { w: 'kitaplık', ru: 'книжный шкаф', g: 'm' }, { w: 'perde', ru: 'штора', g: 'f' }, { w: 'tablo', ru: 'картина', g: 'f' },
];
const PP = [
  { id: 'ben', tr: 'benim', ru: { m: 'мой', f: 'моя', n: 'моё' } },
  { id: 'sen', tr: 'senin', ru: { m: 'твой', f: 'твоя', n: 'твоё' } },
  { id: 'o', tr: 'onun', ru: { m: 'его', f: 'его', n: 'его' } },
  { id: 'biz', tr: 'bizim', ru: { m: 'наш', f: 'наша', n: 'наше' } },
  { id: 'siz', tr: 'sizin', ru: { m: 'ваш', f: 'ваша', n: 'ваше' } },
  { id: 'onlar', tr: 'onların', ru: { m: 'их', f: 'их', n: 'их' } },
];
let pw = 1, pp = 3;
function possess(word, person) {
  const I = h4(word);
  if (person === 'onlar') { const a = h2(word); return { stem: word, soft: '', buf: '', suf: 'l' + a + 'r' + (a === 'a' ? 'ı' : 'i') }; }
  const vEnd = endsVowel(word);
  const map = vEnd
    ? { ben: 'm', sen: 'n', o: I, biz: 'm' + I + 'z', siz: 'n' + I + 'z' }
    : { ben: I + 'm', sen: I + 'n', o: I, biz: I + 'm' + I + 'z', siz: I + 'n' + I + 'z' };
  let stem = word, soft = '';
  const last = word[word.length - 1];
  if (!vEnd && SOFT[last] && word.length > 3) { stem = word.slice(0, -1); soft = SOFT[last]; }
  return { stem, soft, buf: vEnd && person === 'o' ? 's' : '', suf: map[person] };
}
function renderPoss() {
  const wr = $('#possWords'), pr = $('#possPers'); if (!wr) return;
  wr.innerHTML = ''; pr.innerHTML = '';
  PW.forEach((x, i) => { const b = el('button', i === pw ? 'on' : '', x.w); b.onclick = () => { pw = i; renderPoss(); }; wr.appendChild(b); });
  PP.forEach((x, i) => { const b = el('button', i === pp ? 'on' : '', `${x.tr} <small style="opacity:.6">(${x.ru.m})</small>`); b.onclick = () => { pp = i; renderPoss(); }; pr.appendChild(b); });
  const W = PW[pw], P = PP[pp], r = possess(W.w, P.id);
  const out = $('#possOut'); out.innerHTML = '';
  const add = (txt, cls, lab, d) => { const b = el('span', 'brick ' + cls, `<b>${txt}</b><small>${lab}</small>`); b.style.animationDelay = d + 'ms'; out.appendChild(b); };
  add(r.stem, '', 'корень', 0);
  if (r.soft) add(r.soft, 'brick--soft', W.w.slice(-1) + ' → ' + r.soft, 160);
  if (r.buf) add(r.buf, 'brick--buf', 'буфер', 280);
  add(r.suf, 'brick--suf', P.ru.m === 'их' ? 'их' : P.ru[W.g], 420);
  const full = r.stem + r.soft + r.buf + r.suf;
  $('#possRu').innerHTML = `<b>${full}</b> — ${P.ru[W.g]} ${W.ru}`;
  let why;
  if (P.id === 'onlar') why = '«Их» — хвост -ları / -leri. Начинается с согласной, поэтому ничего не смягчается. Кстати, koltukları может значить и «его кресла» — турки понимают из контекста.';
  else if (r.soft) why = `Слово кончается на ${W.w.slice(-1)}. Перед гласной она смягчается: ${W.w.slice(-1)} → ${r.soft}. Потом клеим хвост, гласная которого повторяет последнюю гласную слова.`;
  else if (r.buf) why = 'После гласной турку нужен буфер -s-, чтобы две гласные не столкнулись лбами.';
  else if (endsVowel(W.w)) why = 'Слово кончается на гласную — хвост клеится без посредников.';
  else if (W.w.length <= 3) why = 'Односложное слово на согласную — не смягчается. Коротким словам турецкий делает поблажку.';
  else why = 'Слово кончается на согласную — хвост начинается с гласной. Гласная повторяет последнюю гласную слова.';
  $('#possWhy').textContent = why;
  $('#possSay').onclick = e => say(`${P.tr} ${full}`, e.currentTarget);
}
renderPoss();

/* ---------------- slot machine ---------------- */
const REELS = {
  mat: [['ahşap', { m: 'деревянный', f: 'деревянная', n: 'деревянное' }], ['metal', { m: 'металлический', f: 'металлическая', n: 'металлическое' }], ['cam', { m: 'стеклянный', f: 'стеклянная', n: 'стеклянное' }], ['deri', { m: 'кожаный', f: 'кожаная', n: 'кожаное' }], ['kumaş', { m: 'тканевый', f: 'тканевая', n: 'тканевое' }], ['plastik', { m: 'пластиковый', f: 'пластиковая', n: 'пластиковое' }]],
  obj: [['masa', 'стол', 'm'], ['sandalye', 'стул', 'm'], ['koltuk', 'кресло', 'n'], ['dolap', 'шкаф', 'm'], ['raf', 'полка', 'f'], ['sehpa', 'столик', 'm']],
  st: [['yeni', { m: 'новый', f: 'новая', n: 'новое' }], ['eski', { m: 'старый', f: 'старая', n: 'старое' }], ['rahat', { m: 'удобный', f: 'удобная', n: 'удобное' }], ['sağlam', { m: 'прочный', f: 'прочная', n: 'прочное' }], ['kırık', { m: 'сломан', f: 'сломана', n: 'сломано' }]],
};
const LOOPS = 6, LI = 58;
const slotState = { mat: 0, obj: 0, st: 3 };
$$('.slot__reel').forEach(r => {
  const key = r.dataset.reel, ul = $('ul', r);
  let html = '';
  for (let k = 0; k < LOOPS + 2; k++) REELS[key].forEach(x => (html += `<li>${x[0]}</li>`));
  ul.innerHTML = html;
  ul.style.transform = `translateY(${3 - slotState[key] * LI}px)`;
});
function slotText() {
  const m = REELS.mat[slotState.mat], o = REELS.obj[slotState.obj], s = REELS.st[slotState.st];
  const tr = `${m[0][0].toUpperCase()}${m[0].slice(1)} ${o[0]} ${s[0]}.`;
  let ru = `${tr} — ${m[1][o[2]]} ${o[1]} ${s[1][o[2]]}.`;
  if (m[0] === 'cam' && (o[0] === 'koltuk' || o[0] === 'sandalye')) ru += ' Смелое решение.';
  if (s[0] === 'kırık' && o[0] === 'masa') ru += ' Звоните хозяину. Про tablo — ни слова.';
  return { tr, ru };
}
$('#slotRu').textContent = slotText().ru;
$('#slotSpin')?.addEventListener('click', () => {
  $$('.slot__reel').forEach((r, idx) => {
    const key = r.dataset.reel, ul = $('ul', r), len = REELS[key].length;
    const target = rnd(len);
    slotState[key] = target;
    ul.style.transition = 'none';
    ul.style.transform = `translateY(${3 - target * LI}px)`;
    void ul.offsetWidth;
    ul.style.transition = `transform ${1.1 + idx * 0.35}s cubic-bezier(.15,.8,.2,1)`;
    ul.style.transform = `translateY(${3 - (target + len * LOOPS) * LI}px)`;
  });
  $('#slotRu').textContent = '…';
  setTimeout(() => {
    $$('.slot__reel').forEach(r => { const ul = $('ul', r); ul.style.transition = 'none'; ul.style.transform = `translateY(${3 - slotState[r.dataset.reel] * LI}px)`; });
    const t = slotText(); $('#slotRu').textContent = t.ru; say(t.tr);
  }, 1900);
});
$('#slotSay')?.addEventListener('click', e => say(slotText().tr, e.currentTarget));

/* ---------------- room sentence builder ---------------- */
const RO = {
  hali: ['halı', 'halının', 'ковёр', 'ковром', 'ковра', 'ковре'],
  sehpa: ['sehpa', 'sehpanın', 'журнальный столик', 'столиком', 'столика', 'столике'],
  koltuk: ['koltuk', 'koltuğun', 'диван', 'диваном', 'дивана', 'диване'],
  yastik: ['yastık', 'yastığın', 'подушка', 'подушкой', 'подушки', 'подушке'],
  tablo: ['tablo', 'tablonun', 'картина', 'картиной', 'картины', 'картине'],
  vazo: ['vazo', 'vazonun', 'ваза', 'вазой', 'вазы', 'вазе'],
  abajur: ['abajur', 'abajurun', 'лампа', 'лампой', 'лампы', 'лампе'],
  kitaplik: ['kitaplık', 'kitaplığın', 'книжный шкаф', 'книжным шкафом', 'книжного шкафа', 'книжном шкафу'],
  tv: ['televizyon ünitesi', 'televizyon ünitesinin', 'тумба под ТВ', 'тумбой под ТВ', 'тумбы под ТВ', 'тумбе под ТВ'],
  perde: ['perde', 'perdenin', 'штора', 'шторой', 'шторы', 'шторе'],
  puf: ['puf', 'pufun', 'пуф', 'пуфом', 'пуфа', 'пуфе'],
  avize: ['avize', 'avizenin', 'люстра', 'люстрой', 'люстры', 'люстре'],
};
const POS = {
  'üstünde': ['на / над', o => 'на ' + o[5]],
  'altında': ['под', o => 'под ' + o[3]],
  'yanında': ['рядом с', o => 'рядом с ' + o[3]],
  'karşısında': ['напротив', o => 'напротив ' + o[4]],
  'önünde': ['перед', o => 'перед ' + o[3]],
  'arkasında': ['за', o => 'за ' + o[3]],
};
const FACTS = new Set(['yastik|koltuk|üstünde', 'tablo|koltuk|üstünde', 'koltuk|tablo|altında', 'hali|sehpa|altında', 'sehpa|hali|üstünde', 'vazo|sehpa|üstünde', 'sehpa|vazo|altında', 'koltuk|yastik|altında', 'sehpa|koltuk|önünde', 'koltuk|sehpa|arkasında', 'tv|koltuk|karşısında', 'koltuk|tv|karşısında', 'abajur|koltuk|yanında', 'koltuk|abajur|yanında', 'kitaplik|abajur|yanında', 'abajur|kitaplik|yanında', 'puf|sehpa|yanında', 'sehpa|puf|yanında', 'avize|sehpa|üstünde', 'avize|tablo|üstünde', 'perde|tv|üstünde', 'tv|perde|altında', 'puf|hali|üstünde', 'hali|puf|altında']);
const sA = $('#sA'), sB = $('#sB'), sP = $('#sP');
if (sA) {
  Object.entries(RO).forEach(([id, o]) => { sA.add(new Option(`${o[0]} — ${o[2]}`, id)); sB.add(new Option(`${o[0]} — ${o[2]}`, id)); });
  Object.entries(POS).forEach(([tr, [ru]]) => sP.add(new Option(`${tr} — ${ru}`, tr)));
  sA.value = 'hali'; sB.value = 'sehpa'; sP.value = 'altında';
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const hl = ids => {
    $$('.obj').forEach(g => g.classList.toggle('dim', !ids.includes(g.dataset.id)));
    ids.forEach(id => { const g = $(`.obj[data-id="${id}"]`); if (g) { g.classList.remove('hl'); void g.getBBox; requestAnimationFrame(() => g.classList.add('hl')); } });
    clearTimeout(hl.t); hl.t = setTimeout(() => $$('.obj').forEach(g => g.classList.remove('dim')), 2200);
  };
  const buildSent = (speak) => {
    const A = RO[sA.value], B = RO[sB.value], p = sP.value;
    const chk = $('#sCheck');
    if (sA.value === sB.value) {
      $('#sTr').textContent = '—'; $('#sRu').textContent = '';
      chk.className = 'sent__check no'; chk.textContent = 'Вещь не может стоять относительно самой себя. Даже в Турции.';
      return;
    }
    const g = B[1], sl = g[g.length - 3] === 'n' && VOW.includes(g[g.length - 4]) ? 3 : 2;
    const genStem = g.slice(0, -sl), genSuf = g.slice(-sl);
    $('#sTr').innerHTML = `${cap(A[0])} ${genStem}<span class="g">${genSuf}</span> <span class="p">${p}</span>.`;
    $('#sRu').textContent = `${cap(A[2])} — ${POS[p][1](B)}.`;
    const ok = FACTS.has(`${sA.value}|${sB.value}|${p}`);
    chk.className = 'sent__check ' + (ok ? 'ok' : 'no');
    chk.textContent = ok ? '✓ Грамматика верна. И в этой комнате так и есть.' : '✓ Грамматика верна. Но посмотрите на комнату — там не так.';
    hl([sA.value, sB.value]);
    if (speak) say(`${A[0]} ${B[1]} ${p}`);
  };
  [sA, sB, sP].forEach(s => s.addEventListener('change', () => buildSent(true)));
  $('#sSay').addEventListener('click', e => { const A = RO[sA.value], B = RO[sB.value]; say(`${A[0]} ${B[1]} ${sP.value}`, e.currentTarget); });
  buildSent(false);

  const tip = $('#roomTip');
  $$('.obj').forEach(g => {
    const act = () => {
      const o = RO[g.dataset.id]; if (!o) return;
      tip.hidden = false; tip.innerHTML = `${o[0]}<i>${o[2]}</i>`;
      tip.style.animation = 'none'; void tip.offsetWidth; tip.style.animation = '';
      say(o[0]);
      g.classList.remove('hl'); requestAnimationFrame(() => g.classList.add('hl'));
      sA.value = g.dataset.id; buildSent(false);
    };
    g.addEventListener('click', act);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
}

/* ---------------- swipe deck ---------------- */
const DECK = [
  ['🛏️', 'yatak', 'кровать', '#e0ecff'], ['🗄️', 'komodin', 'тумбочка (не комод!)', '#fff3c2'], ['🚪', 'gardırop', 'гардероб', '#ffe8c7'],
  ['🗃️', 'şifonyer', 'комод', '#ffe0f6'], ['🪞', 'ayna', 'зеркало', '#dcfbf6'], ['☁️', 'yorgan', 'одеяло', '#e6e2ff'],
  ['💤', 'yastık', 'подушка', '#e9ffd8'], ['🤍', 'çarşaf', 'простыня', '#fff'], ['🚰', 'lavabo', 'раковина', '#dcfbf6'],
  ['🧖', 'havlu', 'полотенце', '#ffe3e3'], ['🛁', 'küvet', 'ванна', '#e0ecff'], ['🔥', 'şofben', 'газовая колонка', '#ffe8c7'],
];
const deck = $('#deck');
let di = 0, known = 0, learn = 0;
function renderDeck() {
  if (!deck) return;
  deck.innerHTML = '';
  if (di >= DECK.length) {
    const end = el('div', 'deck__end', `<span class="kicker">готово</span><b>${known}/12</b>
      <p>${known >= 10 ? 'Вы бы нашли şofben за день, а не за месяц.' : 'Остальные слова лежат в блоках «В спальне» и «В санузле» на платформе.'}</p>
      <button class="btn btn--black" id="deckAgain">Ещё раз</button>`);
    deck.appendChild(end);
    $('#deckAgain').onclick = () => { di = known = learn = 0; updScore(); renderDeck(); };
    return;
  }
  for (let i = Math.min(DECK.length - 1, di + 2); i >= di; i--) {
    const [emo, tr, ru, c] = DECK[i];
    const d = el('div', 'dcard', `<span class="lbl lbl--yes">ЗНАЮ</span><span class="lbl lbl--no">УЧУ</span><span class="emo">${emo}</span><b>${tr}</b><span class="ru">${ru}</span><span class="tap">тап — перевод</span>`);
    d.style.setProperty('--dc', c);
    deck.appendChild(d);
  }
  bindTop();
}
function updScore() { $('#deckScore').textContent = `Знаю: ${known} · Учу: ${learn}`; }
function throwCard(dir) {
  const top = deck.lastElementChild; if (!top || !top.classList.contains('dcard')) return;
  top.style.transition = 'transform .45s ease, opacity .45s';
  top.style.transform = `translateX(${dir * 420}px) rotate(${dir * 28}deg)`;
  top.style.opacity = '0';
  if (dir > 0) known++; else learn++;
  updScore();
  setTimeout(() => { di++; renderDeck(); }, 320);
}
function bindTop() {
  const top = deck.lastElementChild; if (!top) return;
  let x0 = 0, dx = 0, dragging = false, moved = false;
  top.addEventListener('pointerdown', e => { dragging = true; moved = false; x0 = e.clientX; dx = 0; top.setPointerCapture(e.pointerId); top.classList.add('drag'); });
  top.addEventListener('pointermove', e => {
    if (!dragging) return;
    dx = e.clientX - x0; if (Math.abs(dx) > 6) moved = true;
    top.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
    $('.lbl--yes', top).style.opacity = Math.max(0, dx / 90);
    $('.lbl--no', top).style.opacity = Math.max(0, -dx / 90);
  });
  const up = () => {
    if (!dragging) return; dragging = false; top.classList.remove('drag');
    if (Math.abs(dx) > 90) throwCard(Math.sign(dx));
    else {
      top.style.transform = '';
      $$('.lbl', top).forEach(l => (l.style.opacity = 0));
      if (!moved) { top.classList.toggle('reveal-ru'); say(DECK[di][1]); }
    }
  };
  top.addEventListener('pointerup', up); top.addEventListener('pointercancel', up);
}
$('#deckYes')?.addEventListener('click', () => throwCard(1));
$('#deckNo')?.addEventListener('click', () => throwCard(-1));
$('#deckSay')?.addEventListener('click', e => { if (di < DECK.length) say(DECK[di][1], null); });
renderDeck();

/* ---------------- compound builder ---------------- */
const COMP = [
  { parts: [['buz', 'лёд'], ['dolap', 'шкаф']], buf: '', suf: 'ı', full: 'buzdolabı', ru: 'холодильник', why: 'Шкаф льда. buz + dolap + ı — и p превращается в b, потому что за ней теперь гласная.' },
  { parts: [['bulaşık', 'грязная посуда'], ['makine', 'машина']], buf: 's', suf: 'i', full: 'bulaşık makinesi', ru: 'посудомоечная машина', why: 'Машина грязной посуды. makine кончается на гласную — вставляем буфер s.' },
  { parts: [['çamaşır', 'бельё'], ['makine', 'машина']], buf: 's', suf: 'i', full: 'çamaşır makinesi', ru: 'стиральная машина', why: 'Машина белья. В турецкой квартире она часто живёт прямо в ванной.' },
  { parts: [['çay', 'чай'], ['bardak', 'стакан']], buf: '', suf: 'ı', full: 'çay bardağı', ru: 'стаканчик для чая', why: 'Тот самый стаканчик-тюльпан. k → ğ, и ğ не читается — просто тянет гласную.' },
  { parts: [['boy', 'рост'], ['dolap', 'шкаф']], buf: '', suf: 'ı', full: 'boy dolabı', ru: 'шкаф-пенал', why: 'Шкаф в рост человека. И снова p → b.' },
  { parts: [['kahve', 'кофе'], ['makine', 'машина']], buf: 's', suf: 'i', full: 'kahve makinesi', ru: 'кофемашина', why: 'А джезва — cezve. Для турецкого кофе машина не нужна, нужна cezve и терпение.' },
];
let ci = 0, cTimer;
function renderComp() {
  const st = $('#cStage'); if (!st) return;
  const c = COMP[ci];
  st.classList.remove('glued'); st.innerHTML = '';
  c.parts.forEach(([w, ru], i) => {
    const p = el('span', 'cpiece', `<b>${w}</b><small>${ru}</small>`);
    p.style.setProperty('--pc', i ? '#dcfbf6' : '#fff3c2');
    p.style.animation = `brickin .5s ${i * 120}ms var(--ease) both`;
    st.appendChild(p);
  });
  $('#cRu').innerHTML = '&nbsp;'; $('#cWhy').textContent = 'Два слова. Сейчас склеим…';
  $('#cDots').innerHTML = COMP.map((_, i) => `<i class="${i === ci ? 'on' : ''}"></i>`).join('');
  clearTimeout(cTimer);
  cTimer = setTimeout(() => {
    const last = st.lastElementChild, b = $('b', last), w = c.parts[1][0];
    const lc = w[w.length - 1];
    if (!c.buf && SOFT[lc]) b.innerHTML = `${w.slice(0, -1)}<span class="softch">${SOFT[lc]}</span>`;
    if (c.buf) { const bf = el('span', 'cpiece', `<b>${c.buf}</b><small>буфер</small>`); bf.style.setProperty('--pc', '#e5e5e5'); bf.style.animation = 'brickin .5s var(--ease) both'; st.appendChild(bf); }
    const sf = el('span', 'cpiece', `<b>${c.suf}</b><small>хвост</small>`); sf.style.setProperty('--pc', 'var(--pink)'); sf.style.animation = 'brickin .5s .15s var(--ease) both'; st.appendChild(sf);
    setTimeout(() => {
      st.classList.add('glued');
      $('#cRu').innerHTML = `<b style="font-style:normal">${c.full}</b> — ${c.ru}`;
      $('#cWhy').textContent = c.why;
    }, 700);
  }, 1100);
}
$('#cNext')?.addEventListener('click', () => { ci = (ci + 1) % COMP.length; renderComp(); say(COMP[ci].full); });
$('#cSay')?.addEventListener('click', e => say(COMP[ci].full, e.currentTarget));
const compEl = $('#compound');
if (compEl) new IntersectionObserver(([en], ob) => { if (en.isIntersecting) { renderComp(); ob.disconnect(); } }, { threshold: 0.5 }).observe(compEl);

/* ---------------- hotspots (kitchen + house) ---------------- */
$$('.hot').forEach(h => h.addEventListener('click', () => {
  const [tr, ru] = h.dataset.hot.split('|');
  const stage = h.parentElement;
  $$('.hot', stage.closest('.kitchen__stage, .house__stage')).forEach(x => x.classList.remove('on'));
  h.classList.add('on');
  const lab = $('.kitchen__label', stage.closest('.kitchen__stage, .house__stage'));
  lab.innerHTML = `<b>${tr}</b> — ${ru}`;
  say(tr);
}));

/* ---------------- memory game ---------------- */
const MEM = [['cezve', 'джезва'], ['çaydanlık', 'чайник'], ['tencere', 'кастрюля'], ['tava', 'сковорода'], ['bardak', 'стакан'], ['tepsi', 'поднос']];
const memEl = $('#memory');
let memOpen = [], memMoves = 0, memDone = 0, memLock = false;
function renderMem() {
  if (!memEl) return;
  memEl.innerHTML = ''; memOpen = []; memMoves = 0; memDone = 0;
  $('#memStatus').textContent = 'Ходов: 0';
  const cards = shuffle(MEM.flatMap(([tr, ru], i) => [{ k: i, t: tr, tr: true }, { k: i, t: ru, tr: false }]));
  cards.forEach(c => {
    const b = el('button', 'mem', `<div class="mem__in"><div class="mem__f">?</div><div class="mem__b ${c.tr ? 'tr' : ''}">${c.t}</div></div>`);
    b.setAttribute('aria-label', 'Карточка');
    b.addEventListener('click', () => {
      if (memLock || b.classList.contains('open') || b.classList.contains('done')) return;
      b.classList.add('open'); if (c.tr) say(c.t);
      memOpen.push([b, c]);
      if (memOpen.length === 2) {
        memMoves++; $('#memStatus').textContent = `Ходов: ${memMoves}`;
        const [[b1, c1], [b2, c2]] = memOpen;
        if (c1.k === c2.k && c1.tr !== c2.tr) {
          b1.classList.add('done'); b2.classList.add('done'); memOpen = []; memDone++;
          if (memDone === MEM.length) {
            $('#memStatus').innerHTML = `Все пары за ${memMoves} ходов. <button class="say" id="memAgain">Ещё раз</button>`;
            $('#memAgain').onclick = renderMem; burst(40);
          }
        } else {
          memLock = true;
          setTimeout(() => { b1.classList.add('bad'); b2.classList.add('bad'); }, 350);
          setTimeout(() => { b1.classList.remove('open', 'bad'); b2.classList.remove('open', 'bad'); memOpen = []; memLock = false; }, 950);
        }
      }
    });
    memEl.appendChild(b);
  });
}
renderMem();

/* ---------------- swatches ---------------- */
$$('.sw').forEach(s => s.addEventListener('click', () => {
  $$('.sw').forEach(x => x.classList.remove('on')); s.classList.add('on');
  $('#swNote').textContent = s.dataset.note;
}));

/* ---------------- confetti ---------------- */
const cv = $('#confetti'), cx = cv?.getContext('2d');
let parts = [], raf = 0;
function burst(n = 120) {
  if (!cx || reduced) return;
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  const cols = ['#ff7ad9', '#ffa31a', '#ffd84a', '#8be04e', '#6fe0d0', '#7b6cff', '#ff4d4d'];
  for (let i = 0; i < n; i++) parts.push({ x: innerWidth / 2 + (Math.random() - .5) * 200, y: innerHeight * .45, vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 7 + 4, c: cols[rnd(cols.length)], a: Math.random() * 6, va: (Math.random() - .5) * .3, life: 0 });
  if (!raf) loop();
}
function loop() {
  cx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  cx.clearRect(0, 0, innerWidth, innerHeight);
  parts.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; p.life++;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * .66); cx.restore(); });
  parts = parts.filter(p => p.y < innerHeight + 40 && p.life < 240);
  if (parts.length) raf = requestAnimationFrame(loop); else { raf = 0; cx.clearRect(0, 0, innerWidth, innerHeight); }
}

/* ---------------- quiz ---------------- */
const Q = [
  { q: 'В объявлении написано «eşyalı daire». Что сдают?', o: ['Квартиру в районе Эшьялы', 'Квартиру с мебелью', 'Квартиру без мебели'], a: 1, ok: 'Да. eşya + lı = «с вещами». Хозяин вас ждёт, район не ищите.', no: 'Это не район. eşya — вещи, -lı — «с». Квартира с мебелью.' },
  { q: 'Сломался стол. Что писать хозяину?', o: ['Tablo kırık.', 'Masa kırık.', 'Sehpa kırık.'], a: 1, ok: 'Masa kırık. Хозяин приедет к столу, а не к картине.', no: 'Tablo — картина. Хозяин приедет с отвёрткой к картине. Правильно: Masa kırık.' },
  { q: 'Как сказать «наш шкаф»?', o: ['dolapımız', 'dolabımız', 'dolapmız'], a: 1, ok: 'dolabımız. p → b перед гласной.', no: 'Перед гласной p смягчается: dolap → dolabımız.' },
  { q: 'Buzdolabı дословно — это…', o: ['шкаф льда', 'холодная кухня', 'морозная полка'], a: 0, ok: 'buz — лёд, dolap — шкаф. Турки гениально ленивы.', no: 'buz — лёд, dolap — шкаф. Шкаф льда.' },
  { q: '«Ковёр под журнальным столиком»:', o: ['Halı sehpa altında.', 'Sehpa halının altında.', 'Halı sehpanın altında.'], a: 2, ok: 'Halı sehpanın altında. Что + чего + где.', no: 'Нужен хвост «чего»: sehpa → sehpanın. Halı sehpanın altında.' },
];
let qi = 0, qs = 0;
function renderQ() {
  const q = Q[qi];
  $('#qNum').textContent = `${qi + 1}/${Q.length}`;
  $('#qBar').style.width = ((qi + 1) / Q.length * 100) + '%';
  $('#qText').textContent = q.q;
  $('#qFb').textContent = ''; $('#qNext').hidden = true;
  const box = $('#qOpts'); box.innerHTML = '';
  q.o.forEach((t, i) => {
    const b = el('button', 'opt', t);
    b.onclick = () => {
      $$('.opt', box).forEach(x => (x.disabled = true));
      const right = i === q.a;
      b.classList.add(right ? 'ok' : 'no');
      if (!right) $$('.opt', box)[q.a].classList.add('ok');
      if (right) qs++;
      $('#qFb').textContent = right ? q.ok : q.no;
      const tr = q.o[q.a]; if (/[a-zışğüöç]/i.test(tr) && !/[а-я]/i.test(tr)) say(tr.replace(/\.$/, ''));
      $('#qNext').hidden = false;
      $('#qNext').textContent = qi === Q.length - 1 ? 'Результат →' : 'Дальше →';
    };
    box.appendChild(b);
  });
}
$('#qNext')?.addEventListener('click', () => {
  qi++;
  if (qi < Q.length) { renderQ(); return; }
  ['#qText', '#qOpts', '#qFb', '#qNext'].forEach(s => ($(s).hidden = true));
  const res = $('#qRes'); res.hidden = false;
  const msg = qs === 5 ? 'Квартира ваша. Хозяин доволен. Tablo цел.' : qs >= 3 ? 'Почти. Хозяин приедет один раз, а не каждую неделю.' : 'Хозяин приедет с отвёрткой. Но это лечится.';
  res.innerHTML = `<div class="score">${qs}/5</div><p class="dry" style="font-size:1.25rem">${msg}</p>
    <p>Это была <b>одна</b> тема. На платформе их 131 — и каждая уже разложена по уровням.</p>
    <a class="btn btn--buy" href="https://app.lava.top/products/2cdbb9f8-e65b-443e-8d2c-4fea4c121e41" target="_blank" rel="noopener" data-cta="quiz">ОТКРЫТЬ ОСТАЛЬНЫЕ 130 — 30 € <span>→</span></a>
    <p><button class="say" id="qAgain">Пройти ещё раз</button></p>`;
  $('#qAgain').onclick = () => { qi = qs = 0; res.hidden = true; ['#qText', '#qOpts', '#qFb'].forEach(s => ($(s).hidden = false)); renderQ(); };
  if (qs >= 3) burst(qs === 5 ? 180 : 90);
});
if ($('#quiz')) renderQ();

/* ---------------- tools (real screenshots) ---------------- */
const TOOLS = [
  { n: 'Sinema', t: 'Alterna Sinema', ic: 'Si', g1: '#2a1a00', fg: '#ffb13b', img: 'media/desk/sinema.webp', stats: [['295', 'позиций в каталоге'], ['222', 'полнометражных фильма'], ['A1–C1', '5 уровней']], why: 'Турецкое кино, разложенное по уровням. Понимаете 70% на слух — фильм ваш. Меньше половины — берёте уровень ниже. Это настройка, а не слабость.' },
  { n: 'Çizgi', t: 'Alterna Çizgi', ic: 'Çz', g1: '#1b1040', fg: '#8ab4ff', img: 'media/desk/cizgi.webp', stats: [['138', 'мультфильмов'], ['70', 'подходят с нуля']], why: 'Мультфильмы — медленная речь и короткие фразы. Самый мягкий вход для нуля. А кот Кеди подскажет, что смотреть первым.' },
  { n: 'Podcasts', t: 'Alterna Podcasts', ic: 'Pd', g1: '#3a0d00', fg: '#ff7043', img: 'media/desk/podcasts.webp', stats: [['A1–C1', 'по уровням'], ['2026', 'обновлено']], why: 'Подкасты размечены по уровню, формату и длине выпуска. Пятнадцать минут в дороге или час на пробежке — список уже собран.' },
  { n: 'Uygulama', t: 'Alterna Uygulama', ic: 'Uy', g1: '#2b0f45', fg: '#ff61f6', img: 'media/desk/uygulama.webp', stats: [['143', 'сервиса'], ['72', 'полностью бесплатных'], ['9', 'категорий']], why: 'Не зоопарк из десяти приложений, а связка: один курс, одна карточная система, один словарь, один живой человек.' },
  { n: 'Лексика', t: 'Лексика · темы', ic: 'Lx', g1: '#002b1f', fg: '#5ef2b0', img: 'media/desk/notion-lexika.webp', stats: [['131', 'блок по темам'], ['✓', '«Дом и мебель» внутри']], why: 'Еда, ресторан, больница, гостиница, дом и мебель. Открываешь тему — там не словарь, а то, что реально говорят.' },
  { n: 'Прогресс', t: 'Прогресс по темам', ic: 'Pr', g1: '#00005b', fg: '#9999ff', img: 'media/desk/notion-progress.webp', stats: [['✓', 'трекер по грамматике']], why: 'Видно, что пройдено, а что ещё висит. Незакрытая тема сама напоминает о себе — мозг не любит недоделанное.' },
  { n: 'Разборы', t: 'Интерактивный разбор', ic: 'Dr', g1: '#330000', fg: '#ff9a00', img: 'media/desk/dir.webp', stats: [['109', 'интерактивов']], why: 'Разборы аффикса -dır, чередования согласных, ikileme. Как эта страница: не читаешь, а нажимаешь.' },
  { n: 'Тексты', t: 'Eğitim Dünyası', ic: 'Tx', g1: '#001e36', fg: '#31a8ff', img: 'media/desk/egitim.webp', stats: [['5', 'режимов у текста']], why: 'Один текст — словарь, диалоги, тест и симулятор. Пять способов прожить одну страницу.' },
];
const tIcons = $('#toolIcons');
let tiTimer, tiUser = false;
function setTool(i) {
  const t = TOOLS[i];
  $$('.tbtn', tIcons).forEach((b, k) => b.classList.toggle('on', k === i));
  $('#toolTitle').textContent = t.t;
  const img = $('#toolImg'); img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
  img.src = t.img; img.alt = t.t; img.dataset.zoom = t.img;
  $('#toolStats').innerHTML = t.stats.map(([b, s]) => `<div><b>${b}</b><small>${s}</small></div>`).join('');
  $('#toolWhy').textContent = t.why;
}
if (tIcons) {
  TOOLS.forEach((t, i) => {
    const b = el('button', 'tbtn', `<span class="app" style="--g1:${t.g1};--fg:${t.fg}"><b>${t.ic}</b></span>${t.n}`);
    b.onclick = () => { tiUser = true; clearInterval(tiTimer); setTool(i); };
    tIcons.appendChild(b);
  });
  setTool(0);
  let cur = 0;
  new IntersectionObserver(([en]) => {
    clearInterval(tiTimer);
    if (en.isIntersecting && !tiUser) tiTimer = setInterval(() => { cur = (cur + 1) % TOOLS.length; setTool(cur); }, 4200);
  }, { threshold: 0.4 }).observe($('#tools'));
}

/* ---------------- videos ---------------- */
const VIDS = [
  ['apps', 'Uygulama', 'Каталог приложений: что брать на своём уровне и как собрать связку.'],
  ['builder', 'Конструктор', 'Конструктор форм: собираешь слово из аффиксов, как здесь со шкафом.'],
  ['cizgi', 'Çizgi', 'Мультфильмы по уровням с фильтрами и ассистентом.'],
  ['dialog', 'Диалоги', 'Тексты и диалоги с вкладками: словарь, тест, симулятор.'],
  ['guide', 'Гайд', 'Интерактивный гайд: теория, схема, тренажёр — на одной странице.'],
  ['ikileme', 'İkileme', 'Разбор ikileme — когда турецкий перестаёт звучать как инструкция к пылесосу.'],
  ['podcasts', 'Podcasts', 'Подкасты по уровням и «случайный подкаст», когда лень выбирать.'],
];
const vid = $('#vid'), vTabs = $('#vidTabs');
function setVid(i, play) {
  const [k, n, cap] = VIDS[i];
  $$('.vtab', vTabs).forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
  vid.poster = `media/video/${k}.jpg`;
  vid.innerHTML = `<source src="media/video/${k}.mp4" type="video/mp4">`;
  vid.load();
  $('#vidTitle').textContent = `alterna · ${n}`;
  $('#vidCap').textContent = cap;
  if (play) vid.play().catch(() => {});
}
if (vid) {
  VIDS.forEach(([k, n], i) => { const b = el('button', 'vtab', n); b.setAttribute('role', 'tab'); b.onclick = () => setVid(i, true); vTabs.appendChild(b); });
  setVid(0, false);
  new IntersectionObserver(([en]) => { if (en.isIntersecting) vid.play().catch(() => {}); else vid.pause(); }, { threshold: 0.35 }).observe(vid);
}

/* ---------------- phones ---------------- */
const PHONES = [
  ['1915', 'YouTube по уровням CEFR'], ['1917', 'Лестница A1 → C1'], ['1924', 'План: 5 видео по будням'], ['1926', 'Кабинет и цель на день'],
  ['1962', 'A1 · Фундамент: 6–10 недель'], ['1961', 'Маршрут от нуля'], ['1932', 'Çizgi в телефоне'], ['1939', 'Кеди — ассистент'],
  ['1942', 'Челлендж недели и значки'], ['1946', 'Kitap — книги по уровням'], ['1951', 'Podcasts'], ['1954', 'Случайный подкаст'], ['1956', 'Uygulama'],
];
const phones = $('#phones');
if (phones) PHONES.forEach(([f, cap]) => {
  const p = el('figure', 'phone', `<img src="media/phone/${f}.webp" alt="${cap}" loading="lazy" data-zoom="media/phone/${f}.webp" data-gal="phones" data-cap="${cap}"><span>${cap}</span>`);
  p.style.margin = '0';
  phones.appendChild(p);
});

/* ---------------- notion focus ---------------- */
const FOCUS = [
  [40.5, 'Суффиксы прилагательных: -lı, -sız, -sal. Тот самый хвост из объявления.'],
  [56, 'Сложные слова — bileşik kelimeler. buzdolabı, bulaşık makinesi, boy dolabı.'],
  [71.3, 'İkileme — удвоение: yavaş yavaş, ev ev, eşya maşya. Турецкий, который звучит по-турецки.'],
];
$$('.fchip').forEach(b => b.addEventListener('click', () => {
  $$('.fchip').forEach(x => x.classList.remove('on')); b.classList.add('on');
  const [top, note] = FOCUS[+b.dataset.f];
  $('#marker').style.top = top + '%';
  $('.focus__cursor').style.top = (top + 7) + '%';
  $('.focus__cursor').style.left = (48 + +b.dataset.f * 8) + '%';
  $('#focusNote').textContent = note;
}));
let fAuto = 0, fTimer;
const focusEl = $('#focus');
if (focusEl) new IntersectionObserver(([en]) => {
  clearInterval(fTimer);
  if (en.isIntersecting) fTimer = setInterval(() => { fAuto = (fAuto + 1) % 3; $$('.fchip')[fAuto].click(); }, 3200);
}, { threshold: 0.5 }).observe(focusEl);
$$('.fchip').forEach(b => b.addEventListener('pointerdown', () => clearInterval(fTimer)));

/* ---------------- notion wall ---------------- */
const NOTION = [
  ['home-a0', 'home', 'A0-A1-A2 Alterna', 'Главная A0–A2', 'Навигация, подборка ресурсов, таймер для занятий. Открыл — и сразу понятно, куда жать.'],
  ['tracker', 'track', 'Грамматика / Прогресс', 'Трекер по темам', 'Тема · блок · заметка · пройдено · уровень. Галочка за галочкой.'],
  ['rooms', 'lex', 'Лексика', 'Дома, кухня, спальня', 'Тема сегодняшней страницы. На платформе — шесть отдельных комнат.', 'media/desk/notion-rooms.webp'],
  ['products', 'lex', 'Слова / Продукты', 'Таблица «Продукты»', 'Русский · турецкий · транскрипция кириллицей. Читается с первого дня.'],
  ['home-b1', 'home', 'B1-B2-C1 Alterna', 'Главная B1–C1', 'Своя главная для продолжающих: мультфильмы, ютуб, приложения, фильмы.'],
  ['verbs-b1', 'gram', 'B1-B2-C1 / Грамматика', 'Глагольные формы', 'Аорист, будущее в прошедшем, -mış в нарративе, условное, желательное.'],
  ['hospital', 'lex', 'Лексика / Больница', 'У врача и в аптеке', 'Терапевт, аптека, звонок в скорую, запись по телефону. То, что нужно в первый же месяц.'],
  ['planner', 'track', 'Планирование', 'Календарь и чек-лист', 'Заметки с галочками, календарь занятий и бонус: мотивация и продуктивность.'],
  ['wordform', 'gram', 'Грамматика / Словообразование', 'Словообразование', '-lı / -sız, сложные слова, ikileme, заимствования. Всё, что было сегодня, и дальше.'],
  ['topics2', 'lex', 'Лексика / Темы', 'Ещё темы с фото', 'Университет, внешность, характер, деньги, профессии, время, влюблённость.'],
  ['tanisma', 'lex', 'Слова / Знакомство', 'Знакомство на турецком', 'Фразы таблицей: как дела, откуда вы, в какой гостинице остановились.'],
  ['cases', 'gram', 'Грамматика / Падежи', 'Падежи списком', 'Именительный, винительный, дательный, местный, исходный, родительный — каждый отдельной страницей.'],
  ['topics', 'lex', 'Лексика / Темы', 'Темы: еда → транспорт', 'Еда, ресторан, семья, больница, хобби, погода, гостиница, дом и мебель.'],
  ['syntax', 'gram', 'B1-B2-C1 / Грамматика', 'Построение предложений', 'Придаточные, косвенная речь, сравнения — для тех, кто уже говорит.'],
  ['words', 'lex', 'Слова', 'Слова по темам', 'Знакомство, люди, семья — и дальше по списку.'],
  ['morph', 'gram', 'B1-B2-C1 / Грамматика', 'Морфофонология', 'Гармония, буферные согласные, исключения. То, из-за чего dolap → dolabı.'],
];
const ROT = [-2, 1.5, -1, 2.5, -2.5, 1, -1.5, 2];
const TAPES = ['pink', 'cyan', 'green'];
const wall = $('#nWall');
if (wall) {
  NOTION.forEach(([f, cat, path, title, sub, big], i) => {
    const src = big || `media/notion/${f}.webp`;
    const fig = el('figure', 'nshot', `<span class="tapepiece tapepiece--${TAPES[i % 3]}"></span>
      <div class="nshot__bar"><i></i><i></i><i></i><span>${path}</span></div>
      <img src="${src}" alt="${title} — скриншот платформы Alterna в Notion" loading="lazy" data-zoom="${src}" data-gal="notion" data-cap="${title}. ${sub}">
      <figcaption><b>${title}</b><small>${sub}</small></figcaption>`);
    fig.dataset.cat = cat;
    fig.style.setProperty('--r', ROT[i % ROT.length] + 'deg');
    wall.appendChild(fig);
  });
  $$('#nFilter button').forEach(b => b.addEventListener('click', () => {
    $$('#nFilter button').forEach(x => x.classList.remove('on')); b.classList.add('on');
    const c = b.dataset.cat;
    $$('.nshot', wall).forEach((n, i) => {
      const show = c === 'all' || n.dataset.cat === c;
      n.classList.toggle('out', !show);
      n.classList.remove('pop');
      if (show) { n.style.animationDelay = (i * 40) + 'ms'; void n.offsetWidth; n.classList.add('pop'); }
    });
  }));
}

/* ---------------- lightbox (with gallery) ---------------- */
const lb = $('#lightbox'), lbImg = $('img', lb), lbCap = $('#lbCap'), lbNav = $('#lbNav');
let gal = [], gi = 0;
function lbShow() {
  const z = gal[gi];
  lbImg.src = z.dataset.zoom; lbImg.alt = z.alt || '';
  lbCap.textContent = z.dataset.cap || '';
}
document.addEventListener('click', e => {
  const z = e.target.closest('[data-zoom]');
  if (!z || lb.contains(z)) return;
  const g = z.dataset.gal;
  gal = g ? $$(`[data-gal="${g}"]`).filter(x => !x.closest('.out')) : [z];
  gi = Math.max(0, gal.indexOf(z));
  lbNav.hidden = gal.length < 2;
  lbShow(); lb.hidden = false;
});
const lbStep = d => { if (gal.length < 2) return; gi = (gi + d + gal.length) % gal.length; lbShow(); };
lb.addEventListener('click', e => {
  if (lbSwiped) { lbSwiped = false; return; }
  if (e.target.closest('.lb-prev')) return lbStep(-1);
  if (e.target.closest('.lb-next')) return lbStep(1);
  if (e.target === lb || e.target.closest('.lb-close')) lb.hidden = true;
});
let lbX = null, lbSwiped = false;
lb.addEventListener('pointerdown', e => { lbX = e.clientX; lbSwiped = false; });
lb.addEventListener('pointerup', e => { if (lbX != null && Math.abs(e.clientX - lbX) > 50) { lbSwiped = true; lbStep(e.clientX < lbX ? 1 : -1); } lbX = null; });
addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') lb.hidden = true;
  if (e.key === 'ArrowRight') lbStep(1);
  if (e.key === 'ArrowLeft') lbStep(-1);
});

/* ---------------- year counters ---------------- */
const cio = new IntersectionObserver(ents => ents.forEach(en => {
  if (!en.isIntersecting) return;
  const n = en.target, end = +n.textContent; cio.unobserve(n);
  if (reduced || !end) return;
  const t0 = performance.now(), dur = 1100;
  const step = t => { const k = Math.min(1, (t - t0) / dur); n.textContent = Math.round(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}), { threshold: 0.6 });
$$('.year').forEach(n => cio.observe(n));

/* ---------------- trash game ---------------- */
const trash = $('#trash');
let trashed = 0;
$$('#junk .file').forEach(f => f.addEventListener('click', () => {
  if (f.classList.contains('gone')) return;
  const a = f.getBoundingClientRect(), b = trash.getBoundingClientRect();
  f.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.2) rotate(40deg)`;
  f.classList.add('gone');
  setTimeout(() => {
    f.classList.add('hide');
    trashed++;
    trash.classList.remove('bump'); void trash.offsetWidth; trash.classList.add('bump');
    const total = $$('#junk .file').length;
    $('#trashTxt').textContent = trashed < total ? `Корзина: ${trashed}` : 'Папка пуста. Sistem var.';
    if (trashed === total) {
      trash.classList.add('full');
      $('#finalCta').classList.add('ready');
      burst(140);
    }
  }, 550);
}));

/* init */
onScroll();
})();
