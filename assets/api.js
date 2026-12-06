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
  // WhatsApp glyph from Simple Icons (CC0 1.0); the mark itself belongs to WhatsApp
  wa: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>',
  call: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>',
  gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/></svg>',
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
  target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
  clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>',
  flag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/></svg>',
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

/* A yes/no question drawn inside the page. The browser's own confirm() box is silently ignored in some
   file viewers and in-app browsers, which left buttons doing nothing.
   With href, "yes" is a real link, so opening WhatsApp is never blocked. */
function ask(text, yes = 'نعم', no = 'إلغاء', href = '') {
  return new Promise(done => {
    if (document.querySelector('.modal-bg.asking')) return done(false);
    const bg = document.createElement('div'); bg.className = 'modal-bg asking';
    bg.innerHTML = '<div class="modal" role="alertdialog" aria-modal="true"><p></p><div class="row">' +
      (href ? '<a class="btn primary" data-yes target="_blank" rel="noopener"></a>' : '<button type="button" class="btn primary" data-yes></button>') +
      '<button type="button" class="btn soft" data-no></button></div></div>';
    const y = bg.querySelector('[data-yes]'), n = bg.querySelector('[data-no]');
    bg.querySelector('p').textContent = text; y.textContent = yes; n.textContent = no;
    if (href) y.href = href;
    const leave = () => end(false);
    function end(v) { window.removeEventListener('hashchange', leave); bg.remove(); done(v); }
    y.onclick = () => { setTimeout(() => end(true), 0); };
    n.onclick = () => end(false);
    bg.onclick = e => { if (e.target === bg) end(false); };
    window.addEventListener('hashchange', leave);
    document.body.appendChild(bg);
    n.focus();
  });
}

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
  key: 'lotfi_demo_db_v4',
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
  /* preview only: invented results for the sample paid students */
  async sample(db) {
    if (db.sampled || typeof Smart === 'undefined') return;
    const tests = await this.tests(); if (!tests.length) return;
    const ix = Smart.index(tests), day = 864e5, now = Date.now(), hist = [];
    let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const names = { 'demo': ['طالب تجريبي', '0500000001'], 'sara.k': ['سارة خالد', '0500000002'] };
    const solve = (user, t, daysAgo, skill, minutes) => {
      const ans = [], sec = {}; let r = 0, n = 0;
      t.sections.forEach(s => s.items.forEach(it => (it.qs || [it]).forEach(q => {
        const ok = rnd() < skill[s.key];
        ans.push(q.id + ':' + (ok ? q.a : (q.a + 1 + Math.floor(rnd() * 3)) % 4)); n++; if (ok) r++;
        sec[s.key] = sec[s.key] || [0, 0]; sec[s.key][1]++; if (ok) sec[s.key][0]++; })));
      const a = { time: new Date(now - daysAgo * day).toISOString(), kind: 'member', event: 'finish', aid: 'sample-' + user + '-' + t.no, test: t.no, title: t.title, name: names[user][0], phone: names[user][1], user, score: r + '/' + n, percent: Math.round(r / n * 100), minutes, mode: 'end', answers: ans.join(','), sections: Object.keys(sec).map(k => k + ':' + sec[k][0] + '/' + sec[k][1]).join(',') };
      db.activity.push(Object.assign({}, a, { event: 'start', score: '', percent: '', answers: '', sections: '' }), a); if (user === 'demo') hist.push(a);
    };
    const T = no => tests.find(x => x.no === no);
    db.activity = db.activity.filter(a => a.kind !== 'member');
    solve('demo', T(1), 18, { analogy: .66, complete: .55, context: .35, reading: .45, odd: .6 }, 41);
    solve('demo', T(2), 15, { analogy: .7, complete: .6, context: .35, reading: .5, odd: .7 }, 38);
    solve('demo', T(3), 11, { analogy: .78, complete: .62, context: .4, reading: .55, odd: .72 }, 36);
    solve('demo', T(4), 8, { analogy: .82, complete: .66, context: .42, reading: .62, odd: .8 }, 33);
    const sm = Smart.generate(ix, Smart.attempts(hist, ix), { size: 20, seed: now - 6 * day });
    solve('demo', sm, 6, { analogy: .8, complete: .75, context: .6, reading: .65, odd: .85 }, 17);
    solve('demo', T(5), 3, { analogy: .85, complete: .72, context: .52, reading: .7, odd: .82 }, 32);
    solve('sara.k', T(1), 12, { analogy: .75, complete: .7, context: .6, reading: .7, odd: .7 }, 35);
    solve('sara.k', T(2), 8, { analogy: .65, complete: .55, context: .5, reading: .6, odd: .6 }, 30);
    solve('sara.k', T(3), 4, { analogy: .55, complete: .45, context: .35, reading: .45, odd: .5 }, 24);
    solve('sara.k', T(4), 1, { analogy: .5, complete: .4, context: .3, reading: .4, odd: .5 }, 19);
    db.sampled = true; this.save(db);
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
    const reports = [{ id: 'r1', time: iso(now - day / 5), status: 'new', type: 'answer', text: 'أظن أن الإجابة الصحيحة هي (ب).', page: 'الاختبار المجاني الأول', url: 'index.html#/free/1', qno: '3', qid: '', question: '', target: '', name: 'ريم عبدالله', phone: '0500000011', user: '', owner: '', screen: '390x844' },
      { id: 'r2', time: iso(now - day * 2), status: 'new', type: 'idea', text: 'أتمنى زر للانتقال إلى أعلى الصفحة.', page: 'الاختبارات المجانية', url: 'index.html#/free', qno: '', qid: '', question: '', target: 'كل اختبار 25 سؤالًا.', name: '', phone: '', user: '', owner: 'yes', screen: '1280x800' }];
    return { accounts: acc, activity: act, feedback, reports, adminPass: 'admin' };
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
      case 'hall': { // demo only: best score per student for one test, top 3
        const kind = d.kind === 'free' || d.kind === 'member' ? d.kind : 'school', best = {};
        db.activity.filter(a => a.kind === kind && a.event === 'finish' && String(a.test) === String(d.test) && a.name && (kind !== 'member' || a.consent === 'share')).forEach(a => { const k = normPhoneIntl(a.phone || a.name); if (!best[k] || +a.percent > +best[k].percent) best[k] = a; });
        return { top: Object.values(best).sort((x, y) => (+y.percent) - (+x.percent)).slice(0, 3).map(a => ({ name: a.name, grade: a.grade, percent: +a.percent })) };
      }
      case 'hallAll': { // demo only: more tests + good results ranks higher
        const kind = d.kind === 'free' || d.kind === 'member' ? d.kind : 'school', by = {};
        db.activity.filter(a => a.kind === kind && a.event === 'finish' && a.name && (kind !== 'member' || a.consent === 'share')).forEach(a => { const k = normPhoneIntl(a.phone || a.name), x = by[k] || (by[k] = { name: a.name, grade: a.grade, t: {} }); x.t[a.test] = Math.max(x.t[a.test] || 0, +a.percent); });
        return { top: Object.values(by).map(x => { const v = Object.values(x.t), avg = v.reduce((p, q) => p + q, 0) / v.length; return { name: x.name, grade: x.grade, tests: v.length, percent: Math.round(avg), sc: avg * v.length / (v.length + 2) }; }).sort((a, b) => b.sc - a.sc).slice(0, kind === 'member' ? 3 : 5) };
      }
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
        const u = who(d.token); await this.sample(db);
        const done = {}; db.activity.filter(a => a.user === u.user && a.event === 'finish' && a.test < 1000).forEach(a => { done[a.test] = Math.max(done[a.test] || 0, +a.percent); });
        return { name: u.name, user: u.user, tests: await list(), done, attempts: db.activity.filter(a => a.user === u.user && a.event === 'finish') };
      }
      case 'bank': { if (d.atoken) admin(d.atoken); else who(d.token); return { tests: await this.tests() }; }
      case 'test': { who(d.token); const t = (await this.tests()).find(x => x.no == d.no); if (!t) throw new Error('الاختبار غير موجود'); return t; }
      case 'adminLogin': if (d.pass !== db.adminPass) throw new Error('كلمة المرور غير صحيحة'); return { atoken: 'admintok' };
      case 'logout': { const [t, dev] = String(d.token || '').split('|'); const u = db.accounts.find(a => 'tok:' + a.user === t); if (u) { u.devices = (u.devices || []).filter(x => x !== dev); this.save(db); } return { ok: 1 }; }
      case 'resetDevices': { admin(d.atoken); const u = db.accounts.find(a => a.user === d.user); if (u) u.devices = []; this.save(db); return { ok: 1 }; }
      case 'feedback': { if (String(d.text || '').trim().length < 3) throw new Error('اكتب رأيك أولًا'); const u = d.token ? who(d.token) : null; let bonus = false; if (!u && d.bonus) { if (String(d.text).trim().length < 10) throw new Error('اكتب رأيك بجملة قصيرة على الأقل'); db.bonus = db.bonus || {}; const k = normPhoneIntl(d.phone); if (!db.bonus[k]) { db.bonus[k] = new Date().toDateString(); bonus = true; } }
        let code = '', fresh = false; if (!u && d.kind === 'free') { if (String(d.text).trim().length < 10) throw new Error('اكتب رأيك بجملة قصيرة على الأقل'); const mine = (db.feedback || []).find(x => x.code && normPhoneIntl(x.phone) === normPhoneIntl(d.phone)); code = mine ? mine.code : 'LM10-' + Math.random().toString(36).slice(2, 7).toUpperCase(); fresh = !mine; }
        db.feedback = db.feedback || []; db.feedback.push({ code: fresh ? code : '', codeStatus: fresh ? 'new' : '', usedAt: '', bonus: bonus ? 'yes' : '', id: newId(), time: new Date().toISOString(), kind: u ? 'member' : (d.kind || 'free'), name: u ? u.name : d.name, phone: u ? u.phone : d.phone, user: u ? u.user : '', rating: d.rating, text: String(d.text).trim().slice(0, 600), status: 'pending' }); this.save(db); return { ok: 1, bonus, code }; }
      case 'setCode': { admin(d.atoken); const f = (db.feedback || []).find(x => x.id === d.id && x.code); if (!f) throw new Error('الكود غير موجود'); if (f.codeStatus === 'used') throw new Error('هذا الكود استُخدم من قبل ولا يمكن استخدامه مرة أخرى'); if (d.codeStatus === 'used' && f.codeStatus !== 'approved') throw new Error('اعتمد الكود أولًا'); f.codeStatus = d.codeStatus; if (d.codeStatus === 'used') f.usedAt = new Date().toISOString(); this.save(db); return { ok: 1 }; }
      case 'report': {
        if (!String(d.text || '').trim() && !d.qid && !d.target) throw new Error('اكتب ما لاحظته، أو حدّد المكان.');
        const u = d.token ? db.accounts.find(a => 'tok:' + a.user === String(d.token).split('|')[0]) : null;
        db.reports = db.reports || [];
        db.reports.push({ id: newId(), time: new Date().toISOString(), status: 'new', type: d.type, text: String(d.text || '').slice(0, 800), page: d.page, url: d.url, qno: d.qno, qid: d.qid, question: d.question, target: d.target, name: u ? u.name : d.name, phone: u ? u.phone : d.phone, user: u ? u.user : '', owner: d.owner ? 'yes' : '', screen: d.screen });
        this.save(db); return { ok: 1 };
      }
      case 'setReport': { admin(d.atoken); const r = (db.reports || []).find(x => x.id === d.id); if (r) r.status = d.status; this.save(db); return { ok: 1 }; }
      case 'setFeedback': { admin(d.atoken); const f = (db.feedback || []).find(x => x.id === d.id); if (f) f.status = d.status; this.save(db); return { ok: 1 }; }
      case 'adminData': admin(d.atoken); await this.sample(db); await this.answersFor(db); this.save(db); return { accounts: db.accounts.map(a => Object.assign({}, a, { devices: (a.devices || []).length, seen: (a.seen || []).length })), feedback: db.feedback || [], reports: db.reports || [], activity: db.activity, tests: await list() };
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
