/* ============================================================
   BLOOMBOOTH · app.jsx — root, routing, shared state, tweaks
   ============================================================ */
const { useState: useStateA, useEffect: useEffectA, useRef: useRefA } = React;

const DEFAULT_TWEAKS = /*EDITMODE-BEGIN*/{
  "landingStyle": "minimal",
  "heroVariant": "spotlight",
  "wallLayout": "masonry",
  "defaultFrame": "floral",
  "petals": true
}/*EDITMODE-END*/;

function ScreenStub({ name, onHome }) {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', textAlign: 'center' }}>
      <div className="card" style={{ padding: 40 }}>
        <div className="display" style={{ fontSize: 30 }}>{name} screen</div>
        <p className="muted">coming up next…</p>
        <button className="btn btn-cream" onClick={onHome}>← Home</button>
      </div>
    </div>
  );
}
window.ScreenStub = ScreenStub;

function App() {
  const [route, setRoute] = useStateA('landing');
  const [tweaks, setTweak] = useTweaks(DEFAULT_TWEAKS);
  const music = useLoFiMusic();

  // session strip data flowing camera -> editor -> export
  const [photos, setPhotos] = useStateA(null);     // [{type:'img',src}|{grad}]
  const [filterId, setFilterId] = useStateA('none');
  const [strip, setStrip] = useStateA(null);        // { frame, stickers, caption, ... }

  // community wall — backed by Supabase (shared across everyone),
  // with stable local seed strips as gentle filler while it's young.
  const seedsRef = useRefA(null);
  if (!seedsRef.current) seedsRef.current = buildSeedPosts();
  const likedRef = useRefA(null);
  if (!likedRef.current) {
    let s = [];
    try { s = JSON.parse(localStorage.getItem('bloombooth_liked') || '[]'); } catch (e) {}
    likedRef.current = new Set(s);
  }
  const [posts, setPosts] = useStateA(() => seedsRef.current);

  const loadWall = React.useCallback(async () => {
    try {
      const cloud = await cloudFetchPosts();
      const withLiked = cloud.map(p => ({ ...p, liked: likedRef.current.has(p.id) }));
      // show seeds only while the real wall is still sparse
      const filler = withLiked.length >= 4 ? [] : seedsRef.current;
      setPosts(withLiked.concat(filler));
    } catch (e) { /* offline — keep whatever is on screen */ }
  }, []);

  // initial load + refresh whenever the wall is opened
  useEffectA(() => { loadWall(); }, [loadWall]);

  const go = (r) => { setRoute(r); window.scrollTo({ top: 0, behavior: 'auto' }); };

  // pull fresh strips each time the wall opens so it feels live
  useEffectA(() => { if (route === 'community') loadWall(); }, [route, loadWall]);

  // prove compositor is live before enabling opacity-hiding entrance animations
  useEffectA(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => {
      document.documentElement.classList.add('anim-on');
    }));
    return () => cancelAnimationFrame(id);
  }, []);

  // tweaks bridge (from tweaks_panel host)
  useEffectA(() => {
    window.__getTweaks = () => tweaks;
  }, [tweaks]);

  const startBooth = () => { setPhotos(null); setStrip(null); go('camera'); };

  const onCaptureDone = (caps, fId) => {
    setPhotos(caps); setFilterId(fId);
    setStrip({ frame: tweaks.defaultFrame, stickers: [], caption: '', showDate: true });
    go('editor');
  };

  const onEditorDone = (stripState) => { setStrip(stripState); go('export'); };

  const publishPost = async (post) => {
    const payload = { img: post.img, frame: post.frame, name: post.name, caption: post.caption };
    try {
      const row = await cloudInsertPost(payload);
      // surface it immediately at the top of the wall
      setPosts(prev => [{ ...payload, id: row.id, likes: 0, liked: false, cloud: true },
        ...prev.filter(p => p.id !== row.id)]);
    } catch (e) {
      // offline / blocked — keep it locally so the user still sees it
      setPosts(prev => [{ ...payload, id: 'u' + uid(), likes: 0, liked: false }, ...prev]);
    }
  };

  const onLike = (id) => {
    setPosts(prev => prev.map(p => {
      if (p.id !== id) return p;
      const liked = !p.liked;
      const likes = Math.max(0, p.likes + (liked ? 1 : -1));
      if (p.cloud) cloudSetLikes(id, likes).catch(() => {});
      return { ...p, liked, likes };
    }));
    const s = likedRef.current;
    if (s.has(id)) s.delete(id); else s.add(id);
    try { localStorage.setItem('bloombooth_liked', JSON.stringify([...s])); } catch (e) {}
  };

  return (
    <React.Fragment>
      <div className="app-bg" />
      {tweaks.petals && <FallingPetals count={12} />}
      <FloatingBlooms />
      <div className="app-shell">
        {route === 'landing' && (
          <Landing heroVariant={tweaks.heroVariant} minimal={tweaks.landingStyle === 'minimal'}
            posts={posts} music={music}
            onStart={startBooth} onOpenWall={() => go('community')} />
        )}
        {route === 'camera' && (
          <CameraScreen onHome={() => go('landing')} onDone={onCaptureDone} music={music} />
        )}
        {route === 'editor' && (
          <EditorScreen photos={photos} filterId={filterId} strip={strip}
            defaultFrame={tweaks.defaultFrame}
            onHome={() => go('landing')} onBack={() => go('camera')} onDone={onEditorDone} music={music} />
        )}
        {route === 'export' && (
          <ExportScreen photos={photos} strip={strip}
            onHome={() => go('landing')} onBack={() => go('editor')}
            onPublish={async (p) => { await publishPost(p); go('community'); }} music={music} />
        )}
        {route === 'community' && (
          <CommunityScreen posts={posts} layout={tweaks.wallLayout}
            onHome={() => go('landing')} onStart={startBooth} music={music}
            onRefresh={loadWall} onLike={onLike} />
        )}
      </div>

      {route === 'landing' && <Notepad />}

      <TweaksPanel>
        <TweakSection label="Landing" />
        <TweakRadio label="Landing style" value={tweaks.landingStyle}
          options={[{ value: 'minimal', label: 'Minimal' }, { value: 'full', label: 'Full' }]}
          onChange={(v) => setTweak('landingStyle', v)} />
        {tweaks.landingStyle === 'full' && (
          <TweakSelect label="Hero layout" value={tweaks.heroVariant}
            options={[{ value: 'spotlight', label: 'Spotlight (centered)' }, { value: 'split', label: 'Split (text + strips)' }, { value: 'collage', label: 'Collage' }]}
            onChange={(v) => setTweak('heroVariant', v)} />
        )}
        <TweakSection label="Photostrip" />
        <TweakSelect label="Default frame" value={tweaks.defaultFrame}
          options={FRAMES.map(f => ({ value: f.id, label: f.name }))}
          onChange={(v) => setTweak('defaultFrame', v)} />
        <TweakSection label="Community wall" />
        <TweakRadio label="Layout" value={tweaks.wallLayout}
          options={[{ value: 'masonry', label: 'Masonry' }, { value: 'grid', label: 'Grid' }, { value: 'feed', label: 'Feed' }]}
          onChange={(v) => setTweak('wallLayout', v)} />
        <TweakSection label="Ambience" />
        <TweakToggle label="Floating petals" value={tweaks.petals}
          onChange={(v) => setTweak('petals', v)} />
      </TweaksPanel>
    </React.Fragment>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
