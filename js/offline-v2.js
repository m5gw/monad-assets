/* Monad offline v2 - dev only (xmonadx.blogspot.com)
   Secret: long-press the logo for ~1.4s. Downloads a full offline package
   (articles + pages + fonts + images) into Cache Storage; updates when
   opened online. Songs/comments/forms/counters stay online-only.
   The page 'قصتنا' (syria) is never included. */
(function(){
'use strict';
if(location.hostname!=='xmonadx.blogspot.com')return;
var CACHE='monad-offline-v1',META='mfOfflineMeta';
if(location.hash.indexOf('mf-offline-sim')>-1){try{sessionStorage.setItem('mfSim','1')}catch(e){}}
if(location.hash.indexOf('mf-online')>-1){try{sessionStorage.removeItem('mfSim')}catch(e){}}
function sim(){try{return sessionStorage.getItem('mfSim')==='1'}catch(e){return false}}
function offline(){return sim()||!navigator.onLine}
function norm(u){try{var x=new URL(u,location.href);x.hash='';x.search='';return x.origin+x.pathname}catch(e){return u}}
function excluded(u,t){return /(syria|qissatuna|\/p\/_8\.html)/i.test(u)||(t&&t.indexOf('قصتنا')>-1)}
function meta(){try{return JSON.parse(localStorage.getItem(META)||'null')}catch(e){return null}}
function toast(msg){var d=document.getElementById('mfOfflineToast');if(!d){d=document.createElement('div');d.id='mfOfflineToast';document.body.appendChild(d)}d.textContent=msg;d.classList.add('show');clearTimeout(d._t);d._t=setTimeout(function(){d.classList.remove('show')},4200)}
/* --- polite offline disabling --- */
function applyOffline(){
  if(!document.body)return;
  document.body.classList.toggle('mf-offline',offline());
  var b=document.getElementById('mfOfflineBanner');
  if(offline()){
    if(!b){b=document.createElement('div');b.id='mfOfflineBanner';b.textContent='أنت أوفلاين الآن — تقرأ من الحزمة المخزنة. الأغاني والتعليقات والنماذج والعدادات تحتاج اتصالاً.';document.body.appendChild(b)}
    document.querySelectorAll('audio,video').forEach(function(el){try{el.pause()}catch(e){}el.classList.add('mf-online-only')});
    document.querySelectorAll('form').forEach(function(f){f.classList.add('mf-online-only');f.querySelectorAll('input,textarea,select,button').forEach(function(i){i.disabled=true})});
    document.querySelectorAll('[class*="song" i],[class*="audio" i],[class*="counter" i],[id*="counter" i],[class*="comment" i],[id*="comment" i]').forEach(function(el){el.classList.add('mf-online-only');if(el.tagName==='BUTTON')el.disabled=true});
  }else if(b){b.remove()}
}
/* --- discovery: sitemap (posts) + pages feed + posts feed --- */
function discover(){
  var urls=new Map();urls.set(norm('/'),'الرئيسية');
  var jobs=[];
  jobs.push(fetch('/sitemap.xml',{cache:'no-store'}).then(function(r){return r.text()}).then(function(t){
    var m,re=/<loc>([^<]+)<\/loc>/g;while((m=re.exec(t))){var u=norm(m[1]);if(!excluded(u))urls.set(u,'')}
    return t.length;
  }).catch(function(){return 0}));
  ['/feeds/pages/default?alt=json&max-results=500','/feeds/posts/default?alt=json&max-results=500'].forEach(function(f){
    jobs.push(fetch(f,{cache:'no-store'}).then(function(r){return r.json()}).then(function(j){
      var es=(j.feed&&j.feed.entry)||[];
      es.forEach(function(e){var title=(e.title&&e.title.$t)||'';var link=(e.link||[]).filter(function(l){return l.rel==='alternate'})[0];
        if(link){var u=norm(link.href);if(u.indexOf(location.origin)===0&&!excluded(u,title))urls.set(u,title)}});
      return es.length;
    }).catch(function(){return 0}));
  });
  return Promise.all(jobs).then(function(){return urls});
}
/* --- asset inlining so cached pages render with no network --- */
var assetCache=new Map();
function fetchBlob(u){if(assetCache.has(u))return assetCache.get(u);
  var p=fetch(u,{mode:'cors'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.blob()}).catch(function(){return null});
  assetCache.set(u,p);return p}
function blobToData(b){return new Promise(function(res){var fr=new FileReader();fr.onload=function(){res(fr.result)};fr.onerror=function(){res(null)};fr.readAsDataURL(b)})}
function dataUrl(u,limit){return fetchBlob(u).then(function(b){if(!b||b.size>(limit||3000000))return null;return blobToData(b)})}
function inlineCssUrls(css,base){
  var urls=[];css.replace(/url\((['"]?)([^'")]+)\1\)/g,function(m,q,u){if(u.indexOf('data:')!==0)urls.push(u);return m});
  var uniq=[...new Set(urls)];
  return Promise.all(uniq.map(function(u){var abs=new URL(u,base).href;return dataUrl(abs,2500000).then(function(d){return[u,d]})})).then(function(pairs){
    pairs.forEach(function(pr){if(pr[1])css=css.split(pr[0]).join(pr[1])});return css});
}
function processHtml(html,pageUrl){
  var doc=new DOMParser().parseFromString(html,'text/html');
  var jobs=[];
  doc.querySelectorAll('iframe').forEach(function(el){el.remove()});
  doc.querySelectorAll('audio,video').forEach(function(el){el.removeAttribute('src');el.querySelectorAll('source').forEach(function(s){s.remove()});el.classList.add('mf-online-only');el.setAttribute('data-mf-online','1')});
  doc.querySelectorAll('form').forEach(function(f){f.classList.add('mf-online-only');f.querySelectorAll('input,textarea,select,button').forEach(function(i){i.disabled=true})});
  doc.querySelectorAll('a[href]').forEach(function(a){if(excluded(a.getAttribute('href')||'',a.textContent))a.setAttribute('data-mf-excluded','1')});
  doc.querySelectorAll('link[rel="stylesheet"][href]').forEach(function(link){
    var href=new URL(link.getAttribute('href'),pageUrl).href;
    jobs.push(fetch(href,{mode:'cors'}).then(function(r){return r.text()}).then(function(css){return inlineCssUrls(css,href)}).then(function(css){
      var st=doc.createElement('style');st.textContent=css;link.replaceWith(st)}).catch(function(){}));
  });
  doc.querySelectorAll('script[src]').forEach(function(sc){
    var src=sc.getAttribute('src')||'';
    if(src.indexOf('cdn.jsdelivr.net/gh/m5gw/monad-assets')>-1){
      jobs.push(fetch(src,{mode:'cors'}).then(function(r){return r.text()}).then(function(js){
        var s=doc.createElement('script');s.textContent=js.split('<\/script').join('<\\/script');sc.replaceWith(s)}).catch(function(){sc.remove()}));
    }else{sc.remove()}
  });
  doc.querySelectorAll('img').forEach(function(img){
    var src=img.getAttribute('src');img.removeAttribute('srcset');img.removeAttribute('sizes');
    if(src&&src.indexOf('data:')!==0){var abs=new URL(src,pageUrl).href;
      jobs.push(dataUrl(abs,3000000).then(function(d){if(d)img.setAttribute('src',d)}));}
  });
  var base=doc.createElement('base');base.href=pageUrl;if(doc.head)doc.head.insertBefore(base,doc.head.firstChild);
  return Promise.all(jobs).then(function(){return '<!doctype html>'+doc.documentElement.outerHTML});
}
/* --- download / update the package --- */
var busy=false;
function download(onProgress){
  if(busy)return Promise.resolve(null);
  if(offline()){toast('الحزمة تُنزَّل وأنت أونلاين — اتصل ثم حاول مجدداً.');return Promise.resolve(null)}
  busy=true;
  return discover().then(function(urls){
    var list=[...urls.keys()];var done=0,bytes=0,ok=0;
    return caches.open(CACHE).then(function(cache){
      var chain=Promise.resolve();
      list.forEach(function(u){
        chain=chain.then(function(){
          return fetch(u,{cache:'no-store',credentials:'same-origin'}).then(function(r){return r.text()}).then(function(html){
            return processHtml(html,u)}).then(function(processed){
            bytes+=processed.length;ok++;
            return cache.put(new Request(u),new Response(processed,{headers:{'Content-Type':'text/html; charset=utf-8'}}));
          }).catch(function(){}).then(function(){done++;if(onProgress)onProgress(done,list.length)});
        });
      });
      return chain.then(function(){
        var m={updated:Date.now(),count:ok,total:list.length,bytes:bytes};
        try{localStorage.setItem(META,JSON.stringify(m))}catch(e){}
        if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(function(){});
        busy=false;return m;
      });
    });
  }).catch(function(e){busy=false;throw e});
}
/* --- offline navigation from the stored package --- */
function renderCached(u,push){
  return caches.open(CACHE).then(function(c){return c.match(new Request(norm(u)))}).then(function(r){
    if(!r)return false;
    return r.text().then(function(html){
      if(push!==false)history.pushState({mfOffline:1},'',norm(u));
      document.open();document.write(html);document.close();window.scrollTo(0,0);return true;
    });
  });
}
document.addEventListener('click',function(ev){
  if(!offline())return;
  var a=ev.target.closest&&ev.target.closest('a[href]');if(!a)return;
  var href=a.getAttribute('href');if(!href||href.charAt(0)==='#')return;
  ev.preventDefault();ev.stopPropagation();
  if(a.getAttribute('data-mf-excluded')||excluded(href,a.textContent)){toast('«قصتنا» ليست ضمن حزمة الأوفلاين — تحتاج اتصالاً.');return}
  var u;try{u=new URL(href,location.href)}catch(e){return}
  if(u.origin!==location.origin){toast('هذا الرابط خارجي ويحتاج اتصالاً.');return}
  renderCached(u.href).then(function(ok){if(!ok)toast('هذه الصفحة ليست في الحزمة المخزنة بعد.')});
},true);
window.addEventListener('popstate',function(){if(offline())renderCached(location.href,false)});
window.addEventListener('online',function(){applyOffline();toast('عاد الاتصال — ستتحدث الحزمة في الخلفية.');maybeUpdate()});
window.addEventListener('offline',function(){applyOffline();toast('انقطع الاتصال — أنت تقرأ من الحزمة المخزنة.')});
/* --- secret panel --- */
function fmtMeta(){
  var m=meta();if(!m)return 'لم تُنزَّل الحزمة بعد على هذا المتصفح.';
  var d=new Date(m.updated);
  return 'الحزمة جاهزة: '+m.count+' صفحة ومقالاً، '+(m.bytes/1048576).toFixed(1)+' ميغابايت تقريباً. آخر تحديث: '+d.toLocaleString('ar');
}
function showPanel(){
  var p=document.getElementById('mfOfflinePanel');
  if(!p){
    p=document.createElement('div');p.id='mfOfflinePanel';p.setAttribute('dir','rtl');
    p.innerHTML='<button id="mfOfflineClose" aria-label="إغلاق">×</button>'+
      '<h3>حزمة الأوفلاين</h3>'+
      '<p id="mfOfflineStatus"></p>'+
      '<button id="mfOfflineBtn">تنزيل / تحديث الحزمة كاملة</button>'+
      '<button id="mfOfflineSim"></button>'+
      '<p class="mf-off-note">تشمل المقالات والصفحات والخطوط والصور. الأغاني والتعليقات والنماذج والعدادات تبقى أونلاين فقط، و«قصتنا» خارج الحزمة نهائياً.</p>';
    document.body.appendChild(p);
    p.querySelector('#mfOfflineClose').addEventListener('click',function(){p.classList.remove('show')});
    p.querySelector('#mfOfflineBtn').addEventListener('click',function(){
      var btn=this,st=p.querySelector('#mfOfflineStatus');btn.disabled=true;
      download(function(d,t){st.textContent='جارٍ التنزيل… '+d+' من '+t}).then(function(m){
        btn.disabled=false;
        st.textContent=m?fmtMeta():'تعذّر التنزيل الآن.';
        if(m)toast('اكتملت حزمة الأوفلاين — يمكنك التصفح دون اتصال.');
      }).catch(function(){btn.disabled=false;st.textContent='تعذّر التنزيل الآن.'});
    });
    p.querySelector('#mfOfflineSim').addEventListener('click',function(){
      try{if(sim())sessionStorage.removeItem('mfSim');else sessionStorage.setItem('mfSim','1')}catch(e){}
      applyOffline();refreshPanel();
      toast(sim()?'محاكاة الأوفلاين مفعّلة — جرّب فتح مقال.':'أُلغيت محاكاة الأوفلاين.');
    });
  }
  refreshPanel();p.classList.add('show');
}
function refreshPanel(){
  var p=document.getElementById('mfOfflinePanel');if(!p)return;
  p.querySelector('#mfOfflineStatus').textContent=fmtMeta();
  p.querySelector('#mfOfflineSim').textContent=sim()?'إلغاء محاكاة الأوفلاين':'محاكاة الأوفلاين للفحص';
}
function bindSecret(){
  var logo=document.querySelector('.header-logo')||document.querySelector('header a');
  if(!logo||logo._mfSecret)return;logo._mfSecret=true;
  var timer=null,fired=false;
  logo.addEventListener('pointerdown',function(ev){
    if(ev.target.closest&&ev.target.closest('#mfBack'))return;
    fired=false;
    timer=setTimeout(function(){fired=true;showPanel();if(navigator.vibrate)navigator.vibrate(30)},1400);
  });
  ['pointerup','pointerleave','pointercancel'].forEach(function(t){logo.addEventListener(t,function(){clearTimeout(timer)})});
  logo.addEventListener('click',function(ev){if(fired){ev.preventDefault();ev.stopPropagation();fired=false}},true);
  logo.addEventListener('contextmenu',function(ev){if(fired)ev.preventDefault()});
}
/* --- update when opened online --- */
function maybeUpdate(){
  var m=meta();if(!m||offline())return;
  if(Date.now()-m.updated<3600000)return;
  setTimeout(function(){if(!offline())download().catch(function(){})},5000);
}
/* --- Service Worker: register only if this origin ever serves /sw.js
       (Blogger subdomains cannot host one; Cache Storage above is the
       working store there). --- */
function tryServiceWorker(){
  if(!('serviceWorker' in navigator))return;
  fetch('/sw.js',{method:'HEAD'}).then(function(r){
    var ct=r.headers.get('content-type')||'';
    if(r.ok&&ct.indexOf('javascript')>-1)return navigator.serviceWorker.register('/sw.js');
  }).catch(function(){});
}
function init(){bindSecret();applyOffline();setTimeout(applyOffline,600);setTimeout(applyOffline,1800);maybeUpdate();tryServiceWorker()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.mfOffline={download:download,show:showPanel,meta:meta,render:renderCached};
})();
