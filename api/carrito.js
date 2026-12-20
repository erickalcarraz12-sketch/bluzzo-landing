// Guarda el correo y el carrito de quien empezó a pagar, para enviarle un solo recordatorio si no termina la compra.
const db = require('./_db');
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method === 'GET') return require('./_carritos_cron')(req, res); // la tarea diaria de Vercel entra por aquí
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  const b = db.body(req);
  const correo = db.txt(b.email, 100).toLowerCase();
  const qty = parseInt(b.qty, 10);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(correo) || !(qty >= 1 && qty <= 20)) return res.status(400).json({ error: 'datos' });
  if (!db.ok()) return res.status(200).json({ ok: false });
  try {
    const baja = await db.q('bluzzo_bajas?select=correo&correo=eq.' + encodeURIComponent(correo));
    if (baja && baja.length) return res.status(200).json({ ok: true });
    await db.q('bluzzo_carritos?on_conflict=correo', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal', body: {
      correo, nombre: db.txt(b.nombre, 80) || null, cantidad: qty, zona: db.txt(b.zona, 20) || null, actualizado: new Date().toISOString(), comprado: false } });
    return res.status(200).json({ ok: true });
  } catch (e) { return res.status(200).json({ ok: false }); }
};
