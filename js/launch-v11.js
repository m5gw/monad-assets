/* launch-v3: maintenance transformed into a first-visit launch gate. Preview: ?launch-preview=1, end state: ?launch-preview=done. Public host auto-shows before launch to everyone, after launch once per new visitor for 20 days. */
(function(){
'use strict';
var LAUNCH=Date.parse('2026-12-19T11:02:10Z');
var WINDOW_END=LAUNCH+20*24*60*60*1000;
var KEY='monad-launch-seen-v1';
var params=new URLSearchParams(location.search);
var preview=params.get('launch-preview');
var isPublic=/(^|\.)majdonad\.space$/.test(location.hostname)||location.hostname==='xmonadx.blogspot.com';
var now=Date.now();
var seen=false;try{seen=!!localStorage.getItem(KEY);}catch(e){}
var show=false;
if(preview==='1'||preview==='done')show=true;
else if(isPublic&&now<WINDOW_END&&(now<LAUNCH||!seen))show=true;
if(!show)return;document.documentElement.classList.add('ml-gated');
function build(){
if(document.getElementById('monad-launch'))return;
var old=document.getElementById('monad-maintenance');if(old)old.remove();
var o=document.createElement('div');o.id='monad-launch';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','صفحة إطلاق فضاء موناد');
var logo='<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linejoin="miter" stroke-linecap="square" aria-hidden="true"><path d="M20 20 H80 V80 H20 V42 H58 V62 H42"/></svg>';
o.innerHTML='<div class="ml-card"><div class="ml-orbit-wrap"><svg class="ml-orbit-ring" viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="100" rx="86" ry="38" pathLength="100" transform="rotate(-18 100 100)"/></svg><span class="ml-orbit-stars" aria-hidden="true"></span><span class="ml-runner" aria-hidden="true">✦</span><div class="ml-logo" aria-hidden="true">'+logo+'</div></div><p class="ml-line"><span class="ml-quote">أنا لا أبحث عن نجمة، أنا أبحث عن مدارٍ يشبهني.</span></p><p class="ml-soon">فضاء موناد يُفتتح قريباً</p><div class="ml-count"><div class="ml-count-row" dir="ltr" aria-label="العد التنازلي للإطلاق"><div class="ml-count-unit"><span class="ml-count-num" data-u="d">00</span><span class="ml-count-name">يوم</span></div><span class="ml-sep">:</span><div class="ml-count-unit"><span class="ml-count-num" data-u="h">00</span><span class="ml-count-name">ساعة</span></div><span class="ml-sep">:</span><div class="ml-count-unit"><span class="ml-count-num" data-u="m">00</span><span class="ml-count-name">دقيقة</span></div><span class="ml-sep">:</span><div class="ml-count-unit"><span class="ml-count-num" data-u="s">00</span><span class="ml-count-name">ثانية</span></div></div></div><button class="ml-enter" type="button">ادخل الموقع</button><a class="ml-ig" href="https://www.instagram.com/majdonad" target="_blank" rel="noopener" aria-label="إنستغرام مجد"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" stroke="none"/></svg><span>@majdonad</span></a></div>';
document.body.appendChild(o);try{new MutationObserver(function(){if(!document.getElementById('monad-launch'))document.documentElement.classList.remove('ml-gated')}).observe(document.body,{childList:true})}catch(e){}
document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';
var wrap=o.querySelector('.ml-orbit-stars');var glyphs=['\u2726','\u2727','\u00b7','\u2726'];for(var i=0;i<24;i++){var a=(i/24)*Math.PI*2;var ex=Math.cos(a)*86,ey=Math.sin(a)*38;var th=-18*Math.PI/180;var rx=ex*Math.cos(th)-ey*Math.sin(th),ry=ex*Math.sin(th)+ey*Math.cos(th);var s=document.createElement('span');s.className='ml-ostar c'+(i%3);s.textContent=glyphs[i%4];s.style.setProperty('--sx',((Math.random()-0.5)*270)+'px');s.style.setProperty('--sy',((Math.random()-0.5)*200)+'px');s.style.setProperty('--ex',rx.toFixed(1)+'px');s.style.setProperty('--ey',ry.toFixed(1)+'px');s.style.transitionDelay=(i*45)+'ms';s.style.animationDelay=(i*0.13)+'s';if(wrap)wrap.appendChild(s);}for(var j=0;j<34;j++){var b=document.createElement('span');b.className='ml-bgstar';b.textContent=j%5?'\u00b7':'\u2727';b.style.left=(Math.random()*100)+'%';b.style.top=(Math.random()*100)+'%';b.style.fontSize=(7+Math.random()*8)+'px';b.style.animationDelay=(Math.random()*3)+'s';o.appendChild(b);}for(var k=0;k<46;k++){var f=document.createElement('span');f.className='ml-fall-star';f.textContent=['\u2726','\u2727','\u00b7','\u2022'][k%4];f.style.left=(Math.random()*100)+'%';f.style.fontSize=(7+Math.random()*11)+'px';f.style.color=['#FF8A70','#FF6F61','var(--ml-teal)','var(--m-ink)'][k%4];f.style.opacity=(0.35+Math.random()*0.6).toFixed(2);f.style.animationDuration=(7+Math.random()*9)+'s';f.style.animationDelay=(-Math.random()*14)+'s';o.appendChild(f);}
var quote=o.querySelector('.ml-quote');
function fitQuote(){if(!quote||!quote.parentElement)return;var max=quote.parentElement.clientWidth-28;var size=26;quote.style.fontSize=size+'px';var guard=0;while(quote.scrollWidth>max&&size>12&&guard++<80){size-=0.5;quote.style.fontSize=size+'px';}}
fitQuote();window.addEventListener('resize',fitQuote);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitQuote).catch(function(){});
var nums={};Array.prototype.forEach.call(o.querySelectorAll('.ml-count-num'),function(n){nums[n.getAttribute('data-u')]=n;});
function pad(n){return String(n).padStart(2,'0');}
var opened=false;
function openGate(){if(opened)return;opened=true;o.classList.add('ml-open');var b=o.querySelector('.ml-enter');if(!b)return;b.disabled=true;var wait=(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)?150:3600;setTimeout(function(){b.disabled=false;try{b.focus({preventScroll:true});}catch(e){b.focus();}},wait);}function tick(){var diff=preview==='done'?0:LAUNCH-Date.now();if(diff<=0){nums.d.textContent='00';nums.h.textContent='00';nums.m.textContent='00';nums.s.textContent='00';openGate();return;}var sec=Math.floor(diff/1000);nums.d.textContent=pad(Math.floor(sec/86400));nums.h.textContent=pad(Math.floor(sec%86400/3600));nums.m.textContent=pad(Math.floor(sec%3600/60));nums.s.textContent=pad(sec%60);setTimeout(tick,1000);}
tick();
o.querySelector('.ml-enter').addEventListener('click',function(){if(!opened)return;if(!preview){try{localStorage.setItem(KEY,String(Date.now()));}catch(e){}}document.documentElement.classList.remove('ml-gated');o.classList.add('ml-leaving');document.documentElement.style.overflow='';document.body.style.overflow='';setTimeout(function(){o.remove();if(preview){try{var u=new URL(location.href);u.searchParams.delete('launch-preview');history.replaceState(null,'',u.pathname+u.search+u.hash);}catch(e){}}},720);});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else build();
})();
