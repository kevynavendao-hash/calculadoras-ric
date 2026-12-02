import assert from 'node:assert/strict';
import test from 'node:test';
import * as C from '../cobros.js';
import * as V from '../verificacion.js';

const HOY = '2026-12-01';
test('estado de cada cobro', () => {
  assert.equal(C.estadoCobro({ monto: 100, pagado: 100 }, HOY), 'pagado');
  assert.equal(C.estadoCobro({ monto: 100, pagado: 40 }, HOY), 'parcial');
  assert.equal(C.estadoCobro({ monto: 100, pagado: 0, vence: '2026-11-15' }, HOY), 'vencido');
  assert.equal(C.estadoCobro({ monto: 100, pagado: 0, vence: '2026-12-20' }, HOY), 'pendiente');
  assert.equal(C.diasVencido({ monto: 100, pagado: 0, vence: '2026-11-15' }, HOY), 16);
});
test('resumen de una obra: pagado, por cobrar, vencido y por facturar', () => {
  const o = { monto: 1000000, cobros: [
    { monto: 500000, pagado: 500000, fechaPago: '2026-11-10' },
    { monto: 300000, pagado: 100000, vence: '2026-11-20' },
  ] };
  const r = C.resumenObra(o, HOY);
  assert.equal(r.facturado, 800000); assert.equal(r.pagado, 600000);
  assert.equal(r.porCobrar, 200000); assert.equal(r.vencido, 200000);
  assert.equal(r.porFacturar, 200000); assert.equal(r.teDeben, 400000); assert.equal(r.avance, 60);
});
test('resumen general ignora obras cerradas en la deuda y suma lo cobrado en el mes', () => {
  const obras = [
    { monto: 100, cobros: [{ monto: 100, pagado: 100, fechaPago: '2026-12-01' }] },
    { monto: 500, cobros: [{ monto: 200, pagado: 0 }] },
    { monto: 900, estado: 'cerrada', cobros: [] },
  ];
  const g = C.resumenGeneral(obras, HOY);
  assert.equal(g.teDeben, 500); assert.equal(g.cobradoMes, 100); assert.equal(g.conSaldo, 1);
});
test('recordatorio de cobro', () => {
  const s = C.textoRecordatorio({ nombre: 'Casa Pérez', cliente: 'Juan' }, { tipo: 'factura', numero: '45', monto: 120000, pagado: 20000 }, { nombre: 'Kevyn' });
  assert.match(s, /Hola Juan/); assert.match(s, /Factura N° 45/); assert.match(s, /100\.000/);
});

test('plantillas e informe nuevo', () => {
  const inf = V.nuevoInforme('inicial', { hoy: HOY });
  const a = V.avance(inf);
  assert.equal(a.total, V.PLANTILLAS.inicial.reduce((n, s) => n + s.items.length, 0));
  assert.equal(a.hechos, 0);
  assert.ok(inf.secciones[0].items[0].id);
  const p = V.plantillaDesde(inf.secciones);
  assert.equal(V.seccionesDesde(p)[1].items[0].texto, inf.secciones[1].items[0].texto);
  const s = V.nuevoInforme('spt', { hoy: HOY });
  assert.equal(s.datos.uso, 'ambas');
});
test('mediciones de circuito según tabla 19.1', () => {
  assert.equal(V.evaluarCircuito({}, '500').cumple, null);
  assert.equal(V.evaluarCircuito({ aFT: '0,6', tdis: '25' }, '500').cumple, true);
  const e = V.evaluarCircuito({ aFT: '0,4', tdis: '350', caida: '6' }, '500');
  assert.deepEqual(e.malos, ['aFT', 'tdis', 'caida']);
  assert.equal(V.evaluarCircuito({ aFT: '0,4' }, '250').cumple, true);
});
test('puesta a tierra: servicio 20 Ω u 80 Ω, protección Vs/I0', () => {
  let e = V.evaluarSPT({ uso: 'ambas', lecturas: [{ r: '18' }, { r: '22' }], vs: '50', i0: '0,03' });
  assert.equal(e.rFinal, 20); assert.equal(e.promedio, true); assert.equal(e.cumpleS, true);
  assert.equal(e.limProteccion, 1666.7); assert.equal(e.cumple, true);
  e = V.evaluarSPT({ uso: 'servicio', rFinal: '45' }); assert.equal(e.cumple, false);
  e = V.evaluarSPT({ uso: 'servicio', rFinal: '45', cond62: true }); assert.equal(e.cumple, true);
  e = V.evaluarSPT({ uso: 'proteccion', rFinal: '200', vs: '24', i0: '0,3' }); assert.equal(e.limProteccion, 80); assert.equal(e.cumple, false);
});
test('calibración de 24 meses y conclusión', () => {
  assert.equal(V.calibracionVigente('2024-12-01', HOY), true);
  assert.equal(V.calibracionVigente('2024-11-30', HOY), false);
  const inf = V.nuevoInforme('spt', { hoy: HOY });
  assert.match(V.conclusionSugerida(inf), /Faltan/);
  for (const s of inf.secciones) for (const i of s.items) i.estado = 'ok';
  inf.datos.rFinal = '10';
  assert.match(V.conclusionSugerida(inf), /conformes/);
  inf.secciones[0].items[0].estado = 'no';
  assert.match(V.conclusionSugerida(inf), /NO cumple/);
});
