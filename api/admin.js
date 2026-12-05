// Panel de pedidos. Variables en Vercel: ADMIN_PASSWORD y SUPABASE_SERVICE_KEY.
const crypto = require('crypto'); const cfg = require('../config.json'); const db = require('./_db');
const igual = (a, b) => { const x = Buffer.from(String(a)), y = Buffer.from(String(b)); return x.length === y.length && crypto.timingSafeEqual(x, y); };
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw || !db.ok()) return res.status(501).json({ error: 'no_configurado' });
  if (!igual(req.headers['x-admin-key'] || '', pw)) return res.status(401).json({ error: 'clave' });
  try {
    if (req.method === 'GET') {
      const [pedidos, espera, codigos, subs, sorEst, sorteos, reclamos, comunidad, resenas] = await Promise.all([
        db.q('bluzzo_pedidos?select=*&order=created_at.desc&limit=500'),
        db.q('bluzzo_espera?select=*&order=created_at.desc&limit=500'),
        db.q('bluzzo_codigos?select=*&order=created_at.desc'),
        db.q('bluzzo_suscriptores?select=*&order=created_at.desc&limit=1000').catch(() => []),
        db.q('bluzzo_sorteo_estado?select=*').catch(() => []),
        db.q('bluzzo_sorteos?select=*&order=created_at.desc&limit=100').catch(() => []),
        db.q('bluzzo_reclamos?select=*&order=created_at.desc&limit=200').catch(() => []),
        db.q('bluzzo_comunidad?select=*&order=created_at.desc&limit=200').catch(() => []),
        db.q('bluzzo_resenas?select=*&order=created_at.desc&limit=200').catch(() => [])
      ]);
      const mail = require('./_mail'), base = (cfg.siteUrl || '').replace(/\/$/, '');
      pedidos.forEach((p) => { p.resena_url = base + '/resena?ref=' + encodeURIComponent(p.ref) + '&t=' + mail.firma('resena:' + p.ref); });
      const dr = await db.drop();
      const vivos = pedidos.filter(p => p.estado !== 'cancelado' && (p.drop_n || 1) === dr.n);
      return res.status(200).json({
        pedidos, espera, codigos, drop: dr, reclamos, comunidad, resenas, suscriptores: subs, sorteo_estado: sorEst, sorteos,
        resumen: { pedidos: vivos.length, libros: vivos.reduce((a, p) => a + p.cantidad, 0), total: vivos.reduce((a, p) => a + Number(p.total), 0), cupos: dr.cupos }
      });
    }
    if (req.method === 'POST') {
      const b = db.body(req);
      if (b.accion === 'estado') {
        if (!['pagado', 'enviado', 'entregado', 'cancelado'].includes(b.estado)) return res.status(400).json({ error: 'estado' });
        await db.q('bluzzo_pedidos?id=eq.' + encodeURIComponent(db.txt(b.id, 50)), { method: 'PATCH', prefer: 'return=minimal', body: { estado: b.estado } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'codigo') {
        const codigo = db.txt(b.codigo, 30).toUpperCase().replace(/[^A-Z0-9_-]/g, '');
        const valor = Number(b.valor);
        if (!codigo || !(valor > 0) || !['porcentaje', 'monto'].includes(b.tipo)) return res.status(400).json({ error: 'datos' });
        if (b.tipo === 'porcentaje' && valor > 100) return res.status(400).json({ error: 'datos' });
        await db.q('bluzzo_codigos?on_conflict=codigo', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
          body: { codigo, tipo: b.tipo, valor, activo: true, max_usos: b.max_usos ? parseInt(b.max_usos, 10) : null, vence: b.vence || null } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'sorteo_check') {
        const mes = db.txt(b.mes, 7), correo = db.txt(b.correo, 120).toLowerCase();
        if (!/^\d{4}-\d{2}$/.test(mes) || !correo) return res.status(400).json({ error: 'datos' });
        await db.q('bluzzo_sorteo_estado?on_conflict=mes,correo', { method: 'POST', prefer: 'resolution=merge-duplicates,return=minimal',
          body: { mes, correo, sigue: !!b.sigue, historia: !!b.historia, updated_at: new Date().toISOString() } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'sorteo_ganador') {
        const mes = db.txt(b.mes, 7);
        if (!/^\d{4}-\d{2}$/.test(mes)) return res.status(400).json({ error: 'datos' });
        await db.q('bluzzo_sorteos', { method: 'POST', prefer: 'return=minimal', body: { mes, nombre: db.txt(b.nombre, 80), correo: db.txt(b.correo, 120), celular: db.txt(b.celular, 20), ref: db.txt(b.ref, 30), premio: db.txt(b.premio, 80), entradas: parseInt(b.entradas, 10) || 0 } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'drop_guardar' || b.accion === 'drop_nuevo') {
        const cur = await db.drop();
        const num = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : null);
        const cupos = parseInt(b.cupos, 10), precio = num(b.precio), par = num(b.precioPar), p5 = Number.isFinite(Number(b.precioPack5)) && Number(b.precioPack5) >= 0 ? Number(b.precioPack5) : 0, normal = num(b.precioNormal) || precio, max = parseInt(b.maxPorPedido, 10) || cur.maxPorPedido;
        if (!(cupos >= 1 && cupos <= 100000) || !precio || !par || !(max >= 1 && max <= 20)) return res.status(400).json({ error: 'datos' });
        const nuevo = b.accion === 'drop_nuevo';
        await db.guardarDrop({ n: nuevo ? cur.n + 1 : cur.n, cupos, precio, precioPar: par, precioPack5: p5, precioNormal: normal, maxPorPedido: max, entrega: db.txt(b.entrega, 60) || cur.entrega, pausado: nuevo ? false : !!b.pausado });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'reclamo_resp') {
        const estado = b.estado === 'respondido' ? 'respondido' : 'pendiente';
        await db.q('bluzzo_reclamos?id=eq.' + encodeURIComponent(db.txt(b.id, 50)), { method: 'PATCH', prefer: 'return=minimal', body: { estado, respuesta: db.txt(b.respuesta, 1500) || null, respondido_at: estado === 'respondido' ? new Date().toISOString() : null } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'comunidad_subir') {
        const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data || ''));
        if (!m) return res.status(400).json({ error: 'imagen' });
        const buf = Buffer.from(m[1], 'base64');
        if (buf.length < 1000 || buf.length > 3000000) return res.status(400).json({ error: 'tamano' });
        const id = crypto.randomUUID(), ruta = id + '.jpg';
        const url = await db.subirObjeto('comunidad', ruta, buf, 'image/jpeg');
        await db.q('bluzzo_comunidad', { method: 'POST', prefer: 'return=minimal', body: { id, url, ruta, usuario: db.txt(b.usuario, 40).replace(/^@/, ''), texto: db.txt(b.texto, 140) } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'comunidad_visible') {
        await db.q('bluzzo_comunidad?id=eq.' + encodeURIComponent(db.txt(b.id, 50)), { method: 'PATCH', prefer: 'return=minimal', body: { visible: !!b.visible } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'comunidad_borrar') {
        const id = encodeURIComponent(db.txt(b.id, 50));
        const f = await db.q('bluzzo_comunidad?select=ruta&id=eq.' + id);
        await db.q('bluzzo_comunidad?id=eq.' + id, { method: 'DELETE', prefer: 'return=minimal' });
        if (f && f[0]) await db.borrarObjeto('comunidad', f[0].ruta);
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'contacto_borrar') {
        const esSub = b.tipo === 'subs';
        const v = db.txt(b.valor, 200);
        if (!v) return res.status(400).json({ error: 'valor' });
        await db.q((esSub ? 'bluzzo_suscriptores?correo=eq.' : 'bluzzo_espera?contacto=eq.') + encodeURIComponent(v), { method: 'DELETE', prefer: 'return=minimal' });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'difundir') {
        const mail = require('./_mail');
        const asunto = db.txt(b.asunto, 120), mensaje = db.txt(b.mensaje, 3000);
        if (!asunto || !mensaje) return res.status(400).json({ error: 'faltan_datos' });
        if (!mail.ok()) return res.status(501).json({ error: 'correo_no_configurado' });
        if (b.prueba) {
          const to = db.txt(b.prueba, 120).toLowerCase();
          const r = await mail.lote([Object.assign({ to, subject: '[Prueba] ' + asunto }, mail.novedad(to, mensaje, b.cta))]);
          return res.status(200).json(r);
        }
        const [subs, esp, bajas] = await Promise.all([db.q('bluzzo_suscriptores?select=correo&limit=5000'), db.q('bluzzo_espera?select=contacto&tipo=eq.correo&limit=5000'), db.q('bluzzo_bajas?select=correo&limit=5000')]);
        const fuera = new Set((bajas || []).map((x) => x.correo));
        const lista = Array.from(new Set((b.solo === 'espera' ? [] : (subs || []).map((x) => x.correo)).concat((esp || []).map((x) => String(x.contacto).toLowerCase())))).filter((c) => c && !fuera.has(c));
        const r = await mail.lote(lista.map((to) => Object.assign({ to, subject: asunto }, mail.novedad(to, mensaje, b.cta))));
        return res.status(200).json(Object.assign({ total: lista.length }, r));
      }
      if (b.accion === 'resena_aprobar') {
        await db.q('bluzzo_resenas?id=eq.' + encodeURIComponent(db.txt(b.id, 50)), { method: 'PATCH', prefer: 'return=minimal', body: { aprobada: !!b.aprobada } });
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'resena_borrar') {
        const id = encodeURIComponent(db.txt(b.id, 50));
        const f = await db.q('bluzzo_resenas?select=ruta&id=eq.' + id);
        await db.q('bluzzo_resenas?id=eq.' + id, { method: 'DELETE', prefer: 'return=minimal' });
        if (f && f[0] && f[0].ruta) await db.borrarObjeto('comunidad', f[0].ruta);
        return res.status(200).json({ ok: true });
      }
      if (b.accion === 'codigo_activo') {
        await db.q('bluzzo_codigos?codigo=eq.' + encodeURIComponent(db.txt(b.codigo, 30)), { method: 'PATCH', prefer: 'return=minimal', body: { activo: !!b.activo } });
        return res.status(200).json({ ok: true });
      }
    }
    res.status(400).json({ error: 'accion' });
  } catch (e) { res.status(500).json({ error: 'db' }); }
};
