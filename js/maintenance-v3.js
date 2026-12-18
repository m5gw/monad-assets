/* شاشة صيانة موناد: للتفعيل غيّر false إلى true في السطر التالي ثم ارفع القالب. للإلغاء أعدها false وارفع القالب. لا تُفعّل إلا بأمر مجد. معاينة التصميم فقط دون تفعيل: أضف ?maintenance-preview=1 لنهاية أي رابط. لا روابط داخلية فيها؛ الخارجي الوحيد إنستغرام @majdonad. */
var MONAD_MAINTENANCE=false;
(function(){
 var preview=/[?&]maintenance-preview=1(&|$)/.test(location.search);
 if(!MONAD_MAINTENANCE&&!preview)return;
 var LINES=["بدأت أنظر إلى الركام كأنه علاقة حب مع سوريا…", "خرجنا بكل هذه الأفكار والكون كله أمامنا.", "المسألة دائماً في غرورنا وفي مشكلة وعينا.", "أنا شخص يعيش وسط كمية هائلة من العبث.", "حالياً أنا أستسلم لعبث الإنتروبيا الكونية،", "شعور الفراغ لا يوصف ولا يُفسَّر.", "أخذ بصري نحو السماء في لحظةٍ تأمليّة،"];
 function show(){
  if(document.getElementById('monadMaintenance'))return;
  var reduced=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  var d=document.createElement('div');d.id='monadMaintenance';d.setAttribute('role','alert');
  d.innerHTML='<div class="mm-fall" aria-hidden="true"></div><div class="mm-card">'
   +'<button type="button" class="mm-logo" aria-label="لوغو فضاء موناد"><span class="mm-halo"></span>'
   +'<svg viewBox="0 0 1080 1080" aria-hidden="true" focusable="false"><path d="M 870 210 L 210 210 L 210 870 L 721.5 870 L 721.5 391.5 L 391.5 391.5 L 391.5 688.5 L 556.5 688.5" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="56.1"/><circle cx="556.5" cy="540" fill="currentColor" r="52.8"/></svg></button>'
   +'<h1>الكون يلتقط أنفاسه 🌙</h1><p>فضاء موناد في صيانة مؤقتة الآن، ونعود إليك قريباً.</p>'
   +'<div class="mm-line" aria-live="off"><span class="mm-q" aria-hidden="true">«</span><span class="mm-quote"></span><span class="mm-q" aria-hidden="true">»</span></div>'
   +'<a class="mm-ig" href="https://www.instagram.com/majdonad/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.15" fill="currentColor" stroke="none"/></svg><span dir="ltr">@majdonad</span></a>'
   +'<div class="mm-wave" aria-hidden="true"><svg viewBox="0 0 96 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M2 7 Q10 1 18 7 T34 7 T50 7 T66 7 T82 7 T94 7"/></svg></div></div>';
  document.body.appendChild(d);
  document.documentElement.style.overflow='hidden';
  var fall=d.querySelector('.mm-fall'),card=d.querySelector('.mm-card'),logo=d.querySelector('.mm-logo'),lineEl=d.querySelector('.mm-line'),quoteEl=d.querySelector('.mm-quote');
  /* 3: نجوم متساقطة خفيفة خلف الشاشة */
  for(var i=0;i<26;i++){var st=document.createElement('i');st.textContent='✦';st.style.left=(Math.random()*100)+'%';st.style.fontSize=(5+Math.random()*6)+'px';st.style.animationDuration=(11+Math.random()*10)+'s';st.style.animationDelay=(-Math.random()*18)+'s';st.style.setProperty('--o',(0.22+Math.random()*0.4).toFixed(2));fall.appendChild(st);}
  /* 7: سطر من نصوص مجد يتغير كل 6 ثوانٍ */
  var li=Math.floor(Math.random()*LINES.length);quoteEl.textContent=LINES[li];
  if(!reduced)setInterval(function(){lineEl.classList.add('fade');setTimeout(function(){li=(li+1)%LINES.length;quoteEl.textContent=LINES[li];lineEl.classList.remove('fade');},900);},6000);
  /* 5: ميلان الهاتف يحرّك النجوم واللوغو بعمق (وفأرة سطح المكتب بديلاً) */
  var tx=0,ty=0,cx=0,cy=0;
  function onTilt(e){if(e.gamma==null&&e.beta==null)return;tx=Math.max(-1,Math.min(1,(e.gamma||0)/28));ty=Math.max(-1,Math.min(1,((e.beta||45)-45)/28));}
  function listenTilt(){window.addEventListener('deviceorientation',onTilt);}
  if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission!=='function')listenTilt();
  d.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){tx=(e.clientX/window.innerWidth-.5)*2;ty=(e.clientY/window.innerHeight-.5)*2;}});
  if(!reduced)(function loop(){cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;fall.style.transform='translate('+(-cx*16)+'px,'+(-cy*12)+'px)';card.style.transform='translate('+(cx*7)+'px,'+(cy*6)+'px)';logo.style.transform='translate('+(cx*10)+'px,'+(cy*8)+'px)';requestAnimationFrame(loop);})();
  /* 4: اللوغو ينبض بهالة مرجانية عند لمسه وتنفجر نجوم صغيرة */
  logo.addEventListener('click',function(){
   if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'){DeviceOrientationEvent.requestPermission().then(function(r){if(r==='granted')listenTilt();}).catch(function(){});}
   logo.classList.remove('pulse');void logo.offsetWidth;logo.classList.add('pulse');
   if(reduced)return;
   for(var k=0;k<16;k++){var b=document.createElement('i');b.className='mm-burst';b.textContent='✦';b.style.fontSize=(7+Math.random()*8)+'px';logo.appendChild(b);
    var a=Math.random()*Math.PI*2,dist=52+Math.random()*58;
    b.animate([{transform:'translate(-50%,-50%) scale(.6)',opacity:1},{transform:'translate(calc(-50% + '+(Math.cos(a)*dist).toFixed(0)+'px),calc(-50% + '+(Math.sin(a)*dist).toFixed(0)+'px)) scale(1.4) rotate(140deg)',opacity:0}],{duration:950,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=(function(el){return function(){el.remove();};})(b);}
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show();
})();

/* maintenance-v2: one-line auto-fit quote + 24h trial countdown ending 2026-12-19T11:02:10Z. Real launch time is set later by Majd's decision. */
(function(){
'use strict';
var END=1797678130000;
var done=false;
function fit(line){if(!line||!line.clientWidth)return;var base=parseFloat(line.getAttribute('data-mm-base')||'0');if(!base){base=parseFloat(getComputedStyle(line).fontSize)||12.375;line.setAttribute('data-mm-base',base);}var size=base;line.style.fontSize=size+'px';var guard=0;function w(){var r=document.createRange();r.selectNodeContents(line);return r.getBoundingClientRect().width;}while(size>7&&w()>line.clientWidth-2&&guard++<60){size-=0.25;line.style.fontSize=size+'px';}}
function pad(n){return (n<10?'0':'')+n;}
function init(){if(done)return true;var root=document.getElementById('monadMaintenance');if(!root)return false;var line=root.querySelector('.mm-line');var quote=root.querySelector('.mm-quote');if(!line||!quote)return false;done=true;var box=document.createElement('div');box.className='mm-count';box.setAttribute('role','timer');box.setAttribute('data-countdown-end',new Date(END).toISOString());box.innerHTML='<div class="mm-count-label">عدّ تجريبي — العودة خلال</div><div class="mm-count-row" dir="ltr">'+['يوم','ساعة','دقيقة','ثانية'].map(function(n){return '<div class="mm-count-unit"><div class="mm-count-num">00</div><div class="mm-count-name">'+n+'</div></div>';}).join('')+'</div>';line.parentNode.insertBefore(box,line.nextSibling);var nums=box.querySelectorAll('.mm-count-num');var label=box.querySelector('.mm-count-label');function tick(){var diff=Math.max(0,END-Date.now());var s=Math.floor(diff/1000);var vals=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];for(var i=0;i<4;i++)nums[i].textContent=pad(vals[i]);if(diff<=0)label.textContent='انتهى العدّ التجريبي';}tick();setInterval(tick,500);fit(line);if(window.requestAnimationFrame)requestAnimationFrame(function(){fit(line);});if(window.MutationObserver)new MutationObserver(function(){fit(line);if(window.requestAnimationFrame)requestAnimationFrame(function(){fit(line);});}).observe(quote,{childList:true,characterData:true,subtree:true});window.addEventListener('resize',function(){fit(line);});window.addEventListener('orientationchange',function(){setTimeout(function(){fit(line);},60);});if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){fit(line);});return true;}
if(!init()){var tries=0;var iv=setInterval(function(){if(init()||++tries>40)clearInterval(iv);},150);document.addEventListener('DOMContentLoaded',init);}
})();
