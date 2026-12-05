/* Shared config + backend client for index.html and admin.html.
   Real backend: Google Apps Script web app (Sheet in abdo.met87@gmail.com).
   Preview mode (no API set, or ?demo in URL): everything runs in this browser only. */
const CFG = {
  api: 'https://script.google.com/macros/s/AKfycbxDKS_jYlalUXvznuCshZbEkVzGdhcWcIzp8ukF_ZXxQXbAgZ816VEleAEdSG2tHJ_i/exec',
  phone: '966566178406',
  phoneLocal: '0566178406',      // WhatsApp
  callLocal: '0580154290',       // calls
  teacher: 'أ. لطفي متولي'
};
const DEMO = !CFG.api || new URLSearchParams(location.search).has('demo');

const ICONS = {
  wa: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/><path d="M9.5 9.5c.3 1.6 1.4 3 3 3.8l.9-.9 1.6.6v1.3c-2.9.2-5.9-2.6-5.9-5.6h1.3l.5 1.6z" fill="currentColor" stroke="none"/></svg>',
  call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>'
};

function waLink(text, phone) {
  const p = phone ? normPhoneIntl(phone) : CFG.phone;
  return 'https://wa.me/' + p + (text ? '?text=' + encodeURIComponent(text) : '');
}
function normDigits(s) { return String(s || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }
function normPhone(p) { return normDigits(p).replace(/[^\d+]/g, ''); }
function normPhoneIntl(p) {
  let d = normPhone(p).replace(/^\+/, '').replace(/^00/, '');
  if (/^05\d{8}$/.test(d)) d = '966' + d.slice(1);
  else if (/^5\d{8}$/.test(d)) d = '966' + d;
  return d;
}
function validPhone(p) { const d = normPhone(p); return /^(\+?966|0)?5\d{8}$/.test(d) || /^\+?\d{9,15}$/.test(d); }
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function toast(msg, ms = 2200) { const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }

/* ---------------- backend ---------------- */
async function api(action, data = {}) {
  if (DEMO) return Mock.run(action, data);
  const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 45000);
  let j;
  try {
    const r = await fetch(CFG.api, { method: 'POST', body: JSON.stringify(Object.assign({ action }, data)), signal: ctl.signal });
    j = await r.json();
  } catch (e) { throw new Error('تعذّر الاتصال، تأكد من الإنترنت وحاول مرة أخرى'); }
  finally { clearTimeout(timer); }
  if (j && j.error) { const e = new Error(j.error === 'busy' ? 'الخدمة مشغولة، حاول بعد لحظات' : j.error); e.fatal = !!j.fatal; throw e; }
  return j;
}
function deviceId() { let d = localStorage.getItem('lotfi_device'); if (!d) { d = newId(); localStorage.setItem('lotfi_device', d); } return d; }
/* "add your feedback": goes to the teacher's dashboard for approval */
function feedbackPopup(who) {
  const bg = document.createElement('div'); bg.className = 'modal-bg'; let rating = 5;
  bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><h2>${who.bonus ? 'أرسل رأيك واحصل على اختبار إضافي' : 'أضف رأيك'}</h2>
    <div class="stars" role="radiogroup" aria-label="التقييم">${[1, 2, 3, 4, 5].map(i => `<button type="button" data-s="${i}" aria-label="${i} من 5">★</button>`).join('')}</div>
    ${who.token || who.name ? '' : '<input class="inp" id="fb_name" placeholder="اسمك" autocomplete="name">'}
    <textarea class="inp" id="fb_text" rows="4" maxlength="600" placeholder="كيف كانت تجربتك؟"></textarea>
    <p class="muted" style="font-size:12.5px;margin:8px 0 0">قد يُعرض رأيك باسمك الأول بعد موافقة الأستاذ.</p>
    <div class="err" id="fb_err"></div>
    <div class="row"><button class="btn primary" id="fb_send">إرسال</button><button class="btn soft" data-x>إلغاء</button></div></div>`;
  document.body.appendChild(bg);
  const q = s => bg.querySelector(s), close = () => bg.remove();
  const paint = () => bg.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('on', +b.dataset.s <= rating));
  bg.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { rating = +b.dataset.s; paint(); }); paint();
  bg.onclick = e => { if (e.target === bg) close(); }; q('[data-x]').onclick = close;
  window.addEventListener('hashchange', close, { once: true });
  q('#fb_send').onclick = async () => {
    const text = q('#fb_text').value.trim();
    if (text.length < 3) { q('#fb_err').textContent = 'اكتب رأيك أولًا'; return; }
    q('#fb_send').disabled = true; q('#fb_err').textContent = '';
    try {
      const r = await api('feedback', { bonus: !!who.bonus, text, rating, kind: who.kind, name: who.name || (q('#fb_name') ? q('#fb_name').value.trim() : ''), phone: who.phone || '', token: who.token || '' });
      const codeBox = r.code ? `<div class="codebox"><small>كود خصم 10% على الاشتراك</small><b class="ltr">${esc(r.code)}</b><div class="row"><button class="btn soft sm" data-copy>نسخ الكود</button><a class="btn wa sm" target="_blank" rel="noopener" href="${waLink('السلام عليكم أ. لطفي، هذا كود الخصم الخاص بي: ' + r.code)}">${ICONS.wa}أرسله للأستاذ</a></div><small>يُفعَّل بعد موافقة الأستاذ، ويُستخدم مرة واحدة.</small></div>` : '';
      q('.modal').innerHTML = `<h2>شكرًا لك 🌟</h2><p>وصل رأيك إلى أ. لطفي.${r.bonus ? '<br><b>حصلت على اختبار إضافي اليوم 🎁</b>' : ''}</p>${codeBox}<div class="row"><button class="btn primary" data-ok>${r.bonus ? 'ابدأ الاختبار الآن' : 'حسنًا'}</button></div>`;
      if (q('[data-copy]')) q('[data-copy]').onclick = () => { navigator.clipboard.writeText(r.code); toast('تم نسخ الكود'); };
      q('[data-ok]').onclick = () => { close(); if (r.bonus && who.onBonus) who.onBonus(); };
    } catch (e) { q('#fb_err').textContent = e.message; q('#fb_send').disabled = false; }
  };
}
function newId() { const a = new Uint32Array(3); crypto.getRandomValues(a); return Date.now().toString(36) + '-' + [...a].map(x => x.toString(36)).join(''); }

/* ---------------- outbox: nothing is dropped until the server confirms it ---------------- */
const Outbox = {
  key: DEMO ? 'lotfi_demo_outbox' : 'lotfi_outbox',
  busy: false, timer: null, tries: 0, listeners: [],
  all() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch (e) { return []; } },
  put(list) { try { localStorage.setItem(this.key, JSON.stringify(list.slice(-50))); } catch (e) {} },
  add(item, delay) { this.put(this.all().concat([item])); this.schedule(delay || 0); },
  has(qid) { return this.all().some(x => x.qid === qid); },
  schedule(ms) { clearTimeout(this.timer); this.timer = setTimeout(() => this.flush(), ms); },
  async flush() {
    if (this.busy) return;
    const item = this.all()[0]; if (!item) return;
    this.busy = true;
    let done = false, ok = false;
    try { await api('log', item.data); done = ok = true; }
    catch (e) {
      done = !!e.fatal; // the account was blocked or signed out: retrying cannot help
      if (!done) { const l = this.all(); const x = l.find(y => y.qid === item.qid); if (x) { x.data.retry = 1; this.put(l); } }
    }
    this.busy = false;
    if (done) { this.put(this.all().filter(x => x.qid !== item.qid)); this.tries = 0; this.listeners.forEach(f => f(item.qid, ok)); this.schedule(0); }
    else { this.tries++; this.listeners.forEach(f => f(item.qid, null)); this.schedule(Math.min(60000, 2000 * 2 ** this.tries) * (0.6 + Math.random() * 0.8)); }
  }
};
function logEvent(payload, delay) { const qid = newId(); Outbox.add({ qid, data: payload }, delay); return qid; }
window.addEventListener('online', () => Outbox.schedule(0));

/* ---------------- preview (demo) backend ---------------- */
const Mock = {
  key: 'lotfi_demo_db',
  db() {
    let d = null; try { d = JSON.parse(localStorage.getItem(this.key)); } catch (e) {}
    if (!d) { d = this.seed(); this.save(d); }
    return d;
  },
  save(d) { localStorage.setItem(this.key, JSON.stringify(d)); },
  async answersFor(d) { // give the sample results realistic answers so the student file can be previewed
    const free = await fetch((location.pathname.includes('/school/') ? '../' : '') + 'data/free.json').then(r => r.json()).catch(() => []);
    d.activity.filter(a => a.event === 'finish' && !a.answers).forEach(a => {
      const t = free.find(x => x.no == a.test); if (!t || a.kind === 'member') return;
      const sec = {}, ans = []; let right = 0, n = 0;
      t.sections.forEach(s => s.items.forEach(it => (it.qs || [it]).forEach(q => {
        const ok = ((n * 37 + a.test * 11) % 100) < (+a.percent || 50); n++;
        ans.push(q.id + ':' + (ok ? q.a : (q.a + 1) % 4)); sec[s.key] = sec[s.key] || [0, 0]; sec[s.key][1]++; if (ok) { sec[s.key][0]++; right++; } })));
      a.answers = ans.join(','); a.sections = Object.entries(sec).map(([k, v]) => k + ':' + v[0] + '/' + v[1]).join(','); a.percent = Math.round(right / n * 100); a.score = right + '/' + n; a.title = a.title || t.title;
    });
  },
  seed() {
    const now = Date.now(), day = 864e5, iso = t => new Date(t).toISOString();
    const acc = [
      { user: 'demo', pass: '1234', devices: [], name: 'طالب تجريبي', phone: '0500000001', status: 'active', created: iso(now - 9 * day), lastLogin: '', notes: 'حساب للتجربة', expires: '' },
      { user: 'sara.k', pass: '4821', devices: ['x1', 'x2'], seen: ['x1', 'x2', 'x3', 'x4', 'x5'], name: 'سارة خالد', phone: '0500000002', status: 'active', created: iso(now - 5 * day), lastLogin: iso(now - day), notes: 'مجموعة الأحد', expires: '' },
      { user: 'omar22', pass: '7710', name: 'عمر فهد', phone: '0500000003', status: 'blocked', created: iso(now - 20 * day), lastLogin: iso(now - 12 * day), notes: 'انتهى الاشتراك', expires: '' }
    ];
    const names = [['ريم عبدالله', '0500000011'], ['فيصل ناصر', '0500000012'], ['جود سعد', '0500000013'], ['تركي محمد', '0500000014'], ['لمى علي', '0500000015']];
    const school = [['طالب مدرسة ١', '0500000021', 72], ['طالب مدرسة ٢', '0500000022', 56], ['طالب مدرسة ٣', '0500000023', 88]];
    const act = [];
    names.forEach(([n, p], i) => {
      const t = now - (i + 1) * day / 2, test = (i % 5) + 1, pc = [44, 68, 52, 80, 36][i];
      act.push({ time: iso(t), kind: 'free', event: 'start', test, title: 'الاختبار المجاني ' + test, name: n, phone: p, user: '', grade: 'الثالث الثانوي', mode: 'instant' });
      act.push({ time: iso(t + 20 * 6e4), kind: 'free', event: 'finish', test, title: 'الاختبار المجاني ' + test, name: n, phone: p, user: '', grade: 'الثالث الثانوي', score: Math.round(pc / 4) + '/25', percent: pc, minutes: 18, mode: 'instant' });
    });
    act.push({ time: iso(now - day), kind: 'member', event: 'finish', test: 1, title: 'الاختبار المحاكي الأول', name: 'سارة خالد', phone: '0500000002', user: 'sara.k', score: '33/45', percent: 73, minutes: 31, mode: 'end' });
    school.forEach(([n, p, pc], i) => { const t = now - (i + 1) * 36e5;
      ['start', 'finish'].forEach(ev => act.push({ time: iso(t), kind: 'school', event: ev, test: i + 1, title: 'الاختبار المجاني ' + (i + 1), name: n, phone: p, user: '', grade: 'الأول الثانوي', percent: ev === 'finish' ? pc : '', score: '', mode: 'instant' })); });
    const feedback = [{ id: 'f1', time: iso(now - day / 3), kind: 'member', name: 'سارة خالد', phone: '0500000002', user: 'sara.k', rating: 5, text: 'الاختبارات ساعدتني أعرف أخطائي بسرعة، شكرًا أستاذ.', status: 'pending' },
      { id: 'f2', code: 'LM10-7QK4M', codeStatus: 'new', usedAt: '', time: iso(now - day), kind: 'free', name: 'ريم عبدالله', phone: '0500000011', user: '', rating: 4, text: 'الأسئلة ممتازة وقريبة من الاختبار.', status: 'approved' }];
    return { accounts: acc, activity: act, feedback, adminPass: 'admin' };
  },
  async tests() {
    if (!this._t) this._t = await fetch('private/members.json').then(r => r.json()).catch(() => []);
    return this._t;
  },
  async run(action, d) {
    await new Promise(r => setTimeout(r, 250));
    const db = this.db();
    const list = async () => (await this.tests()).map(t => ({ no: t.no, title: t.title, kind: t.kind, count: t.count }));
    const who = tok => { const [t, dev] = String(tok || '').split('|'); const u = db.accounts.find(a => 'tok:' + a.user === t); if (!u || u.status !== 'active' || !(u.devices || []).includes(dev)) { const e = new Error('تم تسجيل الدخول إلى حسابك من جهازين آخرين. سجّل الدخول مرة أخرى.'); e.fatal = true; throw e; } return u; };
    const admin = tok => { if (tok !== 'admintok') throw new Error('غير مصرح'); };
    switch (action) {
      case 'log': if (!(d.event === 'finish' && d.aid && db.activity.some(a => a.aid === d.aid && a.event === 'finish'))) { db.activity.push(Object.assign({ time: new Date().toISOString() }, d)); this.save(db); } return { ok: 1 };
      case 'start': {
        const paid = d.token && db.accounts.some(a => 'tok:' + a.user === String(d.token).split('|')[0] && a.status === 'active');
        const today = new Date().toDateString(), key = normPhoneIntl(d.phone);
        const used = db.activity.filter(a => a.kind === 'free' && a.event === 'start' && normPhoneIntl(a.phone) === key && new Date(a.time).toDateString() === today);
        const got = (db.bonus || {})[key];
        if (!paid && used.length >= 3 + (got === today ? 1 : 0) && !used.some(a => a.aid === d.aid)) { const r = new Date(); r.setHours(24, 0, 0, 0); return { limit: true, resetAt: r.getTime(), offer: !got }; }
        db.activity.push(Object.assign({ time: new Date().toISOString() }, d, { kind: 'free', event: 'start' })); this.save(db); return { ok: 1 };
      }
      case 'login': {
        const u = db.accounts.find(a => a.user.toLowerCase() === String(d.user || '').trim().toLowerCase());
        if (!u || u.pass !== String(d.pass || '').trim()) throw new Error('اسم المستخدم أو كلمة المرور غير صحيحة');
        if (u.status !== 'active') throw new Error('هذا الحساب موقوف حاليًا. تواصل مع ' + CFG.teacher);
        u.lastLogin = new Date().toISOString();
        u.devices = (Array.isArray(u.devices) ? u.devices : []).filter(x => x !== d.device).concat([d.device]).slice(-2);
        u.seen = [...new Set([...(Array.isArray(u.seen) ? u.seen : []), d.device])]; this.save(db);
        return { token: 'tok:' + u.user + '|' + d.device, name: u.name, user: u.user };
      }
      case 'me': {
        const u = who(d.token);
        const done = {}; db.activity.filter(a => a.user === u.user && a.event === 'finish').forEach(a => { done[a.test] = Math.max(done[a.test] || 0, +a.percent); });
        return { name: u.name, user: u.user, tests: await list(), done };
      }
      case 'test': { who(d.token); const t = (await this.tests()).find(x => x.no == d.no); if (!t) throw new Error('الاختبار غير موجود'); return t; }
      case 'adminLogin': if (d.pass !== db.adminPass) throw new Error('كلمة المرور غير صحيحة'); return { atoken: 'admintok' };
      case 'logout': { const [t, dev] = String(d.token || '').split('|'); const u = db.accounts.find(a => 'tok:' + a.user === t); if (u) { u.devices = (u.devices || []).filter(x => x !== dev); this.save(db); } return { ok: 1 }; }
      case 'resetDevices': { admin(d.atoken); const u = db.accounts.find(a => a.user === d.user); if (u) u.devices = []; this.save(db); return { ok: 1 }; }
      case 'feedback': { if (String(d.text || '').trim().length < 3) throw new Error('اكتب رأيك أولًا'); const u = d.token ? who(d.token) : null; let bonus = false; if (!u && d.bonus) { if (String(d.text).trim().length < 10) throw new Error('اكتب رأيك بجملة قصيرة على الأقل'); db.bonus = db.bonus || {}; const k = normPhoneIntl(d.phone); if (!db.bonus[k]) { db.bonus[k] = new Date().toDateString(); bonus = true; } }
        let code = '', fresh = false; if (!u && d.kind === 'free') { if (String(d.text).trim().length < 10) throw new Error('اكتب رأيك بجملة قصيرة على الأقل'); const mine = (db.feedback || []).find(x => x.code && normPhoneIntl(x.phone) === normPhoneIntl(d.phone)); code = mine ? mine.code : 'LM10-' + Math.random().toString(36).slice(2, 7).toUpperCase(); fresh = !mine; }
        db.feedback = db.feedback || []; db.feedback.push({ code: fresh ? code : '', codeStatus: fresh ? 'new' : '', usedAt: '', bonus: bonus ? 'yes' : '', id: newId(), time: new Date().toISOString(), kind: u ? 'member' : (d.kind || 'free'), name: u ? u.name : d.name, phone: u ? u.phone : d.phone, user: u ? u.user : '', rating: d.rating, text: String(d.text).trim().slice(0, 600), status: 'pending' }); this.save(db); return { ok: 1, bonus, code }; }
      case 'setCode': { admin(d.atoken); const f = (db.feedback || []).find(x => x.id === d.id && x.code); if (!f) throw new Error('الكود غير موجود'); if (f.codeStatus === 'used') throw new Error('هذا الكود استُخدم من قبل ولا يمكن استخدامه مرة أخرى'); if (d.codeStatus === 'used' && f.codeStatus !== 'approved') throw new Error('اعتمد الكود أولًا'); f.codeStatus = d.codeStatus; if (d.codeStatus === 'used') f.usedAt = new Date().toISOString(); this.save(db); return { ok: 1 }; }
      case 'setFeedback': { admin(d.atoken); const f = (db.feedback || []).find(x => x.id === d.id); if (f) f.status = d.status; this.save(db); return { ok: 1 }; }
      case 'adminData': admin(d.atoken); await this.answersFor(db); this.save(db); return { accounts: db.accounts.map(a => Object.assign({}, a, { devices: (a.devices || []).length, seen: (a.seen || []).length })), feedback: db.feedback || [], activity: db.activity, tests: await list() };
      case 'saveStudent': {
        admin(d.atoken); const s = d.student; s.user = String(s.user || '').trim();
        if (!s.user || !s.pass) throw new Error('اسم المستخدم وكلمة المرور مطلوبان');
        const i = db.accounts.findIndex(a => a.user.toLowerCase() === (d.orig || s.user).toLowerCase());
        if (d.isNew && db.accounts.some(a => a.user.toLowerCase() === s.user.toLowerCase())) throw new Error('اسم المستخدم مستخدم من قبل');
        if (i >= 0 && !d.isNew) db.accounts[i] = Object.assign(db.accounts[i], s); else db.accounts.push(Object.assign({ created: new Date().toISOString(), lastLogin: '', status: 'active' }, s));
        this.save(db); return { ok: 1 };
      }
      case 'deleteStudent': admin(d.atoken); db.accounts = db.accounts.filter(a => a.user !== d.user); this.save(db); return { ok: 1 };
      case 'setAdminPass': admin(d.atoken); if (String(d.newPass || '').length < 6) throw new Error('كلمة المرور قصيرة (6 أحرف على الأقل)'); db.adminPass = d.newPass; this.save(db); return { ok: 1 };
      case 'saveDraft': admin(d.atoken); return { ok: 1 };
      case 'adminTest': { admin(d.atoken); const t = (await this.tests()).find(x => x.no == d.no); if (!t) throw new Error('الاختبار غير موجود'); return t; }
      case 'reset': localStorage.removeItem(this.key); return { ok: 1 };
    }
    throw new Error('unknown action');
  }
};

Outbox.schedule(1500); // send anything left from last time
