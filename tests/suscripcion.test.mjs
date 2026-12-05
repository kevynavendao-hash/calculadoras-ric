import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { decidirAcceso, resumenPlanes, estadoCierre, DIA, GRACIA_SIN_RED, CIERRE_PRUEBA, URL_PLAY } from '../suscripcion-core.js';

const ahora = new Date(2026, 11, 4, 12).getTime();

test('sin suscripción ni código: hay que consultar a Google Play antes de entrar', () => {
  assert.deepEqual(decidirAcceso({ ahoraMs: ahora }), { entrar: false, revisar: true, motivo: 'consultar' });
});

test('suscripción confirmada hoy: entra sin esperar', () => {
  const d = decidirAcceso({ cache: { activa: true, verificadoMs: ahora - 3600e3 }, ahoraMs: ahora });
  assert.deepEqual([d.entrar, d.revisar], [true, false]);
});

test('confirmada hace días: entra y revisa en segundo plano; sin internet entra dentro de la gracia', () => {
  const cache = { activa: true, verificadoMs: ahora - 3 * DIA };
  assert.deepEqual(decidirAcceso({ cache, ahoraMs: ahora }), { entrar: true, revisar: true, motivo: 'suscripcion' });
  assert.equal(decidirAcceso({ cache, ahoraMs: ahora, enLinea: false }).entrar, true);
  const vieja = { activa: true, verificadoMs: ahora - GRACIA_SIN_RED - DIA };
  assert.equal(decidirAcceso({ cache: vieja, ahoraMs: ahora, enLinea: false }).entrar, false);
});

test('una suscripción vencida o una fecha adelantada no dan acceso', () => {
  assert.equal(decidirAcceso({ cache: { activa: false, verificadoMs: ahora }, ahoraMs: ahora }).entrar, false);
  assert.equal(decidirAcceso({ cache: { activa: true, verificadoMs: ahora + 30 * DIA }, ahoraMs: ahora }).entrar, false);
});

test('planes: mensual y anual con prueba gratis y ahorro del anual', () => {
  const planes = resumenPlanes([
    { plan: 'anual', oferta: null, precio: 'CLP 59.990', micros: 59990e6, moneda: 'CLP', diasPrueba: 0 },
    { plan: 'mensual', oferta: 'prueba-7-dias', precio: 'CLP 5.990', micros: 5990e6, moneda: 'CLP', diasPrueba: 7 },
    { plan: 'mensual', oferta: null, precio: 'CLP 5.990', micros: 5990e6, moneda: 'CLP', diasPrueba: 0 },
    { plan: 'anual', oferta: 'prueba-7-dias', precio: 'CLP 59.990', micros: 59990e6, moneda: 'CLP', diasPrueba: 7 },
  ]);
  assert.deepEqual(planes.map((p) => p.titulo), ['Mensual', 'Anual']);
  assert.equal(planes[0].diasPrueba, 7);
  assert.equal(planes[1].diasPrueba, 7);
  assert.equal(planes[1].ahorro, 'Ahorras 17%');
  assert.equal(planes[1].recomendado, true);
  assert.equal(planes[0].detalle, 'CLP 5.990 al mes');
});

test('el plugin nativo existe, se registra y usa una Billing Library aceptada por Play (8 o más)', () => {
  const java = fs.readFileSync(new URL('../android/app/src/main/java/cl/ric/calculadoras/SuscripcionPlugin.java', import.meta.url), 'utf8');
  const main = fs.readFileSync(new URL('../android/app/src/main/java/cl/ric/calculadoras/MainActivity.java', import.meta.url), 'utf8');
  const vars = fs.readFileSync(new URL('../android/variables.gradle', import.meta.url), 'utf8');
  assert.match(java, /@CapacitorPlugin\(name = "Suscripcion"\)/);
  assert.match(java, /SUSCRIPCION = "suscripcion_ric"/);
  assert.match(java, /acknowledgePurchase/);
  assert.match(main, /registerPlugin\(SuscripcionPlugin\.class\)/);
  const v = Number(vars.match(/billingVersion = '(\d+)\./)[1]);
  assert.ok(v >= 8);
});

test('cierre de la APK de prueba: aviso antes, bloqueo desde el 17-12-2026 en Chile; sin fecha no se cierra', () => {
  assert.equal(CIERRE_PRUEBA, '2026-12-17T00:00:00-03:00');
  // La APK de GitHub no tiene fecha propia: sin "cierre" en version.json sigue abierta
  assert.equal(estadoCierre({ ahoraMs: Date.parse('2027-06-01T00:00:00-03:00'), cierre: null }).estado, 'abierta');
  const fin = Date.parse(CIERRE_PRUEBA);
  const prueba = (ahoraMs) => estadoCierre({ ahoraMs, cierre: CIERRE_PRUEBA });
  assert.equal(prueba(fin - 60 * DIA).estado, 'abierta');
  const aviso = prueba(Date.parse('2026-12-04T20:00:00-03:00'));
  assert.deepEqual([aviso.estado, aviso.dias], ['aviso', 13]);
  assert.equal(prueba(Date.parse('2026-12-16T23:59:00-03:00')).estado, 'aviso');
  assert.equal(prueba(fin).estado, 'cerrada');
  // version.json puede postergar la fecha; una fecha inválida usa la de la app
  assert.equal(estadoCierre({ ahoraMs: fin + DIA, cierre: '2027-01-10T00:00:00-03:00' }).estado, 'aviso');
  assert.equal(estadoCierre({ ahoraMs: fin, cierre: 'cualquier cosa' }).estado, 'abierta');
  assert.match(URL_PLAY, /id=cl\.ric\.calculadoras\.play$/);
});

test('www.mjs arma las tres versiones: GitHub (código + cierre), prueba (cierre) y Play (suscripción)', () => {
  const www = new URL('../tools/www.mjs', import.meta.url).pathname;
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'www-play-'));
  const leer = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
  const existe = (f) => fs.existsSync(path.join(dir, f));
  const { PRUEBA, PLAY, ...base } = process.env;
  const armar = (extra) => execFileSync(process.execPath, [www], { env: { ...base, WWW_DESTINO: dir, ...extra }, stdio: 'ignore' });

  armar({ PLAY: '1' });
  assert.match(leer('index.html'), /suscripcion\.js/);
  assert.doesNotMatch(leer('index.html'), /acceso\.js|cierre\.js/);
  assert.equal(existe('acceso.js'), false);
  assert.equal(existe('cierre.js'), false);
  assert.match(leer('nativo.js'), /versionNueva\(\) \{\n  return null;/);

  armar({ PRUEBA: '1' });
  assert.match(leer('index.html'), /cierre\.js[\s\S]*prueba-licencia\.js/);
  assert.equal(existe('suscripcion.js'), false);

  armar({});
  const idx = leer('index.html');
  assert.match(idx, /acceso\.js[\s\S]*cierre\.js[\s\S]*app\.js/);
  assert.equal(existe('suscripcion.js'), false);
  assert.throws(() => armar({ PLAY: '1', PRUEBA: '1' }));
  fs.rmSync(dir, { recursive: true, force: true });
});
