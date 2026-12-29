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

/* ---- real games, sample scores ---- */
const G = {
  outerwilds: ['Outer Wilds', 9.8, 'You can only play it for the first time once.'],
  disco: ['Disco Elysium', 9.6, 'I failed at everything and it was wonderful.'],
  bg3: ["Baldur's Gate 3", 9.4, 'Sixty hours in and still in act two. No regrets.'],
  witcher3: ['The Witcher 3', 9.3, 'Came for the monsters, stayed for the side quests.'],
  stardew: ['Stardew Valley', 8.5, 'One more day, two hundred hours later.'],
  firewatch: ['Firewatch', 7.9, 'Short, lonely and lovely.'],
  'ac-odyssey': ["Assassin's Creed Odyssey", 5.5, 'Gorgeous, and about sixty hours too long.'],
  ghost: ['Ghost of Tsushima', 9], rdr2: ['Red Dead Redemption 2', 9.5], cyberpunk: ['Cyberpunk 2077', 8],
  eldenring: ['Elden Ring', 9.2], hades: ['Hades', 9.1], celeste: ['Celeste', 9], bloodborne: ['Bloodborne', 9.3],
  portal2: ['Portal 2', 9.2], halo3: ['Halo 3', 8.6], 'ps2-gow': ['God of War II', 8.8], skyrim: ['Skyrim', 8],
  darksouls: ['Dark Souls', 9.4], lastofus: ['The Last of Us', 9.5], journey: ['Journey', 8.7], gtav: ['Grand Theft Auto V', 8.1],
  uncharted4: ['Uncharted 4', 8.5], titanfall2: ['Titanfall 2', 8.8], 'mario-odyssey': ['Super Mario Odyssey', 8.7], sekiro: ['Sekiro', 9.1],
  inside: ['Inside', 8.9], deathstranding: ['Death Stranding', 7.6], subnautica: ['Subnautica', 8.4], doom: ['DOOM Eternal', 8.3],
  persona5: ['Persona 5 Royal', 8.9], control: ['Control', 8.4], horizon: ['Horizon Forbidden West', 8.2], spiderman2: ["Marvel's Spider-Man 2", 8.7],
};
const cover = (id, lazy = true) => { const i = make('img'); i.src = `art/${id}.webp`; i.alt = ''; i.decoding = 'async'; i.width = 336; i.height = 480; if (lazy) i.loading = 'lazy'; i.draggable = false; return i; };
const metalOf = (id) => tierOf(G[id][1])[2];

/* ---- the shelf ---- */
const cases = $('#cases'), verdict = $('#verdict');
for (const id of ['firewatch', 'outerwilds', 'disco', 'stardew', 'bg3', 'witcher3', 'ac-odyssey']) {
  const [title, score, line] = G[id], [, tier, color] = tierOf(score);
  const b = make('button', null, 'case'), box = make('span'), n = make('b', score.toFixed(1), 'num');
  b.dataset.id = id; b.style.setProperty('--m', color);
  b.setAttribute('aria-label', `${title}, rated ${score}, ${tier}`);
  b.setAttribute('aria-pressed', 'false');
  box.append(cover(id, false), make('i'), n); b.append(box);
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
const PLAYED = [['ac-odyssey', 5.5, 100, true], ['rdr2', 9.5, 31, false], ['ghost', 9, 100, true], ['eldenring', 9.2, 47, false], ['cyberpunk', 7, 62, false]]
  .map(([art, mine, sony, plat]) => ({ art, title: G[art][0], mine, sony, plat }));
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
  $('#castArt').src = `art/${g.art}.webp`;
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

/* ---- this or that: the app's own Elo, from a standing start ---- */
{
  const pool = ['eldenring', 'witcher3', 'hades', 'rdr2', 'celeste', 'disco', 'portal2', 'bloodborne'];
  const ROUNDS = 8, pair = $('#pair'), table = $('#table'), say = $('#duelSay');
  let elo, met, seen, round, rows = {};
  const pick = () => {
    const all = pool.flatMap((a, i) => pool.slice(i + 1).map((b) => [a, b])).filter(([a, b]) => !met.has(a + b));
    const cost = ([a, b]) => (seen[a] + seen[b]) * 100 + Math.abs(elo[a] - elo[b]) + Math.random() * 40;
    return all.map((p) => [cost(p), p]).sort((x, y) => x[0] - y[0])[0][1];
  };
  const rank = () => {
    const order = [...pool].sort((a, b) => elo[b] - elo[a]);
    order.forEach((id, i) => { const r = rows[id]; r.style.setProperty('--y', i); r.classList.toggle('out', i > 4 || !seen[id]); r.setAttribute('aria-hidden', String(i > 4 || !seen[id])); r.style.setProperty('--w', `${Math.max(8, Math.min(100, (elo[id] - 1120) / 1.8))}%`); r.firstChild.textContent = i + 1; });
    return order;
  };
  const deal = () => {
    const [a, b] = pick(); met.add(a + b); met.add(b + a);
    const settle = (score) => {
      const e = 1 / (1 + 10 ** ((elo[b] - elo[a]) / 400)), d = 48 * (score - e);
      elo[a] += d; elo[b] -= d; seen[a]++; seen[b]++; round++;
      const order = rank();
      if (round < ROUNDS) { deal(); say.textContent = `Pick ${round + 1} of ${ROUNDS}.`; return; }
      say.textContent = `${G[order[0]][0]} takes it. In the app this runs across your whole library, and your own scores are never changed.`;
      const again = make('button', 'Go again', 'btn'); again.onclick = start;
      const win = make('div', null, 'won'); win.append(cover(order[0], false)); pair.replaceChildren(win, again); again.focus({ preventScroll: true });
      if (win.getBoundingClientRect().top < innerHeight) burstAt(win, '#cfe3f2', 90, 11);
    };
    const side = (id, score) => {
      const x = make('button', null, 'pickme'); x.append(cover(id, false), make('span', G[id][0]));
      x.onclick = () => { burstAt(x, metalOf(id), 26, 6); settle(score); pair.querySelector('button')?.focus({ preventScroll: true }); }; return x;
    };
    const draw = make('button', 'Too close to call', 'btn quiet'); draw.onclick = () => settle(0.5);
    pair.replaceChildren(side(a, 1), side(b, 0), draw);
  };
  const start = () => {
    elo = Object.fromEntries(pool.map((p) => [p, 1200])); seen = Object.fromEntries(pool.map((p) => [p, 0])); met = new Set(); round = 0;
    rank(); deal();
  };
  for (const id of pool) { const r = make('li'), n = make('b', '', 'num'), t = make('span', G[id][0]); r.append(n, cover(id), t, make('i')); rows[id] = r; table.append(r); }
  start();
}

/* ---- the long line of everything ---- */
const YEARS = [
  [2008, [['ps2-gow', '2008'], ['halo3', 'June']]],
  [2013, [['skyrim', 'April'], ['darksouls', 'June'], ['lastofus', 'July'], ['journey', 'August']]],
  [2015, [['gtav', 'April']]],
  [2016, [['bloodborne', 'May'], ['uncharted4', 'June'], ['portal2', 'July']]],
  [2018, [['titanfall2', 'February'], ['mario-odyssey', 'August']]],
  [2020, [['rdr2', 'January'], ['sekiro', 'March'], ['inside', 'May'], ['deathstranding', 'August'], ['celeste', 'September'], ['subnautica', 'December']]],
  [2021, [['doom', 'February'], ['hades', 'May'], ['persona5', 'July'], ['disco', 'October']]],
  [2022, [['control', 'February'], ['horizon', 'June']]],
  [2023, [['outerwilds', 'June'], ['spiderman2', 'November']]],
  [2024, [['ghost', 'March']]],
];
for (const [y, games] of YEARS) {
  const box = make('div', null, 'yr'), row = make('div');
  box.append(make('h3', y));
  for (const [id, when] of games) {
    const f = make('figure'), c = make('figcaption'); f.style.setProperty('--m', metalOf(id));
    c.append(make('b', G[id][0]), make('span', `${G[id][1].toFixed(1)}, ${when}`)); f.append(cover(id), c); row.append(f);
  }
  box.append(row); $('#track').append(box);
}

/* ---- the year, as a hand of cards ---- */
const WRAPPED = ['Your year in gaming, 2020', 'You played 8 games and saw 6 of them through', 'At least 166 hours', 'Your top five', 'The game your year points at', 'The genre you played most'];
WRAPPED.forEach((alt, i) => { const m = make('img'); m.src = `shots/wrapped${i}.webp`; m.alt = alt; m.width = 618; m.height = 1338; m.loading = 'lazy'; m.decoding = 'async'; m.style.setProperty('--i', i - 2.5); $('#hand').append(m); });

/* ---- the backlog ---- */
const pile = $('#pile'), SPINES = 24;
function backlog() {
  const [n, each, month] = ['b1', 'b2', 'b3'].map((id, i) => {
    const e = $(`#${id}`); e.style.setProperty('--p', `${((e.value - e.min) / (e.max - e.min)) * 100}%`);
    $(`#o${i + 1}`).textContent = e.value; return +e.value;
  });
  const done = new Date(); done.setDate(1); done.setMonth(done.getMonth() + Math.ceil((n * each) / month));
  $('#when').textContent = done.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  while (pile.children.length > n) pile.lastChild.remove();
  for (let i = pile.children.length; i < n; i++) {
    const s = make('i'); s.style.setProperty('--s', i % SPINES); s.style.setProperty('--x', `${((i * 37) % 11) - 5}px`); pile.append(s);
  }
}
for (const id of ['b1', 'b2', 'b3']) $(`#${id}`).oninput = backlog;
backlog();

/* ---- the rest of it ---- */
$('#peeks').innerHTML = [
  ['share', 'Share cards', 'A finished game becomes a picture worth posting. Platinums get a metal frame of their own.', 34],
  ['cabinet', 'Trophy cabinet', 'Every trophy you hold, by kind, and which games are carrying them.', 0],
  ['next', 'What should I play?', 'Say what sort of evening it is. The answer comes from your own shelf, with reasons.', 4],
  ['history', 'Your gaming history', 'Every start, finish, pause and replay, as a diary you never had to write.', 14],
  ['debt', 'Backlog debt', 'Hours owed on every game you have not finished, and where each estimate came from.', 30],
  ['year', 'Year in Gaming', 'What you played, what it said about you, and how it compares with the year before.', 8],
].map(([id, t, b, y]) => `<a href="screens.html#${id}"><div><img src="shots/${id}.webp" alt="" width="618" height="1338" loading="lazy" style="--y:${y}"></div><h3>${t}</h3><p class="mute">${b}</p></a>`).join('');
const icon = (d) => `<svg viewBox="0 0 52 52" aria-hidden="true">${d}</svg>`;
$('#more').innerHTML = [
  ['PlayStation sync', 'Hours, trophies and progress arrive by themselves. You see what changed, and your own notes are left alone.', '<path d="M12 27l10 10 19-22" fill="none" stroke="#5cd6a0" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>'],
  ['Discover and deals', 'New games picked from what you have rated highly. Add your own free price key to follow deals too.', '<path d="M27 6h17v17L24 43 7 26z" fill="#e4573d"/><circle cx="37" cy="13" r="3.5" fill="#080a10"/>'],
  ['Countdowns', 'A pre-order counts down in your notifications, and the day it lands gets a proper welcome.', '<circle cx="26" cy="28" r="18" fill="#3f9c8f"/><path d="M26 17v11l8 5" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M20 5h12" stroke="#a8b4c4" stroke-width="5" stroke-linecap="round"/>'],
  ['Hidden things', 'Little games, seasonal surprises and keepsakes. Nobody will tell you where they are.', '<path d="M8 24h36v20H8z" fill="#8a5237"/><path d="M8 24q0-14 18-14t18 14z" fill="#c4703c"/><path d="M22 20h8v11h-8z" fill="#e4b04a"/>'],
].map(([t, b, d]) => `<article>${icon(d)}<h3>${t}</h3><p class="mute">${b}</p></article>`).join('');

/* ---- scrolling moves things ----
   Every scene is a tall section with one screen pinned inside it. The page
   reads how far through each one is and places things from that, so scrolling
   back plays it backwards. With reduced motion none of this runs, and the
   sections are ordinary ones with ordinary pictures. */
if (root.classList.contains('go')) {
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n)), mix = (a, b, k) => a + (b - a) * k;
  const span = (t, a, b) => clamp((t - a) / (b - a)), ease = (k) => k * k * (3 - 2 * k), out = (k) => 1 - (1 - k) ** 3;
  const T0 = 1.15, LEN = 1.15;
  const story = $('.story'), pin = story.querySelector('.pin'), device = $('#device'), glass = $('#glass');
  const say = $('.say'), room = $('.room'), chaps = [...document.querySelectorAll('.chap')];

  /* Each with how much of its length is worth scrolling through here. */
  const SCREENS = [['library', 1], ['game', .3], ['duel', 1], ['luna', 0], ['you', .8]], NAVS = ['library', 'you'];
  const pic = (src) => { const i = make('img'); i.src = src; i.alt = ''; i.decoding = 'async'; return i; };
  const scr = SCREENS.map(([id]) => {
    const d = make('div', null, 'scr');
    if (id === 'luna') { d.append(pic('shots/luna.webp'), pic('shots/luna-answer.webp')); d.lastChild.className = 'reply'; } else d.append(pic(`shots/${id}-tall.webp`));
    if (NAVS.includes(id)) { const n = pic(`shots/nav-${id}.webp`); n.className = 'bar'; d.append(n); }
    glass.append(d); return d;
  });
  /* Where the first four covers sit on the Library screen, in its own pixels. */
  const SLOT = { outerwilds: [218, 842], disco: [606, 842], bg3: [218, 1386], witcher3: [606, 1386] };
  const slots = Object.values(SLOT).map(([x, y]) => { const s = make('i'); s.style.cssText = `left:${(x - 182) / 8.24}%;top:${(y - 260) / 17.84}%`; scr[0].insertBefore(s, scr[0].lastChild); return s; });

  const glows = ['outerwilds', 'ghost', 'celeste', 'eldenring', 'journey'].map((id) => { const g = pic(`art/glow-${id}.webp`); $('#glow').append(g); return g; });
  const DRIFT = [['doom', 4, .9, -9, 0], ['persona5', 82, 1.15, 8, .1], ['cyberpunk', 22, .7, 6, .25], ['horizon', 66, .75, -7, .32], ['sekiro', -3, 1.2, 10, .5], ['journey', 90, .85, -12, .55], ['celeste', 12, .8, -5, .75], ['control', 74, 1.05, 11, .8], ['gtav', 35, .6, 4, .45], ['subnautica', 55, .62, -6, .6]];
  const drift = DRIFT.map(([id, x, k, r, d]) => { const i = cover(id, false); $('#drift').append(i); return { i, x, k, r, d }; });

  const flyers = [...cases.children].map((el, i) => ({ el, id: el.dataset.id, i }));
  let vw, vh, pw, ph, gw, gh, talls, wide, base;
  const measure = () => {
    vw = root.clientWidth; vh = pin.clientHeight; pw = device.offsetWidth; ph = device.offsetHeight; gw = glass.clientWidth; gh = glass.clientHeight;
    wide = vw > 860; base = wide ? 26 : (vh - ph) / 2 - 16;
    talls = scr.map((d, i) => Math.max(0, d.firstChild.offsetHeight - gh) * SCREENS[i][1]);
    for (const f of flyers) {
      let x = 0, y = 0, e = f.el; while (e && e !== pin) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      f.w = f.el.offsetWidth; f.x = x + f.w / 2; f.y = y + f.el.offsetHeight / 2; f.shown = f.w > 0;
    }
  };

  const side = (i) => (wide ? (i % 2 ? -1 : 1) : 0);
  const draw = (t) => {
    /* The room sinks away while the phone comes up through it. */
    const go = ease(span(t, .08, .95)), up = out(span(t, .16, .98));
    say.style.transform = `translateY(${-go * vh * .5}px)`; say.style.opacity = 1 - span(t, .12, .5); say.style.visibility = t > .55 ? 'hidden' : '';
    verdict.style.opacity = 1 - span(t, .04, .2);
    room.style.transform = `translateY(${go * vh * .95}px)`; room.style.visibility = go > .99 ? 'hidden' : '';

    const c = clamp((t - T0) / LEN, 0, scr.length - .001), at = Math.floor(c);
    let x = 0, turn = 0;
    if (wide) {
      const settle = ease(span(t, .98, T0 + .22));
      let s = side(0);
      for (let i = 1; i < scr.length; i++) s = mix(s, side(i), ease(span(c, i - .14, i + .14)));
      x = s * settle * Math.min(vw * .2, 300); turn = -s * settle * 13;
    }
    const y = base + (1 - up) * vh * 1.05, tip = (1 - up) * 38;
    device.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) perspective(1400px) rotateX(${tip}deg) rotateY(${turn}deg)`;
    device.style.visibility = up > 0 ? 'visible' : 'hidden';

    /* Covers leave the shelf one after another. Four of them have a place to
       go on the Library screen; the others come past you on the way. */
    const s = gw / 824, landed = t >= 1.02;
    for (const f of flyers) {
      if (!f.shown) continue;
      const slot = SLOT[f.id], late = f.i * .03, k = ease(span(t, .1 + late, .8 + late));
      if (k === 0) { f.el.style.transform = ''; f.el.style.visibility = ''; f.el.style.zIndex = ''; continue; }
      const arc = Math.sin(Math.PI * k);
      if (slot) {
        const tx = vw / 2 + x + (slot[0] - 412) * s, ty = vh / 2 + y + (slot[1] - 892) * s;
        f.el.style.transform = `translate3d(${(tx - f.x) * k + arc * (f.x - vw / 2) * .5}px,${(ty - f.y) * k - arc * vh * .16}px,0) rotate(${arc * (f.i - 3) * 9}deg) scale(${mix(1, 364 * s / f.w, k) + arc * .35})`;
        f.el.style.visibility = landed ? 'hidden' : '';
      } else {
        const dir = f.x < vw / 2 - 20 ? -1 : f.x > vw / 2 + 20 ? 1 : .35;
        f.el.style.transform = `translate3d(${dir * k * vw * .55}px,${-k * vh * 1.25}px,0) rotate(${dir * k * 34}deg) scale(${1 + k * 1.7})`;
        f.el.style.zIndex = 9; f.el.style.visibility = k > .99 ? 'hidden' : '';
      }
    }
    for (const e of slots) e.style.visibility = landed ? 'hidden' : '';
    for (const d of drift) {
      const k = (t - .12 - d.d * .3) / .95 * d.k;
      d.i.style.visibility = k > 0 && k < 1.25 ? 'visible' : 'hidden';
      if (k > 0 && k < 1.25) d.i.style.transform = `translate3d(${d.x * vw / 100}px,${mix(vh * 1.1, -vh * .75, k)}px,0) rotate(${d.r * (1.4 - k)}deg) scale(${d.k})`;
    }

    scr.forEach((d, i) => {
      const come = i ? ease(span(c, i - .1, i + .1)) : 1, gone = i < scr.length - 1 ? ease(span(c, i + .9, i + 1.1)) : 0, u = c - i;
      d.style.visibility = come > 0 && gone < 1 ? '' : 'hidden';
      d.style.transform = `translate3d(0,${(1 - come) * 100 - gone * 22}%,0)`;
      d.firstChild.style.transform = `translate3d(0,${-talls[i] * ease(span(u, .24, .86))}px,0)`;
      if (d.lastChild.className === 'reply') { const r = ease(span(u, .32, .48)); d.lastChild.style.opacity = r; }
      const on = span(t, T0 + i * LEN + .04, T0 + i * LEN + .2) * (i === scr.length - 1 ? 1 : 1 - span(t, T0 + (i + .88) * LEN, T0 + (i + .99) * LEN));
      const e = chaps[i]; e.style.opacity = on; e.style.visibility = on > 0 ? 'visible' : 'hidden';
      e.style.setProperty('--dy', `${(u < .5 ? 1 : -1) * (1 - on) * 46}px`);
      glows[i].style.opacity = i === 0 ? span(t, .5, 1.1) : ease(span(c, i - .18, i + .18));
    });
    pin.dataset.at = t < T0 ? '' : at;
  };

  /* ---- the other scenes ---- */
  const gaps = $('.gaps'), panels = [...gaps.children].map((p) => ({ img: p.querySelector('img'), nums: [...p.querySelectorAll('dd')], was: -1 }));
  const drawGaps = (r) => panels.forEach((p, i) => {
    const u = clamp(1 - (r.top + i * vh) / vh, 0, 2), k = out(span(u, .35, .95));
    p.img.style.transform = `translate3d(0,${(1 - Math.min(u, 1)) * -12}%,0) scale(${1.22 - Math.min(u, 2) * .1})`;
    if (k === p.was) return; p.was = k;
    for (const d of p.nums) d.textContent = d.dataset.u ? `${Math.round(d.dataset.n * k)}%` : (d.dataset.n * k).toFixed(1);
  });
  const line = $('.line'), track = $('#track'), nums = [...track.querySelectorAll('.yr h3')];
  let run = 0;
  const drawLine = (r) => {
    const p = clamp(-r.top / run); track.style.transform = `translate3d(${-p * run}px,0,0)`;
    for (const n of nums) { const q = n.parentNode.offsetLeft - p * run; if (q < vw * 1.2 && q > -vw * 2) n.style.transform = `translate3d(${q * -.05}px,0,0)`; }
  };
  const fan = $('.fan'), hand = $('#hand');
  const drawFan = (r) => { const p = ease(clamp(-r.top / (r.height - vh) * 1.15 + .08)); hand.style.setProperty('--f', p.toFixed(4)); };
  const metalStage = $('#stage');
  const drawRate = (r) => metalStage.style.setProperty('--spin', `${(1 - out(span(r.top, vh * .95, vh * .3) )) * -65}deg`);

  /* The page eases after the wheel by a few frames, which is what makes it
     feel like something with weight. Touch already does that for itself. */
  const SCENES = [[story, (r) => draw(-r.top / vh)], [gaps, drawGaps], [line, drawLine], [fan, drawFan], [$('#rate'), drawRate]];
  const coarse = matchMedia('(pointer: coarse)').matches;
  let shown = scrollY, live = false, then = 0;
  const paint = (now) => {
    const dt = Math.min(200, now - then); then = now;
    const goal = scrollY, d = goal - shown;
    shown = coarse || Math.abs(d) < .5 || Math.abs(d) > vh * 4 ? goal : shown + d * (1 - Math.exp(-dt / 85));
    const lag = goal - shown;
    for (const [el, fn] of SCENES) {
      const r = el.getBoundingClientRect(), top = r.top + lag;
      if (top < vh * 1.2 && top + r.height > -vh * .2) fn({ top, height: r.height });
    }
    if (shown !== goal) requestAnimationFrame(paint); else live = false;
  };
  const wake = () => { if (!live) { live = true; then = performance.now() - 16; requestAnimationFrame(paint); } };
  const layout = () => { measure(); run = track.scrollWidth - vw; line.style.height = `${run + vh}px`; draw(-story.getBoundingClientRect().top / vh); shown = scrollY; wake(); };
  addEventListener('scroll', wake, { passive: true });
  const resized = new ResizeObserver(layout); resized.observe(pin); resized.observe(track);
  for (const d of scr) d.firstChild.addEventListener('load', layout);
  still.addEventListener('change', () => location.reload());
  layout();
}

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
  $('#versions').prepend(...past.slice(0, 12).map((r) => {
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
