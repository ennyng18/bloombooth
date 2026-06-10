/* ============================================================
   BLOOMBOOTH · components.jsx
   StripView (the core photostrip renderer) + UI atoms
   ============================================================ */
const { useState: useStateC, useRef: useRefC } = React;

/* ---------- a single photo cell ---------- */
function PhotoCell({ photo, radius = 7, ratio = 0.74 }) {
  const style = { borderRadius: radius, paddingBottom: (ratio * 100) + '%' };
  if (photo && photo.type === 'img') {
    return (
      <div className="strip-photo" style={style}>
        <img src={photo.src} alt="" style={{
          position: 'absolute', inset: 0, width: '100%', height: '100%',
          objectFit: 'cover',
        }} />
      </div>
    );
  }
  // gradient placeholder "photo"
  const g = (photo && photo.grad) || ['#FFD6E7', '#FFC2D1'];
  return (
    <div className="strip-photo" style={{
      ...style,
      background: `linear-gradient(150deg, ${g[0]}, ${g[1]})`,
    }}>
      <div style={{
        position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: .5,
      }}>
        <Blossom size={34} color="rgba(255,255,255,.85)" center="rgba(255,255,255,.6)" />
      </div>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(120% 80% at 30% 20%, rgba(255,255,255,.35), transparent 60%)',
      }} />
    </div>
  );
}

/* ============================================================
   StripView — renders a 4-cut photostrip in `frame` style.
   photos: array of {type:'img',src} | {grad:[a,b]}
   stickers: [{id, glyph, x, y, scale, rot}]  (x,y are 0..1 of strip box)
   ============================================================ */
function StripView({
  photos, frame, stickers = [], caption = '', showDate = true, dateText,
  width = 230, stripRef, stickerLayer,
}) {
  const f = frame || FRAMES[0];
  // width may arrive as a CSS string (e.g. "100%") from fluid layouts — guard the
  // scale math so it never becomes NaN (which would collapse the whole strip).
  const numericWidth = typeof width === 'number' && width > 0 ? width : 230;
  const scale = numericWidth / 230;
  const pad = f.pad * scale;
  const gap = f.photoGap * scale;
  const dark = !!f.dark;
  const ink = dark ? '#fff' : '#5a3a48';
  const photoRadius = (f.id === 'polaroid' ? 4 : 7) * scale;

  return (
    <div ref={stripRef} style={{
      width, borderRadius: 16 * scale, padding: `${pad}px ${pad}px ${pad * 1.1}px`,
      background: f.bg,
      boxShadow: '0 24px 60px rgba(255,110,160,.26)',
      position: 'relative', overflow: 'hidden',
      ...(f.paper ? {
        backgroundImage: `${f.bg}, repeating-linear-gradient(0deg, rgba(0,0,0,.012) 0 22px, transparent 22px 24px)`,
      } : {}),
    }}>
      {/* scrapbook / floral corner doodles */}
      {f.corners && f.corners.length > 0 && (
        <React.Fragment>
          <span style={cornerStyle(8 * scale, 6 * scale, 22 * scale)}>{f.corners[0]}</span>
          <span style={cornerStyle(8 * scale, null, 22 * scale, 6 * scale)}>{f.corners[1]}</span>
        </React.Fragment>
      )}

      {/* photos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap, position: 'relative' }}>
        {photos.map((p, i) => (
          <div key={i} style={{
            ...(f.id === 'polaroid' ? {
              background: '#fff', padding: `${5 * scale}px ${5 * scale}px ${14 * scale}px`,
              borderRadius: 4 * scale, boxShadow: '0 4px 12px rgba(0,0,0,.10)',
            } : {}),
          }}>
            <PhotoCell photo={p} radius={photoRadius} ratio={0.74} />
          </div>
        ))}
      </div>

      {/* footer label + date */}
      <div style={{
        display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
        marginTop: 9 * scale, gap: 6 * scale,
      }}>
        <span style={{
          fontFamily: caption ? "'Gaegu', cursive" : "'Fredoka', sans-serif",
          fontWeight: caption ? 700 : 600,
          fontSize: (caption ? 15 : 12) * scale, color: ink,
          lineHeight: 1.15, flex: 1, minWidth: 0,
          whiteSpace: 'normal', overflowWrap: 'anywhere', wordBreak: 'break-word',
        }}>
          {caption || f.label}
        </span>
        {showDate && (
          <span style={{
            fontFamily: "'Quicksand', sans-serif", fontWeight: 600,
            fontSize: 10 * scale, color: dark ? 'rgba(255,255,255,.7)' : f.accent,
            letterSpacing: '.04em', flexShrink: 0,
          }}>{dateText || todayStamp()}</span>
        )}
      </div>

      {/* sticker layer (rendered above everything) */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: stickerLayer ? 'auto' : 'none' }}>
        {stickers.map(s => (
          <div key={s.id}
            data-sticker={s.id}
            onPointerDown={stickerLayer ? (e) => stickerLayer.onDown(e, s.id) : undefined}
            style={{
              position: 'absolute', left: (s.x * 100) + '%', top: (s.y * 100) + '%',
              transform: `translate(-50%,-50%) scale(${s.scale}) rotate(${s.rot}deg)`,
              fontSize: 34 * scale, lineHeight: s.img ? 0 : 1, userSelect: 'none',
              cursor: stickerLayer ? 'grab' : 'default',
              filter: 'drop-shadow(0 2px 4px rgba(0,0,0,.12))',
              outline: stickerLayer && stickerLayer.selected === s.id ? '2px dashed rgba(255,111,156,.9)' : 'none',
              outlineOffset: 4 * scale, borderRadius: 8,
              touchAction: 'none',
            }}>
            {s.img
              ? <img src={s.img} alt="" draggable={false} style={{ width: 80 * scale, height: 'auto', display: 'block', pointerEvents: 'none' }} />
              : s.glyph}
          </div>
        ))}
      </div>
    </div>
  );
}

function cornerStyle(top, left, size, right) {
  const s = { position: 'absolute', fontSize: size, opacity: .9, zIndex: 3, pointerEvents: 'none' };
  if (top != null) s.top = top;
  if (left != null) s.left = left;
  if (right != null) s.right = right;
  return s;
}

/* ============================================================
   UI atoms
   ============================================================ */
function SectionHead({ eyebrow, title, sub, center }) {
  return (
    <div style={{ textAlign: center ? 'center' : 'left', maxWidth: center ? 640 : 'none', margin: center ? '0 auto' : 0 }}>
      {eyebrow && <div className="eyebrow" style={{ marginBottom: 10 }}>{eyebrow}</div>}
      <h2 className="display" style={{ fontSize: 'clamp(28px,4vw,46px)', margin: 0, color: 'var(--ink-900)' }}>{title}</h2>
      {sub && <p className="muted" style={{ fontSize: 17, marginTop: 12, lineHeight: 1.55 }}>{sub}</p>}
    </div>
  );
}

function IconBtn({ children, onClick, title, active, style }) {
  return (
    <button title={title} onClick={onClick} className="wiggle-hover" style={{
      width: 46, height: 46, borderRadius: 999, display: 'grid', placeItems: 'center',
      background: active ? 'linear-gradient(135deg,var(--pink-400),var(--pink-500))' : '#fff',
      color: active ? '#fff' : 'var(--ink-700)',
      boxShadow: 'var(--sh-sm)', fontSize: 20, transition: 'transform .2s', ...style,
    }}>{children}</button>
  );
}

Object.assign(window, { PhotoCell, StripView, SectionHead, IconBtn, PostStrip });

/* ---- renders a community post: baked PNG (user) or gradient seed ---- */
function PostStrip({ post, width = 210 }) {
  if (post.img) {
    return (
      <div style={{ borderRadius: 14, overflow: 'hidden', boxShadow: '0 18px 44px rgba(255,110,160,.24)', background: '#fff', width }}>
        <img src={post.img} alt={post.caption || 'photostrip'} style={{ width: '100%', display: 'block' }} />
      </div>
    );
  }
  const g = post.grad || ['#FFD6E7', '#FFC2D1'];
  return (
    <StripView
      photos={[{ grad: g }, { grad: [g[1], g[0]] }, { grad: g }, { grad: [g[1], g[0]] }]}
      frame={frameById(post.frame)} width={width} caption={post.caption} />
  );
}
