(function(){
  var CFG={producto:'Bluzzo Blueprint Notebook A5',precio:109,precioPar:218,precioPack5:0,precioNormal:109,maxPorPedido:5,
    envio:{agencia:{nombre:'Recojo en agencia Shalom',costo:15},domicilio:{nombre:'Envío a domicilio',costo:30}},
    whatsapp:'51926410751',culqiPublicKey:'',comision:{pct:4.2,fijo:0.3,igv:18}};
  var PAGE=document.body.classList.contains('pago');var KEY='bluzzo_cart_v1',qty=0,zona='agencia',busy=false,cod=null,dist='',resetCity=false;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||'{}');qty=Math.max(0,Math.min(CFG.maxPorPedido,parseInt(d.qty,10)||0));if(CFG.envio[d.zona])zona=d.zona;dist=typeof d.dist==='string'?d.dist:''}catch(e){}}
  function ck(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
  try{var qc=new URLSearchParams(location.search).get('cupon');if(qc)localStorage.setItem('bz_cupon',qc.toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,30))}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify({qty:qty,zona:zona,dist:dist}))}catch(e){}}
  function money(n){return 'S/ '+(n%1?n.toFixed(2):n)}
  var picker=1;
  function sub(q){return q*CFG.precio}
  function ahorro(q){return CFG.precio*q-sub(q)}
  function fillStatic(){
    $$('[data-price]').forEach(function(e){e.textContent=money(CFG.precio)});
    $$('[data-normal]').forEach(function(e){if(CFG.precioNormal&&CFG.precioNormal>CFG.precio){e.textContent=money(CFG.precioNormal);e.hidden=false}else{e.hidden=true;var pn=e.closest('.pnormal');if(pn)pn.hidden=true}});
    if(CFG.drop>1&&!/historia/.test(location.pathname)&&!window.__dn){window.__dn=1;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,L=[];while(n=w.nextNode()){if(/primer drop/i.test(n.nodeValue)&&!/SCRIPT|STYLE/.test(n.parentNode.nodeName))L.push(n)}L.forEach(function(n){n.nodeValue=n.nodeValue.replace(/Primer drop/g,'Drop '+CFG.drop).replace(/primer drop/g,'drop '+CFG.drop)})}
    $$('[data-par]').forEach(function(e){e.textContent=money(CFG.precioPar)});
    var p5=CFG.precioPack5||0;$$('[data-pack5]').forEach(function(e){e.textContent=money(p5)});$$('[data-ahorro5]').forEach(function(e){e.textContent=money(5*CFG.precio-p5)});$$('.pack5').forEach(function(e){e.hidden=!(p5>0&&p5<5*CFG.precio)});
    $$('[data-ahorro]').forEach(function(e){e.textContent=money(2*CFG.precio-CFG.precioPar)});
    $$('script[type="application/ld+json"]').forEach(function(s){try{var j=JSON.parse(s.textContent);if(j['@type']==='Product'&&j.offers){j.offers.price=String(CFG.precio);s.textContent=JSON.stringify(j)}}catch(e){}});
    
  }
  function payTxt(){return PAGE?'Pagar '+money(total()):'Proceder al pago'}
  function distMap(){return (CFG.envio.lima&&CFG.envio.lima.distritos)||{}}
  function shipKnown(){return zona!=='lima'||(!!dist&&distMap()[dist]!=null)}
  function shipCost(){if(zona==='lima'){var m=distMap();return dist&&m[dist]!=null?m[dist]:0}return CFG.envio[zona].costo}
  function limaDesde(){var v=Object.keys(distMap()).map(function(k){return distMap()[k]});return v.length?Math.min.apply(null,v):0}
  function disc(){if(!cod)return 0;var st=sub(qty),d=cod.tipo==='porcentaje'?st*cod.valor/100:cod.valor;return Math.min(Math.round(d*100)/100,st)}
  function base(){return Math.round((sub(qty)-disc()+shipCost())*100)/100}
  function fee(){var c=CFG.comision;if(!c||!(c.pct>0))return 0;var k=1+(c.igv||0)/100,r=c.pct/100*k,f=(c.fijo||0)*k;return Math.ceil(((base()+f)/(1-r)-base())*100-1e-9)/100}
  function total(){return Math.round((base()+fee())*100)/100}
  function render(){
    var cb=$('.cartbtn');if(cb){cb.classList.toggle('has',qty>0);$('.cnt',cb).textContent=qty}
    var pk=$('#packs');if(pk){
      var ops=[1,2];if(CFG.precioPack5>0&&CFG.precioPack5<5*CFG.precio)ops.push(5);ops=ops.filter(function(n){return n<=CFG.maxPorPedido});if(ops.indexOf(picker)<0)picker=1;
      pk.innerHTML=ops.map(function(n){var s=sub(n),a=ahorro(n),on=n===picker;
        return '<button type="button" role="radio" aria-checked="'+on+'" class="pk'+(on?' on':'')+'" data-pack="'+n+'">'+(n===ops[ops.length-1]&&n>=5?'<em class="pkb">MAYOR AHORRO</em>':'')+'<i class="pkr"></i><span class="pkn">'+n+' unidad'+(n>1?'es':'')+'</span>'+(a>0?'<span class="pks">Ahorras '+money(a)+'</span>':'')+'<span class="pkp"><b>'+money(s)+'</b>'+(a>0?'<s>'+money(CFG.precio*n)+'</s>':'<small>Precio unitario</small>')+'</span></button>'}).join('');
      var bb=$('#packBtn');if(bb)bb.textContent='Agregar '+picker+' unidad'+(picker>1?'es':'')+' al carrito · '+money(sub(picker))}
    var body=$('#cartBody'),foot=$('#cartFoot');if(!body)return;
    if(!qty){body.innerHTML='<div class="empty"><div class="disp" style="font-size:28px;color:#0826AA;font-weight:700">Tu carrito está vacío</div><p>Agrega tu Bluzzo y recibe un bolígrafo blanco de regalo.</p><a href="'+(PAGE?'/':'')+'#producto" class="btn" style="background:#0826AA;color:#fff" data-cart-close>Ver el notebook</a></div>';foot.style.display='none';var pp0=$('.pg-pay');if(pp0)pp0.style.display='none';return}
    foot.style.display='flex';var pp1=$('.pg-pay');if(pp1)pp1.style.display='';
    var z='<div class="zs">';Object.keys(CFG.envio).forEach(function(k){var e=CFG.envio[k];z+='<label class="zn'+(k===zona?' on':'')+'"><input type="radio" name="zona" value="'+k+'"'+(k===zona?' checked':'')+'><b>'+(k==='agencia'?'Recojo en agencia Shalom':'A domicilio')+'</b><small>'+money(e.costo)+(k==='agencia'?' · Lima y provincias':' · a tu puerta')+'</small></label>'});z+='</div>';
    if(zona==='agencia')z+='<p class="zn-note">Recoges tu pedido en la agencia de Shalom que elijas, en Lima o provincias. Escribe abajo la ciudad y la agencia.</p>';
    var keep={},kb=$('#cartForm [name="boletin"]');kb=kb&&kb.checked;$$('#cartForm [name]').forEach(function(i){if(i.type!=='radio'&&i.type!=='checkbox')keep[i.name]=i.value});if(resetCity){delete keep.ciudad;resetCity=false}
    var lines=
      '<div class="ln"><div class="th"></div><div class="in"><b>'+CFG.producto+'</b><small>Tapa dura azul · hojas lisas azul real'+(ahorro(qty)>0?'</small><small style="color:#0826AA;font-weight:600">'+(qty>=5&&CFG.precioPack5>0?'Pack de 5 por '+money(CFG.precioPack5):'Promo 2 por '+money(CFG.precioPar))+' · ahorras '+money(ahorro(qty)):'')+'</small><div style="margin-top:8px;display:flex;width:max-content" class="stp"><button type="button" data-q="-1" aria-label="Menos">−</button><span>'+qty+'</span><button type="button" data-q="1" aria-label="Más"'+(qty>=CFG.maxPorPedido?' disabled':'')+'>+</button></div><button class="lnr" type="button" data-q="-99">Quitar</button></div><div class="pr">'+money(sub(qty))+'</div></div>'+
      '<div class="ln" style="background:#EEF2FF;border-color:#EEF2FF"><div class="in"><b>Bolígrafo de gel blanco × '+qty+'</b><small>De regalo con tu notebook</small></div><div class="pr" style="color:#0826AA">Gratis</div></div>';
    if(!PAGE){body.innerHTML=lines}
    else{
      var sl=$('#sumLines');if(sl)sl.innerHTML=lines;
      body.innerHTML=
      '<form id="cartForm" novalidate>'+
      '<fieldset><legend>Contacto</legend>'+
      '<label class="f"><input type="email" name="email" autocomplete="email" inputmode="email" required placeholder=" "><span>Correo</span></label>'+
      '<label class="chk"><input type="checkbox" name="boletin"><span>Quiero recibir novedades y nuevos drops por correo.</span></label>'+
      '<small class="rec">Si no terminas tu compra, te escribiremos un solo recordatorio.</small></fieldset>'+
      '<fieldset><legend>Entrega</legend>'+z+
      '<label class="f"><input type="text" name="nombre" autocomplete="name" required placeholder=" "><span>Nombre completo</span></label>'+
      '<label class="f"><input type="tel" name="celular" autocomplete="tel" inputmode="tel" required placeholder=" "><span>Celular</span></label>'+
      '<label class="f"><input type="text" name="direccion" autocomplete="street-address" required placeholder=" "><span>'+(zona==='agencia'?'Agencia Shalom donde recogerás':'Dirección de entrega')+'</span>'+(zona==='agencia'?'<a class="ver-ag" href="https://shalom.com.pe/agencias" target="_blank" rel="noopener">Ver mi agencia más cercana</a>':'')+'</label>'+
      (zona==='lima'?'<label class="f"><select name="ciudad" required autocomplete="address-level2"><option value=""></option>'+Object.keys(distMap()).map(function(n){return '<option value="'+n+'"'+(n===dist?' selected':'')+'>'+n+(distMap()[n]>0?' · '+money(distMap()[n]):'')+'</option>'}).join('')+'</select><span>Distrito</span></label>':'<label class="f"><input type="text" name="ciudad" autocomplete="address-level2" placeholder=" "><span>'+(zona==='agencia'?'Ciudad y departamento':'Distrito y ciudad')+'</span></label>')+
      '<details class="nota"><summary>Agregar una nota</summary><textarea name="notas" rows="2" placeholder="Referencia, horario, algo que debamos saber"></textarea></details></fieldset>'+
      '<fieldset class="pg-pf"><legend>Pago</legend><p class="pg-pn">Pagas con tarjeta o Yape en una ventana segura de Culqi. Aquí no guardamos los datos de tu tarjeta.</p></fieldset></form>';
    }
    Object.keys(keep).forEach(function(n){var i=$('#cartForm [name="'+n+'"]');if(i)i.value=keep[n]});var nb=$('#cartForm [name="boletin"]');if(nb)nb.checked=!!kb;
    $('#tSub').textContent=money(sub(qty));$('#tEnv').textContent=!shipKnown()?'Según tu distrito':(shipCost()>0?money(shipCost()):'Gratis');var cr=$('#tComRow');if(cr){cr.style.display=fee()>0?'flex':'none';$('#tCom').textContent=money(fee())}$('#tTot').textContent=money(total());
    var dr=$('#tDescRow');if(dr){dr.style.display=cod?'flex':'none';if(cod){$('#tDescL').textContent='Cupón '+cod.codigo;$('#tDesc').textContent='− '+money(disc())}}
    var ok=$('#cpnOk'),lk=$('#cpnOpen');if(ok&&lk){ok.hidden=!cod;if(cod){$('#cpnCode').textContent=cod.codigo+' aplicado';$('#cpnForm').hidden=true;$('#codeMsg').textContent=''}lk.hidden=!!cod||!$('#cpnForm').hidden}
    var ci=$('#codeIn');if(ci&&cod){ci.value=cod.codigo}
    var pb=$('#cartPay');if(pb&&!busy)pb.textContent=payTxt();
  }
  function setQty(n){qty=Math.max(0,Math.min(CFG.maxPorPedido,n));save();render()}
  function applyCode(){var i=$('#codeIn'),m=$('#codeMsg'),v=(i.value||'').trim();if(!v){cod=null;render();m.textContent='';return}
    m.textContent='Validando…';m.className='cm';
    fetch('/api/codigo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({codigo:v,qty:qty})}).then(function(r){return r.json()}).then(function(d){
      if(d&&d.ok&&d.codigo){cod={codigo:d.codigo,tipo:d.tipo,valor:d.valor};m.textContent='';m.className='cm'}else{cod=null;m.textContent=(d&&d.mensaje)||'Ese código no es válido.';m.className='cm'}render()}).catch(function(){m.textContent='No pudimos validar el código.';m.className='cm'})}
  function autoCoupon(){try{var sc=localStorage.getItem('bz_cupon');var ci=$('#codeIn');if(sc&&!cod&&qty&&ci){ci.value=sc;applyCode()}}catch(e){}}
  function open(){document.body.classList.add('cart-open');render();autoCoupon()}
  function close(){document.body.classList.remove('cart-open')}
  function msg(t,ok){var m=$('#cartMsg');m.textContent=t||'';m.className='msg'+(ok?' ok':'')}
  function data(){var f={};$$('#cartForm [name]').forEach(function(i){if(i.type==='checkbox')f[i.name]=i.checked?'1':'';else if(i.type!=='radio')f[i.name]=i.value.trim()});return f}
  function valid(f){if(!f.nombre)return 'Escribe tu nombre.';if((f.celular||'').replace(/\D/g,'').length<9)return 'Escribe un celular válido (9 dígitos).';if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email||''))return 'Escribe un correo válido para tu comprobante.';if(!f.direccion)return 'Escribe tu dirección de entrega.';if(zona==='lima'&&!shipKnown())return 'Elige tu distrito para calcular el envío.';if(!f.ciudad)return zona==='agencia'?'Escribe la ciudad y departamento donde recogerás.':'Escribe tu distrito y ciudad.';return ''}
  function waText(f){var t=CFG.envio[zona],tot=total();
    return 'Hola, quiero separar mi Bluzzo.\n\n• '+qty+' × '+CFG.producto+' (bolígrafo blanco de regalo)\n• Envío '+(shipCost()>0?money(shipCost()):'gratis')+': '+t.nombre+'\n• '+(cod?'Código '+cod.codigo+' (− '+money(disc())+')\n• ':'')+(fee()>0?'Cargo por pago en línea: '+money(fee())+'\n• ':'')+'Total: '+money(tot)+'\n\nNombre: '+(f.nombre||'')+'\nCelular: '+(f.celular||'')+'\nDirección: '+(f.direccion||'')+(f.ciudad?', '+f.ciudad:'')+(f.notas?'\nNotas: '+f.notas:'')}
  function toWA(f){window.open('https://wa.me/'+CFG.whatsapp+'?text='+encodeURIComponent(waText(f||data())),'_blank','noopener')}
  var culqiReady=false;
  function loadCulqi(cb){
    if(window.Culqi){cb();return}
    var sc=document.createElement('script');sc.src='https://checkout.culqi.com/js/v4';sc.onload=function(){cb()};
    sc.onerror=function(){cb(new Error('load'))};document.head.appendChild(sc);
  }
  function resetBtn(){busy=false;var b=$('#cartPay');if(b){b.disabled=false;b.textContent=payTxt()}}
  function fallback(f,t){resetBtn();msg(t||'El pago en línea todavía no está activo. Te abrimos WhatsApp con tu pedido para coordinar el pago.',true);toWA(f)}
  var pending=null;
  window.culqi=function(){
    if(!window.Culqi)return;
    if(Culqi.token){
      var tk=Culqi.token,f=pending||data();
      msg('Confirmando tu pago…',true);try{Culqi.close()}catch(e){}
      fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token:tk.id,email:tk.email||f.email,qty:qty,zona:zona,codigo:cod?cod.codigo:'',cliente:f,ck:(function(){try{return localStorage.getItem('bzc')==='1'?'1':'0'}catch(e){return'0'}})(),fbp:ck('_fbp'),fbc:ck('_fbc')})})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(d){return{ok:r.ok,d:d}})})
      .then(function(x){
        if(x.ok&&x.d.ok){var r=x.d;qty=0;cod=null;save();render();close();location.href='/gracias?ref='+encodeURIComponent(r.ref)+'&n='+r.cantidad+'&t='+encodeURIComponent(r.total)+'&b='+encodeURIComponent(r.b||'');return}
        resetBtn();
        if(x.d&&x.d.error==='pago_no_configurado'){fallback(f);return}
        if(x.d&&x.d.error==='agotado'){msg((x.d.mensaje||'Este drop se agotó.')+' Déjanos tu correo y te avisamos del próximo.');setTimeout(function(){close();if($('#espera'))$('#espera').scrollIntoView({behavior:'smooth',block:'center'});else location.href='/#espera'},1400);return}
        msg((x.d&&x.d.mensaje)||'No pudimos procesar el pago. Revisa tus datos o escríbenos por WhatsApp.')})
      .catch(function(){resetBtn();msg('No pudimos confirmar el pago. Si te cobraron, escríbenos por WhatsApp.')});
    }else if(Culqi.error){
      resetBtn();msg(Culqi.error.user_message||'No se pudo procesar la tarjeta.');
    }
  };
  function pay(){
    if(busy||!qty)return;var f=data(),e=valid(f);if(e){msg(e);return}
    if(!CFG.culqiPublicKey){fallback(f);return}
    if(window.bzTrack)bzTrack('InitiateCheckout',{currency:'PEN',value:total(),num_items:qty});busy=true;var b=$('#cartPay');b.disabled=true;b.textContent='Abriendo pago…';msg('');pending=f;
    loadCulqi(function(err){
      if(err||!window.Culqi){resetBtn();msg('No se pudo cargar la ventana de pago de Culqi. Si usas Brave u otro bloqueador, desactívalo para este sitio y vuelve a intentar, o usa «Prefiero coordinar por WhatsApp».');return}
      Culqi.publicKey=CFG.culqiPublicKey;
      Culqi.settings({title:'Bluzzo',currency:'PEN',amount:Math.round(total()*100),description:qty+' × '+CFG.producto});
      Culqi.options({lang:'es',modal:true,installments:false,paymentMethods:{tarjeta:true,yape:true,bancaMovil:false,agente:false,billetera:false,cuotealo:false}});
      try{Culqi.open()}catch(e){msg('No se pudo abrir el pago ('+(e&&e.message||'error')+'). Prueba de nuevo o coordina por WhatsApp.')}resetBtn();
    });
  }
  function showThanks(s){
    var t={ok:'<b>¡Pago recibido!</b> Tu notebook Bluzzo quedó reservado. Te escribimos por WhatsApp para coordinar la entrega.'}[s];if(!t)return;
    var d=document.createElement('div');d.className='thx';d.innerHTML=t+'<button type="button">Cerrar</button>';document.body.appendChild(d);
    d.querySelector('button').onclick=function(){d.remove()};
  }
  document.addEventListener('click',function(ev){
    var t=ev.target.closest('[data-cart-open],[data-cart-close],[data-q],[data-pq],[data-pack],[data-add],#cartPay,#codeBtn,#cpnOpen,#cpnRm');if(!t)return;
    if(t.hasAttribute('data-cart-open')){ev.preventDefault();if(!PAGE)open()}
    else if(t.hasAttribute('data-cart-close')){close()}
    else if(t.hasAttribute('data-q')){setQty(qty+parseInt(t.getAttribute('data-q'),10))}
    else if(t.hasAttribute('data-pack')){picker=parseInt(t.getAttribute('data-pack'),10)||1;render()}
    else if(t.hasAttribute('data-pq')){picker=Math.max(1,Math.min(CFG.maxPorPedido,picker+parseInt(t.getAttribute('data-pq'),10)));render()}
    else if(t.hasAttribute('data-add')){var n=t.getAttribute('data-add')==='picker'?picker:1;setQty(Math.min(CFG.maxPorPedido,qty+n));if(window.bzTrack)bzTrack('AddToCart',{content_name:CFG.producto,currency:'PEN',value:sub(n),num_items:n});open()}
    else if(t.id==='cartPay'){if(PAGE)pay();else if(qty){location.href='/pago'}}
    else if(t.id==='codeBtn'){applyCode()}
    else if(t.id==='cpnOpen'){t.hidden=true;$('#cpnForm').hidden=false;var ci2=$('#codeIn');if(ci2)ci2.focus()}
    else if(t.id==='cpnRm'){cod=null;try{localStorage.removeItem('bz_cupon')}catch(e){}$('#codeIn').value='';$('#codeMsg').textContent='';render()}
  });
  document.addEventListener('keydown',function(ev){if(ev.target&&ev.target.id==='codeIn'&&ev.key==='Enter'){ev.preventDefault();applyCode()}});
  document.addEventListener('change',function(ev){if(ev.target.name==='zona'){zona=ev.target.value;dist='';resetCity=true;save();render()}if(ev.target.name==='ciudad'&&zona==='lima'){dist=ev.target.value;save();render()}if(ev.target.name==='email'){var ev2=(ev.target.value||'').trim();if(/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(ev2)&&qty>0){var nf=$('#cartForm [name="nombre"]');try{fetch('/api/carrito',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:ev2,nombre:nf?nf.value:'',qty:qty,zona:zona}),keepalive:true}).catch(function(){})}catch(e){}}}});
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape')close();if(ev.key==='Enter'&&ev.target.id==='codeIn'){ev.preventDefault();applyCode()}});
  document.addEventListener('submit',function(ev){ev.preventDefault();pay()});
  fetch('/api/config',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r}).catch(function(){return fetch('/config.json',{cache:'no-store'})}).then(function(r){return r.json()}).then(function(c){CFG=c}).catch(function(){}).then(function(){load();fillStatic();render();if(PAGE)autoCoupon()});
  load();fillStatic();render();
})();
