// Animación de entrada. Hoy solo se ve con ?intro=1..5 (para probar). Para activar una por defecto: DEFAULT = n
(function(){
  var DEFAULT=0,q=new URLSearchParams(location.search),p=parseInt(q.get('intro'),10),forced=p>=1&&p<=5,v=forced?p:DEFAULT;
  if(!v)return;
  try{if(!forced&&sessionStorage.getItem('bzi'))return;sessionStorage.setItem('bzi','1')}catch(e){}
  if(!forced&&window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  var root=document.documentElement,LG='<img class="lg" src="/img/logo-blanco.png" alt="Bluzzo">';
  if(v===5){root.classList.add('bzi5');
    var go=function(){var h=document.querySelector('.sl-hero2 h1');if(!h)return;var i=0,out='';
      h.innerHTML=h.innerHTML.split(/<br\s*\/?>/i).map(function(l){return l.split(' ').map(function(w){return '<span class="w">'+w.split('').map(function(c){return '<span class="c" style="--i:'+(i++)+'">'+c+'</span>'}).join('')+'</span>'}).join(' ')}).join('<br>');
      h.classList.add('go');setTimeout(function(){root.classList.remove('bzi5')},3800)};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();return}
  var el=document.createElement('div');el.id='bzi';el.className='v'+v;el.setAttribute('aria-hidden','true');
  var H={1:LG+'<div class="sl">Tu idea sobre el blu</div>',
    2:'<div class="cv">'+LG+'<div class="sl">Tu idea sobre el blu</div><i class="band"></i></div><div class="shade"></div>',
    3:'<svg viewBox="0 0 240 250" aria-hidden="true"><g><path class="st" pathLength="1" style="animation-delay:.2s" d="M70 40h100a4 4 0 0 1 4 4v170a4 4 0 0 1-4 4H70a4 4 0 0 1-4-4V44a4 4 0 0 1 4-4z"/><path class="st" pathLength="1" style="animation-delay:.9s" d="M148 40v178"/><path class="st" pathLength="1" style="animation-delay:1.15s" d="M66 22h108M66 17v10M174 17v10"/><path class="st" pathLength="1" style="animation-delay:1.35s" d="M42 40v178M37 40h10M37 218h10"/><circle class="st" pathLength="1" style="animation-delay:1.6s" cx="118" cy="130" r="22"/></g><text class="tx" style="animation-delay:1.8s" x="120" y="13" text-anchor="middle">14,8 cm</text><text class="tx" style="animation-delay:1.9s" x="30" y="132" text-anchor="middle" transform="rotate(-90 30 132)">21 cm</text></svg>'+LG,
    4:LG};
  el.innerHTML=H[v];
  var T={1:3000,2:2500,3:3300,4:2400}[v],done=false;
  function end(){if(done)return;done=true;el.classList.add('out');root.classList.remove('bzi-lock');setTimeout(function(){el.remove()},650)}
  root.classList.add('bzi-lock');root.appendChild(el);
  el.addEventListener('click',end);setTimeout(end,T);setTimeout(end,6000);
})();
