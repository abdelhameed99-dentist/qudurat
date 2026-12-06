/* FIXED-SCREEN SINGLE-MODE PATCH - written by Carbon (Gemini), reviewed by Claude. Additive: never touches answers/keys/grading. */
(function () {
  let examObs = null;

  function cleanupExam() {
    if (examObs) { examObs.disconnect(); examObs = null; }
    if (document.body.classList.contains('one-mode')) document.body.classList.remove('one-mode');
  }

  function bindFixedOneMode() {
    const exam = document.getElementById('exam');
    if (!exam) { cleanupExam(); return; }
    if (exam.dataset.fixedOneBound === '1') return;
    cleanupExam();
    exam.dataset.fixedOneBound = '1';

    const nextBtn = document.getElementById('nextQ');
    if (!nextBtn) return;

    const qnav = exam.querySelector('.qnav');
    const qs = Array.from(exam.querySelectorAll('.q'));
    const total = qs.length;
    const prevBtn = document.getElementById('prevQ');
    const defaultPrevHTML = prevBtn ? prevBtn.innerHTML : '';
    const defaultNextHTML = nextBtn.innerHTML;
    const SHORT_PREV = '→ السابق', SHORT_NEXT = 'التالي ←';
    const setHTML = (el, h) => { if (el && el.innerHTML !== h) el.innerHTML = h; };
    const seenPassages = new WeakSet();
    let lastIdx = -1;
    let lastPassage = null;

    exam.querySelectorAll('.grp.has-p .passage').forEach((pas) => {
      if (pas.querySelector(':scope > .p-toggle-btn')) return;
      const rawTitle = (pas.querySelector('h3, h4, .p-title, strong, b') || {}).textContent;
      const cleanTitle = ((rawTitle || '').trim().replace(/^📖\s*/, '').slice(0, 48)) || 'نص القطعة';
      const body = document.createElement('div');
      body.className = 'p-body';
      while (pas.firstChild) body.appendChild(pas.firstChild);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'p-toggle-btn';
      btn.setAttribute('aria-expanded', 'true');
      btn.innerHTML = '<span class="p-title-txt">📖 ' + cleanTitle + '</span><span class="p-pill">إخفاء النص ▲</span>';
      pas._setCollapsed = (collapsed) => {
        pas.classList.toggle('is-collapsed', collapsed);
        btn.setAttribute('aria-expanded', String(!collapsed));
        const pill = btn.querySelector('.p-pill');
        if (pill) pill.textContent = collapsed ? 'عرض النص ▼' : 'إخفاء النص ▲';
      };
      btn.addEventListener('click', () => pas._setCollapsed(!pas.classList.contains('is-collapsed')));
      pas.append(btn, body);
    });

    function enhanceWhy(qEl, activeSec) {
      const why = qEl.querySelector('.why');
      if (!why || why.querySelector(':scope > .why-toggle')) return;
      why.classList.remove('is-collapsed');
      const body = document.createElement('div');
      body.className = 'why-body';
      while (why.firstChild) body.appendChild(why.firstChild);
      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'why-toggle';
      const setWhyCollapsed = (collapsed) => {
        why.classList.toggle('is-collapsed', collapsed);
        toggle.setAttribute('aria-expanded', String(!collapsed));
        toggle.innerHTML = '<span>💡 الشرح</span><span class="w-pill">' + (collapsed ? 'عرض الشرح ▼' : 'إخفاء ▲') + '</span>';
      };
      setWhyCollapsed(false);
      why.append(toggle, body);
      if (window.innerWidth < 1024 && activeSec && activeSec.scrollHeight > activeSec.clientHeight + 8) {
        setWhyCollapsed(true);
      }
      toggle.addEventListener('click', () => {
        const c = !why.classList.contains('is-collapsed');
        setWhyCollapsed(c);
        if (!c) requestAnimationFrame(() => why.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
      });
    }

    exam.addEventListener('click', (e) => {
      const opt = e.target.closest('button.opt');
      if (!opt) return;
      const qEl = opt.closest('.q');
      if (qEl) { qEl.dataset.userPicked = '1'; requestAnimationFrame(syncFixedUI); }
    });

    function getFinishTarget() {
      return [document.getElementById('finish'), document.getElementById('endNow')].find((b) => b && !b.disabled && !b.hidden);
    }

    function syncFixedUI() {
      if (!exam.isConnected || !document.body.classList.contains('testing')) { cleanupExam(); return; }
      const isOne = exam.classList.contains('one');
      if (document.body.classList.contains('one-mode') !== isOne) document.body.classList.toggle('one-mode', isOne);
      const curIdx = qs.findIndex((q) => q.classList.contains('here'));

      if (!isOne) {
        setHTML(prevBtn, defaultPrevHTML);
        if (!nextBtn.classList.contains('is-finish')) setHTML(nextBtn, defaultNextHTML);
        if (nextBtn.classList.contains('is-finish')) {
          nextBtn.classList.remove('is-finish');
          nextBtn.innerHTML = defaultNextHTML;
          if (curIdx === total - 1) nextBtn.disabled = true;
        }
        lastIdx = -1;
        if (examObs) examObs.takeRecords();
        return;
      }
      if (curIdx === -1) { if (examObs) examObs.takeRecords(); return; }

      const curQ = qs[curIdx];
      const activeSec = exam.querySelector('.secw.here');
      const grp = curQ.closest('.grp');
      const hasPassage = !!(grp && grp.classList.contains('has-p'));
      if (activeSec) activeSec.classList.toggle('has-active-p', hasPassage);

      if (curIdx !== lastIdx) {
        if (activeSec) activeSec.scrollTop = 0;
        if (hasPassage) {
          const pas = grp.querySelector('.passage');
          const pQs = grp.querySelector('.p-qs');
          if (pQs) pQs.scrollTop = 0;
          if (pas) {
            if (pas !== lastPassage) pas.scrollTop = 0;
            if (pas._setCollapsed) {
              if (!seenPassages.has(pas)) { seenPassages.add(pas); pas._setCollapsed(false); }
              else if (pas === lastPassage) pas._setCollapsed(true);
            }
            lastPassage = pas;
          }
        } else {
          lastPassage = null;
        }
        lastIdx = curIdx;
      }

      enhanceWhy(curQ, activeSec);

      const gridBtns = document.querySelectorAll('#grid [data-go]');
      const gridBtnForQ = gridBtns[curIdx];
      const fb = curQ.querySelector('.fb');
      const isAnswered =
        curQ.dataset.userPicked === '1' ||
        !!(gridBtnForQ && gridBtnForQ.classList.contains('done')) ||
        !!(fb && fb.textContent.trim()) ||
        !!curQ.querySelector('.why');
      if (qnav) qnav.classList.toggle('is-ready', isAnswered);

      setHTML(prevBtn, SHORT_PREV);
      const isLast = curIdx === total - 1;
      const canFinish = !!getFinishTarget();
      if (isLast && canFinish) {
        if (!nextBtn.classList.contains('is-finish')) {
          nextBtn.classList.add('is-finish');
          nextBtn.innerHTML = 'إنهاء الاختبار ✓';
        }
        if (nextBtn.disabled) nextBtn.disabled = false;
      } else {
        nextBtn.classList.remove('is-finish');
        setHTML(nextBtn, SHORT_NEXT);
      }
      if (examObs) examObs.takeRecords();
    }

    nextBtn.addEventListener('click', (e) => {
      if (!exam.classList.contains('one')) return;
      const curIdx = qs.findIndex((q) => q.classList.contains('here'));
      const target = getFinishTarget();
      if (curIdx === total - 1 && target) {
        e.preventDefault();
        e.stopImmediatePropagation();
        target.click();
      }
    }, true);

    examObs = new MutationObserver(syncFixedUI);
    examObs.observe(exam, { attributes: true, childList: true, subtree: true, attributeFilter: ['class'] });
    syncFixedUI();
  }

  window.initFixedOneMode = bindFixedOneMode;
  const appEl = document.getElementById('app');
  if (appEl) new MutationObserver(bindFixedOneMode).observe(appEl, { childList: true });
  new MutationObserver(() => { if (!document.body.classList.contains('testing')) cleanupExam(); })
    .observe(document.body, { attributes: true, attributeFilter: ['class'] });
  bindFixedOneMode();
})();
