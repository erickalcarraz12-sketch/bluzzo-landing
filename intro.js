// Animación de entrada. Hoy solo se ve con ?intro=1 o ?intro=3 (para probar). Para activar una por defecto: DEFAULT = n
(function(){
  var DEFAULT=0,q=new URLSearchParams(location.search),p=parseInt(q.get('intro'),10),forced=p===1||p===3,v=forced?p:DEFAULT;
  if(!v)return;
  try{if(!forced&&sessionStorage.getItem('bzi'))return;sessionStorage.setItem('bzi','1')}catch(e){}
  if(!forced&&window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var root=document.documentElement,LG='<img class="lg" src="/img/logo-blanco.png" alt="Bluzzo">';
  var el=document.createElement('div');el.id='bzi';el.className='v'+v;el.setAttribute('aria-hidden','true');
  var SL='Tu idea sobre el blu',CH=SL.split('').map(function(c,i){return '<span class="ch" style="--i:'+i+'">'+c+'</span>'}).join('');
  function P(d,t,x){return '<path class="st '+(x||'')+'" pathLength="1" style="animation-delay:'+t+'s" d="'+d+'"/>'}
  var H={1:LG+'<div class="sl">'+CH+'<svg class="ul" viewBox="0 0 200 14" preserveAspectRatio="none"><path pathLength="1" d="M2 9C45 3 100 13 198 4"/></svg></div>',
    3:'<svg viewBox="0 0 260 260" aria-hidden="true">'
      +'<rect class="fl" x="60" y="44" width="120" height="176" rx="5"/>'
      +P('M65 44h110a5 5 0 0 1 5 5v166a5 5 0 0 1-5 5H65a5 5 0 0 1-5-5V49a5 5 0 0 1 5-5z',.15,'th')
      +P('M74 44v176',.75)+P('M80 44v176',.85)
      +P('M158 44v176M164 44v176',1.0)
      +P('M60 66h8M60 86h8M60 106h8M60 126h8M60 146h8M60 166h8M60 186h8M60 206h8',1.2)
      +P('M200 70a4 4 0 0 1 8 0v118l-4 12-4-12z',1.35,'th')+P('M200 84h8',1.7)
      +P('M60 28h120M60 23v10M180 23v10',1.5,'dm')
      +P('M38 44v176M33 44h10M33 220h10',1.65,'dm')
      +'<text class="tx" style="animation-delay:1.9s" x="120" y="17" text-anchor="middle">14,8 cm</text>'
      +'<text class="tx" style="animation-delay:2s" x="24" y="132" text-anchor="middle" transform="rotate(-90 24 132)">21 cm</text>'
      +'<image class="lgi" href="/img/logo-blanco.png" x="89" y="123.3" width="62" height="17.4" preserveAspectRatio="xMidYMid meet"/>'
      +'</svg>',};
  el.innerHTML=H[v];
  var T={1:4300,3:4000}[v],done=false;
  function end(){if(done)return;done=true;el.classList.add('out');root.classList.remove('bzi-lock');setTimeout(function(){el.remove()},650)}
  root.classList.add('bzi-lock');root.appendChild(el);
  el.addEventListener('click',end);setTimeout(end,T);setTimeout(end,7500);
})();
