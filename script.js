/* =====================================================================
   ❤️  PERSONNALISATION : modifie uniquement cette partie
   - Garde les accents graves ` ` autour des textes.
   - Dans "message", chaque ligne est un paragraphe.
   ===================================================================== */
const CONFIG = {
  title:    `Merry Christmas`,            // le ❤️ est ajouté automatiquement
  subtitle: `I have a little surprise for you...`,
  button:   `Open your gift 🎁`,

  message: `
Merry Christmas ❤️
Even though Christmas is just one day, you make every day feel special.
I wish you happiness, beautiful moments and endless smiles.
You deserve all the happiness in the world.
This little surprise is just for you. ❤️🌹
`,

  signature: `With ❤️, always`,

  typingSpeed: 50,   // millisecondes par lettre (plus grand = plus lent)

  // Vide : boîte à musique intégrée (« Douce nuit »).
  // Pour ta propre musique, dépose par exemple "music.mp3" à côté
  // de index.html et écris : musicFile: `music.mp3`
  musicFile: ``,
  volume: 0.6        // de 0 à 1
};
/* ===================== FIN DE LA PERSONNALISATION ===================== */


const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const rand = (min, max) => min + Math.random() * (max - min);
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

$("title").textContent = CONFIG.title;
$("subtitle").textContent = CONFIG.subtitle;
$("openLabel").textContent = CONFIG.button;


/* ---------- Canvas : taille et netteté ---------- */
const forest = $("forest").getContext("2d");
const snow = $("snow").getContext("2d");
const fx = $("fx").getContext("2d");
let W = 0, H = 0;

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  if (w === W && h === H) return;
  W = w;
  H = h;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  for (const c of [forest, snow, fx]) {
    c.canvas.width = Math.round(W * ratio);
    c.canvas.height = Math.round(H * ratio);
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  drawForest();
  createSnow();
}


/* ---------- Forêt de sapins ---------- */
function drawForest() {
  // hasard « fixe » : la forêt reste la même si l'écran change de taille
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  function fir(x, base, h, color) {
    const tiers = 9, halfWidth = h * 0.27;
    const right = [], left = [];
    for (let i = 1; i <= tiers; i++) {
      const y = base - h + (h * 0.93 * i) / tiers;
      const w = halfWidth * Math.pow(i / tiers, 0.85);
      right.push([x + w * (0.9 + rnd() * 0.2), y], [x + w * 0.52, y - h * 0.018]);
      left.push([x - w * (0.9 + rnd() * 0.2), y], [x - w * 0.52, y - h * 0.018]);
    }
    forest.fillStyle = color;
    forest.beginPath();
    forest.moveTo(x, base - h);
    right.forEach(([px, py]) => forest.lineTo(px, py));
    left.reverse();
    // de bas en haut : d'abord la pointe, puis le creux du dessus
    for (let i = 1; i < left.length; i += 2) {
      forest.lineTo(...left[i]);
      if (left[i + 1]) forest.lineTo(...left[i + 1]);
    }
    forest.closePath();
    forest.fill();
    forest.fillRect(x - h * 0.02, base - h * 0.09, h * 0.04, h * 0.12);
  }

  function row(base, height, color, lights) {
    for (let x = -20; x < W + 40; x += height * (0.26 + rnd() * 0.2)) {
      const h = height * (0.6 + rnd() * 0.5);
      fir(x, base, h, color);
      if (!lights) continue;
      for (let i = 0; i < 9; i++) {
        const t = 0.2 + rnd() * 0.7;
        forest.fillStyle = `rgba(255, 214, 130, ${0.35 + rnd() * 0.5})`;
        forest.beginPath();
        forest.arc(x + (rnd() - 0.5) * h * 0.4 * t, base - h + h * t, 0.8 + rnd() * 0.9, 0, 7);
        forest.fill();
      }
    }
  }

  function hill(y, bump, top, bottom) {
    const g = forest.createLinearGradient(0, y - bump, 0, H);
    g.addColorStop(0, top);
    g.addColorStop(1, bottom);
    forest.fillStyle = g;
    forest.beginPath();
    forest.moveTo(0, y);
    forest.bezierCurveTo(W * 0.3, y - bump * 1.6, W * 0.6, y + bump, W, y - bump * 0.6);
    forest.lineTo(W, H);
    forest.lineTo(0, H);
    forest.fill();
  }

  const size = Math.min(H * 0.27, 260);
  forest.clearRect(0, 0, W, H);
  row(H * 0.93, size, "rgba(38, 48, 36, .75)", false);
  row(H * 0.97, size * 0.8, "#10301f", true);
  hill(H * 0.945, 14, "#cdbfae", "#5d6a5a");
}


/* ---------- Neige ---------- */
let flakes = [];

function createSnow() {
  let count = Math.round(Math.min(130, (W * H) / 6500));
  if (calm) count = Math.round(count / 3);
  flakes = Array.from({ length: count }, () => {
    const depth = Math.random();
    return {
      x: rand(0, W), y: rand(0, H),
      r: 0.7 + depth * 2.3,
      speed: 16 + depth * 38,
      sway: rand(6, 20), phase: rand(0, 6.28),
      alpha: 0.3 + depth * 0.55
    };
  });
}

function drawSnow(dt, time) {
  snow.clearRect(0, 0, W, H);
  snow.fillStyle = "#fff";
  for (const f of flakes) {
    f.y += f.speed * dt;
    f.x += Math.sin(time * 0.7 + f.phase) * f.sway * dt;
    if (f.y > H + 5) { f.y = -5; f.x = rand(0, W); }
    snow.globalAlpha = f.alpha;
    snow.beginPath();
    snow.arc(f.x, f.y, f.r, 0, 6.29);
    snow.fill();
  }
  snow.globalAlpha = 1;
}


/* ---------- Cœurs et étoiles ---------- */
function sprite(draw) {
  const c = document.createElement("canvas");
  c.width = c.height = 96;
  const g = c.getContext("2d");
  g.translate(48, 48);
  draw(g);
  return c;
}

const heartSprites = [["#ff8fa8", "#d81e42"], ["#ffc2d1", "#f0668a"], ["#f2546d", "#a30d2b"], ["#ffd9e2", "#ff8fab"]]
  .map(([light, dark]) => sprite((g) => {
    const color = g.createRadialGradient(-14, -16, 2, 0, 0, 46);
    color.addColorStop(0, light);
    color.addColorStop(1, dark);
    g.fillStyle = color;
    g.beginPath();
    g.moveTo(0, 38);
    g.bezierCurveTo(-58, -2, -36, -44, 0, -18);
    g.bezierCurveTo(36, -44, 58, -2, 0, 38);
    g.fill();
  }));

const starSprite = sprite((g) => {
  const halo = g.createRadialGradient(0, 0, 0, 0, 0, 44);
  halo.addColorStop(0, "rgba(255, 226, 150, .6)");
  halo.addColorStop(1, "rgba(255, 226, 150, 0)");
  g.fillStyle = halo;
  g.fillRect(-48, -48, 96, 96);
  g.fillStyle = "#fff6d8";
  g.beginPath();
  g.moveTo(0, -42);
  g.quadraticCurveTo(3, -3, 42, 0);
  g.quadraticCurveTo(3, 3, 0, 42);
  g.quadraticCurveTo(-3, 3, -42, 0);
  g.quadraticCurveTo(-3, -3, 0, -42);
  g.fill();
});

let particles = [];
let ambient = false;          // petits cœurs et étoiles en continu
let nextHeart = 0, nextStar = 0;

function addHeart(options) {
  particles.push({
    img: heartSprites[Math.floor(Math.random() * heartSprites.length)],
    size: rand(14, 30), angle: rand(-0.4, 0.4), phase: rand(0, 6.28),
    age: 0, alpha: 0.95, drag: 0, lift: 0, ...options
  });
}

function addStar(x, y, options) {
  particles.push({
    img: starSprite, x, y, vx: 0, vy: 0, size: rand(12, 30), angle: 0,
    phase: 0, age: 0, life: rand(1, 2), alpha: 1, drag: 0, lift: 0, star: true, ...options
  });
}

function burst(x, y) {
  const total = calm ? 14 : 34;
  const force = Math.min(H * 0.75, 620);
  for (let i = 0; i < total; i++) {
    const a = rand(-2.6, -0.54), v = rand(0.35, 1) * force;
    addHeart({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 1.7, lift: 34, life: rand(3.5, 6) });
  }
  for (let i = 0; i < total; i++) {
    const a = rand(-3, -0.14), v = rand(0.3, 1.1) * force;
    addStar(x, y, { vx: Math.cos(a) * v, vy: Math.sin(a) * v, drag: 2, life: rand(1.2, 2.8) });
  }
}

function drawParticles(dt, time) {
  fx.clearRect(0, 0, W, H);

  if (ambient) {
    if (time > nextHeart) {
      nextHeart = time + rand(0.6, 1.2) * (calm ? 3 : 1);
      addHeart({ x: rand(0, W), y: H + 20, vx: 0, vy: -rand(35, 65), life: 14, alpha: 0.55, size: rand(10, 22) });
    }
    if (time > nextStar) {
      nextStar = time + rand(0.2, 0.5) * (calm ? 3 : 1);
      const r = $("rose").getBoundingClientRect();
      addStar(r.left + r.width * rand(-0.45, 1.45), r.top + r.height * rand(-0.05, 0.8));
    }
  }

  particles = particles.filter((p) => (p.age += dt) < p.life && p.y > -40);
  for (const p of particles) {
    const slow = Math.exp(-p.drag * dt);
    p.vx *= slow;
    p.vy = p.vy * slow - p.lift * dt * (1 - slow > 0 ? 1.7 : 0);
    p.x += (p.vx + (p.star ? 0 : Math.sin(time * 1.4 + p.phase) * 14)) * dt;
    p.y += p.vy * dt;

    const t = p.age / p.life;
    const fade = p.star ? Math.sin(Math.PI * Math.min(1, t + 0.1)) : Math.min(1, p.age * 5, (1 - t) * 3);
    const size = p.star ? p.size * (0.4 + fade * 0.6) : p.size;
    fx.save();
    fx.globalAlpha = Math.max(0, fade) * p.alpha;
    fx.translate(p.x, p.y);
    fx.rotate(p.star ? p.age * 0.4 : p.angle + Math.sin(time + p.phase) * 0.18);
    fx.drawImage(p.img, -size / 2, -size / 2, size, size);
    fx.restore();
  }
}

let last = 0;
function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  drawSnow(dt, now / 1000);
  drawParticles(dt, now / 1000);
  requestAnimationFrame(frame);
}


/* ---------- Rose dessinée pétale par pétale ---------- */
function buildRose() {
  const petalPath = (w, l) =>
    `M0 0C${-w * 0.75} ${-l * 0.1} ${-w * 1.12} ${-l * 0.78} ${-w * 0.42} ${-l * 0.97}` +
    `Q${-w * 0.12} ${-l * 1.05} 0 ${-l * 0.98}Q${w * 0.16} ${-l * 1.06} ${w * 0.46} ${-l * 0.95}` +
    `C${w * 1.1} ${-l * 0.74} ${w * 0.75} ${-l * 0.1} 0 0Z`;

  // de l'extérieur vers le cœur : nombre, longueur, largeur, angle, couleurs
  const rings = [
    [5, 114, 84,  10, "#2b0008", "#8c0a20", "#c41a33"],
    [5,  92, 72,  46, "#270007", "#990b23", "#d2213a"],
    [4,  71, 60,  12, "#220006", "#940a21", "#d42540"],
    [4,  53, 47,  60, "#1f0005", "#8a081d", "#cb2039"],
    [3,  38, 36,  20, "#1c0005", "#7f0719", "#c01c34"],
    [3,  25, 24,  80, "#180004", "#720616", "#b0182d"],
    [2,  14, 13, 130, "#140003", "#650512", "#9d1427"]
  ];

  let defs = `
    <linearGradient id="stemG"><stop offset="0" stop-color="#4f8a55"/><stop offset="1" stop-color="#1c4a2c"/></linearGradient>
    <linearGradient id="leafG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5a9a5c"/><stop offset="1" stop-color="#17432a"/></linearGradient>`;
  let petals = "";

  rings.forEach(([count, length, width, offset, dark, mid, light], ring) => {
    defs += `<radialGradient id="petal${ring}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${length}">
      <stop offset=".42" stop-color="${dark}"/><stop offset=".8" stop-color="${mid}"/><stop offset="1" stop-color="${light}"/></radialGradient>`;
    for (let i = 0; i < count; i++) {
      const angle = offset + (360 / count) * i + ((i * 37) % 11) - 5;
      const stretch = 1 + (((i * 53) % 9) - 4) / 90;
      const delay = (rings.length - 1 - ring) * 0.26 + i * 0.07;
      petals += `<g transform="rotate(${angle}) scale(${stretch})"><path class="petal" style="animation-delay:${delay.toFixed(2)}s"
        d="${petalPath(width, length)}" fill="url(#petal${ring})" stroke="#ff9a9a" stroke-opacity=".38" stroke-width=".9"/></g>`;
    }
  });

  const leaf = (transform) => `<g transform="${transform}"><g class="leaf">
      <path d="M0 0C14 -34 58 -42 92 -22C70 8 30 20 0 0Z" fill="url(#leafG)"/>
      <path d="M2 -1C30 -14 58 -20 86 -21M28 -12L36 -27M46 -17L56 -31M30 -12L46 0M50 -18L66 -8" fill="none" stroke="#a5cf98" stroke-opacity=".45" stroke-width="1.2"/>
    </g></g>`;

  $("roseSvg").innerHTML = `<defs>${defs}</defs>
    <path d="M150 124L148 190C156 262 140 330 152 414" fill="none" stroke="url(#stemG)" stroke-width="7" stroke-linecap="round"/>
    <path d="M151 262l10 -7l-9 13zM146 352l-11 -6l10 13z" fill="#2c6139"/>
    ${leaf("translate(149 300) rotate(-8)")}
    ${leaf("translate(147 338) scale(-1 1) rotate(-4)")}
    <g transform="translate(150 124) scale(1 .93)">${petals}</g>`;
}


/* ---------- Musique ---------- */
const music = (() => {
  // « Douce nuit » (domaine public) : [note MIDI, durée], 6 temps par mesure
  const melody = [
    [[67, 1.5], [69, .5], [67, 1], [64, 3]],
    [[67, 1.5], [69, .5], [67, 1], [64, 3]],
    [[74, 2], [74, 1], [71, 3]],
    [[72, 2], [72, 1], [67, 3]],
    [[69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1]],
    [[67, 1.5], [69, .5], [67, 1], [64, 3]],
    [[69, 2], [69, 1], [72, 1.5], [71, .5], [69, 1]],
    [[67, 1.5], [69, .5], [67, 1], [64, 3]],
    [[74, 2], [74, 1], [77, 1.5], [74, .5], [71, 1]],
    [[72, 3], [76, 3]],
    [[72, 1], [67, 1], [64, 1], [67, 1.5], [65, .5], [62, 1]],
    [[60, 6]]
  ];
  const C = [48, 55, 64], F = [53, 60, 69], G = [43, 55, 59];
  const chords = [[C, C], [C, C], [G, G], [C, C], [F, F], [C, C], [F, F], [C, C], [G, G], [C, C], [C, G], [C, C]];
  const BEAT = 0.62;

  let ctx, master, wet, player, playing = false, bar = 0, nextBar = 0;

  function setup() {
    // iPhone : autorise la musique même avec le bouton silencieux (iOS récents)
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) { /* sans effet */ }

    if (CONFIG.musicFile) {
      player = new Audio(CONFIG.musicFile);
      player.loop = true;
      player.volume = CONFIG.volume;
      return;
    }
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // réverbération douce
    const length = Math.floor(ctx.sampleRate * 2.4);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) data[i] = rand(-1, 1) * Math.pow(1 - i / length, 3);
    }
    const reverb = ctx.createConvolver();
    reverb.buffer = impulse;
    wet = ctx.createGain();
    wet.gain.value = 0.35;
    wet.connect(reverb);
    reverb.connect(master);

    nextBar = ctx.currentTime + 0.15;
    setInterval(schedule, 250);
  }

  function tone(midi, start, length, volume, attack) {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain);
    gain.connect(master);
    gain.connect(wet);
    osc.start(start);
    osc.stop(start + length + 0.05);
  }

  function schedule() {
    if (!playing || ctx.state !== "running") return;
    while (nextBar < ctx.currentTime + 1) {
      let t = nextBar;
      for (const [note, beats] of melody[bar]) {
        const ring = Math.max(1.6, beats * BEAT * 1.5);
        tone(note + 12, t, ring, 0.2, 0.008);          // boîte à musique
        tone(note + 31, t, 0.5, 0.025, 0.004);         // éclat métallique
        t += beats * BEAT;
      }
      chords[bar].forEach((chord, half) => {
        const start = nextBar + half * 3 * BEAT;
        chord.forEach((note, i) => {
          tone(note + 12, start + i * BEAT, 1.8, 0.07, 0.015);  // arpège
          tone(note, start, 3.6 * BEAT, 0.045, 0.7);            // nappe
        });
      });
      nextBar += 6 * BEAT;
      bar = (bar + 1) % melody.length;
    }
  }

  function set(on) {
    playing = on;
    $("soundBtn").setAttribute("aria-pressed", String(on));
    try {
      if (!ctx && !player) { if (!on) return; setup(); }
      if (player) {
        if (on) player.play().catch(() => set(false)); else player.pause();
        return;
      }
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setTargetAtTime(on ? CONFIG.volume : 0, now, on ? 0.5 : 0.08);
      if (on) ctx.resume();
      else setTimeout(() => { if (!playing) ctx.suspend(); }, 500);
    } catch (e) {
      // le son ne doit jamais empêcher la surprise de s'afficher
      console.warn("Musique indisponible :", e);
      playing = false;
      $("soundBtn").setAttribute("aria-pressed", "false");
    }
  }

  // coupe la musique quand elle quitte la page, la reprend à son retour
  document.addEventListener("visibilitychange", () => {
    if (!playing) return;
    if (player) { if (document.hidden) player.pause(); else player.play().catch(() => {}); }
    else if (ctx) { if (document.hidden) ctx.suspend(); else ctx.resume(); }
  });

  return { set, isPlaying: () => playing };
})();

let soundChosen = false;
$("soundBtn").addEventListener("click", () => {
  soundChosen = true;
  music.set(!music.isPlaying());
});


/* ---------- Machine à écrire ---------- */
// découpe sans casser les emojis (❤️ = deux caractères)
function letters(text) {
  if (window.Intl && Intl.Segmenter) {
    return Array.from(new Intl.Segmenter("en", { granularity: "grapheme" }).segment(text), (s) => s.segment);
  }
  const out = [];
  for (const c of Array.from(text)) {
    const previous = out[out.length - 1];
    if (previous && (/[\uFE0F\u200D]/.test(c) || previous.endsWith("\u200D"))) out[out.length - 1] += c;
    else out.push(c);
  }
  return out;
}

const paragraphs = CONFIG.message.split("\n").map((line) => line.trim()).filter(Boolean);

// place tout le texte, encore invisible : la mise en page est définitive
const lines = paragraphs.map((text) => {
  const p = document.createElement("p");
  const shown = document.createElement("span");
  const pending = document.createElement("span");
  pending.className = "pending";
  pending.textContent = text;
  p.append(shown, pending);
  $("message").append(p);
  return { chars: letters(text), shown, pending };
});
// les emojis de la signature sont affichés un peu plus petits que l'écriture
for (const char of letters(CONFIG.signature)) {
  const span = document.createElement("span");
  span.textContent = char;
  if (/[\u2600-\u27BF\uD83C-\uD83E]/.test(char)) span.className = "small-emoji";
  $("signature").append(span.className ? span : char);
}

function keepVisible(element) {
  const box = $("reveal");
  const hidden = element.getBoundingClientRect().bottom + 40 - box.clientHeight;
  if (hidden > 0) box.scrollBy({ top: hidden, behavior: "smooth" });
}

async function typeMessage() {
  for (const { chars, shown, pending } of lines) {
    shown.classList.add("caret");
    for (let i = 1; i <= chars.length; i++) {
      shown.textContent = chars.slice(0, i).join("");
      pending.textContent = chars.slice(i).join("");
      const pause = /[.,!?]/.test(chars[i - 1]) ? 5 : 1;
      await sleep(CONFIG.typingSpeed * pause);
    }
    keepVisible(shown);
    await sleep(550);
    shown.classList.remove("caret");
  }
}


/* ---------- Déroulement de la surprise ---------- */
async function openGift() {
  $("openBtn").disabled = true;
  if (!soundChosen) music.set(true);      // l'appui sur le bouton autorise le son

  const gift = $("gift"), rose = $("rose");
  document.body.classList.add("is-open");

  await sleep(500);
  gift.classList.add("is-in");            // la boîte arrive
  await sleep(1400);
  gift.classList.add("is-shaking");       // elle frémit
  await sleep(850);

  gift.classList.add("is-opened");        // le couvercle s'envole
  const box = gift.getBoundingClientRect();
  const mouth = { x: box.left + box.width / 2, y: box.top + box.height * 0.3 };
  burst(mouth.x, mouth.y);

  // la rose part de la boîte, puis rejoint sa place finale
  const place = rose.getBoundingClientRect();
  const dx = mouth.x - (place.left + place.width / 2);
  const dy = mouth.y - place.bottom;
  const fit = Math.min(1, (mouth.y - 10) / place.height);   // la fleur ne dépasse pas de l'écran
  rose.style.transformOrigin = "50% 100%";
  rose.style.transform = `translate(${dx}px, ${dy + 30}px) scale(.3)`;
  await sleep(500);

  rose.classList.add("is-blooming");
  rose.style.transition = "transform 2.6s cubic-bezier(.22, .8, .3, 1), opacity .8s ease";
  rose.style.opacity = "1";
  rose.style.transform = `translate(${dx}px, ${dy + 24}px) scale(${fit})`;
  ambient = true;
  await sleep(1100);
  if (!calm) burst(mouth.x, mouth.y);
  await sleep(2200);

  gift.classList.replace("is-in", "is-leaving");
  await sleep(500);
  rose.style.transition = "transform 1.8s cubic-bezier(.45, .05, .25, 1)";
  rose.style.transform = "none";
  document.body.classList.add("is-letter");
  await sleep(1900);

  $("messageForReaders").textContent = [...paragraphs, CONFIG.signature].join(" ");
  $("letter").focus({ preventScroll: true });
  await typeMessage();

  await sleep(500);
  $("signature").classList.add("is-visible");
  keepVisible($("signature"));
}


/* ---------- Démarrage ---------- */
buildRose();
resize();
window.addEventListener("resize", resize);
requestAnimationFrame((now) => { last = now; frame(now); });
$("openBtn").addEventListener("click", openGift, { once: true });
