(function(){
  var CFG={producto:'Bluzzo Blueprint Notebook A5',precio:119,precioPar:219,precioPack5:0,precioNormal:139,envioGratisDesde:2,maxPorPedido:5,
    envio:{agencia:{nombre:'Recojo en agencia Shalom',costo:15},domicilio:{nombre:'Envío a domicilio',costo:30}},
    whatsapp:'51926410751',culqiPublicKey:'',comision:{pct:4.2,fijo:0.3,igv:18}};
  var PAGE=document.body.classList.contains('pago');var KEY='bluzzo_cart_v1',qty=0,zona='agencia',busy=false,cod=null,dist='',resetCity=false;
  var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
  function load(){try{var d=JSON.parse(localStorage.getItem(KEY)||'{}');qty=Math.max(0,Math.min(CFG.maxPorPedido,parseInt(d.qty,10)||0));if(CFG.envio[d.zona])zona=d.zona;dist=typeof d.dist==='string'?d.dist:''}catch(e){}}
  function ck(n){var m=document.cookie.match(new RegExp('(?:^|; )'+n+'=([^;]*)'));return m?decodeURIComponent(m[1]):''}
  try{var qc=new URLSearchParams(location.search).get('cupon');if(qc)localStorage.setItem('bz_cupon',qc.toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,30))}catch(e){}
  function save(){try{localStorage.setItem(KEY,JSON.stringify({qty:qty,zona:zona,dist:dist}))}catch(e){}}
  var LOC=null;
  function locTxt(n){try{return '≈ '+new Intl.NumberFormat(undefined,{style:'currency',currency:LOC.moneda,maximumFractionDigits:LOC.tasa>20?0:2,currencyDisplay:'code'}).format(n*LOC.tasa)}catch(e){return ''}}
  function addLoc(){
    if(!LOC||!LOC.tasa)return;
    $$('[data-price],#tSub,#tTot,#barTot,.opt .op>b,.ln .pr').forEach(function(e){var m=/S\/\s*([\d.]+)/.exec(e.textContent);if(m)e.setAttribute('data-loc',locTxt(parseFloat(m[1])))});
    var tt=$('#tTot');if(tt&&!$('#locNote')){var n=document.createElement('p');n.id='locNote';n.className='loc-note';n.textContent='Los precios en tu moneda son referenciales. El cobro se hace en soles (PEN) y tu banco hace la conversión.';tt.parentNode.parentNode.appendChild(n)}
  }
  function money(n){return 'S/ '+(n%1?n.toFixed(2):n)}
  var picker=1;
  function sub(q){var t=0,p5=CFG.precioPack5||0;if(p5>0){t+=Math.floor(q/5)*p5;q%=5}return t+Math.floor(q/2)*(CFG.precioPar||CFG.precio*2)+(q%2)*CFG.precio}
  function free(){return CFG.envioGratisDesde>0&&qty>=CFG.envioGratisDesde}
  function ahorro(q){return CFG.precio*q-sub(q)}
  function fillStatic(){
    $$('[data-price]').forEach(function(e){e.textContent=money(CFG.precio)});
    $$('[data-normal]').forEach(function(e){if(CFG.precioNormal&&CFG.precioNormal>CFG.precio){e.textContent=money(CFG.precioNormal);e.hidden=false}else{e.hidden=true;var pn=e.closest('.pnormal');if(pn)pn.hidden=true}});
    if(CFG.drop>1&&!/historia/.test(location.pathname)&&!window.__dn){window.__dn=1;var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),n,L=[];while(n=w.nextNode()){if(/primer drop/i.test(n.nodeValue)&&!/SCRIPT|STYLE/.test(n.parentNode.nodeName))L.push(n)}L.forEach(function(n){n.nodeValue=n.nodeValue.replace(/Primer drop/g,'Drop '+CFG.drop).replace(/primer drop/g,'drop '+CFG.drop)})}
    $$('[data-par]').forEach(function(e){e.textContent=money(CFG.precioPar)});
    var p5=CFG.precioPack5||0;$$('[data-pack5]').forEach(function(e){e.textContent=money(p5)});$$('[data-ahorro5]').forEach(function(e){e.textContent=money(5*CFG.precio-p5)});$$('.pack5').forEach(function(e){e.hidden=!(p5>0&&p5<5*CFG.precio)});
    $$('[data-ahorro]').forEach(function(e){e.textContent=money(2*CFG.precio-CFG.precioPar)});
    addLoc();
    $$('script[type="application/ld+json"]').forEach(function(s){try{var j=JSON.parse(s.textContent);if(j['@type']==='Product'&&j.offers){j.offers.price=String(CFG.precio);s.textContent=JSON.stringify(j)}}catch(e){}});
    
  }
  function payTxt(){return PAGE?'Pagar '+money(total()):'Proceder al pago'}
  function distMap(){return (CFG.envio.lima&&CFG.envio.lima.distritos)||{}}
  function shipKnown(){return zona!=='lima'||(!!dist&&distMap()[dist]!=null)}
  function shipCost(){return free()?0:CFG.envio[zona].costo}
  function limaDesde(){var v=Object.keys(distMap()).map(function(k){return distMap()[k]});return v.length?Math.min.apply(null,v):0}
  function disc(){if(!cod)return 0;var st=sub(qty),d=cod.tipo==='porcentaje'?st*cod.valor/100:cod.valor;return Math.min(Math.round(d*100)/100,st)}
  function base(){return Math.round((sub(qty)-disc()+shipCost())*100)/100}
  function fee(){var c=CFG.comision;if(!c||!(c.pct>0))return 0;var k=1+(c.igv||0)/100,r=c.pct/100*k,f=(c.fijo||0)*k;return Math.ceil(((base()+f)/(1-r)-base())*100-1e-9)/100}
  function total(){return Math.round((base()+fee())*100)/100}
  function SELD(n,l){var o='<option value="" disabled selected hidden></option>'+(CFG.domicilioDistritos||[]).map(function(d){return '<option value="'+d+'">'+d+'</option>'}).join('');return '<label class="f"><select name="'+n+'" required autocomplete="address-level2">'+o+'</select><span>'+l+'</span></label>'}
  function FLD(n,l,t,ac,x){return '<label class="f"><input type="'+t+'" name="'+n+'"'+(ac?' autocomplete="'+ac+'"':'')+(x||'')+' placeholder=" "><span>'+l+'</span></label>'}
  function render(){
    var cb=$('.cartbtn');if(cb){cb.classList.toggle('has',qty>0);$('.cnt',cb).textContent=qty}
    var pk=$('#packs');if(pk){
      var ops=[1,2];if(CFG.precioPack5>0&&CFG.precioPack5<5*CFG.precio)ops.push(5);ops=ops.filter(function(n){return n<=CFG.maxPorPedido});if(ops.indexOf(picker)<0)picker=1;
      var nm=CFG.precioNormal>CFG.precio?CFG.precioNormal:CFG.precio;
      pk.innerHTML=ops.map(function(n){var s=sub(n),ref=nm*n,pc=ref>s?Math.round((1-s/ref)*100):0,on=n===picker;
        return '<button type="button" role="radio" aria-checked="'+on+'" class="opt'+(on?' on':'')+'" data-pack="'+n+'">'+'<i class="ok"></i><span class="ot"><b>'+n+' notebook'+(n>1?'s':'')+'</b><small>'+(n>=2&&CFG.envioGratisDesde>0&&n>=CFG.envioGratisDesde?'Envío gratis · bolígrafo de regalo en cada uno':'Con bolígrafo de gel blanco de regalo')+'</small></span><span class="op"><b>'+money(s)+'</b>'+(ref>s?'<s>'+money(ref)+'</s>':'')+'</span></button>'}).join('');
      var bb=$('#packBtn');if(bb)bb.textContent='Agregar al carrito · '+money(sub(picker));
      var tp=$('.sl-p [data-price]'),tn=$('.sl-p [data-normal]'),sp=sub(picker),rp=nm*picker;
      if(tp&&tp.getAttribute('data-shown')!==String(picker)){var first=tp.getAttribute('data-shown')===null;tp.setAttribute('data-shown',String(picker));tp.textContent=money(sp);if(LOC&&LOC.tasa)tp.setAttribute('data-loc',locTxt(sp));
        if(tn){if(rp>sp){tn.textContent=money(rp);tn.hidden=false;if(LOC&&LOC.tasa)tn.setAttribute('data-loc',locTxt(rp))}else tn.hidden=true}
        if(!first){[tp,tn].forEach(function(e){if(!e)return;e.classList.remove('pp');void e.offsetWidth;e.classList.add('pp')})}}}
    var body=$('#cartBody'),foot=$('#cartFoot');if(!body)return;
    if(!qty){body.innerHTML='<div class="empty"><div class="disp" style="font-size:28px;color:#0826AA;font-weight:700">Tu carrito está vacío</div><p>Agrega tu Bluzzo y recibe un bolígrafo blanco de regalo.</p><a href="'+(PAGE?'/':'')+'#producto" class="btn" style="background:#0826AA;color:#fff" data-cart-close>Ver el notebook</a></div>';foot.style.display='none';var pp0=$('.pg-pay');if(pp0)pp0.style.display='none';return}
    foot.style.display='flex';var pp1=$('.pg-pay');if(pp1)pp1.style.display='';
    var SV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
    var IC={agencia:SV+'<path d="M12 21s-7-5.2-7-11a7 7 0 0 1 14 0c0 5.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',domicilio:SV+'<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-6h4v6"/></svg>'};
    var z='<div class="zs" role="radiogroup" aria-label="Forma de entrega">';Object.keys(CFG.envio).forEach(function(k){var e=CFG.envio[k];z+='<label class="zn'+(k===zona?' on':'')+'"><input type="radio" name="zona" value="'+k+'"'+(k===zona?' checked':'')+'><i class="zi">'+IC[k]+'</i><span class="zt"><b>'+(k==='agencia'?'Recojo en agencia Shalom':'A domicilio')+'</b><small>'+(k==='agencia'?'Lima y provincias':'Solo en algunos distritos de Lima')+'</small></span><span class="zp">'+(free()?'<s>'+money(e.costo)+'</s> Gratis':money(e.costo))+'</span><em class="zk" aria-hidden="true"></em></label>'});z+='</div>';
    if(zona==='agencia')z+='<p class="zn-note">'+SV+'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg><span>Recoges tu pedido en la agencia de Shalom que elijas. Escribe abajo la ciudad y el nombre de la agencia.</span></p>';
    if(zona==='domicilio')z+='<p class="zn-note">'+SV+'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/></svg><span>Entregamos a domicilio solo en algunos distritos de Lima. ¿No está el tuyo o vives en provincia? Elige Recojo en agencia Shalom: llega a todo el Perú.</span></p>';
    var keep={},kb=$('#cartForm [name="boletin"]');kb=kb&&kb.checked;$$('#cartForm [name]').forEach(function(i){if(i.type!=='radio'&&i.type!=='checkbox')keep[i.name]=i.value});if(resetCity){delete keep.ciudad;resetCity=false}
    var lines=
      '<div class="ln"><div class="th"></div><div class="in"><b>'+CFG.producto+'</b><small>Tapa dura azul · hojas lisas azul real'+(ahorro(qty)>0?'</small><small style="color:#0826AA;font-weight:600">'+(qty>=5&&CFG.precioPack5>0?'Pack de 5 por '+money(CFG.precioPack5):'Promo 2 por '+money(CFG.precioPar))+' · ahorras '+money(ahorro(qty))+(free()?' · envío gratis':''):'')+'</small><div style="margin-top:8px;display:flex;width:max-content" class="stp"><button type="button" data-q="-1" aria-label="Menos">−</button><span>'+qty+'</span><button type="button" data-q="1" aria-label="Más"'+(qty>=CFG.maxPorPedido?' disabled':'')+'>+</button></div><button class="lnr" type="button" data-q="-99">Quitar</button></div><div class="pr">'+money(sub(qty))+'</div></div>'+
      (qty===1&&CFG.envioGratisDesde>1&&CFG.precioPar?'<button type="button" class="nudge" data-q="1">+ Agrega otro: llévate 2 por '+money(CFG.precioPar)+' y el envío es gratis</button>':'')+'<div class="ln gift" style="background:#EEF2FF;border-color:#EEF2FF"><div class="in"><b>Bolígrafo de gel blanco × '+qty+'</b><small>De regalo con tu notebook</small></div><div class="pr" style="color:#0826AA">Gratis</div></div>';
    if(!PAGE){body.innerHTML=lines}
    else{
      var sl=$('#sumLines');if(sl)sl.innerHTML=lines;
      body.innerHTML=
      '<form id="cartForm" novalidate>'+
      '<fieldset><legend><i class="sn">1</i>Contacto</legend>'+
      FLD('email','Correo electrónico','email','email',' required inputmode="email"')+
      '<label class="chk"><input type="checkbox" name="boletin"><span>Quiero recibir novedades y nuevos drops por correo.</span></label>'+
      '<small class="rec">Si no terminas tu compra, te escribiremos un solo recordatorio.</small></fieldset>'+
      '<fieldset><legend><i class="sn">2</i>Entrega</legend>'+z+
      FLD('nombre1','Nombre','text','given-name',' required')+
      FLD('apellidos','Apellidos','text','family-name',' required')+
      FLD('celular','Celular','tel','tel',' required inputmode="tel"')+
      '<label class="f"><input type="text" name="direccion" autocomplete="street-address" required placeholder=" "><span>'+(zona==='agencia'?'Agencia Shalom donde recogerás':'Dirección de entrega')+'</span>'+(zona==='agencia'?'<a class="ver-ag" href="https://shalom.com.pe/agencias" target="_blank" rel="noopener">Ver mi agencia más cercana<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17L17 7"/><path d="M8 7h9v9"/></svg></a>':'')+'</label>'+
      (zona==='domicilio'&&(CFG.domicilioDistritos||[]).length?SELD('ciudad','Distrito de Lima'):FLD('ciudad',zona==='agencia'?'Ciudad y departamento':'Distrito y ciudad','text','address-level2'))+
      (zona==='domicilio'?FLD('referencia','Referencia (opcional)','text','off')+'<small class="hint">Ej.: frente al parque, portón negro, segundo piso.</small>':'<details class="nota"><summary>Agregar una nota</summary><textarea name="notas" rows="2" placeholder="Algo que debamos saber sobre tu pedido"></textarea></details>')+'</fieldset>'+
      '<fieldset class="pg-pf"><legend><i class="sn">3</i>Pago</legend><p class="pg-pn"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg><span>Pagas con tarjeta o Yape en una ventana segura de Culqi. Aquí no guardamos los datos de tu tarjeta.</span></p></fieldset></form>';
    }
    Object.keys(keep).forEach(function(n){var i=$('#cartForm [name="'+n+'"]');if(i)i.value=keep[n]});var nb=$('#cartForm [name="boletin"]');if(nb)nb.checked=!!kb;
    $('#tSub').textContent=money(sub(qty));$('#tEnv').textContent=!shipKnown()?'Según tu distrito':(shipCost()>0?money(shipCost()):'Gratis');var cr=$('#tComRow');if(cr){cr.style.display=fee()>0?'flex':'none';$('#tCom').textContent=money(fee())}$('#tTot').textContent=money(total());
    var dr=$('#tDescRow');if(dr){dr.style.display=cod?'flex':'none';if(cod){$('#tDescL').textContent='Cupón '+cod.codigo;$('#tDesc').textContent='− '+money(disc())}}
    var ok=$('#cpnOk'),lk=$('#cpnOpen');if(ok&&lk){ok.hidden=!cod;if(cod){$('#cpnCode').textContent=cod.codigo+' aplicado';$('#cpnForm').hidden=true;$('#codeMsg').textContent=''}lk.hidden=!!cod||!$('#cpnForm').hidden}
    var ci=$('#codeIn');if(ci&&cod){ci.value=cod.codigo}
    var pb=$('#cartPay');if(pb&&!busy)pb.textContent=payTxt();var bt=$('#barTot');if(bt){bt.textContent=money(total());var bw=$('#pgBar');if(bw)bw.hidden=!qty}
  }
  var _r=render;render=function(){_r.apply(this,arguments);addLoc();vfAll();enhanceDD();enhanceMap()};
  function setQty(n){qty=Math.max(0,Math.min(CFG.maxPorPedido,n));save();render()}
  function applyCode(){var i=$('#codeIn'),m=$('#codeMsg'),v=(i.value||'').trim();if(!v){cod=null;render();m.textContent='';return}
    m.textContent='Validando…';m.className='cm';
    fetch('/api/codigo',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({codigo:v,qty:qty})}).then(function(r){return r.json()}).then(function(d){
      if(d&&d.ok&&d.codigo){cod={codigo:d.codigo,tipo:d.tipo,valor:d.valor};m.textContent='';m.className='cm'}else{cod=null;m.textContent=(d&&d.mensaje)||'Ese código no es válido.';m.className='cm'}render()}).catch(function(){m.textContent='No pudimos validar el código.';m.className='cm'})}
  function autoCoupon(){try{var sc=localStorage.getItem('bz_cupon');var ci=$('#codeIn');if(sc&&!cod&&qty&&ci){ci.value=sc;applyCode()}}catch(e){}}
  function open(){document.body.classList.add('cart-open');render();autoCoupon()}
  function close(){document.body.classList.remove('cart-open')}
  function lockPay(){var h=document.documentElement;h.classList.add('pay-lock');var seen=0,miss=0,n=0,t=setInterval(function(){n++;var fr=[].slice.call(document.querySelectorAll('iframe')).some(function(i){var r=i.getBoundingClientRect();return /culqi/i.test(i.src||i.id||i.name||'')&&r.width>50&&r.height>50});if(fr){seen=1;miss=0}else if(seen||n>24){miss++}if(miss>=3||n>1500){clearInterval(t);unlockPay()}},400)}
function unlockPay(){document.documentElement.classList.remove('pay-lock')}
function msg(t,ok){var m=$('#cartMsg');m.textContent=t||'';m.className='msg'+(ok?' ok':'')}
  function data(){var f={};$$('#cartForm [name]').forEach(function(i){if(i.type==='checkbox')f[i.name]=i.checked?'1':'';else if(i.type!=='radio')f[i.name]=i.value.trim()});f.nombre=[f.nombre1,f.nombre2,f.apellidos].filter(Boolean).join(' ');f.notas=[zona==='domicilio'&&geo&&!geo.no?'Mapa: https://www.google.com/maps?q='+geo.lat.toFixed(6)+','+geo.lng.toFixed(6):'',f.referencia?'Ref: '+f.referencia:'',f.notas||''].filter(Boolean).join(' | ');return f}
  var bad='';
  function valid(f){bad='';
    function no(n,m){bad=n;return m}
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email||''))return no('email','Escribe un correo válido para tu comprobante.');
    if(!f.nombre1)return no('nombre1','Escribe tu nombre.');
    if(!f.apellidos)return no('apellidos','Escribe tus apellidos.');
    if(VR.celular(f.celular||''))return no('celular','Escribe un celular válido (9 dígitos, empieza con 9).');
    if(zona==='domicilio'&&geo&&geo.no)return no('direccion','A domicilio no llegamos a '+geo.no+'. Elige recojo en agencia Shalom.');
    if(!f.direccion)return no('direccion',zona==='agencia'?'Escribe la agencia Shalom donde recogerás.':'Escribe tu dirección de entrega.');
    if(!f.ciudad)return no('ciudad',zona==='agencia'?'Escribe la ciudad y departamento donde recogerás.':'Elige tu distrito de Lima.');
    return ''}
  function markBad(){$$('#cartForm .f.err').forEach(function(l){l.classList.remove('err')});var i=bad&&$('#cartForm [name="'+bad+'"]');if(!i)return;var l=i.closest('.f');if(l)l.classList.add('err');i.focus({preventScroll:true});i.scrollIntoView({behavior:'smooth',block:'center'})}
  /* Validación en vivo: check verde si el campo está bien, X roja con mensaje si no (solo en la página de pago) */
  var NM=/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ][A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;
  var DOM=['gmail.com','hotmail.com','hotmail.es','outlook.com','outlook.es','yahoo.com','yahoo.es','icloud.com','live.com','msn.com','mail.com','gmx.com','aol.com','me.com','proton.me','protonmail.com','upc.edu.pe','pucp.edu.pe','unmsm.edu.pe','uni.pe'];
  function lev(a,b){var m=a.length,n=b.length,d=[],i,j;for(i=0;i<=m;i++){d[i]=[i]}for(j=1;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]}
  function domSug(dom){dom=dom.toLowerCase();if(DOM.indexOf(dom)>-1)return '';var best='',bd=9;DOM.forEach(function(k){var x=lev(dom,k);if(x<bd){bd=x;best=k}});if(bd<=2&&bd>0&&Math.abs(dom.length-best.length)<=2)return best;if(/\.(con|cmo|vom|comm|coom|ocm)$/.test(dom))return dom.replace(/\.[a-z]+$/,'.com');return ''}
  var VR={
    email:function(v){if(!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v))return 'Revisa tu correo, por ejemplo: nombre@gmail.com';var u=v.split('@')[0],sg=domSug(v.split('@')[1]);return sg?'¿Quisiste decir '+u+'@'+sg+'?':''},
    nombre1:function(v){return NM.test(v)?'':'Escribe tu nombre'},
    nombre2:function(v){return !v||NM.test(v)?'':'Revisa este nombre'},
    apellidos:function(v){return NM.test(v)?'':'Escribe tus apellidos'},
    celular:function(v){var d=v.replace(/\D/g,'');if(d.length===11&&d.slice(0,2)==='51')d=d.slice(2);return d.length===9&&d[0]==='9'?'':'Debe tener 9 dígitos y empezar con 9'},
    direccion:function(v){return v.length>=4?'':(zona==='agencia'?'Escribe la agencia Shalom donde recogerás':'Escribe tu dirección de entrega')},
    ciudad:function(v){return v.length>=3?'':(zona==='agencia'?'Escribe la ciudad y departamento':'Elige tu distrito de Lima')}
  };
  function vf(i,fin){
    if(!PAGE||!i||!VR[i.name])return;var l=i.closest('.f');if(!l)return;
    var v=i.value.trim(),m=VR[i.name](v),vm=l.querySelector('.vm');
    if(!vm){vm=document.createElement('em');vm.className='vm';vm.setAttribute('role','alert');l.appendChild(vm)}
    var was=l.classList.contains('err');
    if(!v){if(!was)l.classList.remove('ok','err');return} // campo vacío: sin error (solo se marca si escribió algo mal o al intentar pagar)
    if(!m){l.classList.remove('err');l.classList.add('ok');vm.textContent='';return}
    l.classList.remove('ok');
    if(fin||was){l.classList.add('err');vm.textContent=m}
  }
  function vfAll(){if(!PAGE)return;$$('#cartForm input[name]').forEach(function(i){if(VR[i.name]&&i.value.trim())vf(i,false)})}
  /* Lista de distritos con buscador (reemplaza el desplegable nativo); el <select> queda debajo y guarda el valor */
  function nrm(x){return String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
  function enhanceDD(){
    if(!PAGE)return;var sel=$('#cartForm select[name="ciudad"]');if(!sel)return;var f=sel.closest('.f');if(!f||f.querySelector('.ddhit'))return;
    var opts=[].slice.call(sel.options).filter(function(o){return o.value}).map(function(o){return o.value});
    var CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
    var hit=document.createElement('button');hit.type='button';hit.className='ddhit';hit.setAttribute('aria-haspopup','listbox');hit.setAttribute('aria-expanded','false');hit.setAttribute('aria-label','Elegir distrito');
    var bk=document.createElement('div');bk.className='ddbk';bk.hidden=true;
    var pn=document.createElement('div');pn.className='ddp';pn.hidden=true;pn.setAttribute('role','dialog');
    pn.innerHTML='<div class="ddh"><b>Elige tu distrito</b><button type="button" class="ddx" aria-label="Cerrar">×</button></div><label class="dds"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg><input type="text" placeholder="Buscar distrito" autocomplete="off" aria-label="Buscar distrito"></label><ul role="listbox"></ul><button type="button" class="ddno" hidden><span>No veo mi distrito</span><small>Elige Recojo en agencia Shalom: llega a todo el Perú</small></button>';
    f.appendChild(hit);f.appendChild(bk);f.appendChild(pn);sel.style.pointerEvents='none';sel.tabIndex=-1;
    var ul=pn.querySelector('ul'),q=pn.querySelector('input'),no=pn.querySelector('.ddno'),act=-1;
    function draw(){var t=nrm(q.value.trim()),cur=sel.value,h='';opts.forEach(function(d){if(t&&nrm(d).indexOf(t)<0)return;h+='<li role="option" data-v="'+d+'" aria-selected="'+(d===cur)+'"'+(d===cur?' class="on"':'')+'><span>'+d+'</span>'+(d===cur?CK:'')+'</li>'});ul.innerHTML=h;no.hidden=!!h;ul.hidden=!h;act=-1}
    function open(){draw();pn.hidden=false;bk.hidden=false;hit.setAttribute('aria-expanded','true');f.classList.add('abierto');document.documentElement.classList.add('dd-lock');var on=ul.querySelector('.on');if(on)on.scrollIntoView({block:'center'});if(window.matchMedia&&matchMedia('(hover:hover)').matches)q.focus({preventScroll:true})}
    function close(){if(pn.hidden)return;pn.hidden=true;bk.hidden=true;hit.setAttribute('aria-expanded','false');f.classList.remove('abierto');document.documentElement.classList.remove('dd-lock');q.value=''}
    function pick(v){sel.value=v;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));close();hit.focus({preventScroll:true})}
    function mark(){var li=[].slice.call(ul.children);li.forEach(function(x,i){x.classList.toggle('hl',i===act)});if(li[act])li[act].scrollIntoView({block:'nearest'})}
    [pn,bk].forEach(function(x){x.addEventListener('click',function(e){if(e.target.tagName!=='INPUT')e.preventDefault()})}); // el panel está dentro del <label>: evita que el clic reactive el desplegable nativo
    hit.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();pn.hidden?open():close()});
    bk.addEventListener('click',close);pn.querySelector('.ddx').addEventListener('click',close);
    q.addEventListener('input',draw);
    ul.addEventListener('click',function(e){var li=e.target.closest('li');if(li)pick(li.getAttribute('data-v'))});
    ul.addEventListener('mousemove',function(e){var li=e.target.closest('li');if(li){act=[].indexOf.call(ul.children,li);mark()}});
    no.addEventListener('click',function(){close();var r=$('#cartForm input[name="zona"][value="agencia"]');if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}});
    pn.addEventListener('keydown',function(e){var n=ul.children.length;if(e.key==='Escape'){close();hit.focus({preventScroll:true})}else if(e.key==='ArrowDown'&&n){e.preventDefault();act=(act+1)%n;mark()}else if(e.key==='ArrowUp'&&n){e.preventDefault();act=(act-1+n)%n;mark()}else if(e.key==='Enter'&&act>=0&&ul.children[act]){e.preventDefault();pick(ul.children[act].getAttribute('data-v'))}});
    document.addEventListener('mousedown',function(e){if(!pn.hidden&&!f.contains(e.target))close()});
  }

  /* Dirección con Google: sugerencias al escribir + mapa con punto movible (solo domicilio en la página de pago).
     Sin clave en CFG.mapsKey, o si Google falla, no se activa y todo sigue como antes (lista de distritos). */
  var geo=null,GMp=null,GMdead=false;
  var LIMA={north:-11.70,south:-12.50,west:-77.20,east:-76.62};
  var ALIAS={'surco':'Santiago de Surco','magdalena':'Magdalena del Mar','sjl':'San Juan de Lurigancho','el rimac':'Rímac','rimac':'Rímac'};
  var PIN='<svg viewBox="0 0 34 44" aria-hidden="true"><path d="M17 43S2 28.5 2 16.5a15 15 0 0 1 30 0C32 28.5 17 43 17 43z" fill="#0826AA" stroke="#fff" stroke-width="2.5"/><circle cx="17" cy="16.5" r="5.5" fill="#fff"/></svg>';
  function gLoad(){
    if(GMp)return GMp;
    GMp=new Promise(function(ok,ko){
      if(window.google&&google.maps&&google.maps.importLibrary){ok();return}
      window.gm_authFailure=function(){ko(new Error('auth'))};
      var s=document.createElement('script');s.async=true;s.onload=ok;s.onerror=function(){ko(new Error('load'))};
      s.src='https://maps.googleapis.com/maps/api/js?key='+encodeURIComponent(CFG.mapsKey)+'&v=weekly&loading=async&language=es&region=PE';document.head.appendChild(s)});
    return GMp}
  function gDead(e){GMdead=true;try{console.warn('Mapa no disponible:',e&&e.message||e)}catch(x){}[].slice.call(document.querySelectorAll('.gsug,.gmap')).forEach(function(n){n.remove()})}
  /* distrito a partir de los componentes de una dirección de Google → {ok: distrito de tu lista, visto: nombre detectado fuera de la lista} */
  function distOf(c){
    var pri=['sublocality_level_1','sublocality','locality','administrative_area_level_3','neighborhood'],lst=CFG.domicilioDistritos||[],found='',seen='',lima=false;
    c.forEach(function(x){
      if(!x.t.some(function(t){return pri.indexOf(t)>-1}))return;
      var n=String(x.n||'').replace(/^distrito de /i,''),k=nrm(n);
      if(k==='lima'){lima=true;return}
      if(found)return;
      var al=ALIAS[k],hit=lst.filter(function(d){return nrm(d)===k||(al&&d===al)})[0];
      if(hit)found=hit;else if(!seen)seen=n});
    if(!found&&!seen&&lima&&lst.indexOf('Cercado de Lima')>-1)found='Cercado de Lima';
    return{ok:found,visto:seen}}
  function enhanceMap(){
    if(!PAGE||!CFG.mapsKey||GMdead||zona!=='domicilio')return;
    var inp=$('#cartForm input[name="direccion"]');if(!inp||inp.getAttribute('data-gm'))return;
    var f=inp.closest('.f'),sel=$('#cartForm select[name="ciudad"]');if(!f||!sel)return;
    inp.setAttribute('data-gm','1');inp.setAttribute('autocomplete','off');
    var ul=document.createElement('ul');ul.className='gsug';ul.hidden=true;ul.setAttribute('role','listbox');f.appendChild(ul);
    var box=document.createElement('div');box.className='gmap';box.hidden=true;
    box.innerHTML='<div class="gm-w"><div class="gm-m"></div><span class="gm-p">'+PIN+'</span><span class="gm-h">Mueve el mapa para ajustar el punto</span></div><div class="gm-s" role="status"></div>';
    f.parentNode.insertBefore(box,f.nextSibling);
    var mEl=box.querySelector('.gm-m'),st=box.querySelector('.gm-s'),hint=box.querySelector('.gm-h'),map=null,tok=null,seq=0,act=-1,items=[],tm=null,gs=0;
    function say(kind,txt,btn){st.className='gm-s'+(kind?' '+kind:'');st.innerHTML='';if(!txt)return;var i=document.createElement('span');i.textContent=txt;st.appendChild(i);
      if(btn){var b=document.createElement('button');b.type='button';b.textContent='Recoger en agencia Shalom';b.addEventListener('click',function(){var r=$('#cartForm input[name="zona"][value="agencia"]');if(r){r.checked=true;r.dispatchEvent(new Event('change',{bubbles:true}))}});st.appendChild(b)}}
    function setDist(r){
      if(r.ok){geo.no='';sel.value=r.ok;sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));say('ok','Llegamos a '+r.ok)}
      else if(r.visto){geo.no=r.visto;sel.value='';sel.dispatchEvent(new Event('change',{bubbles:true}));say('no','A domicilio no llegamos a '+r.visto+'. Elige recojo en agencia Shalom: llega a todo el Perú.',true)}
      else{geo.no='';say('','')}}
    function showMap(){
      box.hidden=false;box.querySelector('.gm-w').style.display='';
      return google.maps.importLibrary('maps').then(function(L){
        if(!map){map=new L.Map(mEl,{center:{lat:geo.lat,lng:geo.lng},zoom:17,disableDefaultUI:true,zoomControl:true,gestureHandling:'greedy',clickableIcons:false,keyboardShortcuts:false});
          map.addListener('dragend',moved);map.addListener('zoom_changed',function(){hint.classList.add('off')})}
        else map.setCenter({lat:geo.lat,lng:geo.lng})})}
    function moved(){
      hint.classList.add('off');if(!geo||!map)return;var c=map.getCenter(),n=++gs;geo.lat=c.lat();geo.lng=c.lng();
      google.maps.importLibrary('geocoding').then(function(L){return new L.Geocoder().geocode({location:{lat:geo.lat,lng:geo.lng}})}).then(function(r){
        if(n!==gs||!r||!r.results||!r.results[0])return;
        var pr=['sublocality_level_1','sublocality','locality','administrative_area_level_3'],res=r.results.filter(function(x){return x.address_components.some(function(a){return a.types.some(function(t){return pr.indexOf(t)>-1})})})[0];
        if(!res){geo.no='';sel.value='';sel.dispatchEvent(new Event('change',{bubbles:true}));say('','Elige tu distrito en la lista');return}
        setDist(distOf(res.address_components.map(function(a){return{n:a.long_name,t:a.types}})));
        var ad=String(res.formatted_address||'').replace(/,\s*Per[úu]\s*$/i,'').replace(/\s\d{5}(?=,|$)/,'').replace(/^[A-Z0-9]{4,8}\+[A-Z0-9]{2,3},?\s*/,'');
        if(ad){inp.value=ad;vf(inp,true)}}).catch(function(){})}
    function hide(){ul.hidden=true;ul.innerHTML='';items=[];act=-1}
    function draw(list){
      items=list;act=-1;if(!list.length){hide();return}
      ul.innerHTML=list.map(function(s,i){var p=s.placePrediction;return '<li role="option" data-i="'+i+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-5.2-7-11a7 7 0 0 1 14 0c0 5.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg><span><b></b><small></small></span></li>'}).join('')+'<li class="gg" aria-hidden="true">Google Maps</li>';
      list.forEach(function(s,i){var p=s.placePrediction,li=ul.children[i];li.querySelector('b').textContent=p.mainText.text;li.querySelector('small').textContent=p.secondaryText?p.secondaryText.text:''});
      ul.hidden=false}
    function mark(){[].slice.call(ul.children).forEach(function(x,i){x.classList.toggle('hl',i===act)})}
    function pick(i){
      var s=items[i];if(!s)return;var p=s.placePrediction;hide();
      inp.value=String(p.text.text).replace(/,\s*Per[úu]\s*$/i,'');vf(inp,true);
      var place=p.toPlace();tok=null;
      place.fetchFields({fields:['location','addressComponents']}).then(function(){
        geo={lat:place.location.lat(),lng:place.location.lng(),no:''};
        setDist(distOf((place.addressComponents||[]).map(function(a){return{n:a.longText,t:a.types}})));
        return showMap()}).catch(function(e){var m=String(e&&(e.message||e)).slice(0,90);try{console.warn('Mapa:',e)}catch(x){}geo=null;box.hidden=false;box.querySelector('.gm-w').style.display='none';say('no','No pudimos mostrar el mapa ('+m+'). Elige tu distrito en la lista.')})}
    function ask(){
      var q=inp.value.trim();if(q.length<4){hide();return}
      var n=++seq;
      google.maps.importLibrary('places').then(function(L){
        if(!tok)tok=new L.AutocompleteSessionToken();
        return L.AutocompleteSuggestion.fetchAutocompleteSuggestions({input:q,sessionToken:tok,includedRegionCodes:['pe'],locationRestriction:LIMA,language:'es',region:'pe'})})
      .then(function(r){if(n===seq&&document.activeElement===inp)draw((r.suggestions||[]).filter(function(s){return s.placePrediction}).slice(0,5))})
      .catch(gDead)}
    inp.addEventListener('input',function(){
      if(geo||!box.hidden){geo=null;box.hidden=true;say('','')}
      clearTimeout(tm);tm=setTimeout(ask,300)});
    inp.addEventListener('focus',function(){if(items.length)ul.hidden=false});
    inp.addEventListener('blur',function(){setTimeout(function(){ul.hidden=true},150)});
    inp.addEventListener('keydown',function(e){var n=items.length;if(ul.hidden||!n)return;
      if(e.key==='ArrowDown'){e.preventDefault();act=(act+1)%n;mark()}else if(e.key==='ArrowUp'){e.preventDefault();act=(act-1+n)%n;mark()}else if(e.key==='Enter'&&act>=0){e.preventDefault();pick(act)}else if(e.key==='Escape')hide()});
    ul.addEventListener('mousedown',function(e){e.preventDefault()});
    ul.addEventListener('click',function(e){var li=e.target.closest('li[data-i]');if(li)pick(+li.getAttribute('data-i'))});
    gLoad().catch(gDead);
    if(geo&&inp.value.trim()){gLoad().then(function(){setDist({ok:sel.value,visto:geo.no});return showMap()}).catch(function(){})}
  }
  var vt={};
  document.addEventListener('input',function(ev){var i=ev.target;if(!PAGE||!i.closest||!i.closest('#cartForm')||!VR[i.name])return;
    var l=i.closest('.f');if(l)l.classList.remove('ok','err');clearTimeout(vt[i.name]);
    if(i.tagName==='SELECT'){vf(i,true);return}
    if(i.value.trim())vt[i.name]=setTimeout(function(){vf(i,true)},800)});
  document.addEventListener('focusout',function(ev){var i=ev.target;if(PAGE&&i.closest&&i.closest('#cartForm')){clearTimeout(vt[i.name]);vf(i,true)}});
  document.addEventListener('input',function(ev){var l=ev.target.closest&&ev.target.closest('.f.err');if(l)l.classList.remove('err')});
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
  // ---- 3D Secure: verificación que a veces pide el banco de la tarjeta ----
  var p3=null;
  function load3DS(){
    if(!p3)p3=new Promise(function(ok,ko){
      if(window.Culqi3DS)return ok();
      var sc=document.createElement('script');sc.src='https://3ds.culqi.com';
      sc.onload=function(){window.Culqi3DS?ok():ko(new Error('3ds'))};sc.onerror=function(){p3=null;sc.remove();ko(new Error('3ds'))};
      document.head.appendChild(sc);
    });
    return p3;
  }
  function deviceId(){ // huella del dispositivo; si falla o tarda, se cobra sin ella
    return Promise.race([load3DS().then(function(){Culqi3DS.publicKey=CFG.culqiPublicKey;return Culqi3DS.generateDevice()}),new Promise(function(ok){setTimeout(ok,4000)})]).then(function(d){return d||''}).catch(function(){return''});
  }
  function verify3DS(tokenId,email,monto){
    return load3DS().then(function(){return new Promise(function(ok,ko){
      var t;
      function end(err,p){clearTimeout(t);window.removeEventListener('message',on);try{Culqi3DS.reset()}catch(e){}err?ko(err):ok(p)}
      function on(ev){
        if(ev.origin!==window.location.origin)return;
        var d=ev.data||{};
        if(d.parameters3DS)end(null,d.parameters3DS);else if(d.error)end(new Error(String(d.error)));
      }
      window.addEventListener('message',on);
      t=setTimeout(function(){end(new Error('tiempo'))},300000);
      try{
        Culqi3DS.publicKey=CFG.culqiPublicKey;
        Culqi3DS.settings={charge:{totalAmount:monto,currency:'PEN',returnUrl:window.location.href},card:{email:email}};
        Culqi3DS.options={showModal:true,showLoading:true,showIcon:true,closeModalAction:function(){end(new Error('cerrado'))},style:{btnColor:'#0826AA',btnTextColor:'#FFFFFF'}};
        Promise.resolve(Culqi3DS.initAuthentication(tokenId)).catch(function(e){end(e||new Error('3ds'))});
      }catch(e){end(e)}
    })});
  }
  function charge(body){
    return fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
      .then(function(r){return r.json().catch(function(){return{}}).then(function(d){return{ok:r.ok,d:d}})});
  }
  window.culqi=function(){
    if(!window.Culqi)return;
    if(Culqi.token){
      var tk=Culqi.token,f=pending||data();
      msg('Confirmando tu pago…',true);try{Culqi.close()}catch(e){}unlockPay();
      busy=true;var bp=$('#cartPay');if(bp){bp.disabled=true;bp.textContent='Procesando…'} // evita un segundo cobro mientras se verifica
      var body={token:tk.id,email:tk.email||f.email,qty:qty,zona:zona,codigo:cod?cod.codigo:'',cliente:f,ck:(function(){try{return localStorage.getItem('bzc')==='1'?'1':'0'}catch(e){return'0'}})(),fbp:ck('_fbp'),fbc:ck('_fbc')};
      var sinVerificar=false;
      (pending&&pending._dfp||Promise.resolve('')).then(function(dfp){body.dfp=dfp;return charge(body)})
      .then(function(x){
        if(x.ok||!x.d||x.d.error!=='requiere_verificacion'||!x.d.monto)return x;
        msg('Tu banco pide confirmar la compra…',true);
        return verify3DS(body.token,body.email,x.d.monto).then(function(p){msg('Confirmando tu pago…',true);body.auth3ds=p;return charge(body)},function(){sinVerificar=true;return x});
      })
      .then(function(x){
        if(x.ok&&x.d.ok){var r=x.d;qty=0;cod=null;save();render();close();location.href='/gracias?ref='+encodeURIComponent(r.ref)+'&n='+r.cantidad+'&t='+encodeURIComponent(r.total)+'&v='+encodeURIComponent(r.valor!=null?r.valor:'')+'&b='+encodeURIComponent(r.b||'');return}
        resetBtn();
        if(sinVerificar){msg('No se completó la verificación de tu banco. No se hizo ningún cobro. Intenta de nuevo, usa Yape o escríbenos por WhatsApp.');return}
        if(x.d&&x.d.error==='pago_no_configurado'){fallback(f);return}
        if(x.d&&x.d.error==='agotado'){msg((x.d.mensaje||'Este drop se agotó.')+' Déjanos tu correo y te avisamos del próximo.');setTimeout(function(){close();if($('#espera'))$('#espera').scrollIntoView({behavior:'smooth',block:'center'});else location.href='/#espera'},1400);return}
        msg((x.d&&x.d.mensaje)||'No pudimos procesar el pago. Revisa tus datos o escríbenos por WhatsApp.')})
      .catch(function(){resetBtn();msg('No pudimos confirmar el pago. Si te cobraron, escríbenos por WhatsApp.')});
    }else if(Culqi.error){
      unlockPay();resetBtn();msg(Culqi.error.user_message||'No se pudo procesar la tarjeta.');
    }
  };
  function pay(){
    if(busy||!qty)return;var f=data(),e=valid(f);if(e){msg(e);markBad();return}
    if(!CFG.culqiPublicKey){fallback(f);return}
    if(window.bzTrack)bzTrack('InitiateCheckout',{currency:'PEN',value:total(),num_items:qty});busy=true;var b=$('#cartPay');b.disabled=true;b.textContent='Abriendo pago…';msg('');pending=f;
    var huella=deviceId();Object.defineProperty(f,'_dfp',{value:huella,enumerable:false});
    loadCulqi(function(err){
      if(err||!window.Culqi){resetBtn();msg('No se pudo cargar la ventana de pago de Culqi. Si usas Brave u otro bloqueador, desactívalo para este sitio y vuelve a intentar, o usa «Prefiero coordinar por WhatsApp».');return}
      Culqi.publicKey=CFG.culqiPublicKey;
      Culqi.settings({title:'Bluzzo',currency:'PEN',amount:Math.round(total()*100),description:qty+' × '+CFG.producto});
      Culqi.options({lang:'es',modal:true,installments:false,paymentMethods:{tarjeta:true,yape:true,bancaMovil:false,agente:false,billetera:false,cuotealo:false},style:{logo:'https://bluzzo.shop/img/icon-192.png',bannerColor:'#0826AA',buttonBackground:'#111111',buttonText:'Pagar',buttonTextColor:'#FFFFFF',priceColor:'#0826AA',menuColor:'#0826AA',linksColor:'#0826AA'}});
      lockPay();try{Culqi.open()}catch(e){unlockPay();msg('No se pudo abrir el pago ('+(e&&e.message||'error')+'). Prueba de nuevo o coordina por WhatsApp.')}resetBtn();
    });
  }
  function showThanks(s){
    var t={ok:'<b>¡Pago recibido!</b> Tu notebook Bluzzo quedó reservado. Pronto nos comunicaremos contigo para coordinar la entrega.'}[s];if(!t)return;
    var d=document.createElement('div');d.className='thx';d.innerHTML=t+'<button type="button">Cerrar</button>';document.body.appendChild(d);
    d.querySelector('button').onclick=function(){d.remove()};
  }
  document.addEventListener('click',function(ev){
    var t=ev.target.closest('[data-cart-open],[data-cart-close],[data-q],[data-pq],[data-pack],[data-add],#cartPay,#barPay,#codeBtn,#cpnOpen,#cpnRm');if(!t)return;
    if(t.hasAttribute('data-cart-open')){ev.preventDefault();if(!PAGE)open()}
    else if(t.hasAttribute('data-cart-close')){close()}
    else if(t.hasAttribute('data-q')){setQty(qty+parseInt(t.getAttribute('data-q'),10))}
    else if(t.hasAttribute('data-pack')){picker=parseInt(t.getAttribute('data-pack'),10)||1;render()}
    else if(t.hasAttribute('data-pq')){picker=Math.max(1,Math.min(CFG.maxPorPedido,picker+parseInt(t.getAttribute('data-pq'),10)));render()}
    else if(t.hasAttribute('data-add')){var n=t.getAttribute('data-add')==='picker'?picker:1;setQty(Math.min(CFG.maxPorPedido,qty+n));if(window.bzTrack)bzTrack('AddToCart',{content_name:CFG.producto,currency:'PEN',value:sub(n),num_items:n});open()}
    else if(t.id==='barPay'){pay()}
    else if(t.id==='cartPay'){if(PAGE)pay();else if(qty){location.href='/pago'}}
    else if(t.id==='codeBtn'){applyCode()}
    else if(t.id==='cpnOpen'){t.hidden=true;$('#cpnForm').hidden=false;var ci2=$('#codeIn');if(ci2)ci2.focus()}
    else if(t.id==='cpnRm'){cod=null;try{localStorage.removeItem('bz_cupon')}catch(e){}$('#codeIn').value='';$('#codeMsg').textContent='';render()}
  });
  document.addEventListener('keydown',function(ev){if(ev.target&&ev.target.id==='codeIn'&&ev.key==='Enter'){ev.preventDefault();applyCode()}});
  document.addEventListener('change',function(ev){if(ev.target.name==='zona'){zona=ev.target.value;dist='';resetCity=true;save();render()}if(ev.target.name==='ciudad'&&zona==='lima'){dist=ev.target.value;save();render()}if(/^(email|nombre1|nombre2|apellidos|celular)$/.test(ev.target.name)){var ef=$('#cartForm [name="email"]'),ev2=((ef&&ef.value)||'').trim();if(/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(ev2)&&qty>0){var nm=['nombre1','nombre2','apellidos'].map(function(k){var e=$('#cartForm [name="'+k+'"]');return e?e.value.trim():''}).filter(Boolean).join(' '),cf=$('#cartForm [name="celular"]');try{fetch('/api/carrito',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:ev2,nombre:nm,celular:cf?cf.value:'',qty:qty,zona:zona}),keepalive:true}).catch(function(){})}catch(e){}}}});
  document.addEventListener('keydown',function(ev){if(ev.key==='Escape')close();if(ev.key==='Enter'&&ev.target.id==='codeIn'){ev.preventDefault();applyCode()}});
  document.addEventListener('submit',function(ev){ev.preventDefault();pay()});
  fetch('/api/config',{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r}).catch(function(){return fetch('/config.json',{cache:'no-store'})}).then(function(r){return r.json()}).then(function(c){CFG=c}).catch(function(){}).then(function(){load();fillStatic();render();if(PAGE)autoCoupon()});
  load();fillStatic();render();
  fetch('/api/config?geo=1',{cache:'no-store'}).then(function(r){return r.ok?r.json():null}).then(function(g){if(g&&g.tasa){LOC=g;addLoc()}}).catch(function(){});
  if(PAGE&&window.IntersectionObserver){var pb0=$('#cartPay'),bar0=$('#pgBar');if(pb0&&bar0)new IntersectionObserver(function(es){bar0.classList.toggle('off',es[0].isIntersecting)}).observe(pb0)}
})();
