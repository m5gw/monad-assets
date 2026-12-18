/* Monad save-top v1: move 'احفظ لقراءة لاحقة' up beside the galaxy name,
   before the article title, so it never overlaps the first line. */
(function(){
'use strict';
function move(){
  var btn=null;
  document.querySelectorAll('article button, main button').forEach(function(b){
    var t=(b.textContent||'').trim();
    if(!btn&&(/احفظ لقراءة لاحقة/.test(t)||/^محفوظ/.test(t)))btn=b;
  });
  if(!btn||btn.classList.contains('mf-save-top'))return !!btn;
  var article=btn.closest('article')||document.querySelector('article');
  if(!article)return false;
  var nav=article.querySelector('nav');
  btn.classList.add('mf-save-top');
  if(nav){nav.classList.add('mf-article-topbar');nav.appendChild(btn)}
  else{var h=article.querySelector('h1');if(h)h.parentNode.insertBefore(btn,h);else return false}
  return true;
}
function init(){
  if(move())return;
  var tries=0;
  var iv=setInterval(function(){tries++;if(move()||tries>20)clearInterval(iv)},400);
  if(window.MutationObserver){
    var mo=new MutationObserver(function(){if(move())mo.disconnect()});
    mo.observe(document.body,{childList:true,subtree:true});
    setTimeout(function(){mo.disconnect()},10000);
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
