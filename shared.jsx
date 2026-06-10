/* ============================================================
   BLOOMBOOTH · shared.jsx
   Decorations · music engine · filters · frames · helpers
   ============================================================ */
const { useState, useEffect, useRef, useCallback } = React;

/* ---------- tiny helpers ---------- */
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const todayStamp = () => {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}.${mm}.${dd}`;
};

/* ============================================================
   FILTERS — real CSS filters (also usable on canvas)
   ============================================================ */
const FILTERS = [
  { id: 'none',    name: 'Original',   emoji: '☀️', css: 'none' },
  { id: 'softglow',name: 'Soft Glow',  emoji: '🌷', css: 'brightness(1.09) contrast(.95) saturate(1.12)',
    overlay: { color: 'rgba(255,250,235,.18)', blend: 'soft-light' }, bloom: true },
  { id: 'blush',   name: 'Pink Blush', emoji: '🌸', css: 'saturate(1.18) brightness(1.06) sepia(.16) hue-rotate(-12deg)',
    overlay: { color: 'rgba(255,170,200,.20)', blend: 'soft-light' } },
  { id: 'vintage', name: 'Vintage',    emoji: '🎞️', css: 'sepia(.42) contrast(1.06) brightness(1.03) saturate(.92)',
    overlay: { color: 'rgba(120,90,60,.14)', blend: 'multiply' } },
  { id: 'beauty',  name: 'Beauty',     emoji: '✨', css: 'brightness(1.09) saturate(1.04) contrast(.96) blur(.5px)',
    overlay: { color: 'rgba(255,240,245,.16)', blend: 'soft-light' } },
  { id: 'warm',    name: 'Warm Spring',emoji: '🍑', css: 'sepia(.2) saturate(1.22) brightness(1.05) hue-rotate(-6deg)',
    overlay: { color: 'rgba(255,200,140,.14)', blend: 'soft-light' } },
  { id: 'bw',      name: 'B & W',      emoji: '🖤', css: 'grayscale(1) contrast(1.09) brightness(1.03)' },
];
const filterById = (id) => FILTERS.find(f => f.id === id) || FILTERS[0];

/* ============================================================
   FRAMES — photostrip styles
   ============================================================ */
const FRAMES = [
  { id: 'floral',   name: 'Floral Spring', bg: 'linear-gradient(160deg,#FFE9F1,#FFF6E9)', accent: '#FF9BBA',
    corners: ['🌸','🌷','🌼','🍃'], pad: 16, photoGap: 8, label: '🌸 in full bloom' },
  { id: 'korea',    name: 'Korea Strip',   bg: '#1f1620', accent: '#FF6F9C', dark: true,
    corners: [], pad: 14, photoGap: 7, label: 'BLOOMBOOTH ♡' },
  { id: 'pastel',   name: 'Pastel Border', bg: 'linear-gradient(160deg,#D9F0E1,#DCEEFF)', accent: '#8AD3A8',
    corners: ['☁️','⭐','☁️','⭐'], pad: 18, photoGap: 8, label: 'soft day ⋆˙⟡' },
  { id: 'scrap',    name: 'Scrapbook',     bg: '#FFF7EC', accent: '#FFC2D1', paper: true,
    corners: ['🎀','✿','✶','♡'], pad: 18, photoGap: 12, label: 'dear diary ✎' },
  { id: 'polaroid', name: 'Polaroid',      bg: '#ffffff', accent: '#FFD6E7', single: true,
    corners: [], pad: 16, photoGap: 10, label: '' },
];
const frameById = (id) => FRAMES.find(f => f.id === id) || FRAMES[0];

/* ============================================================
   STICKERS
   ============================================================ */
const STICKER_SET = [
  '🌸','🌷','🌼','🌺','🍓','🍑','🦋','🎀','💕','💗','⭐','✨','☁️','🌈','🐰','🐻','🍒','🫧','♡','✿','꒰ᐢ⸝⸝•༝•⸝⸝ᐢ꒱','˖°','⋆','੭','🧁','🍰'];

/* user's uploaded scrapbook stickers (transparent PNGs) */
const IMAGE_STICKERS = [
  'stickers/twin.png', 'stickers/s3.png', 'stickers/s4.png', 'stickers/s5.png',
  'stickers/s6.png', 'stickers/s7.png', 'stickers/s8.png', 'stickers/s9.png',
  'stickers/s10.png', 'stickers/s11.png', 'stickers/s12.png', 'stickers/s13.png',
  'stickers/s14.png', 'stickers/s15.png', 'stickers/s16.png', 'stickers/s17.png',
  'stickers/s18.png', 'stickers/s19.png',
];

/* ============================================================
   SVG primitives (built only from circles / ellipses / diamonds)
   ============================================================ */
function Blossom({ size = 40, color = '#FFB3CC', center = '#FFE08A', style }) {
  const petals = [0, 72, 144, 216, 288];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <g>
        {petals.map((a, i) => (
          <ellipse key={i} cx="50" cy="26" rx="15" ry="22" fill={color}
            transform={`rotate(${a} 50 50)`} opacity="0.95" />
        ))}
        <circle cx="50" cy="50" r="11" fill={center} />
        {petals.map((a, i) => (
          <circle key={'d'+i} cx="50" cy="40" r="2.4" fill={center}
            transform={`rotate(${a} 50 50)`} opacity=".7" />
        ))}
      </g>
    </svg>
  );
}

function Sparkle({ size = 22, color = '#FFE08A', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <path d="M50 4 L58 42 L96 50 L58 58 L50 96 L42 58 L4 50 L42 42 Z" fill={color} />
    </svg>
  );
}

function Heart({ size = 22, color = '#FF8FAB', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={style}>
      <path d="M50 86 C18 60 8 42 8 28 A20 20 0 0 1 50 22 A20 20 0 0 1 92 28 C92 42 82 60 50 86 Z" fill={color} />
    </svg>
  );
}

/* ============================================================
   DECORATIONS — falling petals + floating blooms + sparkles
   ============================================================ */
function FallingPetals({ count = 14 }) {
  const items = useRef(Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    dur: 9 + Math.random() * 12,
    delay: -Math.random() * 18,
    size: 16 + Math.random() * 18,
    hue: ['#FFC2D1', '#FFD6E7', '#FFE3EE', '#FFB3CC'][i % 4],
    sway: 20 + Math.random() * 40,
  }))).current;
  return (
    <div className="deco-layer" aria-hidden="true">
      {items.map(p => (
        <div key={p.id} className="deco" style={{
          left: p.left + 'vw', top: '-8vh',
          animation: `petalDrift ${p.dur}s linear ${p.delay}s infinite`,
          '--sway': p.sway + 'px',
        }}>
          <Blossom size={p.size} color={p.hue} />
        </div>
      ))}
      <style>{`
        @keyframes petalDrift {
          0%   { transform: translate(0, -10vh) rotate(0deg); opacity: 0; }
          8%   { opacity: .9; }
          50%  { transform: translate(var(--sway), 55vh) rotate(180deg); }
          92%  { opacity: .85; }
          100% { transform: translate(calc(var(--sway) * -1), 112vh) rotate(360deg); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

function FloatingBlooms() {
  const blooms = [
    { top: '14%', left: '5%',  size: 70, c: '#FFC2D1', rot: -12, d: 0 },
    { top: '68%', left: '8%',  size: 54, c: '#B7E4C7', rot: 14, d: 1.2 },
    { top: '24%', left: '90%', size: 64, c: '#FFD6E7', rot: 8, d: .6 },
    { top: '78%', left: '88%', size: 48, c: '#FFE08A', rot: -8, d: 1.8 },
    { top: '46%', left: '94%', size: 38, c: '#E9DEFF', rot: 18, d: 2.4 },
  ];
  return (
    <div className="deco-layer" aria-hidden="true">
      {blooms.map((b, i) => (
        <div key={i} className="deco" style={{
          top: b.top, left: b.left, '--rot': b.rot + 'deg',
          animation: `floaty ${6 + i}s ease-in-out ${b.d}s infinite`,
        }}>
          <Blossom size={b.size} color={b.c} style={{ filter: 'drop-shadow(0 8px 16px rgba(255,140,170,.25))' }} />
        </div>
      ))}
    </div>
  );
}

/* ============================================================
   MUSIC ENGINE — synthesized lo-fi cafe loop (no copyright)
   ============================================================ */
function useLoFiMusic() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef(null);
  const nodesRef = useRef(null);
  const timerRef = useRef(null);

  const stop = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    if (nodesRef.current) {
      try { nodesRef.current.master.gain.linearRampToValueAtTime(0, ctxRef.current.currentTime + 0.6); } catch (e) {}
    }
  }, []);

  const start = useCallback(() => {
    let ctx = ctxRef.current;
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      ctxRef.current = ctx;
      const master = ctx.createGain();
      master.gain.value = 0.0001;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 1500; lp.Q.value = 0.5;
      master.connect(lp); lp.connect(ctx.destination);
      nodesRef.current = { master, lp };
    }
    if (ctx.state === 'suspended') ctx.resume();
    const { master } = nodesRef.current;
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 0.8);

    // soft pad chords (lo-fi, slow) — Cmaj7 / Am7 / Fmaj7 / G6 pentatonic-ish
    const chords = [
      [261.63, 329.63, 392.00, 493.88],
      [220.00, 261.63, 329.63, 440.00],
      [174.61, 220.00, 261.63, 349.23],
      [196.00, 246.94, 293.66, 392.00],
    ];
    const bells = [523.25, 587.33, 659.25, 783.99, 880.00];
    let step = 0;

    const tick = () => {
      const t = ctx.currentTime;
      const chord = chords[step % chords.length];
      // pad
      chord.forEach((freq) => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'triangle';
        o.frequency.value = freq;
        o.detune.value = (Math.random() * 8 - 4);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.07, t + 0.5);
        g.gain.linearRampToValueAtTime(0.0001, t + 2.4);
        o.connect(g); g.connect(master);
        o.start(t); o.stop(t + 2.6);
      });
      // gentle bell sprinkle
      if (Math.random() > 0.4) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = bells[Math.floor(Math.random() * bells.length)];
        const bt = t + (Math.random() > .5 ? 1.2 : 0.6);
        g.gain.setValueAtTime(0.0001, bt);
        g.gain.linearRampToValueAtTime(0.05, bt + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, bt + 1.4);
        o.connect(g); g.connect(master);
        o.start(bt); o.stop(bt + 1.5);
      }
      step++;
      timerRef.current = setTimeout(tick, 2400);
    };
    tick();
  }, []);

  const toggle = useCallback(() => {
    setOn(prev => {
      const next = !prev;
      if (next) start(); else stop();
      return next;
    });
  }, [start, stop]);

  useEffect(() => () => { stop(); }, [stop]);
  return { on, toggle };
}

/* ============================================================
   SEED community posts (gradient placeholder strips)
   ============================================================ */
const SEED_GRADS = [
  ['#FFD6E7','#FFC2D1'], ['#D9F0E1','#DCEEFF'], ['#FFF0B8','#FFD6E7'],
  ['#E9DEFF','#FFD6E7'], ['#DCEEFF','#D9F0E1'], ['#FFC2D1','#FFE08A'],
  ['#FFE3EE','#E9DEFF'], ['#D9F0E1','#FFF0B8'],
];
const SEED_NAMES = ['anonymous bunny','spring.fairy','minnie.b','sodam','cherry.core','yuki','bloomdaily','ddalgi'];
const SEED_CAPS = ['four little frames ♡','best day w/ u','spring break !!','smile please 🌸','our little strip','4cut memories','flower season','miss this already'];

function buildSeedPosts() {
  return Array.from({ length: 8 }, (_, i) => ({
    id: 'seed' + i,
    grad: SEED_GRADS[i],
    frame: FRAMES[i % FRAMES.length].id,
    name: SEED_NAMES[i],
    caption: SEED_CAPS[i],
    likes: 12 + Math.floor(Math.random() * 240),
    h: [320, 360, 300, 380, 340, 410, 330, 370][i],
    seed: true,
  }));
}

/* expose */
Object.assign(window, {
  uid, clamp, todayStamp,
  FILTERS, filterById, FRAMES, frameById, STICKER_SET, IMAGE_STICKERS,
  Blossom, Sparkle, Heart,
  FallingPetals, FloatingBlooms,
  useLoFiMusic, buildSeedPosts,
});
