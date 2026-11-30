import assert from 'node:assert/strict';
import test from 'node:test';
import { calcularInstalacion } from '../instalacion.js';
import { diagramaUnilineal, nombreCorto } from '../unilineal.js';

const base = { tipo: 'vivienda', canalizaciones: ['embutido'], largoAlimentador: 20, largoCircuito: 15,
  recintos: [{ tipo: 'living', area: 18 }, { tipo: 'cocina', area: 9 }, { tipo: 'dormitorio', area: 12 }, { tipo: 'bano', area: 4 }],
  equipos: [{ nombre: 'Horno eléctrico', W: 2500 }, { nombre: 'Termo', W: 2000 }] };

test('diagrama unilineal: empalme, tierra, alimentador, general, diferenciales y cada circuito', () => {
  const p = { ...base, sistema: 'mono' };
  const r = calcularInstalacion(p);
  const svg = diagramaUnilineal(r, p);
  assert.match(svg, /^<svg[^>]+viewBox="0 0 \d+ 652" width="\d+" height="815"/);
  assert.match(svg, /DIAGRAMA REFERENCIAL/);
  for (const t of ['EMPRESA DISTRIBUIDORA', 'LÍMITE PROPIEDAD', 'EMPALME', 'T.P.', 'T.S.', 'T.D.A.', 'Reserva']) assert.ok(svg.includes(t), t);
  assert.ok(svg.includes(`2×${r.InGeneral} A curva C`));
  assert.ok(svg.includes(`Alimentador: 2 × ${String(r.alimentador.Smm).replace('.', ',')} mm²`));
  for (const d of r.diferenciales) assert.ok(svg.includes(`${d.polos}×${d.In} A`));
  for (const c of r.circuitos) {
    assert.ok(svg.includes(`1×${c.In} A`), c.id);
    assert.ok(svg.includes(`>${c.id.slice(1)}</text>`), c.id);
  }
  assert.equal((svg.match(/<circle cx="[\d.]+" cy="560" r="11"/g) || []).length, r.circuitos.length);
  assert.ok(!svg.includes('undefined') && !svg.includes('NaN'));
});

test('sin largo de alimentador el diagrama lo pide', () => {
  const p = { ...base, sistema: 'mono', largoAlimentador: null };
  const svg = diagramaUnilineal(calcularInstalacion(p), p);
  assert.match(svg, /indica el largo/);
  assert.ok(!svg.includes('undefined') && !svg.includes('NaN'));
});

test('trifásico: cada diferencial bipolar queda en una sola fase y la numeración sigue el tablero', () => {
  const p = { ...base, sistema: 'tri', equipos: [...base.equipos, { nombre: 'Cámara de frío', W: 2200 }] };
  const r = calcularInstalacion(p);
  for (const d of r.diferenciales) if (d.polos === 2) assert.equal(new Set(d.circuitos.map((c) => c.fase)).size, 1);
  assert.deepEqual(r.diferenciales.flatMap((d) => d.circuitos.map((c) => c.id)), r.circuitos.map((_, i) => `C${i + 1}`));
  const svg = diagramaUnilineal(r, p);
  assert.ok(svg.includes(`4×${r.InGeneral} A`) && svg.includes('Empalme trifásico 380 V'));
});

test('nombres cortos', () => {
  assert.equal(nombreCorto({ tipo: 'Iluminación' }), 'Ilum.');
  assert.equal(nombreCorto({ tipo: 'Equipo dedicado', partes: [{ nombre: 'Calentador de agua eléctrico' }] }), 'Calentador d.');
});
