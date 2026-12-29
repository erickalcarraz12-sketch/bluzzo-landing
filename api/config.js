// Configuración pública del sitio, con los valores del drop vigente
const cfg = require('../config.json'); const db = require('./_db');
// País del visitante → moneda local para mostrar precios referenciales (el cobro es siempre en soles)
const MON = { CL:'CLP', CO:'COP', EC:'USD', MX:'MXN', AR:'ARS', BO:'BOB', UY:'UYU', PY:'PYG', BR:'BRL', CR:'CRC', PA:'USD', DO:'DOP', GT:'GTQ', US:'USD', ES:'EUR' };
const FALLBACK = { CLP:260, COP:1050, USD:0.27, MXN:5.0, ARS:380, BOB:1.85, UYU:11, PYG:2100, BRL:1.5, CRC:140, DOP:16, GTQ:2.1, EUR:0.25 };
let RATES = null, RATES_AT = 0;
async function tasas() {
  if (RATES && Date.now() - RATES_AT < 12 * 3600e3) return RATES;
  try {
    const r = await fetch('https://open.er-api.com/v6/latest/PEN', { signal: AbortSignal.timeout(2500) });
    const j = await r.json();
    if (j && j.rates && j.rates.USD) { RATES = j.rates; RATES_AT = Date.now(); return RATES; }
  } catch (e) { /* tabla de respaldo */ }
  return RATES || FALLBACK;
}
module.exports = async (req, res) => {
  if (req.query && req.query.geo) {
    res.setHeader('Cache-Control', 'no-store');
    const pais = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
    const m = MON[pais];
    if (!m) return res.status(200).json({ pais });
    const t = await tasas();
    const r = t[m] || FALLBACK[m];
    // margen de 3 % para que la conversión del banco no te deje corto
    return res.status(200).json({ pais, moneda: m, tasa: r ? r * 1.03 : 0 });
  }
  res.setHeader('Cache-Control', 's-maxage=10, stale-while-revalidate=30');
  let d = null; try { d = await db.drop(); } catch (e) { /* config.json */ }
  const o = Object.assign({}, cfg);
  if (d) Object.assign(o, { precio: d.precio, precioNormal: d.precioNormal, precioPar: d.precioPar, precioPack5: d.precioPack5, entrega: d.entrega, maxPorPedido: d.maxPorPedido, drop: d.n });
  if (process.env.GOOGLE_MAPS_KEY) o.mapsKey = process.env.GOOGLE_MAPS_KEY; // clave pública del navegador (limitada a bluzzo.shop en Google Cloud)
  res.status(200).json(o);
};
