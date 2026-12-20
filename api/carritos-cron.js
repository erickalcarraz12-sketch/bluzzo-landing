// Tarea diaria (Vercel Cron): envía UN recordatorio a quien dejó su correo al iniciar el pago y no compró.
// Variable en Vercel: CRON_SECRET (Vercel la envía sola como "Authorization: Bearer ..." al ejecutar la tarea).
const db = require('./_db');
const mail = require('./_mail');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const s = process.env.CRON_SECRET;
  if (!s) return res.status(501).json({ error: 'sin_secreto' });
  if (req.headers.authorization !== 'Bearer ' + s) return res.status(401).json({ error: 'no_autorizado' });
  if (!db.ok() || !mail.ok()) return res.status(200).json({ enviados: 0, motivo: 'sin_configuracion' });
  const h = (n) => new Date(Date.now() - n * 3600e3).toISOString();
  let enviados = 0, omitidos = 0;
  try {
    const rows = await db.q('bluzzo_carritos?select=*&comprado=eq.false&actualizado=lt.' + encodeURIComponent(h(2)) + '&actualizado=gt.' + encodeURIComponent(h(72)) +
      '&or=(recordado_en.is.null,recordado_en.lt.' + encodeURIComponent(h(24 * 14)) + ')&order=actualizado.asc&limit=50');
    for (const r of rows || []) {
      const c = encodeURIComponent(r.correo);
      const baja = await db.q('bluzzo_bajas?select=correo&correo=eq.' + c).catch(() => []);
      const compro = await db.q('bluzzo_pedidos?select=ref&email=ilike.' + c + '&created_at=gt.' + encodeURIComponent(r.actualizado)).catch(() => []);
      if ((baja && baja.length) || (compro && compro.length)) { omitidos++; await db.q('bluzzo_carritos?correo=eq.' + c, { method: 'PATCH', prefer: 'return=minimal', body: { comprado: !!(compro && compro.length), recordado_en: new Date().toISOString() } }).catch(() => {}); continue; }
      const m = mail.carritoAbandonado(r.correo, r.nombre);
      const ok = await mail.send({ to: r.correo, subject: m.subject, html: m.html });
      if (ok) { enviados++; await db.q('bluzzo_carritos?correo=eq.' + c, { method: 'PATCH', prefer: 'return=minimal', body: { recordado_en: new Date().toISOString() } }).catch(() => {}); }
    }
    return res.status(200).json({ enviados, omitidos });
  } catch (e) { return res.status(500).json({ error: 'fallo', enviados }); }
};
