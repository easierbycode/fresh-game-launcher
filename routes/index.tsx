// routes/index.tsx
import { Head } from "fresh/runtime";

type GameMeta = {
  id: string;
  title: string;
  description?: string;
  author?: string;
  version?: string;
  tags?: string[];
  cover?: string;
  url?: string;
  updatedAt?: string;
};

export default function Home() {
  return (
    <>
      <Head>
        <title>CodeMonkey Games Launcher</title>
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <style>{`
          :root {
            --bg: #0c1118; --panel:#101722; --ink:#d9e7ff; --muted:#a1b2c7;
            --focus:#49c2ff; --accent:#00ffa7; --danger:#ff5b77; --border:#1f2a39;
          }
          *{box-sizing:border-box}
          html,body{height:100%}
          body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.5 system-ui,Segoe UI,Roboto,Arial}
          a{color:inherit;text-decoration:none}
          button{font:inherit}

          /* --- App Shell --- */
          .bar{position:sticky;top:0;z-index:10;background:linear-gradient(180deg,#111827 0%, #0c1118 100%);
               border-bottom:1px solid var(--border); box-shadow:0 8px 24px rgba(0,0,0,.25)}
          .wrap{max-width:1100px;margin:0 auto;padding:14px 16px}
          .brand{display:flex;align-items:center;gap:10px}
          .logo{width:26px;height:26px;border-radius:6px;background:
                conic-gradient(from 210deg,#49c2ff, #00ffa7 40%, #49c2ff 80%, #00ffa7)}
          .title{font-weight:800;letter-spacing:.3px}

          .actions{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}
          .btn{padding:8px 10px;border:1px solid var(--border);border-radius:10px;background:#0e1622;color:var(--ink);
               transition:transform .1s ease, box-shadow .1s ease}
          .btn:hover{box-shadow:0 6px 18px rgba(0,0,0,.25)}
          .btn:active{transform:translateY(1px)}
          .btn--zip::before{content:"🗜️ ";} .btn--gh::before{content:"  ";} .btn--url::before{content:"🔗 ";}

          .controls{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
          .search{flex:1;min-width:220px;padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:#0e1622;color:var(--ink)}
          .select{padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:#0e1622;color:var(--ink)}

          /* --- Grid --- */
          main{max-width:1100px;margin:16px auto;padding:0 16px}
          .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
          .card{background:#0f1622;border:1px solid var(--border);border-radius:14px;overflow:hidden;display:grid;grid-template-rows:140px auto}
          .thumb{background:#05080c;display:grid;place-items:center;overflow:hidden}
          .thumb img{width:100%;height:100%;object-fit:cover;display:block}
          .meta{padding:10px 12px 12px;display:grid;gap:6px}
          .row{display:flex;justify-content:space-between;align-items:center;gap:10px}
          .name{font-weight:800;font-size:15px}
          .desc{color:var(--muted);font-size:12px;height:34px;overflow:hidden}
          .tags{display:flex;gap:6px;flex-wrap:wrap}
          .tag{font-size:11px;color:var(--muted);border:1px solid var(--border);padding:2px 6px;border-radius:999px}
          .play{background:linear-gradient(135deg,#49c2ff,#00ffa7);border:0;border-radius:10px;padding:7px 10px;color:#061018;font-weight:900}
          .kebab{background:transparent;border:0;color:var(--muted);font-size:18px;line-height:1;cursor:pointer}

          .status{color:var(--muted);text-align:center;margin:18px 0}

          /* --- Overlays (OSD + Game Menu) --- */
          .overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:50}
          .overlay[open]{display:flex}
          .pad{background:#0f1622;border:1px solid var(--border);border-radius:14px;min-width:280px;max-width:420px;padding:14px}
          .pad h3{margin:0 0 8px 0;font-size:16px;letter-spacing:.2px}
          .list{display:grid}
          .item{padding:10px 12px;border-radius:10px;border:1px solid transparent;cursor:pointer}
          .item:hover{background:#0e1622;border-color:var(--border)}
          .item--danger{color:var(--danger)}
          .closebar{margin-top:10px;display:flex;justify-content:flex-end}
          .ghost{border:1px solid var(--border);background:transparent;color:var(--ink);border-radius:10px;padding:7px 10px}

          footer{color:var(--muted);text-align:center;padding:28px 16px 38px}
          @media (max-width:700px){ .grid{grid-template-columns:1fr} }
        `}</style>
      </Head>

      <div class="bar">
        <div class="wrap">
          <div class="brand">
            <div class="logo" aria-hidden="true"></div>
            <div class="title">CodeMonkey Games Launcher</div>
          </div>

          <div class="actions">
            <button class="btn btn--zip"   id="btnZip">Add Game (ZIP)</button>
            <button class="btn btn--gh"    id="btnGh">Add Game (GitHub)</button>
            <button class="btn btn--url"   id="btnUrl">Add Game (URL)</button>
          </div>

          <div class="controls">
            <input id="q" class="search" type="search" placeholder="Search games…" />
            <select id="sort" class="select">
              <option value="updated">Recently updated</option>
              <option value="az">A → Z</option>
              <option value="za">Z → A</option>
            </select>
            <select id="view" class="select">
              <option value="grid">Grid</option>
              <option value="list">List</option>
            </select>
            <button class="btn" id="btnOSD" title="Open OSD (Esc)">OSD</button>
          </div>
        </div>
      </div>

      <main>
        <div id="grid" class="grid" aria-live="polite"></div>
        <div class="status"><span id="count">0</span> games</div>
      </main>

      {/* OSD Overlay */}
      <div id="osd" class="overlay" role="dialog" aria-modal="true" aria-labelledby="osdTitle">
        <div class="pad">
          <h3 id="osdTitle">OSD</h3>
          <div class="list">
            <button class="item"          data-osd="capture">Capture thumbnail.png</button>
            <button class="item"          data-osd="layout">Controller Layout</button>
            <button class="item"          data-osd="clear">Clear Local Storage</button>
            <button class="item"          data-osd="reload">Reload</button>
            <button class="item"          data-osd="exit">Exit game</button>
            <button class="item ghost"    data-osd="cancel">Cancel</button>
          </div>
        </div>
      </div>

      {/* Game Menu Overlay */}
      <div id="gmenu" class="overlay" role="dialog" aria-modal="true" aria-labelledby="gmTitle">
        <div class="pad">
          <h3 id="gmTitle">Game Menu</h3>
          <div class="list">
            <button class="item"          data-gm="update">Update Game</button>
            <button class="item item--danger" data-gm="delete">Delete Game</button>
            <button class="item ghost"    data-gm="cancel">Cancel</button>
          </div>
        </div>
      </div>

      <footer>
        Powered by /api/games
      </footer>

      <script
        dangerouslySetInnerHTML={{
          __html: `
(async () => {
  const grid = document.getElementById('grid');
  const qInput = document.getElementById('q');
  const sortSel = document.getElementById('sort');
  const viewSel = document.getElementById('view');
  const countEl = document.getElementById('count');

  const osd = document.getElementById('osd');
  const gmenu = document.getElementById('gmenu');
  let gameForMenu = null;

  /** @type {${"GameMeta"}[]} */
  let GAMES = [];
  try {
    const res = await fetch('/api/games', { headers: { accept: 'application/json' }});
    const data = await res.json();
    GAMES = Array.isArray(data.games) ? data.games : [];
  } catch (e) {
    grid.innerHTML = '<p style="opacity:.8">Failed to load games.</p>';
    console.error(e);
    return;
  }

  function norm(s=''){ return s.toLowerCase(); }
  function match(game, q){
    if (!q) return true;
    const hay = [game.title, game.description, game.author, game.version, ...(game.tags||[])].filter(Boolean).join(' ').toLowerCase();
    return hay.includes(q);
  }
  function sortGames(list){
    const mode = sortSel.value;
    if (mode==='az') return list.sort((a,b)=>a.title.localeCompare(b.title));
    if (mode==='za') return list.sort((a,b)=>b.title.localeCompare(a.title));
    return list.sort((a,b)=> (Date.parse(b.updatedAt||'0') - Date.parse(a.updatedAt||'0')));
  }

  function cardHTML(g){
    const to = g.url || \`/games/\${g.id}/\`;
    const thumb = g.cover ? \`<img alt="" loading="lazy" src="\${g.cover}">\` : \`<div style="opacity:.6;font-size:12px">No Cover</div>\`;
    const ver = g.version ? \`<span title="Version" style="opacity:.75">v\${g.version}</span>\` : '';
    const when = g.updatedAt ? new Date(g.updatedAt).toLocaleDateString() : '';
    const tags = (g.tags||[]).slice(0,4).map(t=>\`<span class="tag">\${t}</span>\`).join('');
    return \`
      <article class="card" data-id="\${g.id}">
        <a class="thumb" href="\${to}" aria-label="Open \${g.title}">\${thumb}</a>
        <div class="meta">
          <div class="row">
            <div class="name" title="\${g.title}">\${g.title}</div>
            <button class="kebab" title="Game Menu" data-kebab="\${g.id}">⋮</button>
          </div>
          <div class="desc">\${(g.description||'').slice(0,96)}</div>
          <div class="tags">\${tags}</div>
          <div class="row" style="color:#a1b2c7;font-size:12px">
            <div>\${ver} \${when ? '• '+when : ''}</div>
            <a class="play" href="\${to}">Play</a>
          </div>
        </div>
      </article>\`;
  }

  function render(){
    const q = norm(qInput.value);
    const filtered = sortGames(GAMES.filter(g=>match(g,q)));
    countEl.textContent = String(filtered.length);

    if (viewSel.value==='list') {
      grid.style.gridTemplateColumns = '1fr';
    } else {
      grid.style.removeProperty('grid-template-columns');
    }
    grid.innerHTML = filtered.map(cardHTML).join('') || '<p style="opacity:.8">No games found.</p>';
  }

  // Wire UI
  qInput.addEventListener('input', render);
  sortSel.addEventListener('change', render);
  viewSel.addEventListener('change', render);

  // Game Menu open
  grid.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-kebab]');
    if (!btn) return;
    const id = btn.getAttribute('data-kebab');
    gameForMenu = GAMES.find(g=>g.id===id) || null;
    gmenu.setAttribute('open','');
  });

  // OSD
  document.getElementById('btnOSD').addEventListener('click',()=> osd.setAttribute('open',''));
  document.addEventListener('keydown', (e)=>{
    if (e.key==='Escape') osd.hasAttribute('open') ? osd.removeAttribute('open') : osd.setAttribute('open','');
  });

  osd.addEventListener('click', (e)=>{
    const el = e.target.closest('[data-osd]');
    if (!el) { if (e.target===osd) osd.removeAttribute('open'); return; }
    const what = el.getAttribute('data-osd');
    if (what==='capture') alert('Capture thumbnail.png');
    if (what==='layout')  alert('Controller Layout');
    if (what==='clear')   { localStorage.clear(); alert('Local storage cleared'); }
    if (what==='reload')  location.reload();
    if (what==='exit')    history.back();
    osd.removeAttribute('open'); // cancel or any action closes
  });

  gmenu.addEventListener('click', (e)=>{
    const el = e.target.closest('[data-gm]');
    if (!el) { if (e.target===gmenu) gmenu.removeAttribute('open'); return; }
    const what = el.getAttribute('data-gm');
    if (what==='update') alert('Update Game: '+(gameForMenu?.title||''));
    if (what==='delete') alert('Delete Game: '+(gameForMenu?.title||''));
    gmenu.removeAttribute('open');
  });

  // Top buttons (stubs)
  document.getElementById('btnZip').addEventListener('click', ()=> alert('Add Game (ZIP)'));
  document.getElementById('btnGh').addEventListener('click',  ()=> alert('Add Game (GitHub)'));
  document.getElementById('btnUrl').addEventListener('click', ()=> {
    const url = prompt('Game URL:');
    if (url) alert('Add Game (URL): '+url);
  });

  render();
})();
          `,
        }}
      />
    </>
  );
}
