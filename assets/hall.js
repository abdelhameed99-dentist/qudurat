/* ---- Hall of Fame (لوحة الشرف): built by Carbon (Gemini), reviewed by Claude ---- */
function hofHTML(list){
  const items=Array.isArray(list)?list.filter(Boolean).slice(0,3):[];
  const crown='<svg class="hof-title-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 18h18v2H3v-2zm2-2L3 7l5.5 4L12 4l3.5 7L21 7l-2 9H5z" fill="currentColor"/></svg>';
  const medalSVG=rank=>{
    const p={1:{c1:'#fff3b0',c2:'#e0b243',c3:'#b88722',rim:'#a87919',r1:'#d9b866',r2:'#b8913f'},2:{c1:'#ffffff',c2:'#cbd5e1',c3:'#7c8b9e',rim:'#64748b',r1:'#cbd5e1',r2:'#94a3b8'},3:{c1:'#ffe8d4',c2:'#d88c56',c3:'#9c5425',rim:'#87451b',r1:'#d88c56',r2:'#ad6331'}}[rank];
    return '<svg class="hof-medal-svg" viewBox="0 0 32 32" fill="none" aria-hidden="true"><defs><linearGradient id="hof-m'+rank+'" x1="8" y1="10" x2="24" y2="28" gradientUnits="userSpaceOnUse"><stop offset="0%" stop-color="'+p.c1+'"/><stop offset="55%" stop-color="'+p.c2+'"/><stop offset="100%" stop-color="'+p.c3+'"/></linearGradient></defs><path d="M9 3h5l3 8-4.5 1.5L9 3z" fill="'+p.r1+'"/><path d="M23 3h-5l-3 8 4.5 1.5L23 3z" fill="'+p.r2+'"/><circle cx="16" cy="19" r="9.5" fill="url(#hof-m'+rank+')" stroke="'+p.rim+'" stroke-width="1"/><circle cx="16" cy="19" r="7" fill="none" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/><path d="M16 14.8l1.06 2.74 2.93.16-2.28 1.86.76 2.84L16 20.8l-2.47 1.6.76-2.84-2.28-1.86 2.93-.16L16 14.8z" fill="#ffffff"/></svg>';
  };
  if(!items.length) return '<section class="hof-wrap" aria-label="لوحة الشرف"><div class="hof-head"><span class="hof-title">'+crown+'لوحة الشرف</span></div><div class="hof-empty"><span class="hof-trophy" aria-hidden="true"><svg class="hof-trophy-svg" viewBox="0 0 24 24" fill="none"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2zM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1z" fill="currentColor"/></svg></span><span class="hof-empty-text">لا أحد حلّ هذا الاختبار بعد، كن أول بطل!</span></div></section>';
  const rows=items.map((it,i)=>{
    const rank=i+1, nm=String(it.name||'').trim().split(/\s+/).filter(Boolean).slice(0,2).join(' ')||'طالب', gr=String(it.grade||'').trim(), n=Number(it.percent), pct=Number.isFinite(n)?Math.round(n*10)/10:0;
    return '<li class="hof-row hof-row-'+rank+'"><span class="hof-medal hof-medal-'+rank+'">'+medalSVG(rank)+'</span><div class="hof-info"><span class="hof-name">'+esc(nm)+'</span>'+(gr?'<span class="hof-grade">'+esc(gr)+'</span>':'')+'</div><span class="hof-score">'+esc(String(pct))+'%</span></li>';
  }).join('');
  return '<section class="hof-wrap" aria-label="لوحة الشرف"><div class="hof-head"><span class="hof-title">'+crown+'لوحة الشرف</span><span class="hof-sub">أوائل الاختبار</span></div><ol class="hof-list">'+rows+'</ol></section>';
}
async function hofLoad(testNo,mountEl,extra){
  if(!mountEl) return;
  const reqId=(mountEl._hofReq=(mountEl._hofReq||0)+1);
  const sk='<div class="hof-skel-row"><span class="hof-skel-circle"></span><div class="hof-skel-lines"><span class="hof-skel-bar"></span><span class="hof-skel-bar hof-skel-bar-sm"></span></div><span class="hof-skel-pill"></span></div>';
  mountEl.innerHTML='<section class="hof-wrap" aria-busy="true" aria-label="جاري تحميل لوحة الشرف"><div class="hof-head"><span class="hof-title">لوحة الشرف</span></div><div class="hof-skel-list">'+sk+sk+'</div></section>';
  let timer;
  try{
    const result=await Promise.race([api('hall',Object.assign({test:testNo},extra||{})),new Promise((_,rej)=>{timer=setTimeout(()=>rej(new Error('timeout')),8000);})]);
    if(mountEl._hofReq!==reqId) return;
    mountEl.innerHTML=hofHTML((result&&result.top)||[]);
  }catch(e){ if(mountEl._hofReq!==reqId) return; mountEl.innerHTML=hofHTML([]); }
  finally{ clearTimeout(timer); }
}

/* ---- Celebration, overall leaders, consent: built by Carbon (Gemini), reviewed by Claude ---- */
function celebrate(o) {
  const opts = o || {};
  const pct = Math.max(0, Math.min(100, Math.round(Number(opts.pct) || 0)));
  const hasPrev = opts.prev !== null && opts.prev !== undefined && !Number.isNaN(Number(opts.prev));
  const prev = hasPrev ? Math.max(0, Math.min(100, Math.round(Number(opts.prev)))) : null;
  const testsDone = Math.max(0, Math.floor(Number(opts.testsDone) || 0));
  const firstName = String(opts.name || '').trim().split(/\s+/).filter(Boolean)[0] || '';
  const who = firstName ? ' يا ' + esc(firstName) : '';
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const icons = {
    trophy: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4h10v3a5 5 0 0 1-10 0V4Z" fill="#d9b866" stroke="#b8913f" stroke-width="1.6"/><path d="M7 5H4.5a1.5 1.5 0 0 0-1.5 1.5v.5a4 4 0 0 0 4 4M17 5h2.5A1.5 1.5 0 0 1 21 6.5v.5a4 4 0 0 1-4 4" stroke="#b8913f" stroke-width="1.6" stroke-linecap="round"/><path d="M12 12v4m-3.5 4h7M9.5 16h5l.8 4H8.7l.8-4Z" stroke="#b8913f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    rocket: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M14.5 4.5c3-.8 5.2-.5 5.5-.2.3.3.6 2.5-.2 5.5-.8 3-3.1 5.6-5.8 7.2l-3-3c1.6-2.7 4.2-5 7.2-5.8Z" fill="#d9b866" stroke="#b8913f" stroke-width="1.6" stroke-linejoin="round"/><path d="M11 14l-3-3-3.5 1 1 2.5L8 17l2.5 1 1-3.5Z" stroke="#b8913f" stroke-width="1.6" stroke-linejoin="round"/><circle cx="15.5" cy="8.5" r="1.3" fill="#b8913f"/><path d="M5.5 18.5c-1 .4-1.8 1.4-2 2.5 1.1-.2 2.1-1 2.5-2" stroke="#e07a2b" stroke-width="1.6" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.8-4.3 4.1 1 5.8L12 16.8 6.8 19.5l1-5.8-4.3-4.1 5.9-.8L12 3.5Z" fill="#d9b866" stroke="#b8913f" stroke-width="1.6" stroke-linejoin="round"/></svg>',
    sprout: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 20v-9" stroke="#b8913f" stroke-width="1.8" stroke-linecap="round"/><path d="M12 13c-4.5 0-7-2.5-7-6.5 4 0 7 2 7 6.5Z" fill="#d9b866" stroke="#b8913f" stroke-width="1.6" stroke-linejoin="round"/><path d="M12 11c0-4 2.8-6.5 7-6.5 0 4-2.5 6.5-7 6.5Z" fill="#f3e6c4" stroke="#b8913f" stroke-width="1.6" stroke-linejoin="round"/><path d="M8 20h8" stroke="#b8913f" stroke-width="1.8" stroke-linecap="round"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="#fffdf8" stroke="#b8913f" stroke-width="1.6"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4 5.4-2.2Z" fill="#d9b866" stroke="#b8913f" stroke-width="1.5" stroke-linejoin="round"/><circle cx="12" cy="12" r="1.1" fill="#b8913f"/></svg>'
  };
  let tierLabel = '', iconSvg = icons.star;
  if (pct >= 90) { tierLabel = 'مستوى ممتاز'; iconSvg = icons.trophy; }
  else if (pct >= 75) { tierLabel = 'جيد جدًا'; iconSvg = icons.star; }
  else if (pct >= 55) { tierLabel = 'بداية طيبة'; iconSvg = icons.sprout; }
  else { tierLabel = 'واصل المحاولة'; iconSvg = icons.compass; }

  let headline = '', sentence = '', extraChip = '';
  if (prev === null) {
    extraChip = '<span class="chip cel-chip">محاولتك الأولى</span>';
    if (pct >= 90) {
      headline = pick([`تفوّق باهر من أول محاولة${who}!`, `انطلاقة ذهبية ومستوى ممتاز${who}!`, `إبداع واستيعاب متكامل${who}!`]);
      sentence = pick(['نتيجة استثنائية في أول تجربة لك لهذا الاختبار، برهنت على تركيز وفهم عميق.', 'أحسنت بقوة من المرة الأولى! واصل هذا التألق لتحافظ على الصدارة دائمًا.', 'بداية تليق بالأبطال في هذا الاختبار، استمر بنفس الهمّة والثقة.']);
    } else if (pct >= 75) {
      headline = pick([`أداء جيد جدًا في محاولتك الأولى${who}!`, `انطلاقة قوية ومبشّرة${who}!`, `مستوى رائع منذ البداية${who}!`]);
      sentence = pick(['نتيجة متميزة في أول خوض لك للاختبار؛ مراجعة سريعة للهفوات تضعك في قمة الامتياز.', 'فهم واضح وأداء جميل من المرة الأولى، خطوة صغيرة تفصلك عن التسعينات.', 'بداية موفقة جدًا! راجع سؤالين أو ثلاثة وأعد الكرّة لتحصد الدرجة الكاملة.']);
    } else if (pct >= 55) {
      headline = pick([`بداية طيبة وخطوة موفقة${who}!`, `انطلاقة جيدة على الطريق الصحيح${who}!`, `أساس جيد يمكنك البناء عليه${who}!`]);
      sentence = pick(['محاولة أولى مشجّعة؛ راجع تصحيح الأسئلة بهدوء وجرّب مرة أخرى لترى تحسّنك فورًا.', 'اجتزت الأساسيات بنجاح في أول تجربة، ومع مراجعة سريعة سترتفع نتيجتك بشكل ملحوظ.', 'خطوة أولى طيبة كشفت لك نقاط القوة وما يحتاج تركيزًا قبل المحاولة القادمة.']);
    } else {
      headline = pick([`بداية التعلّم تبدأ بالمحاولة${who}!`, `خطوتك الأولى نحو الإتقان${who}!`, `واصل بهدوء، القادم أفضل${who}!`]);
      sentence = pick(['المحاولة الأولى هدفها التدرّب واكتشاف الأفكار؛ راجع الحلول الصحيحة ثم أعد المحاولة بثقة.', 'كل بطل بدأ بخطوة تدريبية؛ اقرأ التصحيح بتأنٍّ وستجد المحاولة التالية أسهل بكثير.', 'خوضك للاختبار الآن هو أهم خطوة للتعلّم، خذ وقتك في المراجعة وجرّب من جديد.']);
    }
  } else if (pct > prev) {
    const gain = pct - prev;
    iconSvg = pct >= 90 ? icons.trophy : icons.rocket;
    extraChip = `<span class="chip cel-chip cel-chip-gain">+${esc(String(gain))}% تحسّن 🚀</span>`;
    headline = pick([`تقدّم رائع وملموس${who}!`, `قفزة مميزة نحو الأفضل${who}!`, `مثابرتك تصنع الفارق${who}!`, `تطوّر يبعث على الفخر${who}!`]);
    sentence = pick([
      `تحسّنت +${esc(String(gain))}% عن محاولتك السابقة 🚀 استمر على هذه الهمّة العالية!`,
      `أداء متصاعد! رفعت نتيجتك بمقدار +${esc(String(gain))}% مقارنةً بمحاولتك السابقة 🚀`,
      `مراجعتك آتت ثمارها — تحسّنت +${esc(String(gain))}% عن محاولتك السابقة 🚀`,
      `خطوة ممتازة للأمام! حققت زيادة +${esc(String(gain))}% عن أفضل رقم سابق لك 🚀`
    ]);
  } else if (pct === prev) {
    extraChip = '<span class="chip cel-chip">معادلة لأفضل رقم</span>';
    headline = pick([`ثبات جميل في الأداء${who}!`, `على بُعد خطوة من رقم جديد${who}!`, `إصرار جميل ومستوى مستقر${who}!`]);
    sentence = pick([
      `حافظت على نفس نتيجتك السابقة (${esc(String(pct))}%)؛ مراجعة سؤال واحد إضافي تفتح لك رقمًا قياسيًا جديدًا.`,
      `عادلت أفضل نتيجة سابقة لك (${esc(String(pct))}%)؛ تركيز بسيط على الملاحظات سيرفعك درجة أعلى في المرة القادمة.`,
      `ثباتك عند ${esc(String(pct))}% يدل على استيعاب مستقر، وأنت قريب جدًا من تحقيق قفزة جديدة.`
    ]);
  } else {
    iconSvg = pct >= 75 ? icons.star : icons.compass;
    extraChip = `<span class="chip cel-chip">أفضل رقمك: ${esc(String(prev))}%</span>`;
    headline = pick([`خطوة مفيدة للمراجعة والتثبيت${who}!`, `المحاولة المستمرة تصنع الإتقان${who}!`, `تجربة تقرّبك من التمكّن الكامل${who}!`]);
    sentence = pick([
      `نتيجتك الأعلى (${esc(String(prev))}%) محفوظة، وهذه المحاولة فرصة رائعة لتثبيت النقاط التي تحتاج تركيزًا.`,
      'كل مراجعة تكشف لك فكرة جديدة تتقنها؛ راجع الإجابات بهدوء وستعود أقوى في المحاولة القادمة.',
      `لا تقلق أبدًا، التعلّم الحقيقي يمرّ بالتدريب والتكرار، ورقمك السابق (${esc(String(prev))}%) شاهد على تميّزك.`
    ]);
  }
  const milestoneMap = {
    1: ['أنهيت أول اختبار لك! انطلاقة موفقة', 'وسام البداية: أتممت اختبارك الأول بنجاح!', 'خطوتك الأولى اكتملت: أنهيت اختبارًا واحدًا!'],
    3: ['أنهيت 3 اختبارات! همّة رائعة', 'وسام المثابرة: أتممت 3 اختبارات بنجاح!', 'تقدّم مستمر: 3 اختبارات في رصيدك!'],
    5: ['أنهيت 5 اختبارات! استمر يا بطل', 'وسام الاجتهاد: أتممت 5 اختبارات كاملة!', 'إنجاز مميز: 5 اختبارات مكتملة بنجاح!'],
    10: ['أنهيت 10 اختبارات! إنجاز ذهبي', 'وسام الأبطال: أتممت 10 اختبارات كاملة!', 'نجم المثابرة: 10 اختبارات في رصيدك!']
  };
  let milestoneHtml = '';
  if (milestoneMap[testsDone]) {
    milestoneHtml = '<div class="cel-milestone" role="status"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m12 2.5 2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.4 6.6 19.3l1-6.1-4.4-4.3 6.1-.9L12 2.5Z" fill="currentColor"/></svg><span>' + esc(pick(milestoneMap[testsDone])) + '</span></div>';
  }
  const html = '<section class="card cel-card" aria-live="polite"><div class="cel-body"><div class="cel-top"><div class="cel-icon">' + iconSvg + '</div><div class="cel-meta"><div class="cel-score-row"><span class="cel-pct" data-target="' + esc(String(pct)) + '">' + esc(String(pct)) + '%</span><div class="cel-chips"><span class="chip cel-chip">' + esc(tierLabel) + '</span>' + extraChip + '</div></div><h2 class="cel-title">' + headline + '</h2></div></div><p class="cel-msg">' + sentence + '</p>' + milestoneHtml + '</div></section>';

  function run(rootEl) {
    if (!rootEl) return;
    const card = rootEl.classList && rootEl.classList.contains('cel-card') ? rootEl : rootEl.querySelector('.cel-card');
    if (!card) return;
    const pctEl = card.querySelector('.cel-pct');
    const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (reduced) { if (pctEl) pctEl.textContent = pct + '%'; return; }
    if (pctEl) {
      const countDur = 950, t0 = performance.now();
      pctEl.textContent = '0%';
      const tickCount = now => { const p = Math.min(1, (now - t0) / countDur), eased = 1 - Math.pow(1 - p, 3); pctEl.textContent = Math.round(pct * eased) + '%'; if (p < 1) requestAnimationFrame(tickCount); };
      requestAnimationFrame(tickCount);
    }
    const oldCanvas = card.querySelector('.cel-canvas'); if (oldCanvas) oldCanvas.remove();
    const canvas = document.createElement('canvas');
    canvas.className = 'cel-canvas'; canvas.setAttribute('aria-hidden', 'true'); card.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) { canvas.remove(); return; }
    const dpr = Math.min(window.devicePixelRatio || 1, 2), w = Math.max(260, card.clientWidth || 300), h = Math.max(140, card.clientHeight || 170);
    canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr); ctx.scale(dpr, dpr);
    const isBig = pct >= 75 || (prev !== null && pct > prev), totalMs = 3500, particles = [];
    if (isBig) {
      const palette = ['#b8913f', '#d9b866', '#f3e6c4', '#e5a024', '#16a34a', '#2563eb', '#ec4899'];
      for (let i = 0; i < 120; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.9, speed = 2.8 + Math.random() * 6.2;
        particles.push({ x: w * (0.2 + Math.random() * 0.6), y: h * (0.25 + Math.random() * 0.3), vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 1.2, w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, rot: Math.random() * Math.PI * 2, vRot: (Math.random() - 0.5) * 0.24, tilt: Math.random() * Math.PI, vTilt: 0.08 + Math.random() * 0.14, round: Math.random() < 0.25, color: palette[i % palette.length] });
      }
    } else {
      const palette = ['#b8913f', '#d9b866', '#f3e6c4', '#eab308'];
      for (let i = 0; i < 36; i++) {
        const angle = Math.random() * Math.PI * 2, speed = 0.7 + Math.random() * 2.2;
        particles.push({ x: w * (0.25 + Math.random() * 0.5), y: h * (0.3 + Math.random() * 0.35), vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 0.5, r: 2.5 + Math.random() * 3.5, rot: Math.random() * Math.PI, vRot: (Math.random() - 0.5) * 0.08, phase: Math.random() * Math.PI * 2, color: palette[i % palette.length] });
      }
    }
    const start = performance.now(); let rafId = 0;
    function drawStar(cx, cy, r, rot) {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.beginPath();
      for (let k = 0; k < 8; k++) { const rad = k % 2 === 0 ? r : r * 0.38, a = (k * Math.PI) / 4; if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad); else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    function frame(now) {
      const elapsed = now - start;
      if (elapsed >= totalMs || !canvas.isConnected) { cancelAnimationFrame(rafId); canvas.remove(); return; }
      ctx.clearRect(0, 0, w, h);
      const fade = elapsed > totalMs - 750 ? Math.max(0, (totalMs - elapsed) / 750) : 1;
      if (isBig) {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.vy += 0.14; p.vx *= 0.988; p.x += p.vx; p.y += p.vy; p.rot += p.vRot; p.tilt += p.vTilt;
          if (p.y > h + 16) continue;
          ctx.save(); ctx.globalAlpha = fade; ctx.fillStyle = p.color; ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          const scaleY = Math.cos(p.tilt);
          if (p.round) { ctx.beginPath(); ctx.arc(0, 0, p.w * 0.42, 0, Math.PI * 2); ctx.fill(); }
          else ctx.fillRect(-p.w / 2, (-p.h * scaleY) / 2, p.w, p.h * scaleY);
          ctx.restore();
        }
      } else {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.vy += 0.025; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vRot;
          const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(elapsed * 0.007 + p.phase));
          ctx.globalAlpha = fade * twinkle; ctx.fillStyle = p.color; drawStar(p.x, p.y, p.r, p.rot);
        }
      }
      rafId = requestAnimationFrame(frame);
    }
    rafId = requestAnimationFrame(frame);
  }
  return { html, run };
}

async function hofaLoad(mountEl, kind, n, extra) {
  if (!mountEl) return;
  const count = typeof n === 'number' && n > 0 ? Math.floor(n) : 5;
  const reqId = (mountEl._hofaReq = (mountEl._hofaReq || 0) + 1);
  const skelCount = Math.min(count, 5);
  let skelRows = '';
  for (let i = 0; i < skelCount; i++) skelRows += '<li class="hofa-row"><div class="hofa-main"><span class="hofa-skel-circle"></span><span class="hofa-skel-bar hofa-skel-w3"></span></div><div class="hofa-stats"><span class="hofa-skel-bar hofa-skel-w4"></span><span class="hofa-skel-bar hofa-skel-w4"></span></div></li>';
  mountEl.innerHTML = '<section class="card hofa-card" aria-busy="true" aria-label="جاري تحميل لوحة الأبطال"><div class="hofa-head"><div class="hofa-skel-bar hofa-skel-w1"></div><div class="hofa-skel-bar hofa-skel-w2"></div></div><ul class="hofa-list">' + skelRows + '</ul></section>';
  let res;
  try { res = await api('hallAll', Object.assign({ kind: kind }, extra || {})); }
  catch (err) { if (mountEl._hofaReq === reqId) mountEl.innerHTML = ''; return; }
  if (mountEl._hofaReq !== reqId) return;
  if (!res || res.error || res.ok === false || !Array.isArray(res.top)) { mountEl.innerHTML = ''; return; }
  const crownSvg = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m3.5 8.5 4.2 3.7L12 5.5l4.3 6.7 4.2-3.7-1.7 9.5H5.2L3.5 8.5Z" fill="#d9b866" stroke="#b8913f" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const headHtml = '<header class="hofa-head"><div class="hofa-title-row"><span class="hofa-crown">' + crownSvg + '</span><h2 class="hofa-title">الأبطال، أفضل ' + esc(String(count)) + ' طلاب</h2></div><p class="hofa-sub">الترتيب يعتمد على عدد الاختبارات ومتوسط النتائج والتحسّن.</p></header>';
  const list = res.top.slice(0, count);
  if (list.length === 0) {
    mountEl.innerHTML = '<section class="card hofa-card">' + headHtml + '<div class="hofa-empty"><div class="hofa-empty-icon">' + crownSvg + '</div><p class="hofa-empty-txt">كن أول من يدخل لوحة الأبطال</p></div></section>';
    return;
  }
  function medalSvg(rank) {
    const c = { 1: { fill: '#f6d365', stroke: '#b8913f', ribbon: '#d97706', txt: '#6e470b' }, 2: { fill: '#e5e7eb', stroke: '#9ca3af', ribbon: '#64748b', txt: '#374151' }, 3: { fill: '#f3c69f', stroke: '#b46934', ribbon: '#9a3412', txt: '#5c280c' } }[rank];
    return '<svg viewBox="0 0 32 32" fill="none" role="img" aria-label="المركز ' + rank + '"><path d="M10 3h5l2 7h-4L10 3Zm12 0h-5l-2 7h4l3-7Z" fill="' + c.ribbon + '" opacity="0.85"/><circle cx="16" cy="18.5" r="9.5" fill="' + c.fill + '" stroke="' + c.stroke + '" stroke-width="1.8"/><text x="16" y="22.2" text-anchor="middle" font-size="11" font-weight="800" fill="' + c.txt + '">' + rank + '</text></svg>';
  }
  const rowsHtml = list.map((item, idx) => {
    const rank = idx + 1;
    const twoWords = String((item && item.name) || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join(' ') || 'طالب';
    const grade = item && item.grade ? String(item.grade).trim() : '';
    const tests = Math.max(0, Math.floor(Number(item && item.tests) || 0));
    const rawPct = Number(item && item.percent) || 0;
    const pctFormatted = Number(Math.max(0, Math.min(100, rawPct)).toFixed(1));
    const rankHtml = rank <= 3 ? '<span class="hofa-rank">' + medalSvg(rank) + '</span>' : '<span class="hofa-rank hofa-rank-num" aria-label="المركز ' + esc(String(rank)) + '">' + esc(String(rank)) + '</span>';
    const gradeHtml = grade ? '<span class="chip hofa-grade">' + esc(grade) + '</span>' : '';
    return '<li class="hofa-row' + (rank === 1 ? ' hofa-row-1' : '') + '"><div class="hofa-main">' + rankHtml + '<div class="hofa-user"><span class="hofa-name">' + esc(twoWords) + '</span>' + gradeHtml + '</div></div><div class="hofa-stats"><div class="hofa-stat"><span class="hofa-stat-lbl">عدد الاختبارات</span><strong class="hofa-stat-val">' + esc(String(tests)) + '</strong></div><div class="hofa-stat"><span class="hofa-stat-lbl">المتوسط</span><strong class="hofa-stat-val">' + esc(String(pctFormatted)) + '%</strong></div></div></li>';
  }).join('');
  mountEl.innerHTML = '<section class="card hofa-card">' + headHtml + '<ol class="hofa-list">' + rowsHtml + '</ol></section>';
}

function askShare(opts) {
  const o = opts || {};
  const existing = document.querySelector('.con-overlay'); if (existing) existing.remove();
  const prevFocus = document.activeElement, prevOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  const shortName = String(o.name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).join(' ');
  const previewHtml = shortName ? '<div class="chip con-preview">الاسم المعروض: ' + esc(shortName) + '</div>' : '';
  const overlay = document.createElement('div');
  overlay.className = 'con-overlay';
  overlay.innerHTML = '<div class="card con-dialog" role="dialog" aria-modal="true" aria-labelledby="con-dlg-title" aria-describedby="con-dlg-note"><div class="con-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none"><path d="M7 4h10v3.2a5 5 0 0 1-10 0V4Z" fill="#d9b866" stroke="#b8913f" stroke-width="1.7"/><path d="M7 5.2H4.6A1.6 1.6 0 0 0 3 6.8v.4a4 4 0 0 0 4 4M17 5.2h2.4A1.6 1.6 0 0 1 21 6.8v.4a4 4 0 0 1-4 4" stroke="#b8913f" stroke-width="1.7" stroke-linecap="round"/><path d="M12 12.2V16m-3.8 4h7.6M9.5 16h5l.8 4H8.7l.8-4Z" stroke="#b8913f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></div><h2 class="con-title" id="con-dlg-title">هل تسمح بظهور اسمك ونتيجتك في لوحة الشرف أمام باقي الطلاب؟</h2><p class="con-note" id="con-dlg-note">يظهر اسمك الأول والثاني فقط، ويمكنك الرفض.</p>' + previewHtml + '<div class="con-actions"><button type="button" class="btn con-btn con-btn-yes">نعم، أسمح</button><button type="button" class="btn con-btn con-btn-no">لا، شكرًا</button></div></div>';
  document.body.appendChild(overlay);
  const yesBtn = overlay.querySelector('.con-btn-yes'), noBtn = overlay.querySelector('.con-btn-no'), focusables = [yesBtn, noBtn];
  let settled = false;
  function finish(allow) {
    if (settled) return; settled = true;
    document.removeEventListener('keydown', onKeyDown, true);
    document.body.style.overflow = prevOverflow;
    const cb = allow ? o.onYes : o.onNo;
    try { if (typeof cb === 'function') cb(); }
    finally {
      const keepFocus = prevFocus && typeof prevFocus.focus === 'function' && document.contains(prevFocus) && (document.activeElement === document.body || overlay.contains(document.activeElement));
      overlay.remove(); if (keepFocus) prevFocus.focus();
    }
  }
  function onKeyDown(e) {
    if (e.key === 'Escape') { e.preventDefault(); finish(false); return; }
    if (e.key === 'Tab') {
      const idx = focusables.indexOf(document.activeElement);
      if (e.shiftKey) { if (idx <= 0) { e.preventDefault(); focusables[focusables.length - 1].focus(); } }
      else if (idx === -1 || idx === focusables.length - 1) { e.preventDefault(); focusables[0].focus(); }
    }
  }
  yesBtn.addEventListener('click', () => finish(true));
  noBtn.addEventListener('click', () => finish(false));
  overlay.addEventListener('click', e => { if (e.target === overlay) finish(false); });
  document.addEventListener('keydown', onKeyDown, true);
  yesBtn.focus();
}
