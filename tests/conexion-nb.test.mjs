import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';
import * as C from '../conexion-nb.js';
import { construir, unir, buscar } from '../buscador.js';

test('Conexión NB: capacidad instalada es la menor entre módulos e inversor', () => {
  assert.equal(C.capacidadInstalada(1, 1.5), 1);
  assert.equal(C.capacidadInstalada(6.6, 6), 6);
  assert.equal(C.capacidadInstalada(null, 5), 5);
  assert.equal(C.capacidadInstalada(null, null), null);
});

test('Conexión NB: casos 1, 2, 4 y sin RSI', () => {
  assert.equal(C.planConexion({ fv: true, red: 'BT', kw: 5, pctTrafo: 8 }).caso, 1);
  const c2 = C.planConexion({ rsi: true, kw: 5, cip: 20, iep: 20, iny: 5, empalmeKw: 8 });
  assert.equal(c2.caso, 2); assert.equal(c2.dias, 5); assert.equal(c2.mc, false);
  const c4 = C.planConexion({ rsi: true, kw: 12, cip: 10, iep: 10, rural: true });
  assert.equal(c4.caso, 4); assert.equal(c4.dias, 30); assert.equal(c4.mc, true);
  const s = C.planConexion({ fv: true, red: 'BT', kw: 15 });
  assert.equal(s.caso, null); assert.ok(s.avisos.some((a) => /caso 3/.test(a)));
  assert.ok(s.formularios.some((f) => /1\.SI/.test(f)));
});

test('Conexión NB: casos 5, 6, 7 y anexos', () => {
  assert.equal(C.planConexion({ conSuministro: true, kw: 3 }).caso, 5);
  const h = C.planConexion({ tipo: 'habitacional', kw: 50 });
  assert.equal(h.caso, 6); assert.ok(h.formularios.some((f) => /C\.3/.test(f))); assert.ok(h.adjuntos.some((a) => /DOM/.test(a)));
  assert.equal(C.planConexion({ tipo: 'multiple', modRed: true, redesNuevas: true }).dias, 40);
  const pc = C.planConexion({ tipo: 'conjunta', tercero: true, rsi: true, kw: 4, cip: 20 });
  assert.ok(pc.formularios.some((f) => /B\.3/.test(f))); assert.ok(pc.adjuntos.some((a) => /Poder simple/.test(a)));
  assert.match(pc.pago, /no se pagan/);
});

test('Conexión NB: proceso expeditivo', () => {
  assert.equal(C.revisarExpeditivo({ inversor: true, red: 'BT', kw: 6, empalmeKw: 8, pctTrafo: 15 }).cumple, true);
  const r = C.revisarExpeditivo({ inversor: true, red: 'BT', kw: 10, empalmeKw: 8, pctTrafo: 25 });
  assert.equal(r.cumple, false); assert.equal(r.fallas.length, 3);
  assert.equal(C.revisarExpeditivo({ inversor: true, red: 'MT', kw: 25, pctAlim: 10 }).cumple, true);
  assert.equal(C.revisarExpeditivo({ inversor: false, red: 'MT', kw: 25, pctAlim: 20 }).fallas.length, 2);
});

test('Buscador: encuentra plazos de conexión net billing', () => {
  const faq = JSON.parse(fs.readFileSync(new URL('../faq-sec.json', import.meta.url)));
  const idx = construir(unir(JSON.parse(fs.readFileSync(new URL('../ric-index.json', import.meta.url))), faq));
  const r = buscar(idx, 'plazo respuesta solicitud de conexión net billing');
  assert.ok(r.slice(0, 3).some((x) => /Conexión GD|SC/.test(`${x.pliego} ${x.punto}`)), JSON.stringify(r.slice(0, 3).map((x) => [x.pliego, x.punto])));
  const e = buscar(idx, 'proceso expeditivo transformador 20%');
  assert.ok(e.slice(0, 3).some((x) => /expeditivo/i.test(x.punto)));
});

test('Buscador: encuentra artículos del DS N°8', () => {
  const ex = JSON.parse(fs.readFileSync(new URL('../normas-extra.json', import.meta.url)));
  const idx = construir(unir(JSON.parse(fs.readFileSync(new URL('../ric-index.json', import.meta.url))), ex));
  const r = buscar(idx, 'modificación de una instalación de consumo cambio de diseño topología');
  assert.ok(r.slice(0, 5).some((x) => x.pliego === 'DS N°8' && /18°/.test(x.punto)), JSON.stringify(r.slice(0, 5).map((x) => [x.pliego, x.punto])));
  assert.ok(!ex.chunks.some((c) => c.p === 'DS N°8' && /CVE \d|Página \d+ de/.test(c.x)));
});

test('Biblioteca: documentos SEC con enlace oficial', async () => {
  const B = await import('../biblioteca.js');
  const docs = B.DOCUMENTOS.filter((d) => d.tipo === 'DOC');
  assert.ok(docs.length >= 15);
  assert.ok(docs.every((d) => /^https:\/\/www\.sec\.cl\//.test(d.url)));
  assert.ok(B.filtrarDocumentos('decreto').some((d) => d.cod === 'DS N°8'));
  assert.ok(B.filtrarDocumentos('aislada').some((d) => d.cod === 'ITG RIC N°9.1'));
});
