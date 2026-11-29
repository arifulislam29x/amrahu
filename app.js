const $ = s => document.querySelector(s), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tk = n => Number(n).toLocaleString('en-US') + '৳';
const WA = '<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2z"/><path fill="#25d366" d="M8.4 7.4c-.4.4-.8 1-.5 2 .4 1.2 1.7 2.8 3.2 3.800 1.2.8 2 .9 2.7.7.6-.2 1-.7 1.1-1.1l-1.7-.9-.7.7c-.8-.3-2.400-1.7-2.7-2.600l.7-.7-.9-1.7z"/></svg>';
let D, cat = 'all', q = '';
const waNum = n => { n = String(n).replace(/\D/g, ''); return n.startsWith('0') ? '88' + n : n; };
const waLink = (t = '') => `https://wa.me/${waNum(D.settings.whatsapp)}${t ? '?text=' + encodeURIComponent(t) : ''}`;

function chrome() {
  const s = D.settings, home = location.pathname === '/' ? '' : '/';
  document.title = document.title.replace('AMRAHU', s.siteName);
  $('#top').innerHTML = `<div class="promo">নিজের প্রফেশনাল ওয়েবসাইট আজই অর্ডার করুন <a class="btn" href="${waLink('আসসালামু আলাইকুম, আমি ওয়েবসাইট সম্পর্কে জানতে চাই।')}" target="_blank" rel="noopener">WhatsApp-এ কথা বলুন →</a></div>
  <header><div class="wrap"><a class="logo" href="/"><b>${esc(s.siteName[0] || 'A')}</b><span>${esc(s.siteName)}<small>Marketplace</small></span></a>
  <nav id="nav">${[['websites', 'Ready Website'], ['services', 'Services'], ['process', 'Process'], ['reviews', 'Review'], ['faq', 'Help'], ['contact', 'Contact']].map(a => `<a href="${home}#${a[0]}">${a[1]}</a>`).join('')}</nav>
  <a class="btn pri hb" href="${waLink()}" target="_blank" rel="noopener">WhatsApp Order</a><button class="burger" id="bg" aria-label="Menu">☰</button></div></header>`;
  $('#bg').onclick = () => $('#nav').classList.toggle('on'); $('#nav').onclick = () => $('#nav').classList.remove('on');
  const link = (u, t) => u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : '';
  $('#foot').innerHTML = `<a class="wa" href="${waLink('আসসালামু আলাইকুম, আমি ' + s.siteName + ' থেকে ওয়েবসাইট সম্পর্কে জানতে চাই।')}" target="_blank" rel="noopener" aria-label="WhatsApp">${WA}<span>WhatsApp</span></a>
  <footer><div class="wrap"><div class="fg"><div><a class="logo" href="/"><b>${esc(s.siteName[0] || 'A')}</b><span>${esc(s.siteName)}<small>Marketplace</small></span></a><p>প্রফেশনাল ওয়েবসাইট ডেভেলপমেন্ট ও সেলিং প্ল্যাটফর্ম। লাইভ প্রিভিউ দেখে আপনার পছন্দের ওয়েবসাইট অর্ডার করুন।</p><div class="soc">${link(s.facebook, 'Facebook')}${link(s.youtube, 'YouTube')}<a href="${waLink()}" target="_blank" rel="noopener">WhatsApp</a></div></div>
  <div><h6>Quick Links</h6><a href="${home}#websites">Ready Website</a><a href="${home}#services">Services</a><a href="${home}#process">Working Process</a><a href="${home}#faq">FAQ</a></div>
  <div><h6>Contact</h6>${s.phone ? `<a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>` : ''}${s.email ? `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>` : ''}${s.address ? `<li>${esc(s.address)}</li>` : ''}</div>
  <div><h6>Custom Website?</h6><p>আপনার প্রয়োজন অনুযায়ী কাস্টম ওয়েবসাইট তৈরি করে দিই।</p><a class="btn pri" style="display:inline-flex;color:#fff" href="${waLink('আমি একটি কাস্টম ওয়েবসাইট বানাতে চাই।')}" target="_blank" rel="noopener">Get a Quote →</a></div></div>
  <div class="copy">© ${new Date().getFullYear()} ${esc(s.siteName)}. All rights reserved.</div></div></footer>`;
}

function openOrder(id) {
  const w = [...D.websites, D.site].filter(Boolean).find(x => x.id == id); const m = $('#modal');
  m.innerHTML = `<form class="mb" id="of"><h3>অর্ডার করুন</h3><p style="color:var(--mut)">${esc(w.name)} – <b>${tk(w.price)}</b></p>
  <label class="f">আপনার নাম<input name="name" required maxlength="80"></label><label class="f">ফোন / WhatsApp নম্বর<input name="phone" required maxlength="30" inputmode="tel"></label>
  <label class="f">মেসেজ (ঐচ্ছিক)<textarea name="message" rows="3" maxlength="1000"></textarea></label>
  <div style="display:flex;gap:10px;margin-top:20px"><button class="btn pri" style="flex:1;justify-content:center">WhatsApp-এ অর্ডার পাঠান</button><button type="button" class="btn" id="oc">বাতিল</button></div><p id="oe" style="color:#c00;margin-top:8px"></p></form>`;
  m.classList.add('on'); $('#oc').onclick = () => m.classList.remove('on'); m.onclick = e => { if (e.target === m) m.classList.remove('on'); };
  $('#of').onsubmit = async e => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); const win = window.open('', '_blank');
    await sb.from('orders').insert({ site_id: w.id, site_name: w.name, price: w.price, demo_url: w.demoUrl, name: f.name.slice(0, 80), phone: f.phone.slice(0, 30), message: (f.message || '').slice(0, 1000) });
    const t = `নতুন অর্ডার – ${D.settings.siteName}\nনাম: ${f.name}\nফোন: ${f.phone}\nওয়েবসাইট: ${w.name}\nমূল্য: ${tk(w.price)}\nডেমো লিংক: ${w.demoUrl ? new URL(w.demoUrl, location.origin).href : 'নেই'}\nমেসেজ: ${f.message || '-'}`;
    win ? win.location = waLink(t) : location.href = waLink(t); m.classList.remove('on');
  };
}
document.addEventListener('click', e => { const b = e.target.closest('[data-order]'); if (b) openOrder(b.dataset.order); });

function card(w) {
  return `<article class="card"><a href="/site/${w.id}" class="th">${w.thumb ? `<img src="${esc(w.thumb)}" alt="${esc(w.name)}" loading="lazy">` : esc(w.name[0])}<span class="tag">${esc(w.category)}</span><span class="price">${w.oldPrice > w.price ? `<s>${tk(w.oldPrice)}</s>` : ''}${tk(w.price)}</span></a>
  <h4>${esc(w.name)}</h4>${w.desc ? `<p class="d">${esc(w.desc)}</p>` : ''}<div class="ft">${(w.features || []).slice(0, 3).map(f => `<i>${esc(f)}</i>`).join('')}</div>
  <div class="row"><span>${w.views || 0} Views</span><div>${w.demoUrl ? `<a class="btn" href="/site/${w.id}">Live Preview</a>` : `<a class="btn" href="/site/${w.id}">Details</a>`}<button class="btn ico" data-order="${w.id}" title="Order Now" aria-label="Order Now">🛒</button></div></div></article>`;
}
function renderGrid() {
  const l = D.websites.filter(w => (cat === 'all' || w.category === cat) && (!q || (w.name + w.desc + w.category).toLowerCase().includes(q)));
  $('#grid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty">${D.websites.length ? 'কোনো ওয়েবসাইট পাওয়া যায়নি।' : 'নতুন ওয়েবসাইট শীঘ্রই যুক্ত হচ্ছে। কাস্টম ওয়েবসাইটের জন্য WhatsApp-এ যোগাযোগ করুন।'}</div>`;
  $('#cats').innerHTML = `<a class="${cat === 'all' ? 'on' : ''}" data-c="all">All Websites (${D.websites.length})</a>` + D.categories.filter(c => c.count).map(c => `<a class="${cat === c.name ? 'on' : ''}" data-c="${esc(c.name)}">${esc(c.name)} (${c.count})</a>`).join('');
}
function home() {
  renderGrid(); $('#cats').onclick = e => { const a = e.target.closest('[data-c]'); if (a) { cat = a.dataset.c; renderGrid(); } };
  $('#sf').onsubmit = e => { e.preventDefault(); q = $('#q').value.trim().toLowerCase(); renderGrid(); $('#websites').scrollIntoView(); }; $('#q').oninput = e => { q = e.target.value.trim().toLowerCase(); renderGrid(); };
  $('#aboutT').textContent = D.settings.about;
  const bx = (i, t, d, n) => `<div class="box ${n ? 'step' : ''}">${n ? `<b>0${n}</b>` : `<div class="i">${i}</div>`}<h5>${t}</h5><p>${d}</p></div>`;
  $('#svc').innerHTML = [['🛒', 'E-commerce Website', 'অনলাইন শপ, পেমেন্ট ও অর্ডার ম্যানেজমেন্টসহ'], ['💼', 'Business Website', 'কোম্পানির জন্য প্রফেশনাল ওয়েব উপস্থিতি'], ['🎨', 'Portfolio Website', 'আপনার কাজ ও দক্ষতা তুলে ধরার ওয়েবসাইট'], ['🎓', 'Educational Website', 'স্কুল, কোচিং ও কোর্সের জন্য'], ['🏥', 'Hospital & Healthcare', 'ডাক্তার, ক্লিনিক ও হাসপাতালের জন্য'], ['🍽️', 'Restaurant Website', 'মেনু, অর্ডার ও রিজার্ভেশনসহ'], ['🏢', 'Agency Website', 'এজেন্সি ও সার্ভিস কোম্পানির জন্য'], ['📰', 'News Portal', 'নিউজ ও ব্লগ পোর্টাল'], ['🧑', 'Personal Website', 'ব্যক্তিগত ব্র্যান্ডিং ওয়েবসাইট'], ['⚙️', 'Custom Website', 'আপনার চাহিদামতো সম্পূর্ণ কাস্টম']].map(a => bx(...a)).join('');
  $('#why').innerHTML = [['👁️', 'Live Preview', 'কেনার আগে ডেস্কটপ ও মোবাইল ভিউতে ওয়েবসাইট দেখে নিন'], ['📱', 'Fully Responsive', 'মোবাইল, ট্যাবলেট ও ডেস্কটপ – সব ডিভাইসে নিখুঁত'], ['💬', 'Fast WhatsApp Support', 'সরাসরি WhatsApp-এ দ্রুত সাপোর্ট ও অর্ডার'], ['🛠️', 'Customization', 'আপনার ব্র্যান্ড অনুযায়ী পরিবর্তন করে দেওয়া হয়']].map(a => bx(...a)).join('');
  $('#steps').innerHTML = [['পছন্দ করুন', 'ওয়েবসাইট দেখুন ও লাইভ প্রিভিউ যাচাই করুন'], ['অর্ডার দিন', 'Order Now চাপলে WhatsApp-এ অর্ডার চলে যাবে'], ['কাস্টমাইজ', 'আপনার লোগো, কনটেন্ট ও তথ্য সেট করা হয়'], ['ডেলিভারি', 'ওয়েবসাইট আপনার হাতে বুঝিয়ে দেওয়া হয়']].map((a, i) => bx('', a[0], a[1], i + 1)).join('');
  if (D.reviews.length) { $('#reviews').hidden = false; $('#rv').innerHTML = D.reviews.map(r => `<div class="box rv"><div class="st">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div><p style="margin:10px 0;color:#3a3450">${esc(r.text)}</p><b>${esc(r.name)}</b></div>`).join(''); }
  $('#faqs').innerHTML = [['কীভাবে অর্ডার করব?', 'পছন্দের ওয়েবসাইটের Order Now বাটনে ক্লিক করে নাম ও ফোন নম্বর দিন। তথ্যসহ মেসেজ সরাসরি আমাদের WhatsApp-এ চলে যাবে।'], ['কেনার আগে ওয়েবসাইট দেখা যাবে?', 'হ্যাঁ, প্রতিটি ওয়েবসাইটের Live Preview আছে, ডেস্কটপ ও মোবাইল ভিউসহ।'], ['ডিজাইন বা কনটেন্ট পরিবর্তন করা যাবে?', 'অবশ্যই। আপনার লোগো, রঙ ও কনটেন্ট অনুযায়ী কাস্টমাইজ করে দেওয়া হয়।'], ['পছন্দের ডিজাইন না পেলে?', 'আপনার প্রয়োজন অনুযায়ী কাস্টম ওয়েবসাইট তৈরি করে দিই। WhatsApp-এ যোগাযোগ করুন।']].map(a => `<details><summary>${a[0]}</summary><p>${a[1]}</p></details>`).join('');
  const s = D.settings;
  $('#ct').innerHTML = [['💬', 'WhatsApp', `<a href="${waLink()}" target="_blank" rel="noopener">${esc(s.whatsapp)}</a>`], s.phone && ['📞', 'Phone', `<a href="tel:${esc(s.phone)}">${esc(s.phone)}</a>`], s.email && ['✉️', 'Email', `<a href="mailto:${esc(s.email)}">${esc(s.email)}</a>`], s.address && ['📍', 'Address', esc(s.address)]].filter(Boolean).map(a => bx(a[0], a[1], a[2])).join('');
}
function sitePage() {
  const id = location.pathname.split('/').pop();
  sb.from('websites').select('*').eq('id', id).eq('active', true).single().then(r => {
    if (r.error) throw r.error; sb.rpc('increment_views', { site_id: +id }); const w = mapW(r.data); D.site = w; $('#bc').textContent = w.name; document.title = w.name + ' – ' + D.settings.siteName;
    $('#sp').innerHTML = `<div><div class="bar"><button class="btn on" data-v="d">🖥 Desktop</button><button class="btn" data-v="m">📱 Mobile</button>${w.demoUrl ? `<a class="btn" href="${esc(w.demoUrl)}" target="_blank" rel="noopener">নতুন ট্যাবে খুলুন ↗</a>` : ''}</div>
    <div class="frame" id="fr">${w.demoUrl ? `<iframe src="${esc(w.demoUrl)}" title="${esc(w.name)}" loading="lazy"></iframe>` : (w.thumb ? `<img src="${esc(w.thumb)}" alt="" style="border-radius:8px">` : '<p style="padding:60px">ডেমো লিংক শীঘ্রই যুক্ত হবে।</p>')}</div>
    ${w.demoUrl ? '<p style="color:var(--mut);font-size:13px;margin-top:8px">প্রিভিউ লোড না হলে "নতুন ট্যাবে খুলুন" ব্যবহার করুন।</p>' : ''}</div>
    <aside class="info"><small style="color:var(--p);font-weight:700">${esc(w.category)}</small><h1>${esc(w.name)}</h1><div class="pr">${tk(w.price)} ${w.oldPrice > w.price ? `<s>${tk(w.oldPrice)}</s>` : ''}</div><p style="color:var(--mut)">${esc(w.desc)}</p>
    ${w.features.length ? `<ul>${w.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}<button class="btn pri" data-order="${w.id}">🛒 Order Now</button><a class="btn" href="${waLink(`আমি "${w.name}" সম্পর্কে জানতে চাই।`)}" target="_blank" rel="noopener">WhatsApp-এ প্রশ্ন করুন</a><p style="color:var(--mut);font-size:13px;margin-top:12px">${w.views} Views</p></aside>`;
    document.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-v]').forEach(x => x.classList.toggle('on', x === b)); $('#fr').classList.toggle('m', b.dataset.v === 'm'); });
  }).catch(() => $('#sp').innerHTML = '<div class="empty" style="grid-column:1/-1">ওয়েবসাইটটি পাওয়া যায়নি। <a href="/" style="color:var(--p)">হোমে ফিরুন</a></div>');
}
async function loadPublic() {
  const [s, c, w, r] = await Promise.all([sb.from('settings').select('*').eq('id', 1).single(), sb.from('categories').select('*').order('id'), sb.from('websites').select('*').eq('active', true).order('id', { ascending: false }), sb.from('reviews').select('*').eq('visible', true).order('id', { ascending: false })]);
  const bad = [s, c, w, r].find(x => x.error); if (bad) throw bad.error;
  const sites = w.data.map(mapW);
  D = { settings: mapS(s.data), websites: sites, categories: c.data.map(x => ({ ...x, count: sites.filter(v => v.category === x.name).length })), reviews: r.data };
}
loadPublic().then(() => { chrome(); $('#grid') ? home() : sitePage(); }).catch(e => {
  console.error(e); document.body.insertAdjacentHTML('afterbegin', '<div style="padding:40px;text-align:center;font-family:sans-serif"><h2>ডেটা লোড করা যায়নি</h2><p style="color:#666;margin-top:8px">Supabase সেটআপ (supabase/setup.sql) চালানো হয়েছে কি না যাচাই করুন।<br><small>' + esc(e.message || e) + '</small></p></div>');
}).finally(() => { const l = $('#loader'); l.style.opacity = 0; setTimeout(() => l.remove(), 400); });
