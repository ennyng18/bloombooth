/* ============================================================
   BLOOMBOOTH · camera.jsx
   Webcam (+ fallback), live filters, countdown, 4-shot capture
   ============================================================ */
const { useState: useS, useEffect: useE, useRef: useR, useCallback: useCb } = React;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

/* ---- shared sfx audio context ---- */
let _sfx = null;
function sfx() {
  if (!_sfx) { try { _sfx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { _sfx = null; } }
  if (_sfx && _sfx.state === 'suspended') _sfx.resume();
  return _sfx;
}
function beep(freq = 660, dur = 0.12) {
  const ctx = sfx(); if (!ctx) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine'; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur + 0.02);
}
function shutterSfx() {
  const ctx = sfx(); if (!ctx) return;
  const buf = ctx.createBuffer(1, ctx.sampleRate * 0.08, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 2);
  const src = ctx.createBufferSource(); src.buffer = buf;
  const g = ctx.createGain(); g.gain.value = 0.25;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1200;
  src.connect(hp); hp.connect(g); g.connect(ctx.destination); src.start();
}

/* ---- capture a frame from <video> with filter baked in ---- */
function captureFrame(video, filter, mirror = true) {
  const vw = video.videoWidth || 1280, vh = video.videoHeight || 960;
  const ratio = 4 / 3;
  let sw = vw, sh = vw / ratio;
  if (sh > vh) { sh = vh; sw = vh * ratio; }
  const sx = (vw - sw) / 2, sy = (vh - sh) / 2;
  const W = 880, H = 660;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  ctx.save();
  if (mirror) { ctx.translate(W, 0); ctx.scale(-1, 1); }
  ctx.filter = filter.css === 'none' ? 'none' : filter.css;
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, W, H);
  ctx.restore();
  if (filter.overlay) {
    ctx.save();
    try { ctx.globalCompositeOperation = filter.overlay.blend; } catch (e) {}
    ctx.fillStyle = filter.overlay.color; ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  return c.toDataURL('image/jpeg', 0.92);
}

/* ---- pretty fallback photo (no camera) ---- */
const FB_GRADS = [
  ['#FFD6E7', '#FFB3CC', '#FFE08A'], ['#D9F0E1', '#B7E4C7', '#DCEEFF'],
  ['#E9DEFF', '#FFD6E7', '#DCEEFF'], ['#FFF0B8', '#FFD6E7', '#FFB3CC'],
];
function simulatedPhoto(i, filter) {
  const W = 880, H = 660;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d');
  const cols = FB_GRADS[i % FB_GRADS.length];
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // soft light blobs
  for (let k = 0; k < 5; k++) {
    const rg = ctx.createRadialGradient(Math.random() * W, Math.random() * H, 10, Math.random() * W, Math.random() * H, 240);
    rg.addColorStop(0, 'rgba(255,255,255,.35)'); rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
  }
  // blossom watermark
  ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.font = '120px serif'; ctx.textAlign = 'center';
  ctx.fillText('✿', W / 2, H / 2 + 44);
  if (filter && filter.overlay) {
    ctx.save(); try { ctx.globalCompositeOperation = filter.overlay.blend; } catch (e) {}
    ctx.fillStyle = filter.overlay.color; ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  return c.toDataURL('image/jpeg', 0.9);
}

/* ============================================================
   CameraScreen
   ============================================================ */
function CameraScreen({ onHome, onDone, music }) {
  const [status, setStatus] = useS('init');     // init | live | fallback
  const [filterId, setFilterId] = useS('softglow');
  const [phase, setPhase] = useS('preview');    // preview | counting | review
  const [count, setCount] = useS(null);
  const [shotIndex, setShotIndex] = useS(-1);
  const [shots, setShots] = useS([]);
  const [flash, setFlash] = useS(false);

  const videoRef = useR(null);
  const streamRef = useR(null);
  const filterRef = useR(filterId);
  const statusRef = useR(status);
  useE(() => { filterRef.current = filterId; }, [filterId]);
  useE(() => { statusRef.current = status; }, [status]);

  const filter = filterById(filterId);

  /* request webcam */
  useE(() => {
    let cancelled = false;
    const timeout = setTimeout(() => { if (!cancelled) setStatus(s => s === 'init' ? 'fallback' : s); }, 3500);
    (async () => {
      try {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('no api');
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } }, audio: false });
        if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
        streamRef.current = stream;
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play().catch(() => {}); }
        clearTimeout(timeout);
        setStatus('live');
      } catch (e) {
        clearTimeout(timeout);
        setStatus('fallback');
      }
    })();
    return () => { cancelled = true; clearTimeout(timeout); if (streamRef.current) streamRef.current.getTracks().forEach(t => t.stop()); };
  }, []);

  const doFlash = useCb(() => { setFlash(true); setTimeout(() => setFlash(false), 220); }, []);

  const runStrip = useCb(async () => {
    setPhase('counting'); setShots([]);
    const caps = [];
    for (let i = 0; i < 4; i++) {
      setShotIndex(i);
      for (let n = 3; n >= 1; n--) { setCount(n); beep(620 + (3 - n) * 80); await sleep(780); }
      setCount(0); doFlash(); shutterSfx(); beep(1040, 0.08);
      const f = filterById(filterRef.current);
      const cap = statusRef.current === 'live' && videoRef.current
        ? captureFrame(videoRef.current, f) : simulatedPhoto(i, f);
      caps.push({ type: 'img', src: cap });
      setShots(caps.slice());
      await sleep(640);
    }
    setCount(null); setShotIndex(-1); setPhase('review');
  }, [doFlash]);

  const retake = () => { setShots([]); setPhase('preview'); };

  return (
    <div className="fade-in" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <CamHeader onHome={onHome} music={music} status={status} />

      <div style={{ flex: 1, display: 'grid', placeItems: 'center', padding: '8px clamp(12px,3vw,32px) 24px' }}>
        <div style={{ width: '100%', maxWidth: 560 }}>

          {/* viewfinder */}
          <div className="card" style={{ padding: 14, borderRadius: 28, position: 'relative', background: '#fff' }}>
            <div style={{
              position: 'relative', borderRadius: 18, overflow: 'hidden',
              aspectRatio: '4/3', background: 'linear-gradient(150deg,#FFE9F1,#DCEEFF)',
            }}>
              <video ref={videoRef} playsInline muted autoPlay style={{
                position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
                transform: 'scaleX(-1)', filter: filter.css === 'none' ? 'none' : filter.css,
                display: status === 'live' ? 'block' : 'none',
              }} />

              {/* fallback / loading face */}
              {status !== 'live' && (
                <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center', filter: filter.css === 'none' ? 'none' : filter.css }}>
                  <div>
                    <div style={{ fontSize: 60, animation: 'breathe 3s ease-in-out infinite' }}>{status === 'init' ? '📷' : '🌸'}</div>
                    <div className="display" style={{ marginTop: 8, color: '#fff', fontSize: 18, textShadow: '0 2px 8px rgba(0,0,0,.15)' }}>
                      {status === 'init' ? 'waking up the camera…' : 'demo mode · pretty placeholders'}
                    </div>
                  </div>
                </div>
              )}

              {/* filter color overlay (preview) */}
              {filter.overlay && (
                <div style={{ position: 'absolute', inset: 0, background: filter.overlay.color, mixBlendMode: filter.overlay.blend, pointerEvents: 'none' }} />
              )}
              {filter.bloom && (
                <div style={{ position: 'absolute', inset: 0, boxShadow: 'inset 0 0 80px rgba(255,240,220,.6)', pointerEvents: 'none' }} />
              )}

              {/* corner viewfinder ticks */}
              <Ticks />

              {/* progress pill */}
              {phase !== 'review' && (
                <div className="glass" style={{ position: 'absolute', top: 12, left: 12, padding: '6px 12px', borderRadius: 999, display: 'flex', alignItems: 'center', gap: 8, fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 13 }}>
                  <span style={{ color: 'var(--pink-500)' }}>●</span>
                  {phase === 'counting' ? `Shot ${shotIndex + 1} / 4` : 'ready · 4 shots'}
                </div>
              )}
              {/* dot progress */}
              {phase === 'counting' && (
                <div style={{ position: 'absolute', top: 14, right: 14, display: 'flex', gap: 6 }}>
                  {[0, 1, 2, 3].map(i => (
                    <span key={i} style={{ width: 9, height: 9, borderRadius: 999, background: i < shots.length ? 'var(--pink-500)' : 'rgba(255,255,255,.7)', boxShadow: '0 1px 3px rgba(0,0,0,.15)' }} />
                  ))}
                </div>
              )}

              {/* countdown number */}
              {count > 0 && (
                <div key={count} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                  <div style={{
                    fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: 150, color: '#fff',
                    textShadow: '0 8px 30px rgba(255,111,156,.5)', animation: 'countPop .78s var(--ease-bounce)',
                  }}>{count}</div>
                </div>
              )}
              {count === 0 && (
                <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                  <div className="hand" style={{ fontSize: 64, color: '#fff', textShadow: '0 6px 20px rgba(0,0,0,.2)', animation: 'countPop .5s var(--ease-bounce)' }}>smile! ♡</div>
                </div>
              )}

              {/* shutter flash */}
              {flash && <div style={{ position: 'absolute', inset: 0, background: '#fff', animation: 'flashFade .22s ease' }} />}

              {/* review: show the 4 captured shots */}
              {phase === 'review' && shots.length > 0 && (
                <div className="fade-in" style={{ position: 'absolute', inset: 0, background: '#fff', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, padding: 6 }}>
                  {shots.map((s, i) => (
                    <div key={i} style={{ position: 'relative', borderRadius: 10, overflow: 'hidden', background: 'var(--pink-100)' }}>
                      <img src={s.src} alt={'shot ' + (i + 1)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <span style={{ position: 'absolute', top: 6, left: 6, fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 11, color: '#fff', background: 'rgba(74,46,60,.5)', padding: '2px 7px', borderRadius: 999 }}>{i + 1}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* thumbnails of captured shots */}
            {shots.length > 0 && phase !== 'review' && (
              <div style={{ display: 'flex', gap: 8, marginTop: 12, justifyContent: 'center' }}>
                {[0, 1, 2, 3].map(i => (
                  <div key={i} style={{ width: 56, height: 42, borderRadius: 8, overflow: 'hidden', background: 'var(--pink-100)', border: '2px solid var(--pink-200)', boxShadow: 'var(--sh-sm)' }}>
                    {shots[i] && <img src={shots[i].src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ===== controls ===== */}
          {phase === 'preview' && (
            <div className="fade-up" style={{ marginTop: 18 }}>
              <FilterRail filterId={filterId} setFilterId={setFilterId} />
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: 18 }}>
                <button className="btn btn-primary btn-lg" onClick={runStrip} style={{ animation: 'breathe 2.6s ease-in-out infinite' }}>
                  ✿ Take 4 photos
                </button>
              </div>
              <p className="muted" style={{ textAlign: 'center', marginTop: 12, fontSize: 14 }}>
                {status === 'fallback' ? "Camera blocked — we'll use dreamy placeholders so you can try the full flow." : 'Pick a filter, strike a pose, and smile through the countdown ✨'}
              </p>
            </div>
          )}

          {phase === 'counting' && (
            <div style={{ textAlign: 'center', marginTop: 18 }}>
              <div className="chip" style={{ pointerEvents: 'none' }}>📸 hold still… capturing your strip</div>
            </div>
          )}

          {phase === 'review' && (
            <div className="fade-up" style={{ marginTop: 18, textAlign: 'center' }}>
              <div className="display" style={{ fontSize: 22 }}>Cuteness captured! 🌸</div>
              <p className="muted" style={{ fontSize: 15, marginTop: 4 }}>Love them? Decorate your strip next.</p>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
                <button className="btn btn-ghost" onClick={retake}>↺ Retake all</button>
                <button className="btn btn-primary" onClick={() => onDone(shots, filterId)}>Decorate strip →</button>
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes countPop { 0%{ transform:scale(.4); opacity:0; } 40%{ transform:scale(1.1); opacity:1; } 100%{ transform:scale(1); opacity:1; } }
        @keyframes flashFade { from{ opacity:1; } to{ opacity:0; } }
      `}</style>
    </div>
  );
}

function Ticks() {
  const base = { position: 'absolute', width: 22, height: 22, border: '3px solid rgba(255,255,255,.8)', pointerEvents: 'none' };
  return (
    <React.Fragment>
      <div style={{ ...base, top: 12, left: 12, borderRight: 'none', borderBottom: 'none', borderRadius: '8px 0 0 0' }} />
      <div style={{ ...base, top: 12, right: 12, borderLeft: 'none', borderBottom: 'none', borderRadius: '0 8px 0 0' }} />
      <div style={{ ...base, bottom: 12, left: 12, borderRight: 'none', borderTop: 'none', borderRadius: '0 0 0 8px' }} />
      <div style={{ ...base, bottom: 12, right: 12, borderLeft: 'none', borderTop: 'none', borderRadius: '0 0 8px 0' }} />
    </React.Fragment>
  );
}

function FilterRail({ filterId, setFilterId }) {
  return (
    <div className="no-scrollbar" style={{ display: 'flex', gap: 10, overflowX: 'auto', padding: '4px 2px', justifyContent: 'center', flexWrap: 'wrap' }}>
      {FILTERS.map(f => (
        <button key={f.id} onClick={() => setFilterId(f.id)} className={'chip' + (filterId === f.id ? ' active' : '')} style={{ flexShrink: 0 }}>
          <span style={{ fontSize: 16 }}>{f.emoji}</span> {f.name}
        </button>
      ))}
    </div>
  );
}

function CamHeader({ onHome, music, status }) {
  return (
    <header style={{ padding: '16px clamp(16px,4vw,40px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
      <button className="chip" onClick={onHome}>← Home</button>
      <Logo size={20} />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <span className="chip" style={{ pointerEvents: 'none', background: status === 'live' ? 'var(--mint-200)' : 'var(--butter-200)' }}>
          {status === 'live' ? '🟢 live' : status === 'init' ? '◌ …' : '◍ demo'}
        </span>
        <IconBtn title="Music" onClick={music.toggle} active={music.on}>{music.on ? '♪' : '🔇'}</IconBtn>
      </div>
    </header>
  );
}

window.CameraScreen = CameraScreen;
