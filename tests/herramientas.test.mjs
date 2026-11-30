import assert from 'node:assert/strict';
import test from 'node:test';
import * as FV from '../fv.js';
import * as C from '../calc.js';
import * as REF from '../referencias.js';
import { filtrarDocumentos, DOCUMENTOS } from '../biblioteca.js';
import { construir } from '../buscador.js';
import { guardarEnHistorial, detalleDatos, MAX_HISTORIAL } from '../historial.js';
import { clientesPorImportar, mismoCliente } from '../cotizaciones.js';
import fs from 'node:fs';
const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

// ---------- Fotovoltaica ----------
test('paneles: 350 kWh/mes en Santiago con 550 W y PR 80 %', () => {
  const r = FV.dimensionarPaneles({ kWhMes: 350, hsp: 5, pr: 0.8, Wp: 550 });
  near(r.kWpNec, 4200 / (5 * 365 * 0.8));
  assert.equal(r.n, 6);
  near(r.kWp, 3.3);
  near(r.prodAnual, 3.3 * 5 * 365 * 0.8);
  assert.ok(r.cubre >= 100);
});

test('ángulo óptimo anual 3,7 + 0,69 · latitud', () => {
  const r = FV.anguloOptimo(-33.45);
  near(r.anual, 26.78);
  near(r.invierno, 48.45);
  near(r.verano, 18.45);
});

test('caída DC de un string de 10 paneles a 30 m en 4 mm²', () => {
  const r = FV.tramoDC({ Ns: 10, Vmp: 41.9, Imp: 13.13, Isc: 14, L: 30, S: 4, rho: 0.0206 });
  near(r.dV, (2 * 30 * 13.13 * 0.0206) / 4);
  near(r.pct, (r.dV / 419) * 100);
  assert.equal(r.cumple, true);
  near(r.Idis, 17.5);
  assert.equal(r.Iz, 55);
  assert.equal(r.nec.S, 4);
});

test('caída DC: sube la sección cuando pasa de 1,5 %', () => {
  const r = FV.tramoDC({ Ns: 6, Vmp: 41.9, Imp: 13.13, Isc: 14, L: 60, S: 4, rho: 0.0206 });
  assert.equal(r.cumple, false);
  assert.equal(r.nec.S, 10);
});

test('protecciones DC: tres strings en paralelo requieren fusible gPV', () => {
  const r = FV.proteccionesDC({ Isc: 14, Voc: 49.6, Ns: 10, Np: 3, coefVoc: -0.27, Tmin: -5, Irev: 25, S: 4 });
  near(r.VocMax, 10 * 49.6 * (1 + (-0.27 / 100) * -30));
  assert.equal(r.requiereFusibles, true);
  near(r.fusibleMin, 17.5);
  assert.equal(r.fusible, 20);
  assert.equal(r.fusibleOk, true);
  assert.equal(r.tensionFusible, 600);
  near(r.Isecc, 52.5);
  assert.equal(r.seccionador, 63);
});

test('protecciones DC: dos strings se pueden omitir solo si la suma no supera la corriente inversa', () => {
  assert.equal(FV.proteccionesDC({ Isc: 10, Voc: 49, Ns: 10, Np: 2, Irev: 25 }).puedeOmitir, true);
  assert.equal(FV.proteccionesDC({ Isc: 14, Voc: 49, Ns: 10, Np: 2, Irev: 25 }).puedeOmitir, false);
  assert.equal(FV.proteccionesDC({ Isc: 14, Voc: 49, Ns: 10, Np: 1, Irev: 25 }).puedeOmitir, true);
});

test('inversor de 6 kW con dos strings de 6 paneles', () => {
  const r = FV.verificarInversor({ Wp: 550, Voc: 49.6, Vmp: 41.9, Isc: 14, coefVoc: -0.27, coefP: -0.35, Tmin: -5, Tcel: 70, Ns: 6, Np: 1, nMppt: 2, Pac: 6, Vmax: 600, mpptMin: 90, mpptMax: 560, ImaxMppt: 16 });
  assert.equal(r.n, 12);
  near(r.ratio, 1.1);
  near(r.VocFrio, 6 * 49.6 * 1.081);
  near(r.VmpCalor, 6 * 41.9 * (1 - 0.0035 * 45));
  assert.equal(r.cumple, true);
  assert.equal(r.NsMax, 11);
  assert.equal(r.NsMin, 3);
});

test('inversor: string demasiado largo supera la tensión máxima en frío', () => {
  const r = FV.verificarInversor({ Wp: 550, Voc: 49.6, Vmp: 41.9, Isc: 14, coefVoc: -0.27, coefP: -0.35, Tmin: -5, Ns: 12, Np: 1, nMppt: 1, Pac: 6, Vmax: 600, mpptMin: 90, mpptMax: 560, ImaxMppt: 16 });
  assert.equal(r.ok.vmax, false);
  assert.equal(r.cumple, false);
});

// ---------- Climatización ----------
test('aire acondicionado: living de 25 m² con mucho sol', () => {
  const r = C.climatizacion({ area: 25, sol: 'alto', personas: 4, equiposW: 300, eer: 3.2 });
  near(r.BTU, 25 * 700 + 1200 + 300 * 3.412);
  assert.equal(r.equipo, 24000);
  near(r.Pel, 24000 / 3.412 / 3.2, 0.5);
  near(r.I, r.Pel / (220 * 0.95));
  assert.equal(r.In, 16);
});

test('aire acondicionado: altura sobre 2,5 m aumenta la carga', () => {
  const a = C.climatizacion({ area: 20, alto: 2.5 }); const b = C.climatizacion({ area: 20, alto: 3 });
  near(b.base, a.base * 1.2);
  assert.equal(a.equipo, 12000);
});

// ---------- Referencias ----------
test('grado IP: IP65 sirve para intemperie IP54 pero no para piscina IPX8', () => {
  assert.equal(REF.cumpleIP('IP65', 'IP54').cumple, true);
  assert.equal(REF.cumpleIP('IP65', 'IPX8').cumple, false);
  assert.equal(REF.cumpleIP('IP44', 'IP54').cumple, false);
  assert.equal(REF.cumpleIP('IPX4', 'IP44').cumple, false);
  assert.equal(REF.cumpleIP('IP2X', 'IP2X').cumple, true);
});

test('grado IP: IP67 no asegura chorros de agua (IPX5)', () => {
  const r = REF.cumpleIP('IP67', 'IPX5');
  assert.equal(r.cumple, false);
  assert.equal(r.revisar, true);
});

test('AWG: 12 AWG lo cubre 4 mm² y 4/0 lo cubre 120 mm²', () => {
  const t = Object.fromEntries(REF.AWG_MM2.map(([a, mm]) => [a, mm]));
  assert.equal(REF.metricaQueCubre(t['12']), 4);
  assert.equal(REF.metricaQueCubre(t['4/0']), 120);
  assert.equal(REF.metricaQueCubre(t['14']), 2.5);
});

test('colores RIC N°04: azul, negro y rojo en fases; blanco neutro', () => {
  assert.deepEqual(REF.COLORES_RIC.map((c) => c.color).slice(0, 4), ['Azul', 'Negro', 'Rojo', 'Blanco']);
});

// ---------- Biblioteca ----------
test('biblioteca: 19 pliegos RIC y 6 RGR con enlace a la SEC', () => {
  assert.equal(DOCUMENTOS.filter((d) => d.tipo === 'RIC').length, 19);
  assert.equal(DOCUMENTOS.filter((d) => d.tipo === 'RGR').length, 6);
  for (const d of DOCUMENTOS) assert.match(d.url, /^https:\/\/www\.sec\.cl\/sitio-web\/wp-content\/uploads\/.+\.pdf$/);
});

test('biblioteca: buscar por tema, por número y en el texto', () => {
  assert.deepEqual(filtrarDocumentos('empalme').filter((d) => d.coincide).map((d) => d.cod), ['RIC N°01']);
  assert.deepEqual(filtrarDocumentos('ric 4').map((d) => d.cod), ['RIC N°04']);
  assert.deepEqual(filtrarDocumentos('4').map((d) => d.cod).sort(), ['RGR N°04', 'RIC N°04']);
  assert.deepEqual(filtrarDocumentos('inversor').filter((d) => d.coincide).map((d) => d.cod), ['RGR N°02']);
  const idx = construir(JSON.parse(fs.readFileSync(new URL('../ric-index.json', import.meta.url))));
  const r = filtrarDocumentos('bañera', idx);
  assert.ok(r.some((d) => d.cod === 'RIC N°11' && d.puntos > 0));
});

// ---------- Historial ----------
test('historial: guarda arriba, sin la marca de ejemplo, y limita la cantidad', () => {
  const st = {};
  const e = guardarEnHistorial(st, { calc: 'caida', titulo: 'Caída', valores: { V: '220', _ej: true }, resumen: '2 %' });
  assert.equal(st.historial[0], e);
  assert.equal(e.valores._ej, undefined);
  for (let i = 0; i < MAX_HISTORIAL + 5; i++) guardarEnHistorial(st, { calc: 'x', titulo: 'x', valores: {} });
  assert.equal(st.historial.length, MAX_HISTORIAL);
});

test('historial: resumen de datos con etiquetas cortas y opciones', () => {
  const calc = { fields: [
    { id: 'sistema', label: 'Sistema', type: 'seg', options: [['mono', 'Monofásico'], ['tri', 'Trifásico']] },
    { id: 'V', label: 'Tensión (V)' }, { id: 'I', label: 'Corriente (A)', show: (v) => v.modo === 'x' },
    { id: 'S', label: 'Sección (mm²)', type: 'select', options: [['2.5', '2,5 mm² (14 AWG)']] },
  ] };
  assert.equal(detalleDatos(calc, { sistema: 'mono', V: '220', I: '10', S: '2.5' }), 'Sistema: Monofásico · Tensión: 220 · Sección: 2,5 mm²');
});

// ---------- Clientes ----------
test('clientes: une cotizaciones por enlace, RUT o nombre', () => {
  const k = { id: 'k1', nombre: 'Juan Pérez', rut: '11.111.111-1' };
  assert.equal(mismoCliente(k, { clienteId: 'k1', cliente: {} }), true);
  assert.equal(mismoCliente(k, { clienteId: 'otro', cliente: { nombre: 'Juan Pérez' } }), false);
  assert.equal(mismoCliente(k, { cliente: { rut: '111111111', nombre: 'J. Pérez' } }), true);
  assert.equal(mismoCliente(k, { cliente: { nombre: 'juan perez' } }), true);
  assert.equal(mismoCliente(k, { cliente: { nombre: 'Juan Pérez', rut: '22.222.222-2' } }), false);
});

test('clientes: importa una vez cada cliente de las cotizaciones', () => {
  const cs = [
    { cliente: { nombre: 'Ana Soto', telefono: '912345678' } },
    { cliente: { nombre: 'ana soto' } },
    { cliente: { nombre: '' } },
    { cliente: { nombre: 'Pedro Rojas', rut: '12.345.678-5' } },
  ];
  const r = clientesPorImportar(cs, [{ id: 'p', nombre: 'Pedro R.', rut: '12345678-5' }]);
  assert.deepEqual(r.map((k) => k.nombre), ['Ana Soto']);
  assert.equal(r[0].telefono, '912345678');
});
