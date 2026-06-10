/* ============================================================
   BLOOMBOOTH · landing.jsx
   Landing page — 3 hero variants, previews, community teaser
   ============================================================ */
const { useState: useStateL } = React;

/* Telegram delivery for "leave a note" feedback.
   Note: this token is visible in client source — fine for a personal bot,
   but rotate it via @BotFather if it's ever misused. */
const BLOOM_TG = {
  token: '8843474169:AAGYVBHx8hBPEgl17KwL7HjiYaiiDBYgQRU',
  chatId: '7280077132',
};

const DEMO_PHOTOS = [
  [{ grad: ['#FFD6E7', '#FFC2D1'] }, { grad: ['#FFE3EE', '#FFB3CC'] }, { grad: ['#FFC2D1', '#FF9BBA'] }, { grad: ['#FFD6E7', '#FFE08A'] }],
  [{ grad: ['#D9F0E1', '#B7E4C7'] }, { grad: ['#DCEEFF', '#D9F0E1'] }, { grad: ['#B7E4C7', '#8AD3A8'] }, { grad: ['#ECFAF1', '#DCEEFF'] }],
  [{ grad: ['#E9DEFF', '#FFD6E7'] }, { grad: ['#FFF0B8', '#FFD6E7'] }, { grad: ['#E9DEFF', '#DCEEFF'] }, { grad: ['#FFD6E7', '#E9DEFF'] }],
];

function Logo({ size = 28 }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
      <Blossom size={size + 8} color="#FF9BBA" center="#FFE08A" style={{ animation: 'breathe 4s ease-in-out infinite' }} />
      <div className="display" style={{ fontSize: size, fontWeight: 700, color: 'var(--ink-900)', lineHeight: 1 }}>Bloombooth</div>
    </div>
  );
}

function TopBar({ onStart, music }) {
  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 40, padding: '16px clamp(16px,4vw,48px)',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      <div className="glass" style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        width: '100%', maxWidth: 1200, margin: '0 auto', padding: '10px 14px 10px 18px',
        borderRadius: 999, boxShadow: 'var(--sh-sm)',
      }}>
        <Logo size={24} />
        <nav style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <a className="nav-link" href="#how">How it works</a>
          <a className="nav-link" href="#frames">Frames</a>
          <a className="nav-link" href="#wall">Community</a>
          <IconBtn title="Background music" onClick={music.toggle} active={music.on}>
            {music.on ? '♪' : '🔇'}
          </IconBtn>
          <button className="btn btn-primary btn-sm" onClick={onStart}>Start ✿</button>
        </nav>
      </div>
      <style>{`
        .nav-link{ font-family:var(--f-display); font-weight:500; font-size:15px; color:var(--ink-700);
          padding:9px 14px; border-radius:999px; text-decoration:none; transition:background .2s,color .2s; }
        .nav-link:hover{ background:var(--pink-100); color:var(--pink-500); }
        @media(max-width:720px){ .nav-link{ display:none; } }
      `}</style>
    </header>
  );
}

/* ---------- tilted strip cluster ---------- */
function StripCluster({ variant }) {
  if (variant === 'collage') {
    return (
      <div style={{ position: 'relative', width: 'min(560px,92vw)', height: 460, margin: '0 auto' }}>
        {[
          { p: 0, w: 168, top: 20, left: '8%', rot: -8, z: 2, d: '.1s' },
          { p: 1, w: 176, top: 0, left: '38%', rot: 5, z: 3, d: '.25s' },
          { p: 2, w: 162, top: 60, left: '66%', rot: 11, z: 1, d: '.4s' },
        ].map((s, i) => (
          <div key={i} className="pop-in" style={{ position: 'absolute', top: s.top, left: s.left, zIndex: s.z, transform: `rotate(${s.rot}deg)`, animationDelay: s.d }}>
            <div style={{ animation: `floaty ${5 + i}s ease-in-out infinite`, '--rot': s.rot + 'deg' }}>
              <div className="tape" style={{ top: -10, left: '50%', marginLeft: -42, transform: `rotate(${-s.rot - 2}deg)`, borderRadius: 3 }} />
              <StripView photos={DEMO_PHOTOS[s.p]} frame={FRAMES[i % FRAMES.length]} width={s.w} caption="" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  // default cluster of 2-3 (used by spotlight + split)
  const specs = variant === 'split'
    ? [{ p: 0, w: 188, rot: -7, z: 2, top: 28, left: 0 }, { p: 1, w: 176, rot: 8, z: 1, top: 0, left: 150 }]
    : [{ p: 0, w: 168, rot: -9, z: 1, top: 40, left: 0 }, { p: 1, w: 190, rot: 0, z: 3, top: 0, left: 132 }, { p: 2, w: 168, rot: 9, z: 1, top: 40, left: 300 }];
  const totalW = variant === 'split' ? 360 : 480;
  return (
    <div style={{ position: 'relative', width: totalW, height: variant === 'split' ? 360 : 400, margin: '0 auto', maxWidth: '92vw' }}>
      {specs.map((s, i) => (
        <div key={i} className="pop-in" style={{ position: 'absolute', top: s.top, left: s.left, zIndex: s.z, transform: `rotate(${s.rot}deg)`, animationDelay: (i * 0.12) + 's' }}>
          <div style={{ animation: `floaty ${5 + i * 0.6}s ease-in-out ${i * .3}s infinite`, '--rot': s.rot + 'deg' }}>
            <StripView photos={DEMO_PHOTOS[s.p]} frame={FRAMES[i]} width={s.w} caption="" />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- HERO ---------- */
function Hero({ variant, onStart }) {
  const headline = (
    <React.Fragment>
      Your spring,<br /><span style={{ position: 'relative', whiteSpace: 'nowrap' }}>
        four frames<Sparkle size={28} color="#FFD66B" style={{ position: 'absolute', top: -14, right: -30 }} />
      </span> at a time.
    </React.Fragment>
  );
  const sub = "Snap a dreamy 4-cut photostrip right in your browser. Cute filters, floral frames, stickers — then share it to the wall. No app, no login. 🌸";

  if (variant === 'split') {
    return (
      <section style={{ padding: 'clamp(24px,5vw,60px) clamp(16px,4vw,48px) 40px', maxWidth: 1200, margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 40, alignItems: 'center' }} className="hero-grid">
        <div className="fade-up">
          <span className="chip" style={{ marginBottom: 18 }}>🌷 new · spring season pack</span>
          <h1 className="display" style={{ fontSize: 'clamp(40px,6.2vw,72px)', margin: '14px 0 0' }}>{headline}</h1>
          <p className="muted" style={{ fontSize: 19, lineHeight: 1.55, marginTop: 18, maxWidth: 460 }}>{sub}</p>
          <div style={{ display: 'flex', gap: 14, marginTop: 30, flexWrap: 'wrap' }}>
            <button className="btn btn-primary btn-lg" onClick={onStart}>📸 Start Photo Booth</button>
            <a className="btn btn-cream btn-lg" href="#wall">See the wall</a>
          </div>
          <HeroStats />
        </div>
        <StripCluster variant="split" />
        <style>{heroResponsive}</style>
      </section>
    );
  }
  if (variant === 'collage') {
    return (
      <section style={{ padding: 'clamp(20px,4vw,40px) clamp(16px,4vw,48px) 30px', maxWidth: 1080, margin: '0 auto', textAlign: 'center' }}>
        <span className="chip fade-up" style={{ marginBottom: 16 }}>🌷 new · spring season pack</span>
        <h1 className="display fade-up st-1" style={{ fontSize: 'clamp(38px,6.5vw,76px)', margin: '14px auto 0', maxWidth: 760 }}>{headline}</h1>
        <p className="muted fade-up st-2" style={{ fontSize: 19, lineHeight: 1.55, margin: '16px auto 0', maxWidth: 520 }}>{sub}</p>
        <div className="fade-up st-3" style={{ display: 'flex', gap: 14, marginTop: 26, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary btn-lg" onClick={onStart}>📸 Start Photo Booth</button>
          <a className="btn btn-cream btn-lg" href="#wall">See the wall</a>
        </div>
        <div style={{ marginTop: 30 }}><StripCluster variant="collage" /></div>
        <style>{heroResponsive}</style>
      </section>
    );
  }
  // spotlight (default)
  return (
    <section style={{ padding: 'clamp(20px,4vw,44px) clamp(16px,4vw,48px) 30px', maxWidth: 1080, margin: '0 auto', textAlign: 'center' }}>
      <span className="chip fade-up" style={{ marginBottom: 16 }}>🌷 new · spring season pack</span>
      <h1 className="display fade-up st-1" style={{ fontSize: 'clamp(40px,7vw,82px)', margin: '14px auto 0', maxWidth: 800 }}>{headline}</h1>
      <p className="muted fade-up st-2" style={{ fontSize: 20, lineHeight: 1.55, margin: '18px auto 0', maxWidth: 540 }}>{sub}</p>
      <div className="fade-up st-3" style={{ display: 'flex', gap: 14, marginTop: 28, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="btn btn-primary btn-lg" onClick={onStart}>📸 Start Photo Booth</button>
        <a className="btn btn-cream btn-lg" href="#how">How it works</a>
      </div>
      <div style={{ marginTop: 36 }}><StripCluster variant="spotlight" /></div>
      <HeroStats center />
      <style>{heroResponsive}</style>
    </section>
  );
}

const heroResponsive = `
  @media(max-width:820px){ .hero-grid{ grid-template-columns:1fr !important; } .hero-grid > div:last-child{ order:-1; } }
`;

function HeroStats({ center }) {
  const stats = [['180k+', 'strips made'], ['6', 'dreamy filters'], ['∞', 'good memories']];
  return (
    <div style={{ display: 'flex', gap: 28, marginTop: 34, justifyContent: center ? 'center' : 'flex-start', flexWrap: 'wrap' }}>
      {stats.map((s, i) => (
        <div key={i} style={{ textAlign: center ? 'center' : 'left' }}>
          <div className="display" style={{ fontSize: 30, color: 'var(--pink-500)' }}>{s[0]}</div>
          <div className="muted" style={{ fontSize: 13, fontWeight: 600 }}>{s[1]}</div>
        </div>
      ))}
    </div>
  );
}

/* ---------- HOW IT WORKS ---------- */
function HowItWorks() {
  const steps = [
    { n: '01', t: 'Pose & snap', d: 'Pick a filter, hit start, and strike 4 poses while the countdown rolls.', e: '📸', bg: 'var(--pink-100)' },
    { n: '02', t: 'Frame & decorate', d: 'Choose a floral frame, sprinkle stickers, add a caption and date.', e: '🎀', bg: 'var(--mint-100)' },
    { n: '03', t: 'Save & share', d: 'Download in HD, grab a QR for your phone, or post to the wall.', e: '💌', bg: 'var(--butter-100)' },
  ];
  return (
    <section id="how" style={{ padding: 'clamp(40px,6vw,80px) clamp(16px,4vw,48px)', maxWidth: 1120, margin: '0 auto' }}>
      <SectionHead center eyebrow="how it works" title="Three steps to your strip" sub="It feels like a real Korean photo booth — but it lives in your browser." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 22, marginTop: 44 }}>
        {steps.map((s, i) => (
          <div key={i} className="card pop-in" style={{ padding: 28, background: s.bg, animationDelay: (i * .1) + 's', textAlign: 'center' }}>
            <div style={{ fontSize: 46 }}>{s.e}</div>
            <div className="display" style={{ fontSize: 14, color: 'var(--pink-500)', marginTop: 8, letterSpacing: '.1em' }}>STEP {s.n}</div>
            <h3 className="display" style={{ fontSize: 24, margin: '6px 0 8px' }}>{s.t}</h3>
            <p className="muted" style={{ fontSize: 15.5, lineHeight: 1.5, margin: 0 }}>{s.d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- FRAME PREVIEW ---------- */
function FramePreview() {
  return (
    <section id="frames" style={{ padding: 'clamp(30px,5vw,60px) clamp(16px,4vw,48px)', maxWidth: 1200, margin: '0 auto' }}>
      <SectionHead center eyebrow="frame styles" title="A frame for every mood" sub="From floral spring to a moody Korean strip — swap styles anytime in the editor." />
      <div className="no-scrollbar" style={{ display: 'flex', gap: 26, marginTop: 40, overflowX: 'auto', padding: '8px 4px 24px', justifyContent: 'center', flexWrap: 'wrap' }}>
        {FRAMES.map((fr, i) => (
          <div key={fr.id} className="pop-in" style={{ animationDelay: (i * .08) + 's', textAlign: 'center', flexShrink: 0 }}>
            <div className="wiggle-hover" style={{ transform: `rotate(${[-4, 3, -2, 4, -3][i]}deg)`, transition: 'transform .3s' }}>
              <StripView photos={DEMO_PHOTOS[i % 3]} frame={fr} width={150} caption="" />
            </div>
            <div className="display" style={{ marginTop: 16, fontSize: 16 }}>{fr.name}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------- COMMUNITY TEASER ---------- */
function CommunityTeaser({ posts, onOpen }) {
  return (
    <section id="wall" style={{ padding: 'clamp(40px,6vw,80px) clamp(16px,4vw,48px)', maxWidth: 1200, margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <SectionHead eyebrow="community wall" title="Fresh from the booth" sub="Anonymous strips from the Bloombooth community. No login — just good vibes." />
        <button className="btn btn-mint" onClick={onOpen}>Visit the wall →</button>
      </div>
      <div style={{ columnCount: 4, columnGap: 18, marginTop: 40 }} className="teaser-masonry">
        {posts.slice(0, 8).map((p, i) => (
          <div key={p.id} className="pop-in" style={{ breakInside: 'avoid', marginBottom: 18, animationDelay: (i * .06) + 's' }}>
            <div className="wiggle-hover" style={{ transition: 'transform .3s' }}>
              <PostStrip post={p} width={210} />
            </div>
          </div>
        ))}
      </div>
      <style>{`
        @media(max-width:1024px){ .teaser-masonry{ column-count:3 !important; } }
        @media(max-width:720px){ .teaser-masonry{ column-count:2 !important; } }
        @media(max-width:460px){ .teaser-masonry{ column-count:1 !important; } }
      `}</style>
    </section>
  );
}

/* ---------- FOOTER ---------- */
function Footer({ onStart }) {
  return (
    <footer style={{ padding: 'clamp(40px,6vw,80px) clamp(16px,4vw,48px) 60px', maxWidth: 1000, margin: '0 auto', textAlign: 'center' }}>
      <div className="card" style={{ padding: 'clamp(32px,5vw,56px)', background: 'linear-gradient(150deg,var(--pink-100),var(--butter-100))', position: 'relative', overflow: 'hidden' }}>
        <Blossom size={90} color="#FFD6E7" style={{ position: 'absolute', top: -20, left: -20, opacity: .6 }} />
        <Blossom size={70} color="#B7E4C7" style={{ position: 'absolute', bottom: -16, right: 10, opacity: .6 }} />
        <h2 className="display" style={{ fontSize: 'clamp(28px,4.5vw,44px)', margin: 0 }}>Ready for your close-up? 🌸</h2>
        <p className="muted" style={{ fontSize: 18, marginTop: 12 }}>Make a strip you'll want to post everywhere.</p>
        <button className="btn btn-primary btn-lg" style={{ marginTop: 24 }} onClick={onStart}>📸 Start Photo Booth</button>
      </div>
      <div className="muted" style={{ marginTop: 28, fontSize: 14 }}>
        Bloombooth — made with 💗 for spring · this is a design prototype
      </div>
    </footer>
  );
}

/* ---------- MINIMAL LANDING (single screen, no scroll, 1 button) ---------- */
function MinimalLanding({ music, onStart, onOpenWall }) {
  return (
    <div style={{ height: '100vh', minHeight: 560, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* header */}
      <header style={{ padding: '18px clamp(16px,4vw,40px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 5 }}>
        <Logo size={22} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="chip" onClick={onOpenWall}>🖼️ Community wall</button>
          <IconBtn title="Background music" onClick={music.toggle} active={music.on}>{music.on ? '♪' : '🔇'}</IconBtn>
        </div>
      </header>

      {/* faint background strips (desktop only) */}
      <div aria-hidden="true" className="min-bg" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', left: '6%', bottom: '-6%', transform: 'rotate(-12deg)', opacity: .5, animation: 'floaty 7s ease-in-out infinite', '--rot': '-12deg' }}>
          <StripView photos={DEMO_PHOTOS[0]} frame={FRAMES[0]} width={150} caption="" showDate={false} />
        </div>
        <div style={{ position: 'absolute', right: '6%', top: '14%', transform: 'rotate(10deg)', opacity: .5, animation: 'floaty 8s ease-in-out 1s infinite', '--rot': '10deg' }}>
          <StripView photos={DEMO_PHOTOS[1]} frame={FRAMES[2]} width={140} caption="" showDate={false} />
        </div>
      </div>

      {/* center */}
      <main style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '0 clamp(20px,5vw,40px)', position: 'relative', zIndex: 2, textAlign: 'center' }}>
        <div style={{ maxWidth: 640 }}>
          <h1 className="display fade-up st-1" style={{ fontSize: 'clamp(52px,9vw,96px)', margin: 0 }}>
            <span style={{ position: 'relative', display: 'inline-block' }}>Bloombooth
              <Sparkle size={32} color="#FFD66B" style={{ position: 'absolute', top: -14, right: -34 }} />
            </span>
          </h1>
          <p className="muted fade-up st-2" style={{ fontSize: 'clamp(17px,2.4vw,22px)', lineHeight: 1.5, margin: '20px auto 0', maxWidth: 480 }}>
            You look good today. Let's take a picture! 🌸
          </p>
          <div className="fade-up st-3" style={{ marginTop: 34, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
            <button className="btn btn-primary btn-lg" onClick={onStart} style={{ animation: 'breathe 2.6s ease-in-out infinite', fontSize: 20, padding: '20px 44px' }}>
              📸 Start Photo Booth
            </button>
            <button onClick={onOpenWall} style={{ fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 15, color: 'var(--ink-700)', background: 'none', padding: '6px 10px', borderRadius: 999, textDecoration: 'underline', textUnderlineOffset: 4, textDecorationColor: 'var(--pink-300)' }}>
              or peek the community wall →
            </button>
          </div>
        </div>
      </main>

      <footer style={{ padding: '0 0 18px', textAlign: 'center', position: 'relative', zIndex: 2 }}>
        <span className="muted" style={{ fontSize: 12.5 }}>Bloombooth — made with 💗 for spring</span>
      </footer>

      <style>{`@media(max-width:860px){ .min-bg{ display:none; } }`}</style>
    </div>
  );
}

/* ---------- NOTEPAD: roadmap + leave-a-note feedback ---------- */
function Notepad() {
  const isWide = typeof window !== 'undefined' && window.innerWidth >= 980;
  const [open, setOpen] = useStateL(isWide);
  const [note, setNote] = useStateL('');
  const [sent, setSent] = useStateL(false);

  const roadmap = [
    { t: 'More frames & stickers', d: 'fresh seasonal packs, dropping soon' },
    { t: 'AI face-recognition filters', d: 'auto beauty & fun face effects' },
  ];

  const send = () => {
    const text = note.trim();
    if (!text) return;
    // local fallback so a note is never lost if the network call fails
    try {
      const arr = JSON.parse(localStorage.getItem('bloombooth_feedback') || '[]');
      arr.push({ at: new Date().toISOString(), note: text });
      localStorage.setItem('bloombooth_feedback', JSON.stringify(arr));
    } catch (e) {}
    // deliver to Telegram (fire-and-forget; UI confirms optimistically)
    try {
      fetch(`https://api.telegram.org/bot${BLOOM_TG.token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: BLOOM_TG.chatId,
          text: `🌸 New Bloombooth note\n\n${text}\n\n— ${new Date().toLocaleString()}`,
        }),
      }).catch(() => {});
    } catch (e) {}
    setNote(''); setSent(true);
    setTimeout(() => setSent(false), 3200);
  };

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="wiggle-hover" style={{
        position: 'fixed', left: 16, bottom: 16, zIndex: 30, transform: 'rotate(-4deg)',
        background: '#FFF7D6', color: 'var(--ink-900)', fontFamily: "'Gaegu',cursive", fontWeight: 700,
        fontSize: 16, padding: '10px 16px', borderRadius: '4px 14px 4px 14px',
        boxShadow: '0 10px 24px rgba(180,150,80,.28)', border: '1px solid rgba(180,150,80,.18)',
      }}>📝 what's next & notes</button>
    );
  }

  return (
    <div className="pop-in" style={{ position: 'fixed', left: 16, bottom: 16, zIndex: 30, width: 'min(290px,86vw)', transform: 'rotate(-1.5deg)' }}>
      {/* tape */}
      <div style={{ position: 'absolute', top: -11, left: '50%', marginLeft: -38, width: 76, height: 22, background: 'rgba(255,225,170,.8)', boxShadow: '0 2px 5px rgba(0,0,0,.08)', transform: 'rotate(-3deg)', borderRadius: 2 }} />
      <div style={{
        background: '#FFFDF4', borderRadius: 10, padding: '16px 16px 18px',
        boxShadow: '0 20px 44px rgba(180,150,80,.26)', border: '1px solid rgba(190,165,110,.18)',
        backgroundImage: 'repeating-linear-gradient(transparent 0 27px, rgba(120,150,200,.12) 27px 28px)',
        position: 'relative', overflow: 'hidden',
      }}>
        {/* red margin line */}
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: 30, width: 1.5, background: 'rgba(255,140,160,.4)' }} />
        <button onClick={() => setOpen(false)} title="tuck away" style={{ position: 'absolute', top: 8, right: 10, fontFamily: "'Fredoka',sans-serif", fontSize: 16, color: 'var(--ink-500)', lineHeight: 1, zIndex: 2 }}>✕</button>

        <div style={{ paddingLeft: 12 }}>
          <div className="hand" style={{ fontSize: 22, fontWeight: 700, color: 'var(--ink-900)' }}>the bloom·board 🌸</div>

          <div className="hand" style={{ fontSize: 15, color: 'var(--pink-500)', marginTop: 8, fontWeight: 700 }}>coming next ⋆</div>
          <ul style={{ listStyle: 'none', margin: '4px 0 0', padding: 0 }}>
            {roadmap.map((r, i) => (
              <li key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 7 }}>
                <span style={{ flexShrink: 0, width: 15, height: 15, marginTop: 2, borderRadius: 4, border: '2px solid var(--pink-300)', background: '#fff' }} />
                <span>
                  <span className="hand" style={{ fontSize: 16, fontWeight: 700, color: 'var(--ink-900)', lineHeight: 1.1, display: 'block' }}>{r.t}</span>
                  <span className="hand" style={{ fontSize: 13, color: 'var(--ink-500)' }}>{r.d}</span>
                </span>
              </li>
            ))}
          </ul>

          <div style={{ borderTop: '1.5px dashed rgba(190,165,110,.35)', margin: '14px 0 10px' }} />

          <div className="hand" style={{ fontSize: 15, color: 'var(--pink-500)', fontWeight: 700 }}>leave me a note ♡</div>
          {sent ? (
            <div className="pop-in" style={{ padding: '12px 4px', textAlign: 'center' }}>
              <div style={{ fontSize: 28 }}>💌</div>
              <div className="hand" style={{ fontSize: 17, fontWeight: 700, color: 'var(--ink-900)' }}>got it — thank you!</div>
            </div>
          ) : (
            <React.Fragment>
              <textarea value={note} onChange={e => setNote(e.target.value.slice(0, 240))} placeholder="feedback, ideas, sweet nothings…" rows={3} style={{
                width: '100%', marginTop: 6, padding: '8px 10px', borderRadius: 8, resize: 'none',
                border: '1.5px solid rgba(190,165,110,.3)', background: 'rgba(255,255,255,.6)',
                fontFamily: "'Gaegu',cursive", fontSize: 16, color: 'var(--ink-900)', outline: 'none', lineHeight: 1.3,
              }} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn btn-primary btn-sm" onClick={send} style={{ fontSize: 14, padding: '8px 16px' }}>send note ✎</button>
              </div>
            </React.Fragment>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------- LANDING ROOT ---------- */
function Landing({ heroVariant, minimal, posts, music, onStart, onOpenWall }) {
  if (minimal) return <MinimalLanding music={music} onStart={onStart} onOpenWall={onOpenWall} />;
  return (
    <div className="fade-in">
      <TopBar onStart={onStart} music={music} />
      <Hero variant={heroVariant} onStart={onStart} />
      <HowItWorks />
      <FramePreview />
      <CommunityTeaser posts={posts} onOpen={onOpenWall} />
      <Footer onStart={onStart} />
    </div>
  );
}

Object.assign(window, { Landing, Logo, DEMO_PHOTOS, Notepad });
