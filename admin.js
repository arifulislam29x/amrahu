const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let D, tab = 'dash';
const toast = t => { const e = document.createElement('div'); e.className = 'toast'; e.textContent = t; document.body.append(e); setTimeout(() => e.remove(), 2600); };
const AMAIL = u => String(u).trim().toLowerCase() + '@amrahu.app';
async function loadAll() {
  const { data: { session } } = await sb.auth.getSession(); if (!session) throw new Error('auth');
  const { data: ok } = await sb.rpc('is_admin'); if (!ok) { await sb.auth.signOut(); throw new Error('auth'); }
  const rs = await Promise.all(['settings', 'categories', 'websites', 'orders', 'reviews'].map(t => sb.from(t).select('*').order('id')));
  const bad = rs.find(x => x.error); if (bad) { toast('ডেটাবেস ত্রুটি: ' + bad.error.message); throw new Error(bad.error.message); }
  const [s, c, w, o, r] = rs; return { settings: mapS(s.data[0] || {}), categories: c.data, websites: w.data.map(mapW), orders: o.data.map(mapO), reviews: r.data, user: (session.user.email || '').split('@')[0] };
}
async function api(u, m = 'GET', b) {
  const [, t, id] = u.split('/'); let r; const del = () => sb.from(t).delete().eq('id', id);
  if (t === 'data') return loadAll();
  if (t === 'upload') {
    const ext = (b.file.name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, ''), p = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
    r = await sb.storage.from('sites').upload(p, b.file, { contentType: b.file.type }); if (!r.error) return { url: sb.storage.from('sites').getPublicUrl(p).data.publicUrl };
  }
  else if (t === 'settings') r = await sb.from('settings').update(toS(b)).eq('id', 1);
  else if (t === 'credentials') { r = await sb.rpc('change_admin_credentials', { current_password: b.current, new_username: b.user, new_password: b.pass || '' }); if (!r.error) await sb.auth.signInWithPassword({ email: AMAIL(b.user), password: b.pass || b.current }); }
  else if (t === 'websites') r = m === 'DELETE' ? await del() : m === 'PUT' ? await sb.from(t).update(toW(b)).eq('id', id) : await sb.from(t).insert(toW(b));
  else if (t === 'reviews') r = m === 'DELETE' ? await del() : m === 'PUT' ? await sb.from(t).update({ visible: b.visible }).eq('id', id) : await sb.from(t).insert({ name: b.name, text: b.text, rating: +b.rating || 5, visible: true });
  else if (t === 'categories') r = m === 'DELETE' ? await del() : await sb.from(t).insert({ name: String(b.name).trim() });
  else if (t === 'orders') r = m === 'DELETE' ? await del() : await sb.from(t).update({ status: b.status }).eq('id', id);
  if (r.error) { toast(r.error.message); throw new Error(r.error.message); } return r.data || {};
}
const modal = h => { const m = $('#modal'); m.innerHTML = `<div class="mb" style="max-width:600px">${h}</div>`; m.classList.add('on'); m.onclick = e => { if (e.target === m) m.classList.remove('on'); }; };
const close = () => $('#modal').classList.remove('on');
const reload = async () => { D = await api('/data'); draw(); };

function login() {
  $('#app').innerHTML = `<div class="lg"><form id="lf"><div class="logo"><b>A</b><span>AMRAHU<small>Admin Panel</small></span></div><h2>অ্যাডমিন লগইন</h2><p style="color:var(--mut)">শুধু অ্যাডমিন প্রবেশ করতে পারবেন</p>
  <label class="f">Username<input name="user" required autocomplete="username"></label><label class="f">Password<input name="pass" type="password" required autocomplete="current-password"></label>
  <button class="btn pri" style="width:100%;justify-content:center;margin-top:22px">Login</button></form></div>`;
  $('#lf').onsubmit = async e => { e.preventDefault(); try { const f = Object.fromEntries(new FormData(e.target)); const { error } = await sb.auth.signInWithPassword({ email: AMAIL(f.user), password: f.pass }); if (error) return toast('ইউজারনেম বা পাসওয়ার্ড ভুল'); await reload(); } catch { } };
}
const tabs = [['dash', '📊 Dashboard'], ['websites', '🌐 Websites'], ['categories', '🏷 Categories'], ['orders', '🛒 Orders'], ['reviews', '⭐ Reviews'], ['settings', '⚙️ Settings']];
function draw() {
  $('#app').innerHTML = `<div class="ad"><aside class="sb"><div class="logo"><b>A</b><span>${esc(D.settings.siteName)}<small>Admin</small></span></div>${tabs.map(t => `<button data-t="${t[0]}" class="${tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}<button onclick="window.open('/','_blank')">↗ View Website</button><button class="out" id="lo">⎋ Logout</button></aside><main id="mn"></main></div>`;
  document.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; draw(); });
  $('#lo').onclick = async () => { await sb.auth.signOut(); login(); };
  views[tab]();
}
const money = n => Number(n || 0).toLocaleString('en-US') + '৳', date = d => new Date(d).toLocaleDateString('en-GB');
const pill = s => `<span class="pill ${s}">${s}</span>`;
const stOpts = s => ['pending', 'processing', 'completed', 'cancelled'].map(x => `<option ${x === s ? 'selected' : ''}>${x}</option>`).join('');
const ordRows = l => l.map(o => `<tr><td>#${o.id}<br><small>${date(o.createdAt)}</small></td><td><b>${esc(o.name)}</b><br><a href="tel:${esc(o.phone)}">${esc(o.phone)}</a></td><td>${esc(o.siteName)}<br><small>${money(o.price)}</small>${o.demoUrl ? `<br><a href="${esc(o.demoUrl)}" target="_blank" rel="noopener"><small>Demo ↗</small></a>` : ''}</td><td style="max-width:220px">${esc(o.message) || '-'}</td><td><select data-os="${o.id}" class="sm">${stOpts(o.status)}</select></td><td><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/${(n => n.startsWith('0') ? '88' + n : n)(o.phone.replace(/\D/g, ''))}">WhatsApp</a> <button class="btn sm dn" data-od="${o.id}">Delete</button></td></tr>`).join('');
const ordHead = '<tr><th>Order</th><th>Customer</th><th>Website</th><th>Message</th><th>Status</th><th></th></tr>';
function bindOrders() {
  document.querySelectorAll('[data-os]').forEach(s => s.onchange = async () => { await api('/orders/' + s.dataset.os, 'PUT', { status: s.value }); toast('Status আপডেট হয়েছে'); reload(); });
  document.querySelectorAll('[data-od]').forEach(b => b.onclick = async () => { if (confirm('অর্ডার ডিলিট করবেন?')) { await api('/orders/' + b.dataset.od, 'DELETE'); reload(); } });
}
const views = {
  dash() {
    const o = D.orders, c = s => o.filter(x => x.status === s).length;
    $('#mn').innerHTML = `<h2>Dashboard Overview</h2><div class="st">${[['Total Websites', D.websites.length], ['Total Orders', o.length], ['Pending Orders', c('pending')], ['Completed Orders', c('completed')], ['Reviews', D.reviews.length], ['Total Views', D.websites.reduce((a, w) => a + (w.views || 0), 0)]].map(a => `<div><b>${a[1]}</b><span>${a[0]}</span></div>`).join('')}</div>
    <div class="hd"><h3>Recent Orders</h3></div><div class="tb"><table>${ordHead}${ordRows(o.slice(-5).reverse()) || '<tr><td colspan=6>এখনো কোনো অর্ডার নেই</td></tr>'}</table></div>`; bindOrders();
  },
  websites() {
    $('#mn').innerHTML = `<div class="hd"><h2>Website Management</h2><button class="btn pri" id="add">+ Add New Website</button></div><div class="tb"><table><tr><th>Thumb</th><th>Name</th><th>Category</th><th>Price</th><th>Views</th><th>Status</th><th></th></tr>
    ${D.websites.slice().reverse().map(w => `<tr><td>${w.thumb ? `<img src="${esc(w.thumb)}">` : '-'}</td><td><b>${esc(w.name)}</b>${w.demoUrl ? `<br><a href="${esc(w.demoUrl)}" target="_blank" rel="noopener"><small>Demo ↗</small></a>` : ''}</td><td>${esc(w.category)}</td><td>${money(w.price)}</td><td>${w.views || 0}</td><td>${w.active ? pill('completed').replace('completed', 'Active') : pill('cancelled').replace('cancelled', 'Hidden')}</td><td><button class="btn sm" data-e="${w.id}">Edit</button> <button class="btn sm dn" data-d="${w.id}">Delete</button></td></tr>`).join('') || '<tr><td colspan=7>এখনো কোনো ওয়েবসাইট যুক্ত করা হয়নি</td></tr>'}</table></div>`;
    $('#add').onclick = () => siteForm(); document.querySelectorAll('[data-e]').forEach(b => b.onclick = () => siteForm(D.websites.find(w => w.id == b.dataset.e)));
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (confirm('ওয়েবসাইট ডিলিট করবেন?')) { await api('/websites/' + b.dataset.d, 'DELETE'); toast('Deleted'); reload(); } });
  },
  categories() {
    $('#mn').innerHTML = `<h2>Website Categories</h2><form class="fm" id="cf" style="display:flex;gap:10px;align-items:end"><label class="f" style="flex:1;margin:0">নতুন ক্যাটাগরি<input name="name" required maxlength="60"></label><button class="btn pri">Add</button></form>
    <div class="tb"><table>${D.categories.map(c => `<tr><td>${esc(c.name)}</td><td>${D.websites.filter(w => w.category === c.name).length} websites</td><td style="text-align:right"><button class="btn sm dn" data-d="${c.id}">Delete</button></td></tr>`).join('')}</table></div>`;
    $('#cf').onsubmit = async e => { e.preventDefault(); await api('/categories', 'POST', Object.fromEntries(new FormData(e.target))); reload(); };
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (confirm('ক্যাটাগরি ডিলিট করবেন?')) { await api('/categories/' + b.dataset.d, 'DELETE'); reload(); } });
  },
  orders() { $('#mn').innerHTML = `<h2>Orders & Customers</h2><div class="tb"><table>${ordHead}${ordRows(D.orders.slice().reverse()) || '<tr><td colspan=6>এখনো কোনো অর্ডার নেই</td></tr>'}</table></div>`; bindOrders(); },
  reviews() {
    $('#mn').innerHTML = `<h2>Customer Reviews</h2><form class="fm" id="rf"><div class="g2"><label class="f">কাস্টমারের নাম<input name="name" required maxlength="80"></label><label class="f">Rating<select name="rating">${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></label></div><label class="f">রিভিউ<textarea name="text" rows="3" required maxlength="600"></textarea></label><button class="btn pri" style="margin-top:16px">Add Review</button></form>
    <div class="tb"><table>${D.reviews.map(r => `<tr><td><b>${esc(r.name)}</b><br>${'★'.repeat(r.rating)}</td><td>${esc(r.text)}</td><td><button class="btn sm" data-v="${r.id}">${r.visible ? 'Hide' : 'Show'}</button> <button class="btn sm dn" data-d="${r.id}">Delete</button></td></tr>`).join('') || '<tr><td>কোনো রিভিউ নেই</td></tr>'}</table></div>`;
    $('#rf').onsubmit = async e => { e.preventDefault(); await api('/reviews', 'POST', Object.fromEntries(new FormData(e.target))); reload(); };
    document.querySelectorAll('[data-v]').forEach(b => b.onclick = async () => { const r = D.reviews.find(x => x.id == b.dataset.v); await api('/reviews/' + r.id, 'PUT', { ...r, visible: !r.visible }); reload(); });
    document.querySelectorAll('[data-d]').forEach(b => b.onclick = async () => { if (confirm('ডিলিট করবেন?')) { await api('/reviews/' + b.dataset.d, 'DELETE'); reload(); } });
  },
  settings() {
    const s = D.settings, i = (k, l, t = 'text') => `<label class="f">${l}<input name="${k}" type="${t}" value="${esc(s[k])}"></label>`;
    $('#mn').innerHTML = `<h2>Website Settings</h2><form class="fm" id="sf"><h3>WhatsApp, Contact ও সাইট তথ্য</h3>${i('siteName', 'Site Name')}${i('whatsapp', 'WhatsApp Number (যেমন 01867139586)')}${i('phone', 'Phone')}${i('email', 'Email', 'email')}${i('address', 'Address')}${i('facebook', 'Facebook URL', 'url')}${i('youtube', 'YouTube URL', 'url')}
    <label class="f">About Text<textarea name="about" rows="4">${esc(s.about)}</textarea></label><button class="btn pri" style="margin-top:16px">Save Settings</button></form>
    <form class="fm" id="cr"><h3>Admin Username / Password পরিবর্তন</h3><label class="f">বর্তমান পাসওয়ার্ড<input name="current" type="password" required autocomplete="current-password"></label><label class="f">নতুন Username<input name="user" value="${esc(D.user)}" required minlength="3"></label><label class="f">নতুন Password (না বদলাতে চাইলে ফাঁকা রাখুন)<input name="pass" type="password" minlength="6" autocomplete="new-password"></label><button class="btn pri" style="margin-top:16px">Update Login</button></form>`;
    $('#sf').onsubmit = async e => { e.preventDefault(); await api('/settings', 'PUT', Object.fromEntries(new FormData(e.target))); toast('Settings সেভ হয়েছে'); reload(); };
    $('#cr').onsubmit = async e => { e.preventDefault(); await api('/credentials', 'POST', Object.fromEntries(new FormData(e.target))); toast('লগইন তথ্য আপডেট হয়েছে'); e.target.reset(); reload(); };
  }
};
function siteForm(w = {}) {
  modal(`<form id="wf"><h3>${w.id ? 'Edit' : 'Add New'} Website</h3><label class="f">Website Name<input name="name" required maxlength="120" value="${esc(w.name)}"></label><label class="f">Short Description<textarea name="desc" rows="2" maxlength="600">${esc(w.desc)}</textarea></label>
  <div class="g2"><label class="f">Category<select name="category">${D.categories.map(c => `<option ${c.name === w.category ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><label class="f">Price (৳)<input name="price" type="number" min="0" required value="${w.price || ''}"></label></div>
  <label class="f">Old Price (৳, ঐচ্ছিক)<input name="oldPrice" type="number" min="0" value="${w.oldPrice || ''}"></label><label class="f">Live Demo URL<input name="demoUrl" type="text" placeholder="https://..." value="${esc(w.demoUrl)}"></label>
  <label class="f">Special Features (প্রতি লাইনে একটি)<textarea name="features" rows="3">${esc((w.features || []).join('\n'))}</textarea></label>
  <label class="f">Thumbnail আপলোড<input type="file" id="fi" accept="image/png,image/jpeg,image/webp,image/gif"></label><input type="hidden" name="thumb" value="${esc(w.thumb)}"><img class="pv" id="pv" ${w.thumb ? `src="${esc(w.thumb)}"` : 'hidden'}>
  <label class="ck"><input type="checkbox" name="featured" ${w.featured ? 'checked' : ''}> Featured</label><label class="ck"><input type="checkbox" name="active" ${w.active !== false ? 'checked' : ''}> Active (পাবলিকে দেখাবে)</label>
  <div style="display:flex;gap:10px;margin-top:22px"><button class="btn pri" id="sv">Save</button><button type="button" class="btn" id="cn">Cancel</button></div></form>`);
  $('#cn').onclick = close;
  $('#fi').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { const j = await api('/upload', 'POST', { file: f }); $('[name=thumb]').value = j.url; $('#pv').src = j.url; $('#pv').hidden = false; toast('ছবি আপলোড হয়েছে'); } catch { } };
  $('#wf').onsubmit = async e => {
    e.preventDefault(); const f = new FormData(e.target), b = Object.fromEntries(f); b.features = (b.features || '').split('\n'); b.featured = f.has('featured'); b.active = f.has('active');
    try { await (w.id ? api('/websites/' + w.id, 'PUT', b) : api('/websites', 'POST', b)); close(); toast('সেভ হয়েছে'); reload(); } catch { }
  };
}
reload().catch(login);
