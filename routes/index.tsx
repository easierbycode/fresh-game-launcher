// routes/index.tsx
import { Head } from "fresh/runtime";
import PublicGameMenu from "../islands/PublicGameMenu.tsx";

type GameEntry = {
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
            --bg: #0d0f1a;
            --fg: #e9ecf1;
            --accent: #4ecdc4;
            --muted: #8892b0;
            --card: #020525;
            --nintendo-red: #e4000f;
          }
          * { box-sizing: border-box; }
          html, body { height: 100%; }
          body {
            display: flex;
            flex-direction: column;
            margin: 0;
            min-width: 570px;
            min-height: 570px;
            color: var(--fg);
            background: radial-gradient(1000px 500px at 20% -10%, #1b203a 0%, transparent 60%),
                        radial-gradient(1000px 500px at 80% 110%, #1b203a 0%, transparent 60%),
                        var(--bg);
            font-family: 'Orbitron', ui-sans-serif, system-ui, -apple-system, Segoe UI, Helvetica, Arial;
          }

          main { height: 70%; margin: 12px; }
          .controls{display:flex;gap:8px;flex-wrap:wrap}
          .search{flex:1;min-width:220px;padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:#0e1622;color:var(--ink)}
          .select{padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:#0e1622;color:var(--ink)}
          .grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(220px,1fr))}
          .no-games-found{ opacity: .8; padding-left: 12px; }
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

          /* ====== Bottom .bar ====== */
          .bar {
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: flex-end;
          }
          
          .buttons {
            position: absolute;
            right: 170px;
            bottom: 10px;
          }

          .buttons button { color: #e4000f; }

          .buttons button + button { margin-left: 10px; }

          button:hover { border-color: rgba(0, 0, 0, 0); }

          :any-link {
            text-decoration: none !important;
          }

          .buttons button, .item {
            font-variant: all-small-caps;
          }

          #logo {
            height: 55%;
            image-rendering: pixelated;
            margin-top: 20px;
            margin-left: 60px;
            filter: saturate(3.5);
          }

          .box {
            background-color: #2f2f2f;
            height: 100%;
            width: 100px;
            overflow-y: hidden;
            position: absolute;
            right: 60px;
            top: 0;
          }

          .box > .line {
            background-color: #56595a;
            height: 6px;
            margin: 4px auto 0;
            width: 92px;
          }

          /* Overlays (OSD & Game Menu) */
          .overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;z-index:50}
          .overlay[open]{display:flex}
          .pad{background:#0f1622;border:1px solid var(--border);border-radius:14px;min-width:280px;max-width:420px;padding:14px}
          .pad h3{margin:0 0 8px 0;font-size:16px;letter-spacing:.2px}
          .list{display:grid}
          .item{padding:10px 12px;border-radius:10px;border:1px solid transparent;cursor:pointer}
          .item--danger{color:#ff5b77}
          .ghost{border:1px solid var(--border);background:transparent;color:var(--ink);border-radius:10px;padding:7px 10px}
          @media (max-width:700px){ .grid{grid-template-columns:1fr} }
        `}</style>
      </Head>

      <main>
        {/* OPTIONAL: controls up top */}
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
        </div>

        <div id="grid" class="grid" aria-live="polite">
          <PublicGameMenu />
        </div>
        <div class="status"><span id="count">0</span> games</div>
      </main>

      {/* ====== BAR moved below <main> with the exact UI ====== */}
      <div class="bar">
        <div style="background-color: #D5D5D8; height: 12%; position: relative;">
          <img src="https://raw.githubusercontent.com/easierbycode/nes/master/nes-logo.png" id="logo" alt="NES" />
          <div class="box"></div>
        </div>

        <div style="background-color: #88848B; height: 3%; position: relative;">
          <div class="box">
            <div class="line"></div>
          </div>
        </div>

        <div style="background-color: #88848B; height: 3%; position: relative;">
          <div class="buttons">
            <button id="add-zip">Add Game (ZIP)</button>
            <button id="add-github">Add Game (GitHub)</button>
          </div>
          <div class="box">
            <div class="line"></div>
          </div>
        </div>
      </div>

      {/* OSD Overlay */}
      <div id="osd" class="overlay" role="dialog" aria-modal="true" aria-labelledby="osdTitle">
        <div class="pad">
          <h3 id="osdTitle">OSD</h3>
          <div class="list">
            <button class="item" data-osd="capture">Capture thumbnail.png</button>
            <button class="item" data-osd="layout">Controller Layout</button>
            <button class="item" data-osd="clear">Clear Local Storage</button>
            <button class="item" data-osd="reload">Reload</button>
            <button class="item" data-osd="exit">Exit game</button>
            <button class="item ghost" data-osd="cancel">Cancel</button>
          </div>
        </div>
      </div>

      {/* Game Menu Overlay */}
      <div id="gmenu" class="overlay" role="dialog" aria-modal="true" aria-labelledby="gmTitle">
        <div class="pad">
          <h3 id="gmTitle">Game Menu</h3>
          <div class="list">
            <button class="item" data-gm="update">Update Game</button>
            <button class="item item--danger" data-gm="delete">Delete Game</button>
            <button class="item ghost" data-gm="cancel">Cancel</button>
          </div>
        </div>
      </div>

      {/* Add Game (ZIP) Overlay */}
      <div id="add-zip-menu" class="overlay" role="dialog" aria-modal="true" aria-labelledby="addZipTitle">
        <div class="pad">
          <h3 id="addZipTitle">Add Game (ZIP)</h3>
          <div class="list">
            <button class="item" data-zip="local">
              <div>📁 Choose Local File</div>
              <div style="font-size:11px;opacity:.7;margin-top:4px">Upload a ZIP file from your computer</div>
            </button>
            <button class="item" data-zip="url">
              <div>🔗 Enter URL</div>
              <div style="font-size:11px;opacity:.7;margin-top:4px">Download ZIP from a URL</div>
            </button>
            <button class="item ghost" data-zip="cancel">Cancel</button>
          </div>
        </div>
      </div>

      {/* Client script */}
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

  /** @type {${"GameEntry"}[]} */
  let GAMES = [];
  try {
    const res = await fetch('/api/games', { headers: { accept: 'application/json' }});
    const data = await res.json();
    GAMES = Array.isArray(data.games) ? data.games : [];
  } catch (e) {
    grid.innerHTML = '<p class="no-games-found">Failed to load games.</p>';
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
    grid.innerHTML = filtered.map(cardHTML).join('') || '<p class="no-games-found">No games found.</p>';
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
    osd.removeAttribute('open');
  });
  gmenu.addEventListener('click', (e)=>{
    const el = e.target.closest('[data-gm]');
    if (!el) { if (e.target===gmenu) gmenu.removeAttribute('open'); return; }
    const what = el.getAttribute('data-gm');
    if (what==='update') alert('Update Game: '+(gameForMenu?.title||''));
    if (what==='delete') alert('Delete Game: '+(gameForMenu?.title||''));
    gmenu.removeAttribute('open');
  });

  // Add ZIP Menu
  const addZipMenu = document.getElementById('add-zip-menu');
  
  document.getElementById('add-zip')?.addEventListener('click', ()=> {
    addZipMenu?.setAttribute('open','');
  });
  
  addZipMenu?.addEventListener('click', (e)=>{
    const el = e.target.closest('[data-zip]');
    if (!el) { if (e.target===addZipMenu) addZipMenu.removeAttribute('open'); return; }
    const what = el.getAttribute('data-zip');
    
    if (what==='local') {
      // Create a temporary file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.zip';
      input.onchange = (e) => {
        const file = e.target?.files?.[0];
        if (file) {
          alert('Selected local file: ' + file.name + '\\nSize: ' + (file.size / 1024 / 1024).toFixed(2) + ' MB');
          // TODO: Upload and process the file
        }
      };
      input.click();
    }
    
    if (what==='url') {
      const url = prompt('Enter ZIP file URL:');
      if (url) {
        alert('Add Game from URL: ' + url);
        // TODO: Download and process the ZIP from URL
      }
    }
    
    addZipMenu.removeAttribute('open');
  });
  
  // Bottom bar button - GitHub
  document.getElementById('add-github')?.addEventListener('click', async () => {
    const repo = prompt('GitHub repo URL (e.g., https://github.com/user/repo):');
    if (!repo) return;
    const branch = prompt('Branch (default: main):', 'main') || 'main';
    const subdir = prompt('Game location: root, dist, or docs?', 'root') || 'root';
    const name = prompt('Game name (optional):', '') || undefined;
    try {
      const formData = new FormData();
      formData.append('repo', repo);
      formData.append('branch', branch);
      formData.append('subdir', subdir);
      if (name) {
        formData.append('name', name);
      }

      const res = await fetch('/api/add-game/from-github', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        alert('Game added successfully with ID: ' + data.id);
        // Optionally reload or update the UI
        location.reload(); // Reload to fetch new games
      } else {
        const errData = await res.json();
        alert('Failed to add game: ' + (errData.error || 'Unknown error'));
      }
    } catch (err) {
      alert('Network error: ' + err.message);
    }
  });

  render();
})();
          `,
        }}
      />
    </>
  );
}
