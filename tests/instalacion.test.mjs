import assert from 'node:assert/strict';
import test from 'node:test';
import { calcularInstalacion, minimosRecinto, conductorPara } from '../instalacion.js';

const casa = {
  tipo: 'vivienda', sistema: 'mono', canalizaciones: ['embutido'], largoAlimentador: 20, largoCircuito: 18,
  recintos: [{ tipo: 'living', area: 18, wCentro: 15 }, { tipo: 'cocina', area: 9, wCentro: 15 }, { tipo: 'dormitorio', area: 12, wCentro: 12 }, { tipo: 'bano', area: 4, wCentro: 10 }],
  equipos: [{ nombre: 'Horno', W: 2500 }],
};

test('mínimos vivienda (RIC N°10 5.2.3)', () => {
  assert.deepEqual([minimosRecinto('vivienda', { tipo: 'living', area: 18 }).centros, minimosRecinto('vivienda', { tipo: 'living', area: 18 }).enchufes], [2, 3]);
  assert.equal(minimosRecinto('vivienda', { tipo: 'cocina', area: 9 }).enchufes, 3);
  assert.equal(minimosRecinto('vivienda', { tipo: 'dormitorio', area: 9 }).centros, 1);
});
test('mínimos local y oficina (RIC N°10 5.3)', () => {
  assert.equal(minimosRecinto('comercio', { tipo: 'local', area: 20 }).enchufes, 3);
  assert.equal(minimosRecinto('comercio', { tipo: 'local', area: 65 }).enchufes, 5);
  assert.equal(minimosRecinto('oficina', { tipo: 'oficina', area: 100 }).enchufes, 5 + 3 * 2);
});
test('casa: circuitos, general mínima 25 A y alimentador ≥ 4 mm²', () => {
  const r = calcularInstalacion(casa);
  assert.ok(r.circuitos.length >= 3);
  assert.ok(r.InGeneral >= 25);
  assert.ok(r.alimentador.Smm >= 4);
  assert.ok(r.circuitos.some((c) => c.tipo.startsWith('Enchufes cocina')));
  assert.ok(r.circuitos.every((c) => c.caida <= 2 + 1e-9));
  assert.ok(r.diferenciales.every((d) => d.circuitos.length <= 3));
});
test('lugar de reunión usa conductores libres de halógenos', () => {
  assert.match(conductorPara('reunion', 'embutido', 'circuito').nombre, /H07Z1/);
  assert.match(conductorPara('salud', 'vista', 'alimentador').nombre, /RZ1-K/);
  assert.match(conductorPara('vivienda', 'subterraneo', 'circuito').nombre, /RV-K/);
});
test('subterráneo: ducto mínimo 25 mm', () => {
  const r = calcularInstalacion({ ...casa, canalAlimentador: 'subterraneo' });
  assert.ok(r.alimentador.ducto.d >= 25);
});
test('trifásico reparte en fases', () => {
  const r = calcularInstalacion({ ...casa, tipo: 'comercio', sistema: 'tri', recintos: [{ tipo: 'local', area: 80, centros: 10, wCentro: 36 }], equipos: [{ nombre: 'A', W: 3000 }, { nombre: 'B', W: 3000 }] });
  assert.ok(r.fases.L1 > 0 && r.fases.L2 > 0 && r.fases.L3 > 0);
  assert.equal(r.tablero.general.polos, 4);
});
test('faltantes', () => {
  const r = calcularInstalacion({ tipo: 'vivienda', sistema: 'mono', recintos: [{ tipo: 'living' }] });
  assert.ok(r.faltantes.some((f) => f.includes('alimentador')));
  assert.ok(r.faltantes.some((f) => f.includes('Superficie')));
});
