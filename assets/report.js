/* "Report a problem": a small button beside WhatsApp, on every page.
   A report records the page, and the question or the spot the person chose.
   Reports are listed only in the teacher's dashboard. Needs api.js. */
(function () {
  const TYPES = { question: 'خطأ في السؤال', answer: 'الإجابة غير صحيحة', page: 'مشكلة في الصفحة', idea: 'اقتراح تحسين' };
  const FLAG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/></svg>';
  const SPOT = '.opt,.q,button,a,li,tr,h1,h2,h3,p,label,input,textarea,select,img,table,.passage,.tcard,.skill,.card,.panel,section,header,footer';
  const clean = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const inAdmin = !!document.querySelector('#dash');
  const inSchool = location.pathname.indexOf('/school/') >= 0;

  const pageName = () => { const h = document.querySelector('#app h1, #view h1'); return clean(h ? h.textContent : document.title, 100); };
  const address = () => (inSchool ? 'school/' : (location.pathname.split('/').pop() || 'index.html')) + location.hash.replace(/^(#\/report)\/.*$/, '$1');

  /* the questions on screen, if this page shows any */
  function questions() {
    return [...document.querySelectorAll('.q[data-qid]')].filter(el => el.offsetParent !== null).map(el => ({
      el, qid: el.dataset.qid,
      no: clean((el.querySelector('.qn') || {}).textContent, 6),
      text: clean((el.querySelector('.stem') || {}).textContent, 200),
      options: [...el.querySelectorAll('.opt')].map(o => clean((o.querySelector('span:not(.l)') || o).textContent, 80))
    }));
  }
  /* the question in the middle of the screen is the one most likely meant */
  const nearest = list => {
    const mid = window.innerHeight / 2;
    let best = -1, gap = Infinity;
    list.forEach((q, i) => { const r = q.el.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - mid); if (d < gap) { gap = d; best = i; } });
    return best;
  };
  function describe(el) {
    const box = el.closest('.card,.panel,section,.q,.passage');
    const head = box && box.querySelector('h1,h2,h3,.stem');
    const what = clean(el.innerText || el.getAttribute('alt') || el.getAttribute('aria-label') || el.getAttribute('placeholder') || el.tagName, 160);
    return head && clean(head.textContent, 60) !== what ? clean(head.textContent, 60) + ' ← ' + what : what;
  }

  /* let the person touch the place that is wrong; nothing on the page reacts while choosing */
  function pickSpot(done) {
    const bar = document.createElement('div');
    bar.className = 'pickbar';
    bar.innerHTML = '<span>المس المكان الذي فيه المشكلة</span><button type="button" class="btn soft sm">إلغاء</button>';
    document.body.appendChild(bar);
    document.body.classList.add('picking');
    let lit = null;
    const light = el => { if (lit) lit.classList.remove('rep-hi'); lit = el; if (el) el.classList.add('rep-hi'); };
    const spot = n => n.closest(SPOT) || n;
    const over = e => { if (!bar.contains(e.target)) light(spot(e.target)); };
    const click = e => {
      e.preventDefault(); e.stopImmediatePropagation();
      finish(bar.contains(e.target) ? null : spot(e.target));
    };
    const key = e => { if (e.key === 'Escape') finish(null); };
    const leave = () => finish(null);
    function finish(el) {
      light(null); bar.remove(); document.body.classList.remove('picking');
      window.removeEventListener('click', click, true); document.removeEventListener('mouseover', over, true);
      window.removeEventListener('keydown', key); window.removeEventListener('hashchange', leave);
      done(el);
    }
    window.addEventListener('click', click, true);
    document.addEventListener('mouseover', over, true);
    window.addEventListener('keydown', key);
    window.addEventListener('hashchange', leave);
  }

  function open() {
    if (document.querySelector('.modal-bg.reporting')) return;
    const qs = questions();
    let type = qs.length ? 'question' : 'page', target = '';
    const at = qs.length ? nearest(qs) : -1;
    const bg = document.createElement('div');
    bg.className = 'modal-bg reporting';
    bg.innerHTML = `<div class="modal rep" role="dialog" aria-modal="true" aria-label="الإبلاغ عن خطأ">
      <h2>أبلغ عن خطأ</h2><p class="muted">يصل إلى أ. لطفي فقط، ولا يراه أحد من الطلاب.</p>
      <div class="rep-types">${Object.entries(TYPES).filter(([k]) => qs.length || (k !== 'question' && k !== 'answer')).map(([k, v]) => `<button type="button" data-type="${k}" class="${k === type ? 'on' : ''}">${v}</button>`).join('')}</div>
      ${qs.length ? `<label class="f" for="rep_q">أي سؤال؟</label><select class="inp" id="rep_q"><option value="-1">لا يخص سؤالًا محددًا</option>${qs.map((q, i) => `<option value="${i}" ${i === at ? 'selected' : ''}>سؤال ${esc(q.no)}: ${esc(clean(q.text, 45))}</option>`).join('')}</select>` : ''}
      <button type="button" class="btn soft sm" id="rep_pick">حدّد المكان على الصفحة</button>
      <div class="rep-spot hide" id="rep_spot"><span></span><button type="button" aria-label="إزالة المكان المحدد">✕</button></div>
      <textarea class="inp" id="rep_text" rows="3" maxlength="800" placeholder="ماذا لاحظت؟"></textarea>
      <div class="err" id="rep_err"></div>
      <div class="row"><button type="button" class="btn primary" id="rep_send">إرسال</button><button type="button" class="btn soft" data-x>إلغاء</button></div>
    </div>`;
    document.body.appendChild(bg);
    const $q = s => bg.querySelector(s);
    const close = () => { window.removeEventListener('hashchange', close); bg.remove(); };
    window.addEventListener('hashchange', close);
    bg.onclick = e => { if (e.target === bg) close(); };
    $q('[data-x]').onclick = close;
    bg.querySelectorAll('[data-type]').forEach(b => b.onclick = () => {
      type = b.dataset.type; bg.querySelectorAll('[data-type]').forEach(x => x.classList.toggle('on', x === b));
    });
    const showSpot = () => { $q('#rep_spot').classList.toggle('hide', !target); $q('#rep_spot span').textContent = target ? 'المكان: ' + target : ''; };
    $q('#rep_spot button').onclick = () => { target = ''; showSpot(); };
    $q('#rep_pick').onclick = () => {
      bg.classList.add('hide');
      pickSpot(el => {
        if (!bg.isConnected) return;
        bg.classList.remove('hide');
        if (!el) return;
        target = describe(el); showSpot();
        const i = qs.findIndex(q => q.el === el.closest('.q'));
        if (i >= 0 && $q('#rep_q')) $q('#rep_q').value = String(i);
      });
    };
    $q('#rep_send').onclick = async () => {
      const q = $q('#rep_q') ? qs[+$q('#rep_q').value] : null;
      const text = $q('#rep_text').value.trim();
      if (!text && !q && !target) { $q('#rep_err').textContent = 'اكتب ما لاحظته، أو حدّد المكان.'; return; }
      const s = inSchool ? null : read('lotfi_session');
      const st = read(inSchool ? 'lotfi_school_student' : 'lotfi_student') || {};
      $q('#rep_send').disabled = true; $q('#rep_err').textContent = '';
      try {
        await api('report', {
          type, text, target, page: pageName(), url: address(),
          qid: q ? q.qid : '', qno: q ? q.no : '', question: q ? q.text + ' | ' + q.options.join(' / ') : '',
          token: !inAdmin && s ? s.token : '', name: !inAdmin && !s ? st.name || '' : '', phone: !inAdmin && !s ? st.phone || '' : '',
          owner: inAdmin || !!read('lotfi_owner'), device: deviceId(), screen: window.innerWidth + 'x' + window.innerHeight
        });
        $q('.modal').innerHTML = '<h2>شكرًا لك 🙏</h2><p>وصل بلاغك، وسنراجعه.</p><div class="row"><button type="button" class="btn primary" data-ok>حسنًا</button></div>';
        $q('[data-ok]').onclick = close;
      } catch (e) { $q('#rep_err').textContent = e.message; $q('#rep_send').disabled = false; }
    };
  }

  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'rep-btn';
  btn.innerHTML = FLAG + '<span>أبلغ عن خطأ</span>';
  btn.onclick = open;
  let holder = document.querySelector('.float');
  if (!holder) { holder = document.createElement('div'); holder.className = 'float'; document.body.appendChild(holder); }
  if (inAdmin) holder.classList.add('over');
  holder.prepend(btn); // WhatsApp keeps its place in the corner
})();
