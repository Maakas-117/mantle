{
const $ = (s) => document.querySelector(s);
const make = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const still = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

/* The same bands the app uses. */
const TIERS = [[9, 'Platinum', '#cfe3f2'], [7.5, 'Gold', '#e4b04a'], [6, 'Silver', '#a8b4c4'], [4, 'Bronze', '#c4703c'], [0, 'Unranked', '#7c8aa6']];
const tierOf = (n) => TIERS.find((t) => n >= t[0]);

/* ---- sparks, over the whole page ---- */
const fx = $('#fx'), fc = fx.getContext('2d');
let sparks = [], fxOn = false;
function burst(x, y, color, n = 40, power = 7) {
  if (still.matches) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, s = power * (0.25 + Math.random());
    sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - power * 0.5, r: 1.2 + Math.random() * 3, life: 1, fade: 0.012 + Math.random() * 0.02, c: Math.random() < 0.25 ? '#ffffff' : color });
  }
  if (!fxOn) { fxOn = true; requestAnimationFrame(sparkle); }
}
function sparkle() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio, 2);
  if (fx.width !== Math.round(w * d) || fx.height !== Math.round(h * d)) { fx.width = Math.round(w * d); fx.height = Math.round(h * d); }
  fc.setTransform(d, 0, 0, d, 0, 0);
  fc.clearRect(0, 0, w, h);
  sparks = sparks.filter((p) => p.life > 0 && p.y < h + 20);
  for (const p of sparks) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.16; p.vx *= 0.985; p.life -= p.fade;
    fc.globalAlpha = Math.max(p.life, 0); fc.fillStyle = p.c;
    fc.beginPath(); fc.arc(p.x, p.y, p.r, 0, 6.283); fc.fill();
  }
  fc.globalAlpha = 1;
  if (sparks.length) requestAnimationFrame(sparkle); else { fxOn = false; fc.clearRect(0, 0, w, h); }
}
const burstAt = (el, color, n, power) => { const r = el.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, color, n, power); };

/* ---- the shelf ---- */
const SHELF = [
  ['salt', 'Salt Harbour', 8, 'I would have paid just to sail around in it.'],
  ['lantern', 'The Last Lantern', 9.5, 'Finished it at 3am and sat there for a while.'],
  ['choir', 'Iron Choir', 5, 'Took the platinum. Would not do it again.'],
  ['kite', 'Kite Season', 7, 'Small, kind, and exactly long enough.'],
  ['orbit', 'Ninth Orbit', 9, 'Never finished it. Still think about it.'],
];
const cases = $('#cases'), verdict = $('#verdict');
for (const [art, title, score, line] of SHELF) {
  const [, tier, color] = tierOf(score);
  const b = make('button', null, 'case');
  b.style.setProperty('--m', color);
  b.setAttribute('aria-label', `${title}, rated ${score}, ${tier}`);
  b.setAttribute('aria-pressed', 'false');
  b.innerHTML = `<svg aria-hidden="true"><use href="#g-${art}"/></svg><i></i><b class="num">${score.toFixed(1)}</b>`;
  b.onclick = () => {
    for (const c of cases.children) c.setAttribute('aria-pressed', String(c === b));
    verdict.textContent = `${title}: “${line}”`;
    burstAt(b, color, 34, 6);
  };
  cases.append(b);
}

/* Fairy lights, on the same dates the app puts its own up. */
const now = new Date();
if ((now.getMonth() === 11 && now.getDate() >= 20) || (now.getMonth() === 0 && now.getDate() === 1)) {
  root.classList.add('season');
  let d = 'M0 4', dots = '';
  for (let i = 0; i < 8; i++) {
    const x = i * 125;
    d += ` Q${x + 62} 46 ${x + 125} 4`;
    [[31, 20], [62, 26], [94, 20]].forEach(([dx, y], j) => { dots += `<circle cx="${x + dx}" cy="${y + 4}" r="5" fill="${['#e4b04a', '#e8584f', '#5cd6a0', '#7fb2ff'][(i * 3 + j) % 4]}"/>`; });
  }
  $('#lights').innerHTML = `<path d="${d}" fill="none" stroke="#1d3a2a" stroke-width="3"/>${dots}`;
}

/* ---- the fire ---- */
{
  const mouth = $('#fire'), cv = mouth.querySelector('canvas'), c = cv.getContext('2d');
  const blob = (inner, outer) => {
    const s = document.createElement('canvas'); s.width = s.height = 64;
    const x = s.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, inner); g.addColorStop(1, outer); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return s;
  };
  const hot = blob('rgba(255,206,110,.34)', 'rgba(255,150,40,0)'), mid = blob('rgba(255,122,34,.42)', 'rgba(230,60,10,0)'), low = blob('rgba(210,44,16,.5)', 'rgba(120,10,0,0)');
  let w = 0, h = 0, flames = [], embers = [], heat = 0, seen = false, running = false;
  const size = () => { const d = Math.min(devicePixelRatio, 1.5); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); if (still.matches) paintStill(); };
  const spawn = () => { const u = (Math.random() + Math.random() + Math.random()) / 3 - 0.5; flames.push({ x: w / 2 + u * Math.min(w * 0.95, 420), y: h - 22 + Math.random() * 10, s: 26 + Math.random() * 34, v: 1.1 + Math.random() * 1.7, t: 0, k: Math.random() * 6, m: 1 - Math.abs(u) * 1.5 }); };
  const step = () => {
    const rate = 3 + heat * 5;
    for (let i = 0; i < rate; i++) spawn();
    if (Math.random() < 0.12 + heat * 0.6) embers.push({ x: w / 2 + (Math.random() - 0.5) * w * 0.5, y: h - 50, vx: (Math.random() - 0.5) * 1.4, vy: -1.4 - Math.random() * 2.2, t: 1 });
    heat *= 0.985;
    c.clearRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    flames = flames.filter((f) => f.t < 1);
    for (const f of flames) {
      f.t += 0.017 / (0.55 + f.m * (0.75 + heat * 0.5)); f.y -= f.v * (1 + heat * 0.7); f.x += Math.sin(f.k + f.t * 7) * 0.7 + (w / 2 - f.x) * 0.006;
      const s = f.s * (1 - f.t * 0.75) * 1.7;
      c.globalAlpha = Math.max(0, Math.min(1, f.t * 6) * (1 - f.t));
      c.drawImage(f.t < 0.28 ? hot : f.t < 0.62 ? mid : low, f.x - s / 2, f.y - s * 0.75, s, s * 1.5);
    }
    embers = embers.filter((e) => e.t > 0 && e.y > -5);
    c.fillStyle = '#ffc061';
    for (const e of embers) { e.x += e.vx + Math.sin(e.y / 14) * 0.5; e.y += e.vy; e.t -= 0.008; c.globalAlpha = Math.max(e.t, 0); c.fillRect(e.x, e.y, 2.4, 2.4); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  };
  /* Without motion there is still a fire: the same one, a few seconds in, held. */
  const paintStill = () => { flames = []; embers = []; for (let i = 0; i < 90; i++) step(); };
  let last = 0;
  const loop = (t) => {
    if (!seen || document.hidden || still.matches) { running = false; return; }
    if (t - last > 15) { last = t; step(); $('.hero').style.setProperty('--heat', heat.toFixed(2)); }
    requestAnimationFrame(loop);
  };
  const go = () => { if (!running && seen && !still.matches) { running = true; requestAnimationFrame(loop); } };
  mouth.onclick = () => { heat = Math.min(heat + 0.8, 1.8); const r = mouth.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height * 0.6, '#ff9a3c', 60, 9); mouth.querySelector('em').textContent = heat > 1.4 ? 'Careful, the games are up there' : ''; };
  const fireSize = new ResizeObserver(size); fireSize.observe(cv);
  const fireSeen = new IntersectionObserver((e) => { seen = e[0].isIntersecting; go(); }); fireSeen.observe(cv);
  document.addEventListener('visibilitychange', go);
}

/* ---- casting a card ---- */
const PLAYED = [
  { art: 'choir', title: 'Iron Choir', mine: 5, sony: 100, plat: true },
  { art: 'orbit', title: 'Ninth Orbit', mine: 9, sony: 22, plat: false },
  { art: 'lantern', title: 'The Last Lantern', mine: 9.5, sony: 100, plat: true },
];
const dial = $('#dial'), metal = $('#metal');
let playing = PLAYED[0], cast = '';
/* The three things the app itself calls out, on the app's own thresholds. */
function gapLine(score, g) {
  if (g.plat && score < 6) return ['Earned, not enjoyed.', 'You did everything the game asked and would not send a friend to it.'];
  if (score >= 8.5 && g.sony < 40) return ['Loved, unfinished.', 'One of your favourites, and you drifted away before the end.'];
  if (g.plat && score >= 8.5) return ['Fair trade.', 'High on both. These are rare.'];
  return ['No argument here.', 'Drag further either way and see when the two grades fall out.'];
}
function rate(user) {
  const n = +dial.value, [, name, color] = tierOf(n);
  for (const e of [metal, dial, $('#mine')]) e.style.setProperty('--m', color);
  dial.style.setProperty('--p', `${n * 10}%`);
  metal.style.setProperty('--a', n * 36);
  dial.setAttribute('aria-valuetext', `${n} out of 10, ${name}`);
  $('#score').textContent = n.toFixed(1);
  $('#tier').textContent = $('#castTier').textContent = name;
  const [head, rest] = gapLine(n, playing);
  $('#gap').replaceChildren(make('b', head), ` ${rest}`);
  if (user && cast !== name) { metal.classList.remove('pour'); void metal.offsetWidth; metal.classList.add('pour'); burstAt(metal, color, 50, 8); }
  cast = name;
}
function choose(g) {
  playing = g;
  $('#castArt').setAttribute('href', `#g-${g.art}`);
  $('#castTitle').textContent = g.title;
  $('#sony').textContent = g.sony;
  $('#plat').textContent = g.plat ? 'Platinum trophy earned' : 'No platinum trophy';
  dial.value = g.mine;
  [...$('#picks').children].forEach((b, i) => b.setAttribute('aria-pressed', String(PLAYED[i] === g)));
  rate(false);
}
for (const g of PLAYED) { const b = make('button', g.title); b.onclick = () => choose(g); $('#picks').append(b); }
dial.oninput = () => rate(true);
choose(PLAYED[0]);
$('#stage').onpointermove = (e) => {
  if (still.matches) return;
  const r = metal.getBoundingClientRect();
  metal.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 26}deg`);
  metal.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 20}deg`);
};
$('#stage').onpointerleave = () => { metal.style.setProperty('--ry', '0deg'); metal.style.setProperty('--rx', '0deg'); };

/* ---- the app's screens ---- */
const SCREENS = [
  ['home', 'Home', 'What you are in the middle of', 'Home opens on the games in rotation and changes with what you have been playing.', ['Your current games, with hours and progress', 'Pre-orders counting down to release', 'Old favourites worth going back to']],
  ['library', 'Library', 'A shelf you can actually search', 'Every game you own, used to own, or played at a friend’s house, on any platform.', ['Filter by platform, genre, mood, status or metal', 'Replays kept as separate playthroughs', 'Collections that build themselves from a series']],
  ['you', 'You', 'Stats that tell you something', 'Your ratings, your genres and your habits, worked out on the phone from your own records.', ['Which studios and genres you really rate', 'This-or-that duels that rank your favourites', 'A recap of your year, ready to share']],
  ['luna', 'Luna', 'Ask your library a question', 'Luna is a built-in assistant that answers from your records. It is not a chatbot and sends nothing to an AI service.', ['“What should I play next?”', '“How many games did I finish in 2024?”', '“When will I clear my backlog?”']],
];
const tabs = $('#tabs'), panel = $('#panel'), shots = $('#shots');
function screen(i, focus) {
  const [, , head, body, points] = SCREENS[i];
  const ul = make('ul'); ul.append(...points.map((p) => make('li', p)));
  panel.replaceChildren(make('h3', head), make('p', body, 'mute'), ul);
  panel.setAttribute('aria-labelledby', tabs.children[i].id);
  [...tabs.children].forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
  [...shots.children].forEach((s, j) => { s.classList.toggle('on', i === j); s.setAttribute('aria-hidden', String(i !== j)); });
  if (focus) tabs.children[i].focus();
}
SCREENS.forEach(([id, name], i) => {
  const t = make('button', name); t.id = `tab-${id}`; t.setAttribute('role', 'tab'); t.setAttribute('aria-controls', 'panel');
  t.onclick = () => screen(i);
  t.onkeydown = (e) => { const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (by) screen((i + by + SCREENS.length) % SCREENS.length, true); };
  tabs.append(t);
  const img = make('img'); img.src = `shots/${id}.webp`; img.alt = `Mantle's ${name} screen`; img.width = 412; img.height = 892; if (i) img.loading = 'lazy';
  shots.append(img);
});
screen(0);

/* ---- the backlog ---- */
const pile = $('#pile'), SPINES = ['#cfe3f2', '#e4b04a', '#a8b4c4', '#c4703c', '#7c8aa6', '#3f9c8f', '#e4573d'];
function backlog() {
  const [n, each, month] = ['b1', 'b2', 'b3'].map((id, i) => {
    const e = $(`#${id}`); e.style.setProperty('--p', `${((e.value - e.min) / (e.max - e.min)) * 100}%`);
    $(`#o${i + 1}`).textContent = e.value; return +e.value;
  });
  const done = new Date(); done.setDate(1); done.setMonth(done.getMonth() + Math.ceil((n * each) / month));
  $('#when').textContent = done.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  while (pile.children.length > n) pile.lastChild.remove();
  for (let i = pile.children.length; i < n; i++) {
    const s = make('i'); s.style.setProperty('--c', SPINES[(i * 5 + (i % 3)) % 7]); s.style.setProperty('--x', `${((i * 37) % 11) - 5}px`); pile.append(s);
  }
}
for (const id of ['b1', 'b2', 'b3']) $(`#${id}`).oninput = backlog;
backlog();

/* ---- the rest of it ---- */
const icon = (d) => `<svg viewBox="0 0 52 52" aria-hidden="true">${d}</svg>`;
$('#more').innerHTML = [
  ['PlayStation sync', 'Hours, trophies and progress arrive by themselves. You see what changed, and your own notes are left alone.', '<path d="M12 27l10 10 19-22" fill="none" stroke="#5cd6a0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'],
  ['Trophy cabinet', 'Which ones, how rare, and the hours of the day you tend to earn them.', '<path d="M15 8h22v13a11 11 0 0 1-22 0z" fill="#e4b04a"/><path d="M15 12H7q0 12 10 13M37 12h8q0 12-10 13" fill="none" stroke="#c4703c" stroke-width="4"/><path d="M23 31h6v8h8v6H15v-6h8z" fill="#c4703c"/>'],
  ['Share cards', 'A finished game becomes a picture worth posting. Platinums get a metal frame of their own.', '<rect x="12" y="6" width="28" height="40" rx="5" fill="#cfe3f2"/><rect x="16" y="10" width="20" height="24" rx="2" fill="#2b3a7a"/><path d="M16 39h13" stroke="#5d7488" stroke-width="3"/>'],
  ['Discover and deals', 'New games picked from what you have rated highly. Add your own free price key to follow deals too.', '<path d="M27 6h17v17L24 43 7 26z" fill="#e4573d"/><circle cx="37" cy="13" r="3.5" fill="#080a10"/>'],
  ['Countdowns', 'A pre-order counts down in your notifications, and the day it lands gets a proper welcome.', '<circle cx="26" cy="28" r="18" fill="#3f9c8f"/><path d="M26 17v11l8 5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M20 5h12" stroke="#a8b4c4" stroke-width="5" stroke-linecap="round"/>'],
  ['Hidden things', 'Little games, seasonal surprises and keepsakes. Nobody will tell you where they are.', '<path d="M8 24h36v20H8z" fill="#8a5237"/><path d="M8 24q0-14 18-14t18 14z" fill="#c4703c"/><path d="M22 20h8v11h-8z" fill="#e4b04a"/>'],
].map(([t, b, d]) => `<article>${icon(d)}<h3>${t}</h3><p class="mute">${b}</p></article>`).join('');

/* ---- the version, read from what was really published ---- */
const mb = (f) => `${Math.round(f.size / 1e6)} MB`;
const day = (iso) => { const d = new Date(`${iso}T12:00:00`); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
fetch('version.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : Promise.reject())).then((v) => {
  const main = v.files['arm64-v8a'], old = v.files['armeabi-v7a'], [latest, ...past] = v.releases;
  $('#heroInfo').textContent = `, ${mb(main)}`;
  $('#size1').textContent = `(${mb(main)})`;
  $('#size2').textContent = `(${mb(old)})`;
  $('#facts').prepend(`Version ${v.version}${latest.date ? `, ${day(latest.date)}` : ''}. `);
  $('#newTitle').textContent = `What's new: ${latest.name}`;
  $('#newItems').replaceChildren(...latest.items.map((i) => make('li', i)));
  $('#sha').textContent = main.sha256;
  $('#history').prepend(...past.slice(0, 12).map((r) => {
    const box = make('div'), ul = make('ul'); ul.append(...r.items.map((i) => make('li', i)));
    box.append(make('b', r.name), make('div', [r.version, day(r.date)].filter(Boolean).join(', '), 'mute'), ul); return box;
  }));
}).catch(() => { /* The links still point at the newest version without this. */ });

let hush;
const toast = (m) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(hush); hush = setTimeout(() => t.classList.remove('on'), 6000); };
for (const a of document.querySelectorAll('[data-dl]')) a.addEventListener('click', () => {
  burstAt(a, '#e4b04a', 90, 11);
  toast(/Android/i.test(navigator.userAgent) ? 'Downloading. Open the file when it is done.' : 'Downloading. This file installs on an Android phone.');
});

/* Seven taps, as in the app. */
let taps = 0;
$('#secret').onclick = (e) => {
  burstAt(e.currentTarget, '#cfe3f2', 8 + taps * 4, 4 + taps);
  if (++taps < 7) return;
  taps = 0;
  toast('Platinum. You found the one on this page.');
  for (let i = 0; i < 9; i++) setTimeout(() => burst(Math.random() * innerWidth, Math.random() * innerHeight * 0.6, i % 2 ? '#cfe3f2' : '#e4b04a', 70, 11), i * 170);
};
}
