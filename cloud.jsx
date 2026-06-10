/* ============================================================
   BLOOMBOOTH · cloud.jsx
   Supabase-backed shared community wall (REST, no SDK).
   The anon key is public-safe — Row Level Security on the
   `posts` table governs what it's allowed to do.
   ============================================================ */
const CLOUD = {
  url: 'https://pxdripqcqxvsimiizvid.supabase.co/rest/v1',
  key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InB4ZHJpcHFjcXh2c2ltaWl6dmlkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODEwNTE3MzYsImV4cCI6MjA5NjYyNzczNn0.oxAXa6isKzbv7ofdAHCI_BNLM4RyszvPggNc4cz9kTQ',
};

const cloudHeaders = (extra) => Object.assign({
  apikey: CLOUD.key,
  Authorization: `Bearer ${CLOUD.key}`,
}, extra || {});

/* fetch the shared wall — newest first. Only rows with a baked image
   are surfaced (skips any stray test/empty rows). */
async function cloudFetchPosts() {
  const r = await fetch(`${CLOUD.url}/posts?select=*&order=created_at.desc&limit=200`, {
    headers: cloudHeaders(),
  });
  if (!r.ok) throw new Error('cloud fetch ' + r.status);
  const rows = await r.json();
  return rows.filter(row => row.img).map(row => ({
    id: row.id,
    img: row.img,
    frame: row.frame || 'floral',
    name: row.name || 'anonymous bloom',
    caption: row.caption || '',
    likes: row.likes || 0,
    liked: false,
    cloud: true,
  }));
}

/* insert a new strip; returns the created row (with real id) */
async function cloudInsertPost({ img, frame, name, caption }) {
  const r = await fetch(`${CLOUD.url}/posts`, {
    method: 'POST',
    headers: cloudHeaders({ 'Content-Type': 'application/json', Prefer: 'return=representation' }),
    body: JSON.stringify({ img, frame, name, caption, likes: 0 }),
  });
  if (!r.ok) throw new Error('cloud insert ' + r.status);
  const rows = await r.json();
  return rows[0];
}

/* set a post's like count */
async function cloudSetLikes(id, likes) {
  const r = await fetch(`${CLOUD.url}/posts?id=eq.${id}`, {
    method: 'PATCH',
    headers: cloudHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ likes }),
  });
  if (!r.ok) throw new Error('cloud like ' + r.status);
}

window.CLOUD_ENABLED = true;
Object.assign(window, { cloudFetchPosts, cloudInsertPost, cloudSetLikes });
