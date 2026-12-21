// Acordeones con animación suave (detalles de la libreta, preguntas y cada pregunta)
(function(){
  var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setup(d){
    var s=d.querySelector(':scope>summary'),r=d.querySelector(':scope>.resp'),an=null;
    if(!s||!r)return;
    if(d.open)d.classList.add('is-open');
    function done(){r.style.height='';r.style.overflow='';an=null}
    function open(){
      if(an)an.cancel();
      d.open=true;d.classList.add('is-open');
      var from=an?r.offsetHeight:0,h=r.scrollHeight;
      if(rm)return;
      r.style.overflow='hidden';
      an=r.animate([{height:from+'px',opacity:0},{height:h+'px',opacity:1}],{duration:560,easing:'cubic-bezier(.2,.85,.25,1)'});
      an.onfinish=done;an.oncancel=done}
    function close(){
      var h=r.offsetHeight;if(an)an.cancel();
      d.classList.remove('is-open');
      if(rm){d.open=false;return}
      r.style.overflow='hidden';
      an=r.animate([{height:h+'px',opacity:1},{height:'0px',opacity:0}],{duration:380,easing:'cubic-bezier(.45,0,.2,1)'});
      an.onfinish=function(){d.open=false;done()};an.oncancel=done}
    s.addEventListener('click',function(e){e.preventDefault();d.classList.contains('is-open')?close():open()});
    d._open=function(){if(!d.classList.contains('is-open'))open()};
  }
  var all=document.querySelectorAll('.sl-info details');
  for(var i=0;i<all.length;i++)setup(all[i]);
  function hash(){
    var id=(location.hash||'').slice(1),el=id&&document.getElementById(id);
    if(el&&el._open){el._open();setTimeout(function(){el.scrollIntoView({behavior:rm?'auto':'smooth',block:'start'})},60)}}
  addEventListener('hashchange',hash);hash();
  document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('a[href$="#preguntas"],a[href$="#detalles-libreta"]');if(a)setTimeout(hash,0)});
})();
