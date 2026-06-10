/* ============================================================
   BLOOMBOOTH · community.jsx
   Community wall — masonry / grid / feed layouts
   ============================================================ */
const { useState: useSco, useEffect: useEco } = React;

function CommunityScreen({ posts, layout, onHome, onStart, onLike, onRefresh, music }) {
  const [view, setView] = useSco(layout || 'masonry');
  const [refreshing, setRefreshing] = useSco(false);
  useEco(() => { setView(layout || 'masonry'); }, [layout]);

  const refresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try { await onRefresh(); } catch (e) {}
    setTimeout(() => setRefreshing(false), 400);
  };

  return (
    <div className="fade-in" style={{ minHeight: '100vh' }}>
      <header style={{ padding: '16px clamp(16px,4vw,40px)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 1200, margin: '0 auto', width: '100%' }}>
        <button className="chip" onClick={onHome}>← Home</button>
        <Logo size={20} />
        <button className="btn btn-primary btn-sm" onClick={onStart}>✿ Make a strip</button>
      </header>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '8px clamp(16px,4vw,40px) 60px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginTop: 10 }}>
          <SectionHead eyebrow="community wall" title="The bloom feed 🌸" sub="Fresh strips from everyone. No login, all love. Tap a heart to show some." />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button className="chip" onClick={refresh} title="Refresh the wall" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ display: 'inline-block', transition: 'transform .6s var(--ease-bounce)', transform: refreshing ? 'rotate(360deg)' : 'none' }}>↻</span>
              {refreshing ? 'refreshing…' : 'Refresh'}
            </button>
            <Segmented value={view} onChange={setView} options={[['masonry', '▦ Masonry'], ['grid', '◫ Grid'], ['feed', '☰ Feed']]} />
          </div>
        </div>

        <div style={{ marginTop: 34 }}>
          {view === 'masonry' && <MasonryWall posts={posts} onLike={onLike} />}
          {view === 'grid' && <GridWall posts={posts} onLike={onLike} />}
          {view === 'feed' && <FeedWall posts={posts} onLike={onLike} />}
        </div>

        <div style={{ textAlign: 'center', marginTop: 40 }}>
          <div className="chip" style={{ pointerEvents: 'none' }}>🌷 you've reached the bottom · {posts.length} strips blooming</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- layouts ---------- */
function MasonryWall({ posts, onLike }) {
  return (
    <div className="bb-masonry" style={{ columnWidth: 230, columnGap: 20, maxWidth: 1010, margin: '0 auto' }}>
      {posts.map((p, i) => (
        <div key={p.id} className="pop-in" style={{ breakInside: 'avoid', marginBottom: 20, animationDelay: (Math.min(i, 10) * .05) + 's' }}>
          <PostCard post={p} onLike={onLike} width={230} />
        </div>
      ))}
    </div>
  );
}

function GridWall({ posts, onLike }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, 230px)', justifyContent: 'center', gap: 24, alignItems: 'start' }}>
      {posts.map((p, i) => (
        <div key={p.id} className="pop-in" style={{ animationDelay: (Math.min(i, 10) * .05) + 's', display: 'flex', justifyContent: 'center' }}>
          <PostCard post={p} onLike={onLike} width={230} />
        </div>
      ))}
    </div>
  );
}

function FeedWall({ posts, onLike }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 26, maxWidth: 760, margin: '0 auto' }}>
      {posts.map((p, i) => (
        <div key={p.id} className="card pop-in" style={{ padding: 16, animationDelay: (Math.min(i, 10) * .05) + 's' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 999, background: 'linear-gradient(135deg,var(--pink-300),var(--butter-200))', display: 'grid', placeItems: 'center', fontSize: 18 }}>🌸</div>
            <div>
              <div className="display" style={{ fontSize: 15 }}>{p.name || 'anonymous bloom'}</div>
              <div className="muted" style={{ fontSize: 12 }}>just now · Bloombooth</div>
            </div>
          </div>
          <div style={{ display: 'grid', placeItems: 'center', padding: '6px 0' }}>
            <PostStrip post={p} width={230} />
          </div>
          <PostFooter post={p} onLike={onLike} big />
        </div>
      ))}
    </div>
  );
}

/* ---------- card ---------- */
function PostCard({ post, onLike, width }) {
  return (
    <div className="post-card" style={{ width, position: 'relative', transition: 'transform .3s var(--ease-bounce)' }}>
      <PostStrip post={post} width={typeof width === 'number' ? width : 230} />
      <div className="post-meta glass" style={{
        position: 'absolute', left: 8, right: 8, bottom: 8, padding: '8px 12px', borderRadius: 14,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: 0, transform: 'translateY(8px)', transition: 'all .25s',
      }}>
        <span className="display" style={{ fontSize: 13, color: 'var(--ink-900)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{post.name || 'anonymous'}</span>
        <LikeBtn post={post} onLike={onLike} />
      </div>
      <style>{`
        .post-card:hover{ transform: translateY(-6px) rotate(-1deg); }
        .post-card:hover .post-meta{ opacity:1 !important; transform:translateY(0) !important; }
      `}</style>
    </div>
  );
}

function PostFooter({ post, onLike, big }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, padding: '0 4px' }}>
      <div className="hand" style={{ fontSize: big ? 18 : 15, color: 'var(--ink-700)' }}>{post.caption || '🌸'}</div>
      <LikeBtn post={post} onLike={onLike} big />
    </div>
  );
}

function LikeBtn({ post, onLike, big }) {
  return (
    <button onClick={() => onLike(post.id)} style={{
      display: 'inline-flex', alignItems: 'center', gap: 5, fontFamily: 'var(--f-display)', fontWeight: 600,
      fontSize: big ? 15 : 13, color: post.liked ? 'var(--pink-500)' : 'var(--ink-500)', padding: big ? '6px 10px' : '2px 4px', borderRadius: 999,
    }}>
      <span style={{ fontSize: big ? 18 : 15, transition: 'transform .2s', display: 'inline-block', transform: post.liked ? 'scale(1.2)' : 'scale(1)' }}>{post.liked ? '💗' : '🤍'}</span>
      {post.likes}
    </button>
  );
}

function Segmented({ value, onChange, options }) {
  return (
    <div style={{ display: 'flex', gap: 4, background: 'var(--pink-50)', padding: 5, borderRadius: 999, boxShadow: 'var(--sh-sm)' }}>
      {options.map(([id, label]) => (
        <button key={id} onClick={() => onChange(id)} style={{
          padding: '9px 16px', borderRadius: 999, fontFamily: 'var(--f-display)', fontWeight: 600, fontSize: 13.5,
          background: value === id ? 'linear-gradient(135deg,var(--pink-400),var(--pink-500))' : 'transparent',
          color: value === id ? '#fff' : 'var(--ink-500)', transition: 'all .2s', whiteSpace: 'nowrap',
        }}>{label}</button>
      ))}
    </div>
  );
}

window.CommunityScreen = CommunityScreen;
