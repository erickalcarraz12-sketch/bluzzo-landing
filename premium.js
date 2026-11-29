/* Bluzzo · mejoras de checkout (no toca la lógica del carrito) */
(function(){
  var d=document;
  function $(s,r){return (r||d).querySelector(s)}
  var rules={
    nombre:function(v){return v.trim().length>=3?'':'Escribe tu nombre completo.'},
    celular:function(v){return v.replace(/\D/g,'').length>=9?'':'Celular de 9 dígitos.'},
    email:function(v){return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)?'':'Escribe un correo válido para tu comprobante.'},
    direccion:function(v){return v.trim().length>=5?'':'Escribe tu dirección de entrega.'}
  };
  function check(i,show){
    var r=rules[i.name];if(!r)return true;
    var e=r(i.value),lab=i.closest('label'),fe=lab&&lab.querySelector('.fe');
    if(show){
      i.classList.toggle('bad',!!e);i.classList.toggle('good',!e&&i.value!=='');
      if(lab){if(!fe){fe=d.createElement('div');fe.className='fe';fe.setAttribute('role','alert');lab.appendChild(fe)}fe.textContent=e}
      i.setAttribute('aria-invalid',e?'true':'false');
    }
    return !e;
  }
  function stepper(){
    var drw=$('.drw'),hd=drw&&drw.querySelector('header');if(!hd)return;
    var st=$('.stepper',drw);
    if(!st){st=d.createElement('div');st.className='stepper';st.setAttribute('aria-label','Progreso del pedido');
      st.innerHTML='<span class="s" data-s="1"><i>1</i>Pedido</span><span class="ln2"></span><span class="s" data-s="2"><i>2</i>Datos</span><span class="ln2"></span><span class="s" data-s="3"><i>3</i>Pago</span>';
      hd.after(st)}
    var has=!!$('#cartForm'),ok=false;
    if(has){ok=Object.keys(rules).every(function(n){var i=$('#cartForm [name="'+n+'"]');return i&&rules[n](i.value)===''})}
    var cur=!has?1:(ok?3:2);
    st.querySelectorAll('.s').forEach(function(s){var n=+s.dataset.s;s.classList.toggle('ok',n<cur);s.classList.toggle('on',n===cur);
      if(n===cur)s.setAttribute('aria-current','step');else s.removeAttribute('aria-current')});
  }
  d.addEventListener('focusout',function(e){var i=e.target;if(i.closest&&i.closest('#cartForm')&&rules[i.name])check(i,true)});
  d.addEventListener('input',function(e){var i=e.target;if(i.closest&&i.closest('#cartForm')){var m=$('.drw .msg');if(m&&!m.classList.contains('ok'))m.textContent='';if(rules[i.name]&&i.classList.contains('bad'))check(i,true);stepper()}});
  d.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('#cartPay')){var all=true;d.querySelectorAll('#cartForm [name]').forEach(function(i){if(rules[i.name]&&!check(i,true))all=false;});}},true);
  var body=$('#cartBody');
  function init(){body=$('#cartBody');if(body)new MutationObserver(stepper).observe(body,{childList:true});stepper()}
  if(d.readyState!=='loading')init();else d.addEventListener('DOMContentLoaded',init);
  setTimeout(init,600);
})();
