import assert from 'node:assert/strict';
import test from 'node:test';
import { totales, validarRut, formatearRut, materialesDesdeInstalacion, aplicarPrecios, nuevaCotizacion, PLANTILLAS, TARIFAS_MO, RECARGOS_DEFECTO, CATEGORIAS_MO, valorHora, brutoParaLiquido, preciosDesdeTarifas, VALOR_HORA_DEFECTO } from '../cotizacion.js';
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

test('recargos sobre la mano de obra', () => {
  const t = totales({ items, modalidad: 'factura', recargos: [{ id: 'altura', pct: 20 }, { id: 'urgencia', pct: 30 }] });
  assert.deepEqual(t.recargos.map((r) => r.monto), [6000, 9000]);
  assert.equal(t.totalRecargos, 15000);
  assert.equal(t.subtotal, 65000); assert.equal(t.iva, 12350); assert.equal(t.total, 77350);
  assert.equal(totales({ items, modalidad: 'exento' }).totalRecargos, 0);
});
test('tarifas de mano de obra: ids únicos, rangos y precio sugerido', () => {
  const ids = TARIFAS_MO.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const t of TARIFAS_MO) {
    assert.ok(CATEGORIAS_MO[t.cat], t.id);
    assert.ok(t.min > 0 && t.max >= t.min && t.precio >= t.min && t.precio <= t.max, t.id);
  }
  const T = Object.fromEntries(TARIFAS_MO.map((t) => [t.id, t]));
  assert.ok(T.punto_embutido.precio > T.punto_vista.precio);
  assert.equal(T.punto_vista.min, 12000); assert.equal(T.punto_embutido.max, 30000);
  assert.equal(T.visita.min, 20000); assert.equal(T.hora.precio, 15000);
  assert.equal(T.te1.grupo, 'otros');
  assert.ok(RECARGOS_DEFECTO.every((r) => r.pct >= 20 && r.pct <= 30));
});
test('valor hora = (ingreso + gastos) / horas facturables', () => {
  const r = valorHora(VALOR_HORA_DEFECTO);
  assert.equal(r.gastos, 300000); assert.equal(r.horas, 100); assert.equal(r.hora, 15000);
  assert.equal(r.jornada, 120000); assert.equal(r.visita, 23000);
  assert.equal(valorHora({ ingreso: 800000, vehiculo: 200000, horas: '' }).hora, 10000); // horas vacías = 100
  assert.equal(brutoParaLiquido(15000, 15.25), 17700);
});
test('importar desde nueva instalación usa tarifas por punto según canalización', () => {
  const base = { tipo: 'vivienda', sistema: 'mono', largoAlimentador: 20, largoCircuito: 15,
    recintos: [{ tipo: 'living', area: 18 }, { tipo: 'dormitorio', area: 12 }] };
  const emb = { ...base, canalizaciones: ['embutido'] };
  const r = calcularInstalacion(emb);
  const { items: its } = materialesDesdeInstalacion(r, emb);
  const pto = its.find((i) => i.tarifa === 'punto_embutido');
  const centros = r.recintos.reduce((a, x) => a + x.nC, 0); const enchufes = r.recintos.reduce((a, x) => a + x.nE, 0);
  assert.equal(pto.cant, centros + enchufes + r.recintos.filter((x) => x.nC > 0).length);
  assert.equal(its.find((i) => i.tarifa === 'alimentador').cant, 20);
  assert.equal(its.find((i) => i.tarifa === 'te1').grupo, 'otros');
  const vista = { ...base, canalizaciones: ['vista'], canalAlimentador: 'subterraneo' };
  const { items: its2 } = materialesDesdeInstalacion(calcularInstalacion(vista), vista);
  assert.ok(its2.some((i) => i.tarifa === 'punto_vista') && !its2.some((i) => i.tarifa === 'punto_embutido'));
  assert.equal(its2.find((i) => i.tarifa === 'canal_sub').cant, 20);
  // precios desde las tarifas del usuario
  const mias = TARIFAS_MO.map((t) => (t.id === 'punto_embutido' ? { ...t, precio: 25000 } : t));
  const conP = preciosDesdeTarifas(its, mias);
  assert.equal(conP.find((i) => i.tarifa === 'punto_embutido').precio, 25000);
  assert.equal(conP.find((i) => i.desc.startsWith('Enchufe')).precio, '');
});
test('plantillas toman el precio de las tarifas', () => {
  const its = preciosDesdeTarifas(structuredClone(PLANTILLAS.tablero.items));
  assert.equal(its.find((i) => i.tarifa === 'tablero_cambio').precio, 80000);
  assert.equal(its.find((i) => i.tarifa === 'mediciones').precio, 45000);
});
