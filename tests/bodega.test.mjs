import assert from 'node:assert/strict';
import test from 'node:test';
import * as B from '../bodega.js';
import * as R from '../respaldo.js';

const F = '2026-12-05';
const bodega = () => B.iniciarBodega({ activa: true, materiales: [
  B.nuevoMaterial({ desc: 'Cable THHN 2,5 mm² rojo', unidad: 'm', stock: 100, minimo: 20 }, 'cab'),
  B.nuevoMaterial({ desc: 'Interruptor automático 1x16 A', unidad: 'un', stock: 3, minimo: '' }, 'aut'),
] });
const cot = (estado = 'borrador') => ({ id: 'q1', numero: '0007', estado, items: [
  { grupo: 'mat', desc: 'cable thhn 2,5 mm2 rojo', cant: 10 }, // no coincide (mm2 ≠ mm²)
  { grupo: 'mat', desc: 'CABLE THHN 2,5 MM² ROJO', cant: 30 },
  { grupo: 'mat', desc: 'Cable THHN 2,5 mm² rojo', cant: 15 },
  { grupo: 'mat', desc: 'Interruptor automatico 1x16 A', cant: 5 }, // sin tilde: coincide
  { grupo: 'mo', desc: 'Interruptor automático 1x16 A', cant: 1 }, // mano de obra: no cuenta
] });

test('necesidades: enlaza por nombre sin mayúsculas ni tildes y solo materiales', () => {
  assert.deepEqual(B.necesidades(bodega(), cot()), { cab: 45, aut: 5 });
});
test('revisar: avisa lo que falta y lo que queda bajo el mínimo, sin descontar en borrador', () => {
  const b = bodega(); const c = cot();
  const r = B.revisarCotizacion(b, c);
  assert.deepEqual(r.find((x) => x.id === 'aut'), { id: 'aut', desc: 'Interruptor automático 1x16 A', unidad: 'un', cant: 5, hay: 3, queda: -2, falta: 2, bajoMin: false });
  assert.equal(r.find((x) => x.id === 'cab').falta, 0);
  assert.deepEqual(B.sincronizar(b, c), []);
  assert.equal(b.materiales[0].stock, 100);
  c.items[2].cant = 70; // 100 m usados, quedan 0 <= mínimo 20
  assert.equal(B.revisarCotizacion(b, c).find((x) => x.id === 'cab').bajoMin, true);
});
test('aceptar descuenta, editar ajusta la diferencia y anular devuelve', () => {
  const b = bodega(); const c = cot();
  c.estado = 'aceptada';
  assert.deepEqual(B.sincronizar(b, c), [], 'sin forzar no toca una aceptada sin registro');
  const ch = B.sincronizar(b, c, { forzar: true, fecha: F });
  assert.equal(ch.length, 2);
  assert.equal(b.materiales[0].stock, 55); assert.equal(b.materiales[1].stock, -2);
  assert.deepEqual(c.bodegaDesc, { cab: 45, aut: 5 });
  assert.equal(B.textoCambios(ch), '2 materiales descontados de la bodega');
  // la vista sigue mostrando lo que había antes de descontar
  assert.equal(B.revisarCotizacion(b, c).find((x) => x.id === 'cab').hay, 100);
  // cambiar cantidades: se mueve solo la diferencia y se junta en el mismo movimiento
  c.items[2].cant = 5; B.sincronizar(b, c, { fecha: F });
  assert.equal(b.materiales[0].stock, 65);
  c.items[2].cant = 1; B.sincronizar(b, c, { fecha: F });
  assert.equal(b.materiales[0].stock, 69);
  assert.equal(b.movs.filter((m) => m.id === 'cab').length, 2); // salida + devolución
  // rechazar: todo vuelve
  c.estado = 'rechazada';
  const back = B.sincronizar(b, c, { fecha: F });
  assert.equal(b.materiales[0].stock, 100); assert.equal(b.materiales[1].stock, 3);
  assert.equal(c.bodegaDesc, undefined);
  assert.equal(B.textoCambios(back), '2 materiales devueltos a la bodega');
});
test('eliminar una cotización aceptada devuelve el material', () => {
  const b = bodega(); const c = cot('aceptada');
  B.sincronizar(b, c, { forzar: true });
  B.sincronizar(b, c, { eliminada: true });
  assert.equal(b.materiales[0].stock, 100); assert.equal(b.materiales[1].stock, 3);
});
test('bodega desactivada: sin alertas ni descuentos', () => {
  const b = bodega(); b.activa = false; b.materiales[0].stock = 5;
  const c = cot('aceptada');
  assert.deepEqual(B.sincronizar(b, c, { forzar: true }), []);
  assert.equal(c.bodegaDesc, undefined);
  assert.deepEqual(B.alertas(b), []);
  b.activa = true;
  assert.deepEqual(B.alertas(b).map((m) => m.id), ['cab']);
});
test('niveles, alertas, entradas y conteo', () => {
  const b = bodega();
  assert.equal(B.nivel(b.materiales[0]), 'ok');
  B.moverStock(b, 'cab', -85, 'salida', '', F);
  assert.equal(B.nivel(b.materiales[0]), 'bajo');
  B.ajustarStock(b, 'aut', 0, F);
  assert.equal(B.nivel(b.materiales[1]), 'agotado');
  // sin mínimo y en cero no alerta (no lo controlas); en negativo sí (debes material)
  assert.deepEqual(B.alertas(b).map((m) => m.id), ['cab']);
  B.moverStock(b, 'aut', -1, 'salida', '', F);
  assert.deepEqual(B.alertas(b).map((m) => m.id), ['cab', 'aut']);
  B.moverStock(b, 'cab', 0.1, 'entrada', '', F); B.moverStock(b, 'cab', 0.2, 'entrada', '', F);
  assert.equal(b.materiales[0].stock, 15.3);
  assert.deepEqual(b.movs.map((m) => m.motivo), ['salida', 'ajuste', 'salida', 'entrada', 'entrada']);
});
test('traer de mis materiales: solo materiales nuevos', () => {
  const b = bodega();
  const n = B.traerDeMisMateriales(b, [
    { desc: 'Cable THHN 2,5 mm² rojo', unidad: 'm', grupo: 'mat' },
    { desc: 'Caja de distribución', unidad: 'un', grupo: 'mat', cat: 'canal' },
    { desc: 'Visita técnica', grupo: 'mo' }, { desc: '  ', grupo: 'mat' },
  ]);
  assert.equal(n, 1);
  assert.equal(b.materiales[2].desc, 'Caja de distribución'); assert.equal(b.materiales[2].stock, 0); assert.equal(b.materiales[2].cat, 'canal');
});
test('la bodega entra en el respaldo', () => {
  const st = new Map([['ric-bodega-v1', JSON.stringify(bodega())]]);
  const storage = { getItem: (k) => st.get(k) ?? null, setItem: (k, v) => st.set(k, v), removeItem: (k) => st.delete(k) };
  const r = R.leerRespaldo(JSON.stringify(R.armarRespaldo(storage)));
  assert.equal(R.resumenRespaldo(r).bodega, 2);
  assert.match(R.textoResumen(R.resumenRespaldo(r)), /2 materiales en bodega/);
});
