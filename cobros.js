// Seguimiento de cobros por obra: lo acordado, lo facturado, lo pagado y lo que te deben.
// Lógica sin pantalla, para poder probarla.

export const TIPOS_DOC = { factura: 'Factura', boleta: 'Boleta de honorarios', anticipo: 'Anticipo', estado: 'Estado de pago', otro: 'Otro cobro' };
export const ESTADOS_OBRA = { curso: 'En curso', terminada: 'Terminada', cerrada: 'Pagada y cerrada' };
export const ESTADOS_COBRO = { pagado: 'Pagado', parcial: 'Abonado', pendiente: 'Pendiente', vencido: 'Vencido' };

const n = (x) => Math.max(0, Number(x) || 0);
export const hoyISO = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

// Estado de un documento de cobro: pagado, abonado, pendiente o vencido (si pasó la fecha de vencimiento)
export function estadoCobro(c, hoy = hoyISO()) {
  const monto = n(c.monto); const pagado = n(c.pagado);
  if (monto > 0 && pagado >= monto) return 'pagado';
  if (c.vence && c.vence < hoy) return 'vencido';
  return pagado > 0 ? 'parcial' : 'pendiente';
}
export const saldoCobro = (c) => Math.max(0, n(c.monto) - n(c.pagado));
export const diasVencido = (c, hoy = hoyISO()) => (c.vence && c.vence < hoy && saldoCobro(c) > 0 ? Math.round((new Date(hoy) - new Date(c.vence)) / 86400000) : 0);

// Números de una obra
export function resumenObra(o, hoy = hoyISO()) {
  const cobros = o.cobros || [];
  const acordado = n(o.monto);
  const facturado = cobros.reduce((a, c) => a + n(c.monto), 0);
  const pagado = cobros.reduce((a, c) => a + Math.min(n(c.pagado), n(c.monto)), 0);
  const porCobrar = cobros.reduce((a, c) => a + saldoCobro(c), 0); // documentos emitidos sin pagar
  const vencido = cobros.filter((c) => estadoCobro(c, hoy) === 'vencido').reduce((a, c) => a + saldoCobro(c), 0);
  const porFacturar = Math.max(0, acordado - facturado); // trabajo acordado que aún no cobras
  const teDeben = porCobrar + porFacturar; // todo lo que falta que te paguen
  const avance = acordado ? Math.min(100, Math.round((pagado / acordado) * 100)) : (facturado ? Math.round((pagado / facturado) * 100) : 0);
  return { acordado, facturado, pagado, porCobrar, vencido, porFacturar, teDeben, avance };
}

// Totales de todas las obras (las cerradas no suman deuda)
export function resumenGeneral(obras, hoy = hoyISO()) {
  const mes = hoy.slice(0, 7);
  let teDeben = 0; let vencido = 0; let porFacturar = 0; let cobradoMes = 0; let conSaldo = 0;
  for (const o of obras) {
    for (const c of o.cobros || []) if (n(c.pagado) && (c.fechaPago || '').startsWith(mes)) cobradoMes += Math.min(n(c.pagado), n(c.monto));
    if (o.estado === 'cerrada') continue;
    const r = resumenObra(o, hoy);
    teDeben += r.teDeben; vencido += r.vencido; porFacturar += r.porFacturar;
    if (r.teDeben > 0) conSaldo++;
  }
  return { teDeben, vencido, porFacturar, cobradoMes, conSaldo };
}

export function nuevaObra(datos = {}, id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)) {
  return { id, nombre: '', clienteId: '', cliente: '', cotizacionId: '', monto: '', estado: 'curso', inicio: hoyISO(), notas: '', cobros: [], ...datos };
}
export function nuevoCobro(datos = {}, id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)) {
  return { id, tipo: 'factura', numero: '', glosa: '', fecha: hoyISO(), vence: '', monto: '', pagado: 0, fechaPago: '', ...datos };
}

// Texto para recordar un cobro por WhatsApp
export function textoRecordatorio(o, c, perfil = {}, pesos = (x) => `$ ${Math.round(x).toLocaleString('es-CL')}`, fecha = (x) => x) {
  const doc = `${TIPOS_DOC[c.tipo] || 'Cobro'}${c.numero ? ` N° ${c.numero}` : ''}`;
  return [
    `Hola${o.cliente ? ` ${o.cliente}` : ''}, te escribo por ${o.nombre ? `la obra *${o.nombre}*` : 'el trabajo realizado'}.`,
    `Queda pendiente la ${doc} por *${pesos(saldoCobro(c))}*${n(c.pagado) ? ` (ya abonaste ${pesos(n(c.pagado))})` : ''}${c.vence ? `, con vencimiento el ${fecha(c.vence)}` : ''}.`,
    'Quedo atento para coordinar el pago. ¡Gracias!',
    perfil.empresa || perfil.nombre || null,
  ].filter(Boolean).join('\n');
}
