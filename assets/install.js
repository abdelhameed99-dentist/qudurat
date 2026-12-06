// PWA registration + friendly install prompt (dismissible, remembered)
(function(){
  var base = document.currentScript ? new URL('..', document.currentScript.src).href : './';
  if ('serviceWorker' in navigator) addEventListener('load', function(){ navigator.serviceWorker.register(base + 'sw.js', {scope: base}).catch(function(){}); });
  var KEY = 'qudurat_install_dismissed' + (location.pathname.indexOf('/school/')>-1 ? '_school' : '');
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) return;
  try { var d = +localStorage.getItem(KEY); if (d && Date.now() - d < 14*864e5) return; } catch(e){}
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  var isMobile = isIOS || /android|mobile/i.test(navigator.userAgent);
  if (!isMobile) return;
  var deferred = null, bar = null;
  function dismiss(){ try{localStorage.setItem(KEY, Date.now());}catch(e){} if(bar){bar.remove();bar=null;} }
  function css(){ var s=document.createElement('style'); s.textContent='#qinst{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:99999;background:#13264a;color:#fff;border:1px solid #b8913f;border-radius:16px;padding:12px 14px;font:500 14px/1.6 "IBM Plex Sans Arabic",system-ui,sans-serif;direction:rtl;box-shadow:0 10px 30px rgba(0,0,0,.35);display:flex;gap:10px;align-items:center}#qinst img{width:44px;height:44px;border-radius:10px;flex:none}#qinst .t{flex:1}#qinst b{display:block;color:#d9b866}#qinst button{font:inherit;cursor:pointer;border:0;border-radius:10px;padding:8px 14px}#qinst .go{background:#d9b866;color:#13264a;font-weight:700}#qinst .x{background:transparent;color:#fff;opacity:.7;font-size:20px;padding:4px 8px}#qinst ol{margin:4px 18px 0 0;padding:0}'; document.head.appendChild(s); }
  function show(html, btn){
    if (bar) return; css(); bar=document.createElement('div'); bar.id='qinst';
    bar.innerHTML='<img src="'+base+'assets/pwa-192.png" alt=""><div class="t">'+html+'</div>'+(btn?'<button class="go">تثبيت</button>':'')+'<button class="x" aria-label="إغلاق">✕</button>';
    document.body.appendChild(bar);
    bar.querySelector('.x').onclick=dismiss;
    var g=bar.querySelector('.go'); if(g) g.onclick=function(){ if(!deferred) return; deferred.prompt(); deferred.userChoice.then(function(){deferred=null; dismiss();}); };
  }
  addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); deferred=e; setTimeout(function(){ show('<b>ثبّت التطبيق على شاشتك الرئيسية</b>للدخول السريع للاختبارات بضغطة واحدة', true); }, 2500); });
  addEventListener('appinstalled', dismiss);
  if (isIOS) setTimeout(function(){ show('<b>ثبّت التطبيق على الآيفون</b><ol><li>اضغط زر المشاركة <span style="font-size:17px">⬆️</span> في Safari</li><li>اختر «إضافة إلى الشاشة الرئيسية»</li><li>اضغط «إضافة»</li></ol>', false); }, 3000);
  else setTimeout(function(){ if(!deferred && !bar) show('<b>ثبّت التطبيق</b>اضغط ⋮ أعلى المتصفح ثم «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية»', false); }, 6000);
})();
