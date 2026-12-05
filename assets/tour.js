/* Guided tour + "What's New" for the paid student dashboard (#/my).
   Standalone vanilla JS: injects its own `tour-` CSS, requires no page edits. */
(function () {
  'use strict';

  /* =========================================================
     1. WHAT'S NEW REGISTRY (Add { v: 3, title: '...', items: [...] } to announce updates)
     ========================================================= */
  const WHATS_NEW = [
    {
      v: 2,
      title: 'تحديثات المنصة وتجربة التدريب المطوّرة',
      items: [
        'تصميم جديد كليًّا بواجهة أوضح وأسرع متوافقة مع الجوال والكمبيوتر.',
        'شرح تفصيلي يظهر بعد الإجابة ليوضّح القاعدة وسبب اختيار الحل الصحيح.',
        'شاشة اختبار تحاكي قياس بنظام سؤال بسؤال، مع شطب الخيارات المستبعدة وتمييز الأسئلة ولوحة الأرقام.',
        'بنك الأخطاء والمحفوظات لمراجعة الأسئلة التي أخطأت فيها أو حفظتها بنجمة والتدريب عليها.'
      ]
    }
  ];

  const VERSION = WHATS_NEW.reduce((max, entry) => (entry && entry.v > max ? entry.v : max), 1);

  /* =========================================================
     2. HELPERS & STORAGE
     ========================================================= */
  const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  const memFallback = {};
  let autoHandledUser = '';

  function toArNum(n) {
    return String(n).replace(/\d/g, d => AR_DIGITS[+d]);
  }

  function escHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, ch => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[ch]));
  }

  function getSession() {
    try {
      const raw = localStorage.getItem('lotfi_session');
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.user) return parsed;
    } catch (e) {}
    return null;
  }

  function firstNameOf(session) {
    if (!session) return '';
    const full = String(session.name || session.user || '').trim();
    return full.split(/\s+/)[0] || '';
  }

  function tourKey(user) {
    return 'lotfi_tour_' + user;
  }

  function getStoredVersion(user) {
    if (!user) return null;
    const key = tourKey(user);
    try {
      const val = localStorage.getItem(key);
      if (val !== null && val !== '') return val;
    } catch (e) {}
    return memFallback[key] ?? null;
  }

  function setStoredVersion(user, ver) {
    if (!user) return;
    const key = tourKey(user);
    const val = String(ver);
    memFallback[key] = val;
    try {
      localStorage.setItem(key, val);
    } catch (e) {}
  }

  function isHashMy() {
    return location.hash.replace(/\/+$/, '') === '#/my';
  }

  function isOnDashboard() {
    return !!getSession() && isHashMy() && !!document.getElementById('goalEdit');
  }

  /* =========================================================
     3. TARGET FINDERS FOR DASHBOARD STEPS
     ========================================================= */
  function closestCard(el) {
    if (!el) return null;
    return el.closest(
      '.next-card, .block-card, .card, .goal, details, [class*="rounded-3xl"], [class*="rounded-[32px]"], [class*="rounded-[30px]"], [class*="rounded-2xl"]'
    );
  }

  function findCardByHeading(phrase) {
    const root = document.getElementById('app') || document;
    const nodes = root.querySelectorAll('h2, h3, summary');
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (n.textContent && n.textContent.indexOf(phrase) !== -1) {
        return closestCard(n) || n.parentElement;
      }
    }
    return null;
  }

  const STEPS = [
    {
      key: 'goal',
      title: 'درجتك المستهدفة وموعد الاختبار 🎯',
      text: 'حدّد نسبتك المستهدفة وتاريخ اختبارك في قياس من زر التعديل هنا ليبقى العدّ التنازلي أمامك دائمًا. يساعدك وضوح الهدف على تنظيم وقتك ومواصلة التدريب بتركيز حتى يوم الاختبار.',
      target: () => {
        const btn = document.getElementById('goalEdit');
        return btn ? (btn.closest('.goal') || btn.parentElement) : null;
      }
    },
    {
      key: 'next',
      title: 'خطوتك التالية المقترحة 🧭',
      text: 'يرشّح لك النظام هنا أهم خطوة تدريبية تحتاجها اليوم بناءً على نتائجك السابقة. بضغطة واحدة تبدأ تدريبًا ذكيًّا يركّز على القسم الأجدر بالاهتمام لرفع معدلك العام.',
      target: () => {
        const root = document.getElementById('app') || document;
        const btn = root.querySelector('a.btn.gold[href^="#/smart/"]');
        return btn ? (closestCard(btn) || btn.parentElement) : findCardByHeading('خطوتك التالية');
      }
    },
    {
      key: 'skills',
      title: 'نقاط القوة والضعف والتدريب الفوري 📊',
      text: 'يعرض هذا القسم نسبة إتقانك الحقيقية في المهارات اللفظية الخمس من واقع جميع اختباراتك وتدريباتك. اضغط زر «تدرّب» أمام أي قسم لفتح تدريب مخصص يرفع مستواك فيه مباشرة.',
      target: () => findCardByHeading('نقاط القوة والضعف')
    },
    {
      key: 'chart',
      title: 'مخطط تطور درجاتك 📈',
      text: 'يتتبع هذا الرسم البياني مسار درجاتك في الاختبارات المحاكية والتدريبات المخصصة بمرور الوقت. مرّر على أي نقطة أو المسها لمعرفة اسم الاختبار ونسبتك وتاريخ المحاولة.',
      target: () => findCardByHeading('تطور درجاتك')
    },
    {
      key: 'history',
      title: 'سجل الاختبارات والتقارير المفصلة 📋',
      text: 'افتح هذه القائمة لاستعراض محاولاتك السابقة مرتبةً من الأحدث إلى الأقدم. اضغط على أي محاولة لفتح تقريرها المفصل ومراجعة أداء كل قسم وإجاباتك وشرح الأسئلة.',
      target: () => {
        const root = document.getElementById('app') || document;
        const link = root.querySelector('a[href^="#/report/"]');
        if (link) return closestCard(link) || link.parentElement;
        return findCardByHeading('سجل اختباراتك');
      }
    },
    {
      key: 'tab-smart',
      title: 'اختباراتي المخصصة 🎯',
      text: 'من هذا التبويب تنشئ تدريبات ذكية شاملة أو مركّزة على مهارة واحدة تُبنى خصيصًا لك. يجمع النظام الأسئلة من أخطائك السابقة مع إضافة أسئلة جديدة لتثبيت الإتقان.',
      target: () => document.querySelector('#app nav a[href="#/smart"]') || document.querySelector('#app a[href="#/smart"]') || document.querySelector('a[href="#/smart"]')
    },
    {
      key: 'tab-mistakes',
      title: 'بنك الأخطاء والمحفوظات ⭐',
      text: 'يُحفظ هنا تلقائيًّا كل سؤال أخطأت فيه أو تركته، إلى جانب الأسئلة التي حفظتها بنجمة (⭐) أثناء الحل. يمكنك تصفية الأسئلة حسب القسم والاطلاع على شرحها وإعادة التدريب على أخطائك فقط.',
      target: () => document.querySelector('#app nav a[href="#/mistakes"]') || document.querySelector('#app a[href="#/mistakes"]') || document.querySelector('a[href="#/mistakes"]')
    },
    {
      key: 'tab-tests',
      title: 'الاختبارات المحاكية والمراجعات 📝',
      text: 'يضم هذا القسم جميع الاختبارات المحاكية الكاملة ومراجعات ليلة الاختبار مع شريط يوضّح نسبة إنجازك. تُحفظ محاولاتك غير المكتملة تلقائيًّا لمدة ٢٤ ساعة لتكمل من حيث توقفت.',
      target: () => document.querySelector('#app nav a[href="#/tests"]') || document.querySelector('nav.mtabs a[href="#/tests"]') || document.querySelector('#app a[href="#/tests"]')
    },
    {
      key: 'exam-screen',
      title: 'شاشة الاختبار المحاكية لقياس 🖥️',
      text: 'عند بدء أي اختبار تختار العرض سؤالًا بسؤال أو كل الأسئلة في صفحة، مع مؤقت تنازلي اختياري، ورؤية الإجابات الصحيحة والشرح بعد كل سؤال أو في النهاية. كما توفّر لك أدوات شطب الخيارات المستبعدة (✕)، وتمييز السؤال للمراجعة (🚩)، وحفظه بنجمة (⭐)، ولوحة أرقام الأسئلة للتنقل السريع.',
      target: null
    },
    {
      key: 'report-btn',
      title: 'الإبلاغ عن خطأ أو ملاحظة 🚩',
      text: 'إذا لاحظت أي مشكلة في سؤال أو خيار أو في الصفحة، اضغط هذا الزر لتحديد الموضع وإرسال ملاحظتك مباشرةً إلى أ. لطفي متولي. يصل البلاغ بشكل خاص للمراجعة دون أن يظهر لبقية الطلاب.',
      target: () => document.querySelector('.rep-btn')
    }
  ];

  /* =========================================================
     4. INJECTED CSS (all classes prefixed with `tour-`)
     ========================================================= */
  function injectStyles() {
    if (document.getElementById('tour-styles')) return;
    const style = document.createElement('style');
    style.id = 'tour-styles';
    style.textContent = `
      .tour-replay-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 7px 14px;
        border-radius: 9999px;
        background: #fcf8ee;
        color: #13264a;
        border: 1px solid rgba(184, 145, 63, 0.42);
        font-family: 'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif;
        font-size: 12.5px;
        font-weight: 700;
        line-height: 1.4;
        cursor: pointer;
        transition: background 0.18s ease, border-color 0.18s ease, transform 0.15s ease;
        white-space: nowrap;
      }
      .tour-replay-btn:hover {
        background: #f5ebd1;
        border-color: #b8913f;
      }
      .tour-replay-btn:active {
        transform: scale(0.98);
      }

      .tour-root {
        position: fixed;
        inset: 0;
        z-index: 85;
        direction: rtl;
        text-align: right;
        font-family: 'IBM Plex Sans Arabic', system-ui, -apple-system, sans-serif;
        pointer-events: auto;
        transition: background-color 0.24s ease;
      }
      .tour-root.tour-is-centred {
        background: rgba(10, 21, 44, 0.68);
        backdrop-filter: blur(3px);
        -webkit-backdrop-filter: blur(3px);
      }

      .tour-spotlight {
        position: fixed;
        top: 0;
        left: 0;
        width: 0;
        height: 0;
        border-radius: 20px;
        box-shadow: 0 0 0 9999px rgba(10, 21, 44, 0.68), 0 0 0 2.5px #b8913f, 0 8px 28px rgba(184, 145, 63, 0.35);
        pointer-events: none;
        transition:
          top 0.26s cubic-bezier(0.22, 1, 0.36, 1),
          left 0.26s cubic-bezier(0.22, 1, 0.36, 1),
          width 0.26s cubic-bezier(0.22, 1, 0.36, 1),
          height 0.26s cubic-bezier(0.22, 1, 0.36, 1),
          border-radius 0.22s ease,
          opacity 0.2s ease;
      }
      .tour-spotlight.tour-no-anim {
        transition: none !important;
      }
      .tour-spotlight.tour-hidden {
        opacity: 0;
        box-shadow: none;
      }

      .tour-card {
        position: fixed;
        width: min(390px, calc(100vw - 24px));
        max-height: calc(100vh - 96px);
        overflow-y: auto;
        background: #ffffff;
        color: #131a2a;
        border-radius: 24px;
        padding: 20px 22px;
        border: 1px solid rgba(19, 38, 74, 0.12);
        box-shadow: 0 22px 48px -12px rgba(10, 21, 44, 0.42), 0 0 0 1px rgba(184, 145, 63, 0.22);
        z-index: 86;
        transition: top 0.24s cubic-bezier(0.22, 1, 0.36, 1), left 0.24s cubic-bezier(0.22, 1, 0.36, 1);
      }
      .tour-card.tour-card-wide {
        width: min(430px, calc(100vw - 24px));
      }
      .tour-card.tour-no-anim {
        transition: none !important;
      }

      @keyframes tourFadeIn {
        from { opacity: 0; transform: translateY(5px); }
        to { opacity: 1; transform: translateY(0); }
      }
      .tour-body-anim {
        animation: tourFadeIn 0.2s ease forwards;
      }

      .tour-arrow {
        position: fixed;
        width: 14px;
        height: 14px;
        background: #ffffff;
        transform: rotate(45deg);
        z-index: 87;
        pointer-events: none;
      }
      .tour-arrow.tour-arrow-top {
        border-top: 1px solid rgba(184, 145, 63, 0.35);
        border-left: 1px solid rgba(184, 145, 63, 0.35);
      }
      .tour-arrow.tour-arrow-bottom {
        border-bottom: 1px solid rgba(184, 145, 63, 0.35);
        border-right: 1px solid rgba(184, 145, 63, 0.35);
      }
      .tour-arrow.tour-hidden {
        display: none;
      }

      .tour-top-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 10px;
      }
      .tour-pill {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 9999px;
        background: #fcf8ee;
        color: #b8913f;
        border: 1px solid rgba(184, 145, 63, 0.35);
        font-size: 12px;
        font-weight: 700;
      }
      .tour-pill-navy {
        background: #13264a;
        color: #f5ebd1;
        border-color: #13264a;
      }
      .tour-progress {
        flex: 1;
        max-width: 120px;
        height: 6px;
        border-radius: 9999px;
        background: #efede7;
        overflow: hidden;
      }
      .tour-progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #b8913f, #d9b866);
        border-radius: 9999px;
        transition: width 0.25s ease;
      }

      .tour-title {
        font-size: 18px;
        font-weight: 700;
        color: #13264a;
        line-height: 1.45;
        margin: 0 0 8px;
      }
      .tour-desc {
        font-size: 14px;
        color: #475569;
        line-height: 1.75;
        margin: 0;
      }

      .tour-wn-group {
        margin-top: 12px;
        padding: 12px 14px;
        border-radius: 16px;
        background: #f6f5f2;
        border: 1px solid rgba(19, 38, 74, 0.06);
      }
      .tour-wn-subtitle {
        font-size: 13px;
        font-weight: 700;
        color: #13264a;
        margin: 0 0 8px;
      }
      .tour-wn-list {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .tour-wn-item {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        font-size: 13.5px;
        color: #334155;
        line-height: 1.65;
      }
      .tour-wn-dot {
        width: 7px;
        height: 7px;
        border-radius: 9999px;
        background: #b8913f;
        margin-top: 8px;
        flex-shrink: 0;
      }

      .tour-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-top: 18px;
        padding-top: 14px;
        border-top: 1px solid rgba(19, 38, 74, 0.08);
      }
      .tour-actions-main {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-right: auto;
      }
      .tour-actions-center {
        justify-content: flex-end;
      }

      .tour-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 9px 18px;
        border-radius: 9999px;
        font-family: inherit;
        font-size: 13.5px;
        font-weight: 700;
        line-height: 1.35;
        border: 1px solid transparent;
        cursor: pointer;
        transition: all 0.16s ease;
        white-space: nowrap;
      }
      .tour-btn:active {
        transform: scale(0.98);
      }
      .tour-btn:focus-visible {
        outline: 2px solid #b8913f;
        outline-offset: 2px;
      }
      .tour-btn-gold {
        background: #b8913f;
        color: #ffffff;
        box-shadow: 0 8px 20px -6px rgba(184, 145, 63, 0.52);
      }
      .tour-btn-gold:hover {
        background: #a37f33;
      }
      .tour-btn-navy {
        background: #13264a;
        color: #ffffff;
        box-shadow: 0 4px 12px rgba(19, 38, 74, 0.18);
      }
      .tour-btn-navy:hover {
        background: #1e3a6e;
      }
      .tour-btn-soft {
        background: #efede7;
        color: #13264a;
        border-color: rgba(19, 38, 74, 0.1);
      }
      .tour-btn-soft:hover {
        background: #e4e0d6;
      }
      .tour-btn-skip {
        background: transparent;
        color: #64748b;
        padding: 8px 10px;
        font-size: 13px;
        font-weight: 600;
      }
      .tour-btn-skip:hover {
        color: #13264a;
        background: #f6f5f2;
      }

      @media (max-width: 400px) {
        .tour-card {
          padding: 16px 16px;
          border-radius: 20px;
          max-height: calc(100vh - 88px);
        }
        .tour-title {
          font-size: 16.5px;
        }
        .tour-desc {
          font-size: 13.25px;
          line-height: 1.68;
        }
        .tour-btn {
          padding: 8px 14px;
          font-size: 13px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* =========================================================
     5. TOUR OVERLAY STATE, SCROLLING & POSITIONING ENGINE
     ========================================================= */
  let state = null; // { mode: 'welcome'|'step'|'end'|'whatsnew', stepIndex: 0, user: '', name: '', entries: [], rootEl, spotEl, cardEl, arrowEl, hadSpotlight: false }
  let trackRaf = 0;
  let trackUntil = 0;

  function resolveTargetElement(step) {
    if (!step || typeof step.target !== 'function') return null;
    let el = null;
    try {
      el = step.target();
    } catch (e) {
      el = null;
    }
    if (!el || !el.isConnected) return null;
    const cs = window.getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden') return null;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return null;
    return el;
  }

  function isFixedElement(el) {
    let cur = el;
    while (cur && cur !== document.body && cur !== document.documentElement) {
      if (window.getComputedStyle(cur).position === 'fixed') return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function scrollTargetIntoViewSmooth(target) {
    if (!target) return;

    // 1. Scroll any horizontally scrollable container (e.g. mobile sub-nav tabs on 375px)
    let parent = target.parentElement;
    while (parent && parent !== document.body && parent !== document.documentElement) {
      const cs = window.getComputedStyle(parent);
      if ((cs.overflowX === 'auto' || cs.overflowX === 'scroll') && parent.scrollWidth > parent.clientWidth + 4) {
        const pRect = parent.getBoundingClientRect();
        const tRect = target.getBoundingClientRect();
        const deltaX = (tRect.left + tRect.width / 2) - (pRect.left + pRect.width / 2);
        if (Math.abs(deltaX) > 8) {
          try {
            parent.scrollBy({ left: deltaX, behavior: 'smooth' });
          } catch (e) {
            parent.scrollLeft += deltaX;
          }
        }
      }
      parent = parent.parentElement;
    }

    // 2. Skip vertical window scroll for fixed elements (like .rep-btn)
    if (isFixedElement(target)) return;

    // 3. Scroll window vertically so both target and tour card fit cleanly between sticky header & mobile bottom bar
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const headerSafe = 72;
    const bottomSafe = vw <= 768 ? 74 : 20;
    const availH = vh - headerSafe - bottomSafe;
    const estCardH = 215;

    const rect = target.getBoundingClientRect();
    const absTop = window.scrollY + rect.top;
    let desiredScrollY;

    if (rect.height + estCardH + 20 <= availH) {
      const topOffset = headerSafe + Math.max(12, Math.min(44, Math.round((availH - rect.height - estCardH) / 2)));
      desiredScrollY = Math.max(0, absTop - topOffset);
    } else {
      desiredScrollY = Math.max(0, absTop - (headerSafe + 8));
    }

    if (Math.abs(window.scrollY - desiredScrollY) > 14) {
      try {
        window.scrollTo({ top: desiredScrollY, behavior: 'smooth' });
      } catch (e) {
        window.scrollTo(0, desiredScrollY);
      }
    }
  }

  function positionOverlay(immediate) {
    if (!state || !state.rootEl) return;

    const { rootEl, spotEl, cardEl, arrowEl } = state;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw <= 768;
    const marginX = 12;
    const topBound = 14;
    const bottomBound = vh - (isMobile ? 72 : 16); // Leaves ~72px clear above ~62px mobile bottom bar

    const target = state.mode === 'step' ? resolveTargetElement(STEPS[state.stepIndex]) : null;

    if (immediate) {
      spotEl.classList.add('tour-no-anim');
      cardEl.classList.add('tour-no-anim');
    }

    if (!target) {
      // Centred card presentation
      rootEl.classList.add('tour-is-centred');
      spotEl.classList.add('tour-hidden');
      arrowEl.className = 'tour-arrow tour-hidden';
      state.hadSpotlight = false;

      const cardW = cardEl.offsetWidth;
      const cardH = cardEl.offsetHeight;
      const left = Math.max(marginX, Math.round((vw - cardW) / 2));
      const top = Math.max(topBound, Math.min(bottomBound - cardH, Math.round((topBound + bottomBound - cardH) / 2)));

      cardEl.style.left = left + 'px';
      cardEl.style.top = Math.max(topBound, top) + 'px';
    } else {
      // Spotlight presentation around target
      rootEl.classList.remove('tour-is-centred');

      if (!state.hadSpotlight) {
        spotEl.classList.add('tour-no-anim');
      }

      const rect = target.getBoundingClientRect();
      const pad = rect.height < 64 ? 6 : 8;
      const maxSpotBottom = isMobile && !isFixedElement(target) ? vh - 65 : vh - 6;

      const sLeft = Math.max(4, Math.round(rect.left - pad));
      const sTop = Math.max(4, Math.round(rect.top - pad));
      const sRight = Math.min(vw - 4, Math.round(rect.right + pad));
      const sBottom = Math.min(maxSpotBottom, Math.round(rect.bottom + pad));
      const sWidth = Math.max(24, sRight - sLeft);
      const sHeight = Math.max(24, sBottom - sTop);

      const rawRadius = parseFloat(window.getComputedStyle(target).borderRadius) || 16;
      const sRadius = Math.max(14, Math.min(28, Math.round(rawRadius + 4)));

      spotEl.style.left = sLeft + 'px';
      spotEl.style.top = sTop + 'px';
      spotEl.style.width = sWidth + 'px';
      spotEl.style.height = sHeight + 'px';
      spotEl.style.borderRadius = sRadius + 'px';
      spotEl.classList.remove('tour-hidden');

      const cardW = cardEl.offsetWidth;
      const cardH = cardEl.offsetHeight;
      const gap = 14;

      const spaceBelow = bottomBound - (sBottom + gap);
      const spaceAbove = (sTop - gap) - topBound;

      const targetCenterX = sLeft + sWidth / 2;
      const cardLeft = Math.max(marginX, Math.min(vw - cardW - marginX, Math.round(targetCenterX - cardW / 2)));
      let cardTop;
      let arrowMode = 'none';

      if (spaceBelow >= cardH) {
        cardTop = sBottom + gap;
        arrowMode = 'top';
      } else if (spaceAbove >= cardH) {
        cardTop = sTop - gap - cardH;
        arrowMode = 'bottom';
      } else {
        // Tall card on compact screen: dock cleanly above mobile bottom bar so top of spotlighted card remains visible
        cardTop = Math.max(topBound, bottomBound - cardH);
        arrowMode = 'none';
      }

      cardEl.style.left = cardLeft + 'px';
      cardEl.style.top = Math.round(cardTop) + 'px';

      if (arrowMode === 'none') {
        arrowEl.className = 'tour-arrow tour-hidden';
      } else {
        const arrowX = Math.max(cardLeft + 22, Math.min(cardLeft + cardW - 34, Math.round(targetCenterX - 7)));
        arrowEl.style.left = arrowX + 'px';
        if (arrowMode === 'top') {
          arrowEl.className = 'tour-arrow tour-arrow-top';
          arrowEl.style.top = Math.round(cardTop - 7) + 'px';
        } else {
          arrowEl.className = 'tour-arrow tour-arrow-bottom';
          arrowEl.style.top = Math.round(cardTop + cardH - 7) + 'px';
        }
      }

      state.hadSpotlight = true;
    }

    if (immediate || !state.hadSpotlight) {
      requestAnimationFrame(() => {
        if (!state || !state.spotEl) return;
        spotEl.classList.remove('tour-no-anim');
        cardEl.classList.remove('tour-no-anim');
      });
    }
  }

  function startScrollTracking(ms = 420) {
    cancelAnimationFrame(trackRaf);
    trackUntil = performance.now() + ms;
    const loop = now => {
      if (!state) return;
      positionOverlay(false);
      if (now < trackUntil) {
        trackRaf = requestAnimationFrame(loop);
      }
    };
    trackRaf = requestAnimationFrame(loop);
  }

  /* =========================================================
     6. RENDERING CARDS (WELCOME, STEPS 1..10, END, WHAT'S NEW)
     ========================================================= */
  function ensureRootMounted() {
    injectStyles();
    if (state && state.rootEl && state.rootEl.isConnected) return;

    const rootEl = document.createElement('div');
    rootEl.id = 'tour-root';
    rootEl.className = 'tour-root tour-is-centred';
    rootEl.setAttribute('dir', 'rtl');

    const spotEl = document.createElement('div');
    spotEl.className = 'tour-spotlight tour-hidden tour-no-anim';

    const arrowEl = document.createElement('div');
    arrowEl.className = 'tour-arrow tour-hidden';

    const cardEl = document.createElement('div');
    cardEl.className = 'tour-card tour-no-anim';
    cardEl.setAttribute('role', 'dialog');
    cardEl.setAttribute('aria-modal', 'true');

    // Absorb stray backdrop clicks so underlying links are not triggered unintentionally
    rootEl.addEventListener('click', e => {
      if (e.target === rootEl) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    rootEl.appendChild(spotEl);
    rootEl.appendChild(cardEl);
    rootEl.appendChild(arrowEl);
    document.body.appendChild(rootEl);

    state.rootEl = rootEl;
    state.spotEl = spotEl;
    state.cardEl = cardEl;
    state.arrowEl = arrowEl;

    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, { passive: true });
    document.addEventListener('keydown', onKeyDown, true);
  }

  function closeTour() {
    cancelAnimationFrame(trackRaf);
    window.removeEventListener('resize', onViewportChange);
    window.removeEventListener('scroll', onViewportChange);
    document.removeEventListener('keydown', onKeyDown, true);
    if (state && state.rootEl) {
      state.rootEl.remove();
    }
    state = null;
  }

  function onViewportChange() {
    if (!state) return;
    if (!isHashMy()) {
      closeTour();
      return;
    }
    positionOverlay(true);
  }

  function onKeyDown(e) {
    if (!state) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      if (state.user) setStoredVersion(state.user, VERSION);
      closeTour();
      return;
    }
    if (state.mode === 'step') {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        e.stopPropagation();
        nextStep();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        e.stopPropagation();
        prevStep();
      }
    }
  }

  function renderCurrentState(firstMount) {
    if (!state) return;
    ensureRootMounted();

    const { cardEl } = state;
    cardEl.classList.toggle('tour-card-wide', state.mode === 'whatsnew');

    if (state.mode === 'welcome') {
      const greet = state.name ? `مرحبًا بك يا ${escHtml(state.name)} في لوحتك 🎓` : 'مرحبًا بك في لوحة المشتركين 🎓';
      cardEl.innerHTML = `
        <div class="tour-body-anim">
          <div class="tour-top-row">
            <span class="tour-pill tour-pill-navy">جولة سريعة • دقيقة واحدة</span>
          </div>
          <h2 class="tour-title">${greet}</h2>
          <p class="tour-desc">
            تعرّف في خطوات قصيرة على أدوات متابعة تقدّمك، وبناء اختبارات التدريب المخصصة من أخطائك، ومراجعة تقارير أدائك التفصيلية.
          </p>
          <div class="tour-actions">
            <button type="button" class="tour-btn tour-btn-skip" data-tour-act="skip">تخطي</button>
            <div class="tour-actions-main">
              <button type="button" class="tour-btn tour-btn-gold" data-tour-act="begin">ابدأ الجولة</button>
            </div>
          </div>
        </div>
      `;
    } else if (state.mode === 'whatsnew') {
      const blocksHtml = state.entries.map(entry => `
        <div class="tour-wn-group">
          ${entry.title ? `<h3 class="tour-wn-subtitle">${escHtml(entry.title)}</h3>` : ''}
          <ul class="tour-wn-list">
            ${(entry.items || []).map(item => `
              <li class="tour-wn-item">
                <span class="tour-wn-dot" aria-hidden="true"></span>
                <span>${escHtml(item)}</span>
              </li>
            `).join('')}
          </ul>
        </div>
      `).join('');

      cardEl.innerHTML = `
        <div class="tour-body-anim">
          <div class="tour-top-row">
            <span class="tour-pill">تحديث جديد</span>
          </div>
          <h2 class="tour-title">جديد في المنصة ✨</h2>
          <p class="tour-desc">أضفنا مزايا جديدة لمساعدتك على التدريب بتركيز أعلى والوصول إلى هدفك:</p>
          ${blocksHtml}
          <div class="tour-actions tour-actions-center">
            <div class="tour-actions-main">
              <button type="button" class="tour-btn tour-btn-soft" data-tour-act="begin">ابدأ الجولة</button>
              <button type="button" class="tour-btn tour-btn-navy" data-tour-act="ok">حسنًا</button>
            </div>
          </div>
        </div>
      `;
    } else if (state.mode === 'step') {
      const idx = state.stepIndex;
      const total = STEPS.length;
      const step = STEPS[idx];
      const counterText = `${toArNum(idx + 1)} من ${toArNum(total)}`;
      const pct = Math.round(((idx + 1) / total) * 100);

      cardEl.innerHTML = `
        <div class="tour-body-anim">
          <div class="tour-top-row">
            <span class="tour-pill">${counterText}</span>
            <div class="tour-progress" aria-hidden="true">
              <div class="tour-progress-fill" style="width:${pct}%"></div>
            </div>
          </div>
          <h2 class="tour-title">${escHtml(step.title)}</h2>
          <p class="tour-desc">${escHtml(step.text)}</p>
          <div class="tour-actions">
            <button type="button" class="tour-btn tour-btn-skip" data-tour-act="skip">تخطي</button>
            <div class="tour-actions-main">
              <button type="button" class="tour-btn tour-btn-soft" data-tour-act="prev">السابق</button>
              <button type="button" class="tour-btn tour-btn-navy" data-tour-act="next">التالي</button>
            </div>
          </div>
        </div>
      `;
    } else if (state.mode === 'end') {
      const cheer = state.name
        ? `أنت جاهز للانطلاق يا ${escHtml(state.name)}! 🌟`
        : 'أنت جاهز للانطلاق نحو التميّز! 🌟';

      cardEl.innerHTML = `
        <div class="tour-body-anim">
          <div class="tour-top-row">
            <span class="tour-pill tour-pill-navy">اكتملت الجولة بنجاح</span>
          </div>
          <h2 class="tour-title">${cheer}</h2>
          <p class="tour-desc">
            كل تدريب تنجزه اليوم وكل خطأ تتقنه يقرّبك خطوةً واثقة نحو الدرجة النهائية بإذن الله. يمكنك إعادة هذه الجولة في أي وقت من زر «جولة تعريفية 🎓» أعلى لوحتك.
          </p>
          <div class="tour-actions">
            <button type="button" class="tour-btn tour-btn-soft" data-tour-act="prev">السابق</button>
            <div class="tour-actions-main">
              <button type="button" class="tour-btn tour-btn-gold" data-tour-act="finish">ابدأ التدريب الآن 🚀</button>
            </div>
          </div>
        </div>
      `;
    }

    // Bind card actions
    cardEl.querySelectorAll('[data-tour-act]').forEach(btn => {
      btn.onclick = () => handleCardAction(btn.getAttribute('data-tour-act'));
    });

    // Scroll target into comfort zone if on a targeted step
    if (state.mode === 'step') {
      const target = resolveTargetElement(STEPS[state.stepIndex]);
      if (target) scrollTargetIntoViewSmooth(target);
    }

    positionOverlay(!!firstMount);
    startScrollTracking(440);

    // Focus primary button without interrupting smooth scroll
    const primaryBtn = cardEl.querySelector('[data-tour-act="begin"], [data-tour-act="next"], [data-tour-act="ok"], [data-tour-act="finish"]');
    if (primaryBtn && typeof primaryBtn.focus === 'function') {
      try {
        primaryBtn.focus({ preventScroll: true });
      } catch (e) {}
    }
  }

  function handleCardAction(act) {
    if (!state) return;
    if (state.user) setStoredVersion(state.user, VERSION);

    if (act === 'skip' || act === 'ok' || act === 'finish') {
      closeTour();
      return;
    }
    if (act === 'begin') {
      state.mode = 'step';
      state.stepIndex = 0;
      renderCurrentState(false);
      return;
    }
    if (act === 'next') {
      nextStep();
      return;
    }
    if (act === 'prev') {
      prevStep();
    }
  }

  function nextStep() {
    if (!state) return;
    if (state.mode === 'welcome') {
      state.mode = 'step';
      state.stepIndex = 0;
    } else if (state.mode === 'step') {
      if (state.stepIndex < STEPS.length - 1) {
        state.stepIndex++;
      } else {
        state.mode = 'end';
      }
    }
    renderCurrentState(false);
  }

  function prevStep() {
    if (!state) return;
    if (state.mode === 'end') {
      state.mode = 'step';
      state.stepIndex = STEPS.length - 1;
    } else if (state.mode === 'step') {
      if (state.stepIndex > 0) {
        state.stepIndex--;
      } else {
        state.mode = 'welcome';
      }
    }
    renderCurrentState(false);
  }

  function openWelcomeTour(session) {
    closeTour();
    state = {
      mode: 'welcome',
      stepIndex: 0,
      user: session ? session.user : '',
      name: firstNameOf(session),
      entries: [],
      hadSpotlight: false
    };
    renderCurrentState(true);
  }

  function openWhatsNew(session, newerEntries) {
    closeTour();
    if (session && session.user) {
      setStoredVersion(session.user, VERSION);
    }
    state = {
      mode: 'whatsnew',
      stepIndex: 0,
      user: session ? session.user : '',
      name: firstNameOf(session),
      entries: newerEntries,
      hadSpotlight: false
    };
    renderCurrentState(true);
  }

  /* =========================================================
     7. DASHBOARD BUTTON INJECTION & AUTO-TRIGGER LOGIC
     ========================================================= */
  function injectReplayButton(session) {
    const fbBtn = document.getElementById('m-fbtn');
    if (!fbBtn || !fbBtn.parentElement) return;
    if (fbBtn.parentElement.querySelector('.tour-replay-btn')) return;

    injectStyles();
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tour-replay-btn';
    btn.textContent = 'جولة تعريفية 🎓';
    btn.onclick = () => {
      const currentSession = getSession() || session;
      openWelcomeTour(currentSession);
    };
    fbBtn.insertAdjacentElement('beforebegin', btn);
  }

  function evaluateDashboard() {
    if (!isHashMy()) {
      if (state) closeTour();
      return;
    }

    const session = getSession();
    if (!session) {
      if (state) closeTour();
      return;
    }

    if (!document.getElementById('goalEdit')) return;

    // 1. Ensure the "جولة تعريفية 🎓" replay button exists once per render next to #m-fbtn
    injectReplayButton(session);

    // 2. Do not auto-open if tour/what's-new is already open, or if another modal is active
    if (state || document.querySelector('.modal-bg')) return;

    const rawVer = getStoredVersion(session.user);

    // First time for this user: show welcome card ("ابدأ الجولة" / "تخطي")
    if (rawVer === null || rawVer === '') {
      if (autoHandledUser === session.user) return;
      autoHandledUser = session.user;
      openWelcomeTour(session);
      return;
    }

    // Returning user: check if stored version is lower than VERSION
    const storedVer = parseInt(rawVer, 10);
    if (!Number.isFinite(storedVer) || storedVer <= 0) {
      if (autoHandledUser === session.user) return;
      autoHandledUser = session.user;
      openWelcomeTour(session);
      return;
    }

    if (storedVer < VERSION) {
      const newer = WHATS_NEW.filter(entry => entry && entry.v > storedVer).sort((a, b) => b.v - a.v);
      if (newer.length) {
        openWhatsNew(session, newer);
      } else {
        setStoredVersion(session.user, VERSION);
      }
    }
  }

  /* =========================================================
     8. BOOTSTRAP: MUTATION OBSERVER ON #app + HASHCHANGE
     ========================================================= */
  let checkScheduled = false;
  function scheduleCheck() {
    if (checkScheduled) return;
    checkScheduled = true;
    requestAnimationFrame(() => {
      checkScheduled = false;
      evaluateDashboard();
    });
  }

  function init() {
    injectStyles();
    const appRoot = document.getElementById('app');
    if (appRoot) {
      const observer = new MutationObserver(() => scheduleCheck());
      observer.observe(appRoot, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', () => {
      if (!isHashMy()) {
        closeTour();
        return;
      }
      scheduleCheck();
    });
    evaluateDashboard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();