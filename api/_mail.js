// Correos con Brevo (BREVO_API_KEY) o Resend (RESEND_API_KEY). Variables en Vercel:
//   BREVO_API_KEY   -> clave de API de Brevo (tiene prioridad sobre Resend)
//   RESEND_API_KEY  -> clave de API de Resend (si falta, no se envía nada y todo sigue funcionando)
//   MAIL_FROM       -> remitente verificado, p. ej.  Bluzzo <pedidos@tudominio.com>
//   MAIL_BCC        -> (opcional) tu correo, para recibir copia de cada confirmación
const cfg = require('../config.json');
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => 'S/ ' + (Number(n) % 1 ? Number(n).toFixed(2) : Number(n));

// Proveedor: Brevo si existe BREVO_API_KEY (https://brevo.com); si no, Resend.
const BREVO = () => !!process.env.BREVO_API_KEY;
const remitente = () => { const m = /^\s*(.*?)\s*<([^>]+)>\s*$/.exec(process.env.MAIL_FROM || ''); return m ? { name: m[1].replace(/^"|"$/g, '') || 'Bluzzo', email: m[2] } : { name: 'Bluzzo', email: (process.env.MAIL_FROM || '').trim() }; };
const brevoSend = (o) => fetch('https://api.brevo.com/v3/smtp/email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json', accept: 'application/json', 'api-key': process.env.BREVO_API_KEY },
  body: JSON.stringify({ sender: remitente(), to: [{ email: o.to }], bcc: o.bcc ? [{ email: o.bcc }] : undefined, subject: o.subject, htmlContent: o.html, headers: o.headers })
});
exports.ok = () => !!((process.env.BREVO_API_KEY || process.env.RESEND_API_KEY) && process.env.MAIL_FROM);

exports.send = async ({ to, subject, html, bcc }) => {
  if (!exports.ok() || !to) return false;
  try {
    if (BREVO()) { const r = await brevoSend({ to, bcc, subject, html }); return r.ok; }
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.RESEND_API_KEY },
      body: JSON.stringify({ from: process.env.MAIL_FROM, to: [to], bcc: bcc ? [bcc] : undefined, subject, html })
    });
    return r.ok;
  } catch (e) { return false; }
};

// ---- Diseño editorial: blanco, tipografía grande, filetes finos, azul Bluzzo ----
// El azul va con degradado para que Gmail en modo oscuro no lo invierta a lila.
const AZ = 'background-color:#0826AA;background-image:linear-gradient(#0826AA,#0826AA)';
const F = "font-family:'Helvetica Neue',Helvetica,Arial,sans-serif";
const H1 = (t) => `<h1 style="margin:0 0 16px;${F};font-size:36px;line-height:1.04;font-weight:900;letter-spacing:-.02em;text-transform:uppercase;color:#0A0A0A">${t}</h1>`;
const H2 = (t) => `<div style="margin:34px 0 4px;${F};font-size:12px;line-height:1.2;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#0826AA">${t}</div>`;
const P = (t) => `<p style="margin:0 0 18px;${F};font-size:15px;line-height:1.65;color:#3A3A3A">${t}</p>`;
const btn = (href, txt) => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 0"><tr><td bgcolor="#0826AA" style="${AZ}"><a href="${href}" style="display:inline-block;padding:17px 34px;${F};font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#ffffff;text-decoration:none">${txt}</a></td></tr></table>`;
const paso = (n, t, d) => `<tr><td valign="top" width="44" style="padding:16px 0;border-bottom:1px solid #E6E6E6;${F};font-size:22px;font-weight:300;color:#0826AA">${n}</td><td style="padding:16px 0;border-bottom:1px solid #E6E6E6;${F};font-size:15px;line-height:1.5;color:#3A3A3A"><b style="color:#0A0A0A">${t}</b><br>${d}</td></tr>`;
const pasos = (arr) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E6E6E6;margin:8px 0 0">${arr.map((x, i) => paso(String(i + 1).padStart(2, '0'), x[0], x[1])).join('')}</table>`;
const bandaAzul = (t) => `<tr><td bgcolor="#0826AA" style="${AZ};padding:30px 32px 34px"><img src="${BASE}/img/logo-blanco.png" width="120" alt="Bluzzo" style="display:block;border:0;height:auto">${t ? `<div style="margin-top:34px;${F};font-size:12px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#ffffff;opacity:.85">${t}</div>` : ''}</td></tr>`;
const heroImg = () => `<tr><td style="padding:0;line-height:0;font-size:0"><img src="${BASE}/img/email-hero.jpg" width="560" alt="Bluzzo. Tu idea sobre el blu." style="display:block;width:100%;max-width:560px;height:auto;border:0"></td></tr>`;

const wrap = (inner, top, sinWa) => `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"></head>
<body style="margin:0;padding:0;background:#ffffff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#ffffff"><tr><td align="center" style="padding:0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;${F};color:#0A0A0A">
${top || bandaAzul()}
<tr><td style="padding:40px 32px 36px;background:#ffffff">${inner}</td></tr>
<tr><td style="padding:26px 32px 36px;border-top:1px solid #E6E6E6;text-align:left;${F};font-size:11px;line-height:1.9;letter-spacing:.12em;text-transform:uppercase;color:#6B6B6B">
  <img src="${BASE}/img/logo-azul.png" width="84" alt="Bluzzo" style="display:block;border:0;height:auto;margin:0 0 14px">
  <a href="https://www.instagram.com/bluzzo.pe" style="color:#0A0A0A;text-decoration:none;font-weight:700">Instagram</a>${sinWa ? '' : ` &nbsp;&nbsp; <a href="https://wa.me/${cfg.whatsapp}" style="color:#0A0A0A;text-decoration:none;font-weight:700">WhatsApp</a>`} &nbsp;&nbsp; <a href="${BASE}" style="color:#0A0A0A;text-decoration:none;font-weight:700">Tienda</a><br>Bluzzo · Lima, Perú
</td></tr>
</table></td></tr></table></body></html>`;

exports.confirmacionPedido = (p) => {
  const prov = /agencia|shalom/i.test(p.zona || '');
  const fila = (a, b, fuerte) => `<tr><td style="padding:12px 0;border-bottom:1px solid #E6E6E6;${F};font-size:14px;color:#6B6B6B">${a}</td><td style="padding:12px 0;border-bottom:1px solid #E6E6E6;text-align:right;${F};font-size:14px;font-weight:${fuerte ? 900 : 700};color:#0A0A0A">${b}</td></tr>`;
  const html = wrap(`${H1('Pago recibido,<br>' + esc((p.nombre || '').split(' ')[0]) + '.')}
${P('Tu notebook Bluzzo ya está reservado en el primer drop. Tu referencia es <b style="color:#0826AA">' + esc(p.ref) + '</b>: guárdala por si necesitas escribirnos.')}
${H2('Tu pedido')}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #0A0A0A;margin-top:8px">
${fila('Notebooks', esc(p.cantidad) + ' × ' + esc(cfg.producto))}${fila('Regalo', 'Bolígrafo de gel blanco por notebook')}${fila('Envío', esc(p.zona) + ' · ' + (Number(p.envio) > 0 ? money(p.envio) : 'gratis'))}${p.descuento ? fila('Descuento', '− ' + money(p.descuento)) : ''}${p.comision > 0 ? fila('Cargo por pago en línea', money(p.comision)) : ''}${fila('Entrega estimada', esc(cfg.entrega))}${fila('Total pagado', money(p.total), true)}</table>
${H2('Qué sigue')}
${pasos([['Confirmamos tu dirección', 'Pronto nos comunicaremos contigo para verificar tus datos de entrega.'], ['Producimos tu notebook', 'Se imprime el lote del primer drop.'], ['Te avisamos cuando sale', 'Recibes el aviso de envío y listo: a dibujar tu idea sobre el blu.']])}
${H2('Datos de entrega')}
${P(esc(p.nombre) + ' · ' + esc(p.celular) + '<br>' + esc(p.direccion) + (p.ciudad ? ', ' + esc(p.ciudad) : '') + (prov ? '<br><i>Recojo en agencia Shalom: te avisamos cuando tu pedido llegue a la agencia.</i>' : ''))}
${P('<b style="color:#0A0A0A">Pronto nos comunicaremos contigo</b> para confirmar tu dirección y coordinar la entrega de tu notebook.')}
<p style="margin:22px 0 0;${F};font-size:13px"><a href="${BASE}/api/boleta?ref=${encodeURIComponent(p.ref)}&t=${exports.firma('boleta:' + p.ref)}" style="color:#0826AA;font-weight:700">Descargar comprobante (PDF)</a></p>`, bandaAzul('Reserva confirmada · ' + esc(p.ref)), true);
  return { subject: 'Tu reserva Bluzzo está confirmada · ' + p.ref, html };
};

exports.confirmacionEspera = () => ({
  subject: 'Estás en la lista de espera de Bluzzo',
  html: wrap(`${H1('Estás<br>en la lista.')}
${P('Te avisaremos a este correo antes que a nadie cuando abramos el próximo drop del <b style="color:#0A0A0A">Bluzzo Blueprint Notebook</b>: hojas azules tipo plano, tamaño A5, con bolígrafo de gel blanco de regalo.')}
${btn(BASE + '/#producto', 'Ver el notebook')}`, heroImg())
});

exports.wrapPublic = (inner) => wrap(inner);

// ---- Boletín: bienvenida y avisos masivos, con enlace de baja ----
const crypto = require('crypto');
const BASE = (cfg.siteUrl || 'https://bluzzo-toketap.vercel.app').replace(/\/$/, '');
const firma = (c) => crypto.createHmac('sha256', process.env.SUPABASE_SERVICE_KEY || 'x').update(String(c).toLowerCase()).digest('hex').slice(0, 32);
exports.firma = firma;
exports.bajaUrl = (c) => BASE + '/api/suscribir?c=' + encodeURIComponent(c) + '&t=' + firma(c);
const pie = (c) => `<p style="margin:30px 0 0;padding-top:16px;border-top:1px solid #E6E6E6;${F};font-size:11px;line-height:1.6;color:#8A8A8A">Recibes este correo porque te suscribiste en Bluzzo. <a href="${exports.bajaUrl(c)}" style="color:#8A8A8A">Darme de baja</a></p>`;

exports.bienvenida = (c) => ({
  subject: 'Bienvenido a Bluzzo',
  html: wrap(`${H1('Ya eres<br>parte de Bluzzo.')}
${P('Gracias por suscribirte. Bluzzo es un notebook de hojas azules tipo plano, hecho para dibujar y anotar con bolígrafo de gel blanco: <i>tu idea sobre el blu</i>.')}
${H2('Tu cupón de bienvenida')}
${P('Usa el código <b style="font-size:20px;letter-spacing:1px">BIENVENIDO10</b> en tu carrito y obtén <b>10% de descuento</b> en tu primera compra. El envío lo eliges al pagar: recojo en agencia Shalom o a domicilio.')}
${H2('Qué recibirás')}
${pasos([['Aviso antes que nadie', 'Cuando abramos un nuevo drop, te escribimos primero.'], ['Novedades y promociones', 'Solo lo importante, sin llenarte la bandeja.']])}
<div style="height:30px;line-height:30px;font-size:0">&nbsp;</div>${btn(BASE + '/#producto', 'Ver el notebook')}${pie(c)}`, heroImg())
});

exports.carritoAbandonado = (c, nombre) => ({
  subject: 'Tu notebook Bluzzo sigue esperándote',
  html: wrap(`${H1('Tu notebook<br>sigue esperándote.')}
${P((nombre ? esc(String(nombre).split(/\s+/)[0]) + ', dejaste' : 'Dejaste') + ' un Bluzzo en tu carrito. Se vende por tandas y hasta agotar stock, así que no queremos que te quedes sin el tuyo.')}
${H2('Un empujoncito')}
${P('Usa el código <b style="font-size:20px;letter-spacing:1px">BIENVENIDO10</b> y llévate <b>10% de descuento</b>. El bolígrafo de gel blanco va de regalo con tu notebook.')}
<div style="height:10px;line-height:10px;font-size:0">&nbsp;</div>${btn(BASE + '/?cupon=BIENVENIDO10#producto', 'Volver a mi carrito')}
<p style="margin:30px 0 0;padding-top:16px;border-top:1px solid #E6E6E6;${F};font-size:11px;line-height:1.6;color:#8A8A8A">Recibes este único recordatorio porque dejaste tu correo al iniciar una compra en Bluzzo. <a href="${exports.bajaUrl(c)}" style="color:#8A8A8A">No quiero más correos</a></p>`, heroImg())
});

exports.novedad = (c, mensaje, cta) => ({
  html: wrap(String(mensaje).split(/\n{2,}/).map((p) => P(esc(p).replace(/\n/g, '<br>'))).join('') +
    btn(BASE + (cta || '/#producto'), 'Ver el notebook') + pie(c), heroImg())
});

// Envío por lotes (Resend /emails/batch, hasta 100 por llamada)
exports.lote = async (items) => {
  if (!exports.ok()) return { enviados: 0, fallidos: items.length, sinConfig: true };
  let ok = 0, mal = 0;
  for (let i = 0; i < items.length; i += 100) {
    const parte = items.slice(i, i + 100);
    try {
      if (BREVO()) { for (const x of parte) { const r = await brevoSend({ to: x.to, subject: x.subject, html: x.html, headers: { 'List-Unsubscribe': '<' + exports.bajaUrl(x.to) + '>' } }); if (r.ok) ok++; else mal++; } continue; }
      const r = await fetch('https://api.resend.com/emails/batch', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.RESEND_API_KEY }, body: JSON.stringify(parte.map((x) => ({ from: process.env.MAIL_FROM, to: [x.to], subject: x.subject, html: x.html, headers: { 'List-Unsubscribe': '<' + exports.bajaUrl(x.to) + '>' } }))) });
      if (r.ok) ok += parte.length; else mal += parte.length;
    } catch (e) { mal += parte.length; }
  }
  return { enviados: ok, fallidos: mal };
};
