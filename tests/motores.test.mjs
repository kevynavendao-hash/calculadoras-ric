import assert from 'node:assert/strict';
import test from 'node:test';
import * as M from '../motores.js';
const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('velocidad sincrónica, polos y torque', () => {
  assert.equal(M.velocidadSincronica({ f: 50, polos: 4 }), 1500);
  assert.equal(M.polosDesdeVelocidad({ n: 1460 }), 4);
  assert.equal(M.polosDesdeVelocidad({ n: 2920 }), 2);
  assert.equal(M.polosDesdeVelocidad({ n: 970 }), 6);
  const r = M.velocidadTorque({ polos: 4, n: 1460, PkW: 7.5 });
  near(r.s, 40 / 1500, 1e-6); near(r.T, 49.06);
});
test('clase IE en una potencia de la tabla y entre potencias', () => {
  assert.deepEqual(M.minimosIE({ PkW: 15, polos: 4 }), [88.7, 90.6, 92.1, 93.9]);
  assert.equal(M.claseIE({ PkW: 15, polos: 4, eta: 92.1 }).clase, 3);
  assert.equal(M.claseIE({ PkW: 15, polos: 4, eta: 88 }).clase, 0);
  near(M.minimosIE({ PkW: 9.25, polos: 4 })[2], (90.4 + 91.4) / 2);
  assert.equal(M.minimosIE({ PkW: 0.5, polos: 4 }), null);
});
test('pérdidas y ahorro', () => {
  const r = M.perdidasMotor({ PkW: 10, eta: 80, horas: 1000, precio: 100 });
  near(r.Pin, 12.5); near(r.perd, 2.5); near(r.costoAno, 1250000);
  near(M.ahorroCambio({ PkW: 10, etaActual: 80, etaNuevo: 100, horas: 1, precio: 1 }).kW, 2.5);
});
test('eficiencia en terreno por deslizamiento', () => {
  const r = M.eficienciaTerreno({ sistema: 'tri', Pin: 12, PkW: 15, polos: 4, nPlaca: 1460, nMedida: 1470 });
  near(r.carga, 0.75); near(r.eta, 15 * 0.75 / 12 * 100);
});
test('partida y estrella-triángulo', () => {
  const r = M.partidaMotor({ In: 30, kIa: 7 });
  near(r.Idir, 210); near(r.filas.find((f) => f.id === 'yd').Ia, 70);
  near(M.elementosEstrellaTriangulo({ In: 30 }).termico, 17.32);
});
test('contactor y rango térmico', () => {
  assert.equal(M.contactorAC3(15.2), 18);
  assert.equal(M.contactorAC3(700), null);
  assert.deepEqual(M.rangoTermico(15.15), [13, 18]);
  assert.deepEqual(M.rangoTermico(3), [2.5, 4]);
});
test('condensador del motor', () => {
  const r = M.condensadorMotor({ PkW: 22, eta: 92, fp1: 0.83, fp2: 0.95, V: 380, I0: 14 });
  near(r.Qc, 8.21); near(r.Qmax, 8.29); near(r.fpFinal, 0.95, 1e-6); near(r.IcCond, r.Ic * 1.35);
  const l = M.condensadorMotor({ PkW: 22, eta: 92, fp1: 0.83, fp2: 0.99, V: 380, I0: 14 });
  near(l.Quso, l.Qmax);
});
test('desbalance y factor NEMA', () => {
  near(M.desbalance([382, 374, 389]).pct, 2.01);
  near(M.derrateoDesbalance(0.5), 1); near(M.derrateoDesbalance(2.5), 0.915); assert.equal(M.derrateoDesbalance(6), null);
  assert.equal(M.desbalance([380, 380]), null);
});
test('aislamiento del motor', () => {
  const r = M.evaluarAislamientoMotor({ Vn: 380, R1: 600, R30: 420, R10: 1650, T: 25 });
  near(r.R40, 212.13); near(r.IP, 2.75); assert.equal(r.nivelIP, 'bueno'); assert.ok(r.cumple);
  assert.equal(M.tensionEnsayoMotor(6600), '2.500 a 5.000 V CC');
  assert.ok(!M.evaluarAislamientoMotor({ Vn: 380, R1: 3, T: 40 }).cumple);
});
test('capacidad medida del condensador', () => near(M.capacidadMedida({ V: 220, I: 1.85 }), 26.77));
