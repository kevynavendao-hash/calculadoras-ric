import assert from 'node:assert/strict';
import test from 'node:test';
import { totales, validarRut, formatearRut, materialesDesdeInstalacion, aplicarPrecios, nuevaCotizacion, PLANTILLAS } from '../cotizacion.js';
import { calcularInstalacion } from '../instalacion.js';

const items = [{ grupo: 'mat', cant: 2, precio: 5000 }, { grupo: 'mo', cant: 1, precio: 30000 }, { grupo: 'otros', cant: 1, precio: 10000 }];
test('factura: neto + IVA 19%', () => {
  const t = totales({ items, modalidad: 'factura' });
  assert.equal(t.subtotal, 50000); assert.equal(t.iva, 9500); assert.equal(t.total, 59500);
  assert.equal(t.sub.mat, 10000);
});
test('descuento', () => { const t = totales({ items, modalidad: 'factura', descuento: 10 }); assert.equal(t.neto, 45000); assert.equal(t.total, 53550); });
test('boleta de honorarios con retención', () => {
  const t = totales({ items, modalidad: 'honorarios', retencion: 15.25 });
  assert.equal(t.bruto, 50000); assert.equal(t.retencion, 7625); assert.equal(t.liquido, 42375); assert.equal(t.total, 50000);
});
test('exento', () => assert.equal(totales({ items, modalidad: 'exento' }).total, 50000));
test('RUT', () => {
  assert.ok(validarRut('11.111.111-1')); assert.ok(validarRut('76086428-5')); assert.ok(!validarRut('12.345.678-0'));
  assert.ok(validarRut('12.345.678-5')); assert.equal(formatearRut('123456785'), '12.345.678-5');
});
test('importar materiales desde nueva instalación', () => {
  const p = { tipo: 'vivienda', sistema: 'mono', canalizaciones: ['embutido'], largoAlimentador: 20, largoCircuito: 15,
    recintos: [{ tipo: 'living', area: 18 }, { tipo: 'cocina', area: 9 }, { tipo: 'dormitorio', area: 12 }], equipos: [{ nombre: 'Horno', W: 2500 }] };
  const r = calcularInstalacion(p);
  const { items: its } = materialesDesdeInstalacion(r, p);
  const d = its.map((i) => i.desc).join('\n');
  assert.match(d, /Interruptor termomagnético general 2P \d+ A/);
  assert.match(d, /Protector diferencial 2P \d+ A 30 mA/);
  assert.match(d, /Conductor .* 2,5 mm²/);
  assert.match(d, /Tubería Ø 20 mm/);
  assert.ok(its.every((i) => i.cant > 0));
  const enchufes = its.find((i) => i.desc.startsWith('Enchufe'));
  assert.equal(enchufes.cant, 3 + 3 + 2);
});
test('aplicar lista de precios', () => {
  const r = aplicarPrecios([{ desc: 'Traslado', precio: '' }, { desc: 'Otro', precio: '' }], [{ desc: 'traslado', precio: 15000, unidad: 'gl' }]);
  assert.equal(r[0].precio, 15000); assert.equal(r[1].precio, '');
});
test('nueva cotización y plantillas', () => {
  const c = nuevaCotizacion({ validez: 20 }, 7);
  assert.equal(c.numero, '0007'); assert.equal(c.validez, 20);
  assert.ok(Object.values(PLANTILLAS).every((p) => p.items.length && p.descripcion));
});
