/* ============================================================
   BLOOMBOOTH · editor.jsx
   Frame picker · drag/scale/rotate stickers · caption · date
   ============================================================ */
const { useState: useSe, useRef: useRe, useEffect: useEe, useCallback: useCbe } = React;

function EditorScreen({ photos, filterId, strip, defaultFrame, onHome, onBack, onDone, music }) {
  const safePhotos = photos && photos.length === 4 ? photos
    : [{ grad: ['#FFD6E7', '#FFC2D1'] }, { grad: ['#FFE3EE', '#FFB3CC'] }, { grad: ['#FFC2D1', '#FF9BBA'] }, { grad: ['#FFD6E7', '#FFE08A'] }];

  const [frameId, setFrameId] = useSe((strip && strip.frame) || defaultFrame || 'floral');
  const [stickers, setStickers] = useSe((strip && strip.stickers) || []);
  const [caption, setCaption] = useSe((strip && strip.caption) || '');
  const [showDate, setShowDate] = useSe(strip ? strip.showDate !== false : true);
  const [selected, setSelected] = useSe(null);
  const [tab, setTab] = useSe('frames'); // frames | stickers | text

  const wrapRef = useRe(null);
  const drag = useRe(null);

  const STRIP_W = 300;
  const VS = STRIP_W / 230; // strip internal scale

  const addSticker = (glyph) => {
    const id = uid();
    setStickers(s => [...s, { id, glyph, x: 0.5, y: 0.3 + Math.random() * 0.4, scale: 1, rot: (Math.random() * 30 - 15) }]);
    setSelected(id);
  };
  const addImageSticker = (img) => {
    const id = uid();
    setStickers(s => [...s, { id, img, x: 0.5, y: 0.28 + Math.random() * 0.44, scale: 0.85, rot: (Math.random() * 24 - 12) }]);
    setSelected(id);
  };
  const updateSticker = (id, patch) => setStickers(s => s.map(k => k.id === id ? { ...k, ...patch } : k));
  const removeSticker = (id) => { setStickers(s => s.filter(k => k.id !== id)); setSelected(null); };

  const relFromEvent = (e) => {
    const r = wrapRef.current.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, r };
  };

  const onStickerDown = (e, id) => {
    e.preventDefault(); e.stopPropagation();
    setSelected(id);
    const st = stickers.find(k => k.id === id);
    const p = relFromEvent(e);
    drag.current = { mode: 'move', id, startPx: { x: e.clientX, y: e.clientY }, startXY: { x: st.x, y: st.y }, rect: p.r };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const onHandleDown = (e, id) => {
    e.preventDefault(); e.stopPropagation();
    const st = stickers.find(k => k.id === id);
    const r = wrapRef.current.getBoundingClientRect();
    const cx = r.left + st.x * r.width, cy = r.top + st.y * r.height;
    const startDist = Math.hypot(e.clientX - cx, e.clientY - cy);
    const startAng = Math.atan2(e.clientY - cy, e.clientX - cx);
    drag.current = { mode: 'transform', id, cx, cy, startDist: Math.max(8, startDist), startAng, startScale: st.scale, startRot: st.rot };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const onMove = useCbe((e) => {
    const d = drag.current; if (!d) return;
    if (d.mode === 'move') {
      const dx = (e.clientX - d.startPx.x) / d.rect.width;
      const dy = (e.clientY - d.startPx.y) / d.rect.height;
      updateSticker(d.id, { x: clamp(d.startXY.x + dx, 0.04, 0.96), y: clamp(d.startXY.y + dy, 0.03, 0.97) });
    } else {
      const dist = Math.hypot(e.clientX - d.cx, e.clientY - d.cy);
      const ang = Math.atan2(e.clientY - d.cy, e.clientX - d.cx);
      const scale = clamp(d.startScale * (dist / d.startDist), 0.4, 3.4);
      const rot = d.startRot + (ang - d.startAng) * 180 / Math.PI;
      updateSticker(d.id, { scale, rot });
    }
  }, [stickers]);

  const onUp = useCbe(() => {
    drag.current = null;
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  }, [onMove]);

  const selSticker = stickers.find(k => k.id === selected);

  const finish = () => onDone({ frame: frameId, stickers, caption, showDate });

  return (
    <div className="fade-in" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <EditHeader onHome={onHome} onBack={onBack} music={music} onDone={finish} />

      <div className="edit-grid" style={{ flex: 1, display: 'grid', gridTemplateColumns: 'minmax(320px,1fr) minmax(340px,400px)', gap: 24, maxWidth: 1080, width: '100%', margin: '0 auto', padding: '8px clamp(16px,3vw,32px) 32px', alignItems: 'start' }}>

        {/* ===== canvas ===== */}
        <div style={{ display: 'grid', placeItems: 'center', position: 'sticky', top: 12 }}>
          <div style={{ position: 'relative' }} onPointerDown={() => setSelected(null)}>
            <div ref={wrapRef} style={{ position: 'relative', width: STRIP_W }}>
              <StripView photos={safePhotos} frame={frameById(frameId)} stickers={stickers}
                caption={caption} showDate={showDate} width={STRIP_W}
                stickerLayer={{ onDown: onStickerDown, selected }} />

              {/* selection handles */}
              {selSticker && (() => {
                const px = selSticker.x * STRIP_W;
                const r = wrapRef.current ? wrapRef.current.getBoundingClientRect() : { height: STRIP_W * 3.4 };
                const py = selSticker.y * (r.height || STRIP_W * 3.4);
                const off = (selSticker.img ? 80 : 34) * VS * selSticker.scale * 0.5 + 6;
                return (
                  <React.Fragment>
                    {/* delete */}
                    <button onPointerDown={(e) => { e.stopPropagation(); removeSticker(selSticker.id); }} style={{
                      position: 'absolute', left: px - off, top: py - off, transform: 'translate(-50%,-50%)',
                      width: 26, height: 26, borderRadius: 999, background: '#fff', color: 'var(--pink-500)',
                      boxShadow: 'var(--sh-sm)', fontSize: 14, fontWeight: 700, zIndex: 20, lineHeight: 1,
                    }}>✕</button>
                    {/* scale + rotate handle */}
                    <button onPointerDown={(e) => onHandleDown(e, selSticker.id)} title="drag to resize & rotate" style={{
                      position: 'absolute', left: px + off, top: py + off, transform: 'translate(-50%,-50%)',
                      width: 26, height: 26, borderRadius: 999, background: 'linear-gradient(135deg,var(--pink-400),var(--pink-500))',
                      color: '#fff', boxShadow: 'var(--sh-sm)', fontSize: 13, zIndex: 20, cursor: 'nwse-resize', touchAction: 'none', lineHeight: 1,
                    }}>⤡</button>
                  </React.Fragment>
                );
              })()}
            </div>
            {stickers.length === 0 && (
              <div className="muted" style={{ textAlign: 'center', marginTop: 14, fontSize: 13 }}>tap a sticker to add it · drag to move · pinch-handle to resize</div>
            )}
          </div>
        </div>

        {/* ===== controls ===== */}
        <div className="card" style={{ padding: 18, borderRadius: 26 }}>
          {/* tabs */}
          <div style={{ display: 'flex', gap: 6, background: 'var(--pink-50)', padding: 5, borderRadius: 999, marginBottom: 18 }}>
            {[['frames', '🖼️ Frames'], ['stickers', '✿ Stickers'], ['text', '✎ Caption']].map(([id, label]) => (
              <button key={id} onClick={() => setTab(id)} style={{
                flex: 1, padding: '10px 8px', borderRadius: 999, fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 14,
                background: tab === id ? '#fff' : 'transparent', color: tab === id ? 'var(--pink-500)' : 'var(--ink-500)',
                boxShadow: tab === id ? 'var(--sh-sm)' : 'none', transition: 'all .2s',
              }}>{label}</button>
            ))}
          </div>

          {tab === 'frames' && (
            <div className="fade-in">
              <div className="eyebrow" style={{ marginBottom: 12 }}>pick a frame</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }}>
                {FRAMES.map(fr => (
                  <button key={fr.id} onClick={() => setFrameId(fr.id)} style={{
                    padding: 8, borderRadius: 16, background: frameId === fr.id ? 'var(--pink-100)' : 'var(--card-soft)',
                    border: frameId === fr.id ? '2px solid var(--pink-400)' : '2px solid transparent', transition: 'all .2s', cursor: 'pointer',
                  }}>
                    <div style={{ pointerEvents: 'none' }}><StripView photos={safePhotos} frame={fr} width={72} showDate={false} caption="" /></div>
                    <div className="display" style={{ fontSize: 11.5, marginTop: 8, color: 'var(--ink-700)' }}>{fr.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'stickers' && (
            <div className="fade-in">
              <div className="no-scrollbar" style={{ maxHeight: 330, overflowY: 'auto', margin: '0 -4px', padding: '2px 4px' }}>
                <div className="eyebrow" style={{ marginBottom: 10 }}>scrapbook stickers ✿</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 7, marginBottom: 16 }}>
                  {IMAGE_STICKERS.map((src, i) => (
                    <button key={i} onClick={() => addImageSticker(src)} className="wiggle-hover" style={{
                      aspectRatio: '1', borderRadius: 12, background: 'var(--card-soft)', padding: 6,
                      display: 'grid', placeItems: 'center', boxShadow: 'var(--sh-sm)', transition: 'transform .15s', overflow: 'hidden',
                    }}>
                      <img src={src} alt="" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', pointerEvents: 'none' }} />
                    </button>
                  ))}
                </div>
                <div className="eyebrow" style={{ marginBottom: 10 }}>emoji & doodles ✨</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 7 }}>
                  {STICKER_SET.map((g, i) => (
                    <button key={i} onClick={() => addSticker(g)} className="wiggle-hover" style={{
                      aspectRatio: '1', borderRadius: 12, background: 'var(--card-soft)', fontSize: g.length > 2 ? 12 : 22,
                      display: 'grid', placeItems: 'center', boxShadow: 'var(--sh-sm)', transition: 'transform .15s', overflow: 'hidden',
                    }}>{g}</button>
                  ))}
                </div>
              </div>
              {selSticker ? (
                <div style={{ marginTop: 18, padding: 14, borderRadius: 16, background: 'var(--pink-50)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span className="display" style={{ fontSize: 15, display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                      {selSticker.img ? <img src={selSticker.img} alt="" style={{ height: 24, width: 'auto' }} /> : <span style={{ fontSize: 18 }}>{selSticker.glyph}</span>}
                      selected
                    </span>
                    <button className="btn btn-ghost btn-sm" onClick={() => removeSticker(selSticker.id)}>Delete</button>
                  </div>
                  <Slider label="Size" min={0.4} max={3.4} step={0.05} value={selSticker.scale} onChange={v => updateSticker(selSticker.id, { scale: v })} />
                  <Slider label="Rotate" min={-180} max={180} step={1} value={selSticker.rot} onChange={v => updateSticker(selSticker.id, { rot: v })} />
                </div>
              ) : (
                <p className="muted" style={{ fontSize: 13, marginTop: 14 }}>{stickers.length ? 'Tap a sticker on the strip to edit it.' : 'Your stickers will appear on the strip — drag them anywhere.'}</p>
              )}
            </div>
          )}

          {tab === 'text' && (
            <div className="fade-in">
              <div className="eyebrow" style={{ marginBottom: 12 }}>caption</div>
              <input value={caption} onChange={e => setCaption(e.target.value.slice(0, 28))} placeholder="say something cute…" style={{
                width: '100%', padding: '14px 16px', borderRadius: 14, border: '2px solid var(--pink-200)',
                fontFamily: 'var(--f-hand)', fontSize: 20, color: 'var(--ink-900)', background: 'var(--card-soft)', outline: 'none',
              }} />
              <div className="muted" style={{ fontSize: 12, marginTop: 6, textAlign: 'right' }}>{caption.length}/28</div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 22, padding: '12px 14px', borderRadius: 14, background: 'var(--card-soft)' }}>
                <div style={{ minWidth: 0 }}>
                  <div className="display" style={{ fontSize: 15, whiteSpace: 'nowrap' }}>Date stamp</div>
                  <div className="muted" style={{ fontSize: 12 }}>{todayStamp()}</div>
                </div>
                <Toggle on={showDate} onClick={() => setShowDate(v => !v)} />
              </div>
            </div>
          )}

          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 22 }} onClick={finish}>
            Looks perfect → Export ♡
          </button>
        </div>
      </div>

      <style>{`
        @media(max-width:820px){ .edit-grid{ grid-template-columns:1fr !important; } .edit-grid > div:first-child{ position:static !important; } }
      `}</style>
    </div>
  );
}

function Slider({ label, min, max, step, value, onChange }) {
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 13, color: 'var(--ink-700)', marginBottom: 4 }}>
        <span>{label}</span><span style={{ color: 'var(--pink-500)' }}>{typeof value === 'number' ? value.toFixed(label === 'Rotate' ? 0 : 2).replace(/\.00$/, '') : value}{label === 'Rotate' ? '°' : '×'}</span>
      </div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(parseFloat(e.target.value))} style={{ width: '100%', accentColor: 'var(--pink-400)' }} />
    </div>
  );
}

function Toggle({ on, onClick }) {
  return (
    <button onClick={onClick} style={{ width: 52, height: 30, borderRadius: 999, background: on ? 'linear-gradient(135deg,var(--pink-400),var(--pink-500))' : 'var(--ink-300)', position: 'relative', transition: 'background .2s', flexShrink: 0 }}>
      <span style={{ position: 'absolute', top: 3, left: on ? 25 : 3, width: 24, height: 24, borderRadius: 999, background: '#fff', transition: 'left .2s var(--ease-bounce)', boxShadow: '0 2px 5px rgba(0,0,0,.18)' }} />
    </button>
  );
}

function EditHeader({ onHome, onBack, music, onDone, backLabel = '← Camera', doneLabel = 'Export →' }) {
  return (
    <header style={{ padding: '16px clamp(16px,4vw,40px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1100, margin: '0 auto', width: '100%' }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="chip" onClick={onBack}>{backLabel}</button>
      </div>
      <Logo size={20} />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        <IconBtn title="Music" onClick={music.toggle} active={music.on}>{music.on ? '♪' : '🔇'}</IconBtn>
        <button className="btn btn-primary btn-sm" onClick={onDone}>{doneLabel}</button>
      </div>
    </header>
  );
}
window.EditHeader = EditHeader;

window.EditorScreen = EditorScreen;
