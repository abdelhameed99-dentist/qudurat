/* Analysis of a paid student's results, and the personalized test builder.
   Shared by the student pages and the dashboard. Holds no questions and no data of its own. */
const Smart = (function () {
  const ORDER = ['analogy', 'complete', 'context', 'reading', 'odd'];
  const NAMES = { analogy: 'التناظر اللفظي', complete: 'إكمال الجمل', context: 'الخطأ السياقي', reading: 'استيعاب المقروء', odd: 'المفردة الشاذة' };
  const TIPS = {
    analogy: 'حدّد العلاقة بين كلمتي السؤال في جملة قصيرة، ثم جرّب الجملة نفسها على كل خيار، وانتبه إلى ترتيب الكلمتين.',
    complete: 'اقرأ الجملة كاملة، وابحث عن الكلمة التي تكشف المعنى مثل أدوات النفي والاستدراك والسبب، ثم عوّض بالخيار وأعد القراءة.',
    context: 'افهم المعنى العام للجملة أولًا، ثم ابحث عن الكلمة التي تعكس هذا المعنى أو تناقضه.',
    reading: 'اقرأ السؤال ثم ارجع إلى النص وحدّد الموضع الذي يدل على الإجابة، ولا تعتمد على معلومات من خارج النص.',
    odd: 'حدّد ما يجمع ثلاث كلمات، فالكلمة التي لا يشملها هذا الرابط هي الشاذة.'
  };
  const SMART_FROM = 1000; // personalized tests are numbered from here up
  const isSmart = a => +a.test >= SMART_FROM;
  const pct = (r, n) => n ? Math.round(r / n * 100) : null;
  const avg = l => l.length ? Math.round(l.reduce((s, x) => s + x, 0) / l.length) : null;

  /* every question of the bank by its id */
  function index(tests) {
    if (typeof tidy === 'function') tests.forEach(tidy);
    const Q = {}, passages = {}, instr = {};
    tests.forEach(t => t.sections.forEach(s => {
      if (s.instr) instr[s.key] = s.instr;
      s.items.forEach(it => {
        if (it.qs) {
          const known = it.qs.map(q => Q[q.id] && Q[q.id].pid).filter(Boolean)[0] || it.qs[0].id;
          const p = passages[known] || (passages[known] = { title: it.title || '', text: it.text, ids: [] });
          it.qs.forEach(q => { if (!Q[q.id]) { Q[q.id] = { q, sec: s.key, pid: known }; p.ids.push(q.id); } });
        } else if (!Q[it.id]) Q[it.id] = { q: it, sec: s.key, pid: null };
      });
    }));
    return { Q, passages, instr };
  }

  /* history rows -> attempts with each answer resolved against the bank */
  function attempts(history, ix) {
    const seen = {};
    return history.slice().sort((a, b) => (a.time > b.time ? 1 : -1)).filter(a => {
      if (!a.aid) return true; if (seen[a.aid]) return false; seen[a.aid] = 1; return true;
    }).map(a => {
      const items = String(a.answers || '').split(',').map(x => {
        const i = x.lastIndexOf(':'); if (i < 0) return null;
        const id = x.slice(0, i), v = x.slice(i + 1), e = ix.Q[id];
        if (!e || e.q.a === null || e.q.a === undefined) return null;
        const skipped = v === '-';
        return { id, sec: e.sec, choice: skipped ? null : +v, skipped, ok: !skipped && +v === e.q.a };
      }).filter(Boolean);
      const sec = {};
      items.forEach(x => { const s = sec[x.sec] || (sec[x.sec] = { right: 0, total: 0, answered: 0 }); s.total++; if (!x.skipped) s.answered++; if (x.ok) s.right++; });
      return { raw: a, aid: a.aid, time: a.time, test: +a.test, title: a.title, smart: isSmart(a), score: a.score, percent: +a.percent || 0, minutes: +a.minutes || 0, items, sec };
    });
  }

  /* state of every question the student has met */
  function memory(list) {
    const m = {};
    list.forEach(a => a.items.forEach(x => {
      const e = m[x.id] || (m[x.id] = { id: x.id, sec: x.sec, seen: 0, wrong: 0, skipped: 0, open: false, last: '' });
      e.seen++; e.last = a.time;
      if (x.ok) e.open = false; else { e.open = true; if (x.skipped) e.skipped++; else e.wrong++; }
    }));
    return m;
  }

  /* strength per section from the whole history, training tests included.
     Every question the student has met counts once, by the latest answer to it:
     fixing a mistake raises the number, and meeting a question again never counts twice.
     A question never answered is not mastered; leaving a mastered one blank does not undo it. */
  function mastery(list, key) {
    const last = {};
    list.forEach(a => a.items.forEach(x => { if (x.sec !== key) return; if (!x.skipped) last[x.id] = x.ok; else if (!(x.id in last)) last[x.id] = false; }));
    const v = Object.keys(last).map(k => last[k]);
    return { right: v.filter(Boolean).length, n: v.length };
  }
  function profile(list) {
    return ORDER.map(key => {
      const all = mastery(list, key), score = pct(all.right, all.n);
      // the change made by the latest test that had answers in this section
      let i = list.length - 1;
      while (i >= 0 && !list[i].sec[key]) i--;
      const was = i > 0 ? mastery(list.slice(0, i), key) : { right: 0, n: 0 };
      const level = !all.n ? 'none' : all.n < 5 ? 'few' : score < 60 ? 'weak' : score < 80 ? 'mid' : 'strong';
      // for the teacher: how the student does in the mock tests themselves, which retraining does not move
      const mock = list.reduce((t, a) => !a.smart && a.sec[key] ? { right: t.right + a.sec[key].right, n: t.n + a.sec[key].answered } : t, { right: 0, n: 0 });
      return { key, name: NAMES[key], right: all.right, n: all.n, score, change: was.n ? score - pct(was.right, was.n) : null, level, mockRight: mock.right, mockN: mock.n, mockPct: pct(mock.right, mock.n) };
    });
  }
  const ranked = prof => prof.filter(p => p.level !== 'none' && p.level !== 'few').sort((a, b) => a.score - b.score);

  function summary(list) {
    const mem = memory(list), values = Object.keys(mem).map(k => mem[k]);
    // the overall trend follows the mock tests only: a remedial test is a different kind of exam
    const mock = list.filter(a => !a.smart).map(a => a.percent);
    const recent = mock.slice(-3), earlier = mock.slice(0, -3).slice(-3);
    const trend = earlier.length ? avg(recent) - avg(earlier) : mock.length > 1 ? mock[mock.length - 1] - mock[0] : null;
    const prof = profile(list), rank = ranked(prof);
    return {
      count: list.length, avg: avg(mock), best: mock.length ? Math.max.apply(null, mock) : null, last: mock.length ? mock[mock.length - 1] : null,
      minutes: list.reduce((s, a) => s + a.minutes, 0), trend, profile: prof,
      weakest: rank[0] || null, strongest: rank.length > 1 ? rank[rank.length - 1] : null,
      mockWeakest: prof.filter(p => p.mockN >= 5).sort((a, b) => a.mockPct - b.mockPct)[0] || null,
      open: values.filter(e => e.open).length, recurring: values.filter(e => e.open && e.wrong + e.skipped >= 2).length,
      fixed: values.filter(e => !e.open && e.wrong + e.skipped > 0).length, memory: mem,
      smartCount: list.filter(a => a.smart).length,
      status: !list.length ? 'new' : !mock.length ? 'steady' : (avg(recent) < 60 || (trend !== null && trend <= -10)) ? 'struggling' : (trend !== null && trend >= 5) ? 'improving' : 'steady'
    };
  }

  /* one attempt against everything before it */
  function compare(list, i) {
    const a = list[i], earlier = list.slice(0, i), mem = memory(earlier);
    // a remedial test is compared with earlier remedial tests, a mock test with earlier mock tests
    const before = earlier.filter(b => b.smart === a.smart);
    const same = a.smart ? [] : before.filter(b => b.test === a.test);
    const secs = ORDER.filter(k => a.sec[k]).map(k => {
      const s = a.sec[k], now = pct(s.right, s.total);
      const prev = before.reduce((t, b) => b.sec[k] ? { right: t.right + b.sec[k].right, n: t.n + b.sec[k].total } : t, { right: 0, n: 0 });
      return { key: k, name: NAMES[k], right: s.right, total: s.total, pct: now, change: prev.n ? now - pct(prev.right, prev.n) : null };
    });
    const old = a.items.filter(x => mem[x.id] && mem[x.id].open);
    return {
      sections: secs,
      prevSame: same.length ? same[same.length - 1].percent : null,
      prevAvg: avg(before.map(b => b.percent)),
      oldTried: old.length, recovered: old.filter(x => x.ok).length
    };
  }

  /* ---- personalized test ----
     Mostly questions the student got wrong (60%, or 80% when training one section; the most repeated and the weakest sections first),
     the rest questions of the same sections that the student has never met. */
  function generate(ix, list, opt) {
    const focus = opt.focus || null, size = opt.size || 20;
    let seed = (opt.seed || Date.now()) % 2147483646 + 1;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const shuffle = l => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); const t = l[i]; l[i] = l[j]; l[j] = t; } return l; };
    const mem = memory(list), prof = {}; profile(list).forEach(p => prof[p.key] = p);
    const keys = focus ? [focus] : ORDER;
    const weight = {}; keys.forEach(k => { const p = prof[k]; weight[k] = (p && p.score !== null ? (100 - p.score) / 100 : .4) + .15; });
    const graded = id => ix.Q[id] && ix.Q[id].q.a !== null && ix.Q[id].q.a !== undefined;

    const old = Object.keys(mem).map(k => mem[k])
      .filter(e => e.open && keys.indexOf(e.sec) >= 0 && graded(e.id))
      .map(e => ({ id: e.id, s: e.wrong * 2 + e.skipped * .5 + weight[e.sec] * 3 + rnd() }))
      .sort((a, b) => b.s - a.s).slice(0, Math.ceil(size * (focus ? .8 : .6))).map(x => x.id);
    const picked = {}; old.forEach(id => picked[id] = 'old');

    // questions never met, shared between the sections by weakness
    let need = size - old.length;
    const pool = {}, share = {};
    keys.forEach(k => pool[k] = shuffle(Object.keys(ix.Q).filter(id => ix.Q[id].sec === k && graded(id) && !mem[id])));
    const total = keys.reduce((s, k) => s + (pool[k].length ? weight[k] : 0), 0) || 1;
    keys.forEach(k => share[k] = pool[k].length ? Math.round(need * weight[k] / total) : 0);
    const byWeight = keys.slice().sort((a, b) => weight[b] - weight[a]);
    const take = k => {
      if (!pool[k].length || need <= 0) return 0;
      if (k !== 'reading') { picked[pool[k].shift()] = 'new'; need--; return 1; }
      // reading: an unseen passage comes with its own questions
      const pid = ix.Q[pool[k][0]].pid;
      const ids = pool[k].filter(id => ix.Q[id].pid === pid).slice(0, Math.max(need, 1));
      pool[k] = pool[k].filter(id => ix.Q[id].pid !== pid);
      ids.forEach(id => picked[id] = 'new'); need -= ids.length; return ids.length;
    };
    byWeight.forEach(k => { let got = 0; while (got < share[k] && need > 0) { const n = take(k); if (!n) break; got += n; } });
    let moved = true;
    while (need > 0 && moved) { moved = false; byWeight.forEach(k => { if (take(k)) moved = true; }); }

    if (need > 0) {
      const again = Object.keys(mem).filter(id => !picked[id] && keys.indexOf(mem[id].sec) >= 0 && graded(id))
        .sort((a, b) => (mem[b].open - mem[a].open) || (mem[a].last > mem[b].last ? 1 : mem[a].last < mem[b].last ? -1 : rnd() - .5));
      again.slice(0, need).forEach(id => picked[id] = mem[id].open ? 'old' : 'review');
    }
    const kinds = k => Object.keys(picked).filter(id => picked[id] === k).length;

    const sections = ORDER.map(k => {
      const ids = Object.keys(picked).filter(id => ix.Q[id].sec === k);
      if (!ids.length) return null;
      let items;
      if (k === 'reading') {
        const groups = {};
        ids.forEach(id => (groups[ix.Q[id].pid] = groups[ix.Q[id].pid] || []).push(id));
        items = shuffle(Object.keys(groups)).map(pid => {
          const p = ix.passages[pid];
          return { title: p.title, text: p.text, qs: p.ids.filter(id => picked[id]).map(id => Object.assign({}, ix.Q[id].q)) };
        });
      } else items = shuffle(ids).map(id => Object.assign({}, ix.Q[id].q));
      return { key: k, title: NAMES[k], instr: ix.instr[k] || '', items };
    }).filter(Boolean);
    const count = Object.keys(picked).length;
    return {
      no: Math.max(SMART_FROM, Math.floor(opt.seed || Date.now())), kind: 'smart', focus, count, oldIds: Object.keys(picked).filter(id => picked[id] === 'old'),
      title: focus ? 'اختبار مخصص: ' + NAMES[focus] : 'اختبار مخصص شامل',
      sections, old: kinds('old'), fresh: kinds('new'), review: kinds('review')
    };
  }

  /* a test made of chosen questions, in the usual section order */
  function fromIds(ix, ids, title, oldIds) {
    const picked = {}; ids.forEach(id => { if (ix.Q[id]) picked[id] = 1; });
    const sections = ORDER.map(k => {
      const mine = Object.keys(picked).filter(id => ix.Q[id].sec === k);
      if (!mine.length) return null;
      let items;
      if (k === 'reading') {
        const groups = {};
        mine.forEach(id => groups[ix.Q[id].pid] = 1);
        items = Object.keys(groups).map(pid => { const p = ix.passages[pid]; return { title: p.title, text: p.text, qs: p.ids.filter(id => picked[id]).map(id => Object.assign({}, ix.Q[id].q)) }; });
      } else items = mine.map(id => Object.assign({}, ix.Q[id].q));
      return { key: k, title: NAMES[k], instr: ix.instr[k] || '', items };
    }).filter(Boolean);
    return { no: Date.now(), kind: 'smart', focus: null, count: Object.keys(picked).length, title, sections, oldIds: oldIds || [] };
  }

  /* line chart of the percentages, oldest on the right as Arabic reads */
  function chart(list) {
    const l = list.slice(-14), W = 640, H = 190, L = 14, R = 66, T = 18, B = 30;
    if (!l.length) return '';
    const x = i => l.length === 1 ? (W - R + L) / 2 : W - R - 10 - i * (W - R - L - 20) / (l.length - 1);
    const y = v => T + (100 - v) * (H - T - B) / 100;
    const day = t => { const d = new Date(t); return d.getDate() + '/' + (d.getMonth() + 1); };
    const grid = [0, 50, 100].map(v => '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(v) + '" y2="' + y(v) + '" class="gl"/><text x="' + (W - 4) + '" y="' + (y(v) + 4) + '" class="ax" text-anchor="end">' + v + '%</text>').join('');
    const pts = l.map((a, i) => x(i) + ',' + y(a.percent)).join(' ');
    const dots = l.map((a, i) => '<g><circle cx="' + x(i) + '" cy="' + y(a.percent) + '" r="' + (a.smart ? 6 : 5) + '" class="' + (a.smart ? 'pt sm' : 'pt') + '"><title>' + String(a.title).replace(/[<&]/g, '') + ' • ' + a.percent + '% • ' + day(a.time) + '</title></circle>' +
      (l.length <= 9 || i === l.length - 1 ? '<text x="' + x(i) + '" y="' + (y(a.percent) - 10) + '" class="vl" text-anchor="middle">' + a.percent + '</text>' : '') +
      (l.length <= 8 || i % 2 === 0 ? '<text x="' + x(i) + '" y="' + (H - 8) + '" class="ax" text-anchor="middle">' + day(a.time) + '</text>' : '') + '</g>').join('');
    return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="تطور الدرجات" direction="ltr">' + grid + '<polyline points="' + pts + '" class="ln"/>' + dots + '</svg>';
  }

  return { ORDER, NAMES, TIPS, SMART_FROM, isSmart, index, attempts, memory, profile, ranked, summary, compare, generate, fromIds, chart };
})();
