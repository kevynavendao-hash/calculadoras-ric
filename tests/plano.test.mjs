import assert from 'node:assert/strict';
import test from 'node:test';
import { calcularInstalacion } from '../instalacion.js';
import { dimensiones, repartir, prepararPlano, estimarRecorridos, estimacionDesdeEstado, asignarLetras, letra, CONDUCTORES, HOLGURA } from '../plano.js';
import { materialesDesdeInstalacion } from '../cotizacion.js';
import { paramsDesdeEstado } from '../asistente.js';

const casa = () => ({
  tipo: 'vivienda', sistema: 'mono', canalizaciones: ['embutido'], canalAlimentador: 'embutido', costero: false,
  largoAlimentador: '20', largoCircuito: '18', temp: '30',
  recintos: [
    { tipo: 'living', area: '18' }, { tipo: 'comedor', area: '12' }, { tipo: 'cocina', ancho: '3', largo: '3,5' },
    { tipo: 'dormitorio', area: '12' }, { tipo: 'dormitorio', area: '9' }, { tipo: 'bano', area: '4' },
  ],
  equipos: [{ nombre: 'Horno eléctrico', W: '2500' }, { nombre: 'Termo', W: '2000' }],
});
const calcular = (s) => calcularInstalacion(paramsDesdeEstado(s));
const totalPuntos = (m) => m.salas.reduce((a, x) => a + x.pts.c.length + x.pts.e.length + x.pts.i.length, 0) + m.equipos.length;

test('medidas: ancho × largo, superficie como cuadrado o 3 × 3 m', () => {
  assert.deepEqual(dimensiones({ ancho: '3', largo: '4,5' }), { w: 3, h: 4.5 });
  assert.deepEqual(dimensiones({ area: '16' }), { w: 4, h: 4 });
  const d = dimensiones({ area: '10' });
  assert.ok(Math.abs(d.w * d.h - 10) < 0.5);
  assert.deepEqual(dimensiones({}), { w: 3, h: 3 });
});

test('la superficie del recinto sale de ancho × largo si no se escribió', () => {
  const p = paramsDesdeEstado(casa());
  assert.equal(p.recintos[2].area, 10.5);
  assert.equal(p.recintos[0].area, 18);
});

test('reparto de puntos: dentro del recinto, interruptor en la pared y enchufes en el perímetro', () => {
  for (const t of ['c', 'e', 'i']) {
    const pts = repartir(t, 5, 4, 3);
    assert.equal(pts.length, 5);
    for (const [x, y] of pts) assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1);
  }
  for (const [, y] of repartir('i', 2, 4, 3)) assert.equal(y, 1);
  for (const [x, y] of repartir('e', 6, 4, 3)) assert.ok([0, 1].includes(x) || [0, 1].includes(y));
  assert.deepEqual(repartir('c', 0), []);
});

test('plano: ubica los recintos sin traslaparse, con sus puntos, el tablero y los equipos con circuito propio', () => {
  const s = casa(); const r = calcular(s);
  const m = prepararPlano(s, r);
  assert.equal(m.salas.length, 6);
  for (const a of m.salas) for (const b of m.salas) {
    if (a === b) continue;
    const solapa = a.x < b.x + b.w - 1e-6 && b.x < a.x + a.w - 1e-6 && a.y < b.y + b.h - 1e-6 && b.y < a.y + a.h - 1e-6;
    assert.ok(!solapa, `${a.nombre} y ${b.nombre} se traslapan`);
  }
  m.salas.forEach((sa, i) => {
    assert.equal(sa.pts.c.length, r.recintos[i].nC);
    assert.equal(sa.pts.e.length, r.recintos[i].nE);
    assert.equal(sa.pts.i.length, r.recintos[i].nC ? 1 : 0);
  });
  assert.equal(m.salas[2].w, 3); assert.equal(m.salas[2].h, 3.5);
  assert.ok(Array.isArray(s.plano.tablero));
  assert.equal(m.equipos.length, 2);
  const cocina = m.salas.find((x) => x.tipo === 'cocina');
  const horno = m.equipos.find((e) => /Horno/.test(e.nombre));
  assert.ok(horno.x >= cocina.x && horno.x <= cocina.x + cocina.w && horno.y >= cocina.y && horno.y <= cocina.y + cocina.h, 'el horno va en la cocina');
});

test('plano: respeta lo que se movió y ajusta la cantidad de puntos', () => {
  const s = casa(); let r = calcular(s);
  prepararPlano(s, r);
  s.recintos[0].px = 20; s.recintos[0].py = 5;
  s.recintos[0].pts.c[0] = [0.1, 0.2];
  s.plano.tablero = [19, 6];
  s.recintos[0].centros = '7';
  r = calcular(s);
  const m = prepararPlano(s, r);
  assert.equal(m.salas[0].x, 20); assert.equal(m.salas[0].y, 5);
  assert.deepEqual(m.salas[0].pts.c[0], [0.1, 0.2]);
  assert.equal(m.salas[0].pts.c.length, 7);
  assert.deepEqual(m.tablero, [19, 6]);
});

test('recorridos: cada punto va a un solo circuito y los metros son coherentes', () => {
  const s = casa(); const r = calcular(s);
  const m = prepararPlano(s, r);
  const e = estimarRecorridos(m, r);
  assert.equal(e.lista.length, r.circuitos.length);
  assert.equal(e.lista.reduce((a, c) => a + c.puntos, 0), totalPuntos(m));
  for (const c of e.lista) {
    assert.ok(c.puntos > 0, c.id);
    assert.ok(c.canal > 0 && c.masLejano > 0 && c.masLejano <= c.canal, c.id);
    if (c.tipo !== 'Iluminación') assert.ok(Math.abs(c.cable - c.canal * CONDUCTORES * HOLGURA) <= CONDUCTORES * HOLGURA + 1, c.id);
    else assert.ok(c.cable >= c.canal * 2 * HOLGURA - 1 && c.cable <= (c.canal * CONDUCTORES + c.retorno) * HOLGURA + 1, c.id);
    assert.equal(c.tramos.length, c.puntos);
  }
  assert.equal(e.total.canal, e.lista.reduce((a, c) => a + c.canal, 0));
  // Si el tablero se aleja, aumentan los metros
  const lejos = estimarRecorridos({ ...m, tablero: [m.tablero[0] - 15, m.tablero[1]] }, r);
  assert.ok(lejos.total.canal > e.total.canal);
  assert.ok(lejos.masLejano > e.masLejano);
});

test('recorridos: el circuito "(división)" se lleva su parte de los puntos', () => {
  const s = { ...casa(), recintos: [{ tipo: 'living', area: '32' }], equipos: [] };
  const r = calcular(s);
  assert.ok(r.circuitos.some((c) => /\(división\)/.test(c.partes[0].nombre)));
  const m = prepararPlano(s, r);
  const e = estimarRecorridos(m, r);
  assert.equal(e.lista.reduce((a, c) => a + c.puntos, 0), totalPuntos(m));
  for (const c of e.lista) assert.ok(c.puntos > 0, c.id);
});

test('cotización: con el plano activo usa sus metros; sin él, el largo típico', () => {
  const s = casa(); const r = calcular(s); const p = paramsDesdeEstado(s);
  assert.equal(estimacionDesdeEstado(s, r), null);
  prepararPlano(s, r);
  s.plano.usar = true;
  const copia = JSON.stringify(s);
  const est = estimacionDesdeEstado(s, r);
  assert.equal(JSON.stringify(s), copia, 'no modifica el estado');
  const { items, descripcion } = materialesDesdeInstalacion(r, p, undefined, est);
  const red5 = (x) => Math.ceil(x / 5) * 5;
  const porConductor = {};
  for (const c of r.circuitos) {
    const k = `Conductor ${c.conductor} ${String(c.S).replace('.', ',')} mm²`;
    porConductor[k] = (porConductor[k] || 0) + est.porCircuito[c.id].cable;
  }
  for (const [k, m] of Object.entries(porConductor)) {
    const it = items.find((x) => x.desc === k);
    assert.ok(it, k);
    assert.equal(it.cant, red5(m), k);
  }
  const ductos = items.filter((x) => /^Tubería/.test(x.desc) && !/alimentador/.test(x.desc)).reduce((a, x) => a + x.cant, 0);
  assert.ok(ductos >= est.total.canal && ductos < est.total.canal + 5 * 3);
  assert.match(descripcion, /desde el plano/);
  assert.equal(items.find((x) => /^Interruptor de iluminación/.test(x.desc)).cant, est.interruptores);
  const sin = materialesDesdeInstalacion(r, p).items.find((x) => x.desc === Object.keys(porConductor)[0]);
  assert.ok(sin);
  assert.doesNotMatch(materialesDesdeInstalacion(r, p).descripcion, /plano/);
});

test('letras: cada interruptor con su letra y los centros con la del interruptor de su recinto', () => {
  assert.deepEqual([0, 1, 25, 26, 27].map(letra), ['a', 'b', 'z', 'aa', 'ab']);
  const s = casa(); const r = calcular(s);
  prepararPlano(s, r);
  const conLuz = s.recintos.filter((x) => x.pts.c.length);
  assert.deepEqual(conLuz.map((x) => x.let.i), conLuz.map((_, k) => [letra(k)]));
  for (const x of conLuz) assert.ok(x.let.c.every((l) => l === x.let.i[0]));
  // Un interruptor nuevo toma la primera letra libre; un centro con letra que no existe vuelve a la de su recinto
  s.recintos[0].pts.i.push([0, 0.5]); s.recintos[0].let.i.push(null);
  s.recintos[0].let.c[0] = 'zz';
  prepararPlano(s, calcular(s));
  assert.equal(s.recintos[0].pts.i.length, 2, 'se mantiene el interruptor agregado');
  assert.equal(s.recintos[0].let.i[1], letra(conLuz.length));
  assert.equal(s.recintos[0].let.c[0], 'a');
  // Recintos sin centros no llevan interruptor
  const sin = { recintos: [{ pts: { c: [], i: [] } }] }; asignarLetras(sin.recintos);
  assert.deepEqual(sin.recintos[0].let, { i: [], c: [] });
});

// Living de 4 × 3 m: dos centros en (1; 1,5) y (3; 1,5), interruptor «a» en (2; 3), tablero en (0; 1,5), cielo a 2,4 m
const living = (i = [[0.5, 1]], li = ['a']) => ({
  salas: [{ i: 0, k: 0, nombre: 'Living', tipo: 'living', x: 0, y: 0, w: 4, h: 3, pts: { c: [[0.25, 0.5], [0.75, 0.5]], e: [], i }, let: { c: ['a', 'a'], i: li } }],
  tablero: [0, 1.5], equipos: [], alto: 2.4,
});
const rLiving = { circuitos: [{ id: 'C1', tipo: 'Iluminación', partes: [{ nombre: 'Living', n: 2 }] }] };

test('retornos: el interruptor baja con fase y retorno, y el retorno sigue a los centros de su letra', () => {
  const c = estimarRecorridos(living(), rLiving).porCircuito.C1;
  // alimentación 1 + 2 m y 0,9 m de bajada al tablero; interruptor: 2,5 m + 1,3 m de bajada; retorno entre centros 2 m
  assert.equal(c.puntos, 3); assert.equal(c.interruptores, 1);
  assert.equal(c.canal, Math.ceil(3.9 + 3.8));
  assert.equal(c.cable, Math.ceil((3.9 * 3 + 3.8 * 2 + 2) * HOLGURA));
  assert.equal(c.retorno, 2);
  assert.equal(c.masLejano, Math.ceil(1 + 3.8 + 0.9));
  // Combinación (dos interruptores «a»): 3 hilos a cada uno
  const esc = estimarRecorridos(living([[0.5, 1], [0, 1]], ['a', 'a']), rLiving).porCircuito.C1;
  assert.equal(esc.cable, Math.ceil((3.9 * 3 + 3.8 * 3 * 2 + 2) * HOLGURA));
  // Cada centro con su propio interruptor: sin retorno entre centros
  const m = living([[0.5, 1], [0.6, 1]], ['a', 'b']); m.salas[0].let.c = ['a', 'b'];
  assert.equal(estimarRecorridos(m, rLiving).porCircuito.C1.retorno, 0);
});

test('retornos: un centro comandado desde otro recinto alarga el cable', () => {
  const s = casa(); const r = calcular(s);
  prepararPlano(s, r); s.plano.usar = true;
  const antes = estimacionDesdeEstado(s, r);
  const lejos = s.recintos.findIndex((x, k) => k > 2 && x.pts.c.length);
  s.recintos[lejos].let.c = s.recintos[lejos].let.c.map(() => 'a'); // los centros del dormitorio se encienden desde el living
  const despues = estimacionDesdeEstado(s, r);
  const C = r.circuitos.find((c) => c.tipo === 'Iluminación').id;
  assert.ok(despues.porCircuito[C].cable > antes.porCircuito[C].cable);
  assert.equal(despues.interruptores, antes.interruptores);
});
