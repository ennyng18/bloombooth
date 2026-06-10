/* ============================================================
   BLOOMBOOTH · export.jsx
   Final strip · HD download · QR code · share to wall
   ============================================================ */
const { useState: useSx, useRef: useRx, useEffect: useEx } = React;

function ExportScreen({ photos, strip, onHome, onBack, onPublish, music }) {
  const safePhotos = photos && photos.length === 4 ? photos
    : [{ grad: ['#FFD6E7', '#FFC2D1'] }, { grad: ['#FFE3EE', '#FFB3CC'] }, { grad: ['#FFC2D1', '#FF9BBA'] }, { grad: ['#FFD6E7', '#FFE08A'] }];
  const st = strip || { frame: 'floral', stickers: [], caption: '', showDate: true };

  const stripRef = useRx(null);
  const canvasCache = useRx(null);
  const [busy, setBusy] = useSx(false);
  const [published, setPublished] = useSx(false);
  const [name, setName] = useSx('');
  const [confetti] = useSx(() => Array.from({ length: 18 }, (_, i) => ({
    id: i, glyph: ['🌸', '💕', '⭐', '🌷', '✨', '🎀'][i % 6],
    left: Math.random() * 100, delay: Math.random() * 0.4, dur: 1.6 + Math.random() * 1.2, rot: Math.random() * 360,
  })));

  const shareId = useRx('s' + uid()).current;

  const renderCanvas = async () => {
    if (canvasCache.current) return canvasCache.current;
    const c = await html2canvas(stripRef.current, { backgroundColor: null, scale: 3, useCORS: true, logging: false });
    canvasCache.current = c;
    return c;
  };

  const download = async () => {
    setBusy(true);
    try {
      const c = await renderCanvas();
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = `bloombooth-${shareId}.png`;
      a.click();
    } catch (e) { console.warn(e); }
    setBusy(false);
  };

  const publish = async () => {
    setBusy(true);
    try {
      const c = await renderCanvas();
      const img = c.toDataURL('image/jpeg', 0.82);
      await onPublish({ img, frame: st.frame, name: name.trim() || 'anonymous bloom', caption: st.caption });
      setPublished(true);
    } catch (e) { console.warn(e); }
    setBusy(false);
  };

  return (
    <div className="fade-in" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative' }}>
      {/* confetti */}
      <div className="deco-layer" aria-hidden="true">
        {confetti.map(c => (
          <div key={c.id} style={{ position: 'absolute', left: c.left + 'vw', top: '-6vh', fontSize: 22, animation: `confettiFall ${c.dur}s ease-in ${c.delay}s forwards`, transform: `rotate(${c.rot}deg)` }}>{c.glyph}</div>
        ))}
      </div>

      <EditHeader onHome={onHome} onBack={onBack} music={music} onDone={onHome} backLabel="← Edit" doneLabel="Done ✓" />

      <div className="exp-grid" style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(300px,1fr) minmax(320px,400px)', gap: 30, maxWidth: 980, width: '100%', margin: '0 auto', padding: '8px clamp(16px,3vw,32px) 40px', alignItems: 'center' }}>

        {/* strip */}
        <div style={{ display: 'grid', placeItems: 'center' }}>
          <div style={{ animation: 'breathe 5s ease-in-out infinite' }}>
            <StripView photos={safePhotos} frame={frameById(st.frame)} stickers={st.stickers}
              caption={st.caption} showDate={st.showDate} width={300} stripRef={stripRef} />
          </div>
        </div>

        {/* actions */}
        <div>
          <div className="display" style={{ fontSize: 'clamp(26px,3.4vw,36px)' }}>Your strip is ready! 🎉</div>
          <p className="muted" style={{ fontSize: 16, marginTop: 8, lineHeight: 1.5 }}>Save it in HD, or post it to the community wall for everyone to see.</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 22 }}>
            <button className="btn btn-primary" style={{ justifyContent: 'center' }} onClick={download} disabled={busy}>
              {busy ? '✿ rendering…' : '⬇ Download HD photo'}
            </button>
          </div>

          {/* share to wall */}
          <div className="card" style={{ marginTop: 18, padding: 18, background: 'linear-gradient(150deg,var(--mint-100),var(--card-soft))' }}>
            {!published ? (
              <React.Fragment>
                <div className="display" style={{ fontSize: 18 }}>🌸 Share to the wall</div>
                <p className="muted" style={{ fontSize: 13, margin: '4px 0 12px' }}>Anonymous & login-free. Add a name if you like.</p>
                <input value={name} onChange={e => setName(e.target.value.slice(0, 18))} placeholder="nickname (optional)" style={{
                  width: '100%', padding: '12px 14px', borderRadius: 12, border: '2px solid var(--mint-300)',
                  fontFamily: 'var(--f-body)', fontWeight: 600, fontSize: 15, background: '#fff', outline: 'none', marginBottom: 12,
                }} />
                <button className="btn btn-mint" style={{ width: '100%', justifyContent: 'center' }} onClick={publish} disabled={busy}>
                  {busy ? 'posting…' : 'Post to community wall →'}
                </button>
              </React.Fragment>
            ) : (
              <div style={{ textAlign: 'center', padding: '6px 0' }}>
                <div style={{ fontSize: 40 }}>🎀</div>
                <div className="display" style={{ fontSize: 18, marginTop: 4 }}>Posted to the wall!</div>
                <p className="muted" style={{ fontSize: 13, marginTop: 4 }}>Taking you there…</p>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={onBack}>← Keep editing</button>
            <button className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={onHome}>✿ Make another</button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes confettiFall { to { transform: translateY(108vh) rotate(540deg); opacity: 0; } }
        @media(max-width:820px){ .exp-grid{ grid-template-columns:1fr !important; } }
      `}</style>
    </div>
  );
}

window.ExportScreen = ExportScreen;
