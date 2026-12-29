// PRUEBA TEMPORAL de la API de Conversiones. Se borra al terminar la prueba.
// Protegido con ADMIN_PASSWORD (cabecera x-admin-key). Envía UN Purchase de prueba con test_event_code
// (solo aparece en "Probar eventos" de Meta). No toca la base de datos, ni stock, ni correos, ni avisos.
const crypto = require('crypto');
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return res.status(501).json({ error: 'no_configurado' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'usa_POST' });
  if (!igual(req.headers['x-admin-key'] || '', pw)) return res.status(401).json({ error: 'clave' });
  const r = await require('./_meta').compra({
    ref: 'PRUEBA-' + Date.now().toString(36).toUpperCase(), total: 99, valor: 99, qty: 1,
    email: 'prueba@bluzzo.shop', nombre: 'Prueba Bluzzo', celular: '', ciudad: 'Lima',
    ip: String(req.headers['x-forwarded-for'] || '').split(',')[0].trim(), ua: String(req.headers['user-agent'] || '').slice(0, 300),
    testCode: 'TEST17273'
  });
  return res.status(200).json(r === false ? { ok: false, motivo: 'falta META_CAPI_TOKEN o el pixel' } : r);
};
