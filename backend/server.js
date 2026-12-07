const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const app = express();

// ✅ Middlewares
app.use(cors());
app.use(express.json());

// ✅ Serves public/index.html at "/" (the shop UI)
app.use(express.static(path.join(__dirname, 'public')));

// ✅ Mongo URI
const MONGO_URI = process.env.MONGO_URI || 'mongodb://mongo:27017/ecommerce';

// 🔌 Connect DB (retries every 5s)
async function connectDB() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Mongo Connected');
  } catch (e) {
    console.error('❌ Mongo Error:', e.message);
    setTimeout(connectDB, 5000);
  }
}
connectDB();

// 📦 Schema + Model
const ProductSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 120 },
  price: { type: Number, required: true, min: 0 },
  imageUrl: { type: String, default: '' }
});
const Product = mongoose.model('Product', ProductSchema);

// ---------- Helpers ----------
const esc = s => String(s).replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// Browsers get HTML, fetch() and ?format=json get JSON
const wantsHtml = req =>
  req.query.format !== 'json' && req.accepts(['json', 'html']) === 'html';

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' });

const icon = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const icons = {
  server: icon('<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>'),
  db: icon('<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>'),
  clock: icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  tag: icon('<path d="M20 13l-7 7a2 2 0 0 1-2.8 0L3 12.8V4h8.8L20 12.2a1 1 0 0 1 0 .8z"/><circle cx="7.5" cy="8.5" r="1.2"/>')
};

const CSS = `
:root{--bg:#eef2f1;--card:#fff;--ink:#16222a;--muted:#5f707a;--line:#dbe3e1;--accent:#0f6b5c;--accent-ink:#fff;--soft:#dcefeb;--bad:#b3261e}
@media(prefers-color-scheme:dark){:root{--bg:#101a1d;--card:#172429;--ink:#e6eeee;--muted:#94a7ae;--line:#273a40;--accent:#4fc3ad;--accent-ink:#08201b;--soft:#1d3b37;--bad:#ff8a80}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Instrument Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.5}
.page{max-width:980px;margin:0 auto;padding:40px 20px 64px}
.nav{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:28px;padding:6px;background:var(--card);border:1px solid var(--line);border-radius:12px}
.nav a{padding:9px 14px;border-radius:8px;color:var(--muted);font-size:.92rem;font-weight:600;text-decoration:none;transition:background .15s,color .15s}
.nav a:hover,.nav a:focus-visible{color:var(--accent);background:var(--soft);outline:none}
.nav a.active{color:var(--accent-ink);background:var(--accent)}
h1{margin:0 0 4px;font-size:1.8rem;letter-spacing:-.02em}
h2{font-size:1.05rem;margin:30px 0 10px}
p.sub{margin:0 0 24px;color:var(--muted)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px}
.stat{display:flex;gap:14px;align-items:center}
.icon{width:44px;height:44px;border-radius:11px;background:var(--soft);color:var(--accent);display:grid;place-items:center;flex:none}
.icon svg{width:24px;height:24px}
.label{color:var(--muted);font-size:.85rem}
.val{font-weight:600;font-size:1.1rem}
.ok{color:var(--accent)}.bad{color:var(--bad)}
.ep{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-top:1px solid var(--line)}
.ep:first-child{border-top:0}
.method{font-weight:700;font-size:.8rem;padding:2px 8px;border-radius:6px;background:var(--soft);color:var(--accent);margin-right:8px}
code{font-family:ui-monospace,Menlo,Consolas,monospace}
.muted{color:var(--muted)}
.pcard .icon,.pcard .thumb{width:100%;height:110px;border-radius:10px;margin-bottom:12px}
.pcard .thumb{object-fit:cover;display:block}
.pcard .icon svg{width:44px;height:44px}
.pname{font-weight:500;overflow-wrap:anywhere}
.pprice{font-weight:700;font-variant-numeric:tabular-nums;margin-top:2px}
.pid{font-size:.75rem;color:var(--muted);margin-top:6px}
.empty{text-align:center;padding:48px 12px;color:var(--muted)}
`;

function page(active, title, body) {
  const link = (href, key, text) =>
    `<a href="${href}" class="${active === key ? 'active' : ''}"${active === key ? ' aria-current="page"' : ''}>${text}</a>`;
  return `<!DOCTYPE html>
<html lang="en"><head>
<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title><link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${CSS}</style></head>
<body><div class="page">
<nav class="nav" aria-label="Main navigation">${link('/', 'shop', 'Shop')}${link('/api', 'status', 'API status')}${link('/api/products', 'products', 'Products')}</nav>
${body}
</div></body></html>`;
}

// Accept only http(s) image links (or empty)
function cleanImageUrl(v) {
  if (typeof v !== 'string' || !v.trim()) return '';
  try {
    const u = new URL(v.trim());
    return ['http:', 'https:'].includes(u.protocol) ? u.href : null;
  } catch { return null; }
}

// ---------- Routes ----------

// 🟢 API status
app.get('/api', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const db = states[mongoose.connection.readyState];
  const s = Math.round(process.uptime());

  if (!wantsHtml(req)) return res.json({ status: 'ok', database: db, uptime: s + 's' });

  const up = s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor(s % 3600 / 60)}m`
           : s >= 60 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${s}s`;

  res.send(page('status', 'API status', `
    <h1>API status</h1>
    <p class="sub">Live health of the backend and database.</p>
    <div class="grid">
      <div class="card stat"><div class="icon">${icons.server}</div>
        <div><div class="label">Server</div><div class="val ok">Running</div></div></div>
      <div class="card stat"><div class="icon">${icons.db}</div>
        <div><div class="label">Database</div>
        <div class="val ${db === 'connected' ? 'ok' : 'bad'}">${esc(db)}</div></div></div>
      <div class="card stat"><div class="icon">${icons.clock}</div>
        <div><div class="label">Uptime</div><div class="val">${up}</div></div></div>
    </div>
    <h2>Endpoints</h2>
    <div class="card">
      <div class="ep"><span><span class="method">GET</span><code>/api/products</code></span><span class="muted">List products</span></div>
      <div class="ep"><span><span class="method">POST</span><code>/api/products</code></span><span class="muted">Add a product</span></div>
    </div>
    <p class="muted">Add <code>?format=json</code> to this URL for raw JSON.</p>`));
});

// 🔥 CREATE PRODUCT
app.post('/api/products', async (req, res) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const price = Number(req.body.price);
    const imageUrl = cleanImageUrl(req.body.imageUrl);

    if (!name || name.length > 120)
      return res.status(400).json({ error: 'Valid name required (max 120 chars)' });
    if (req.body.price === '' || req.body.price == null || !Number.isFinite(price) || price < 0)
      return res.status(400).json({ error: 'Price must be a number, 0 or more' });
    if (imageUrl === null)
      return res.status(400).json({ error: 'Image URL must start with http:// or https://' });

    const saved = await Product.create({ name, price, imageUrl });
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not save product' });
  }
});

// 🔥 GET PRODUCTS (JSON for the app, styled page for browsers)
app.get('/api/products', async (req, res) => {
  try {
    const data = await Product.find().sort({ _id: -1 }).lean();
    if (!wantsHtml(req)) return res.json(data);

    const total = data.reduce((s, p) => s + (Number(p.price) || 0), 0);
    const cards = data.length
      ? `<div class="grid">${data.map(p => `
          <div class="card pcard">
            ${p.imageUrl
              ? `<img class="thumb" src="${esc(p.imageUrl)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
              : `<div class="icon">${icons.tag}</div>`}
            <div class="pname">${esc(p.name)}</div>
            <div class="pprice">${esc(money.format(Number(p.price) || 0))}</div>
            <div class="pid">ID ${esc(String(p._id).slice(-6))}</div>
          </div>`).join('')}</div>`
      : `<div class="card empty">No products yet. Add one from the shop page.</div>`;

    res.send(page('products', 'Products', `
      <h1>Products</h1>
      <p class="sub">${data.length} item${data.length === 1 ? '' : 's'}${data.length ? ' · total value ' + esc(money.format(total)) : ''}</p>
      ${cards}
      <p class="muted" style="margin-top:24px">Add <code>?format=json</code> to this URL for raw JSON.</p>`));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not load products' });
  }
});

// 🚀 Start server
app.listen(5000, () => console.log('🚀 Server running on port 5000'));
