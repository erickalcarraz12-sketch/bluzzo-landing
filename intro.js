// Animación de entrada. Hoy solo se ve con ?intro=1 o ?intro=2 (para probar). Para activar una por defecto: DEFAULT = n
(function(){
  var DEFAULT=0,q=new URLSearchParams(location.search),p=parseInt(q.get('intro'),10),forced=p===1||p===2,v=forced?p:DEFAULT;
  if(!v)return;
  try{if(!forced&&sessionStorage.getItem('bzi'))return;sessionStorage.setItem('bzi','1')}catch(e){}
  if(!forced&&window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var root=document.documentElement,LG='<img class="lg" src="/img/logo-blanco.png" alt="Bluzzo" decoding="async">';
  var SL='Tu idea sobre el blu',CH=SL.split('').map(function(c,i){return '<span class="ch" style="--i:'+i+'">'+c+'</span>'}).join('');
  var el=document.createElement('div');el.id='bzi';el.className='v'+v;el.setAttribute('aria-hidden','true');
  var done=false;
  function unlock(){root.classList.remove('bzi-lock')}
  if(v===1){
    el.innerHTML=LG+'<div class="sl">'+CH+'<svg class="ul" viewBox="0 0 200 14" preserveAspectRatio="none"><path pathLength="1" d="M2 9C45 3 100 13 198 4"/></svg></div>';
    var end1=function(){if(done)return;done=true;el.classList.add('out');unlock();setTimeout(function(){el.remove()},750)};
    root.classList.add('bzi-lock');root.appendChild(el);
    el.addEventListener('click',end1);setTimeout(end1,4300);setTimeout(end1,7500);return;
  }
  // ---- versión 2 ----
  root.classList.add('bzi2');
  el.innerHTML='<div class="lw">'+LG+'</div><div class="sl">'+CH+'<i class="pen"></i><svg class="ul" viewBox="0 0 200 14" preserveAspectRatio="none"><path pathLength="1" d="M198 4C100 13 45 3 2 9"/></svg></div>';
  root.classList.add('bzi-lock');root.appendChild(el);
  function navLogo(){
    var c=document.querySelectorAll('img[src*="logo-blanco"],img[src*="logo-azul"]');
    for(var i=0;i<c.length;i++){var m=c[i];if(el.contains(m))continue;
      var r=m.getBoundingClientRect(),s=getComputedStyle(m);
      if(r.width>20&&r.top>=-5&&r.top<140&&s.display!=='none'&&s.visibility!=='hidden'&&parseFloat(s.opacity)>.5)return /blanco/.test(m.getAttribute('src'))?r:null}
    return null}
  function finish(){setTimeout(function(){el.remove();root.classList.remove('bzi2','bzi-in')},400)}
  function fly(){
    if(done)return;done=true;unlock();
    var lw=el.querySelector('.lw'),L=lw.querySelector('img').getBoundingClientRect(),R=navLogo();
    lw.style.cssText='position:fixed;margin:0;left:'+L.left+'px;top:'+L.top+'px;width:'+L.width+'px;height:'+L.height+'px';
    lw.getBoundingClientRect();
    el.classList.add('fly');
    root.classList.add('bzi-in');
    if(R&&L.width){
      var im=lw.querySelector('img'),tx=0,ty=0,sc=R.width/L.width,rc,i;
      lw.style.transition='none';
      for(i=0;i<4;i++){
        lw.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')';
        rc=im.getBoundingClientRect();
        sc*=R.width/rc.width;
        tx+=(R.left+R.width/2)-(rc.left+rc.width/2);ty+=(R.top+R.height/2)-(rc.top+rc.height/2);
      }
      var fin='translate('+tx+'px,'+ty+'px) scale('+sc+')';
      lw.style.transform='none';lw.getBoundingClientRect();
      lw.style.transition='';
      lw.style.transform=fin;
      setTimeout(finish,1250);
    }else{el.classList.add('fade');setTimeout(finish,700)}
  }
  var started=false;
  function go(){if(started)return;started=true;el.classList.add('go');setTimeout(fly,3300)}
  var img=el.querySelector('.lg');
  if(img.complete)go();else{img.addEventListener('load',go);img.addEventListener('error',go);setTimeout(go,1500)}
  el.addEventListener('click',fly);
  setTimeout(fly,8000);
})();
