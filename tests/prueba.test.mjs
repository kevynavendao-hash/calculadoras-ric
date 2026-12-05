import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import nacl from 'tweetnacl';
import { firmarCodigo, evaluarCodigo, parsearCodigo, CLAVE_PUBLICA } from '../licencia-core.js';

// Par de claves solo para las pruebas (la clave real de la app nunca está en el repositorio).
const kp = nacl.sign.keyPair();
const b64 = (u) => Buffer.from(u).toString('base64');
const PUB = b64(kp.publicKey);
const SEC = b64(kp.secretKey);
const dia = 86400000;
const iso = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ahora = new Date(2026, 11, 1, 10, 0, 0).getTime();
const evaluar = (codigo, extra = {}) => evaluarCodigo({ codigo, ahoraMs: ahora, clavePublicaB64: PUB, nacl, ...extra });

test('un código válido activa y cuenta los días restantes', () => {
  const c = firmarCodigo({ exp: iso(ahora + 7 * dia), id: 'Grupo', emi: iso(ahora) }, SEC, nacl);
  assert.ok(c.startsWith('RICP1.'));
  const r = evaluar(c);
  assert.equal(r.ok, true);
  assert.equal(r.id, 'Grupo');
  assert.equal(r.diasRestantes, 7);
});

test('el código vale hasta el final del día de vencimiento', () => {
  const c = firmarCodigo({ exp: iso(ahora), emi: iso(ahora) }, SEC, nacl);
  assert.equal(evaluar(c).ok, true);
  assert.equal(evaluar(c).diasRestantes, 0);
  assert.equal(evaluar(c, { ahoraMs: ahora + dia }).motivo, 'vencido');
});

test('un código vencido se rechaza', () => {
  const c = firmarCodigo({ exp: iso(ahora - 2 * dia), emi: iso(ahora - 9 * dia) }, SEC, nacl);
  assert.deepEqual([evaluar(c).ok, evaluar(c).motivo], [false, 'vencido']);
});

test('cambiar la fecha dentro del código invalida la firma', () => {
  const c = firmarCodigo({ exp: iso(ahora + 3 * dia), emi: iso(ahora) }, SEC, nacl);
  const [, payload, firma] = c.split('.');
  const datos = JSON.parse(Buffer.from(payload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString());
  datos.exp = '2099-12-31';
  const falso = 'RICP1.' + Buffer.from(JSON.stringify(datos)).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') + '.' + firma;
  assert.equal(evaluar(falso).motivo, 'firma');
});

test('un código firmado con otra clave no sirve', () => {
  const otra = nacl.sign.keyPair();
  const c = firmarCodigo({ exp: iso(ahora + 3 * dia), emi: iso(ahora) }, b64(otra.secretKey), nacl);
  assert.equal(evaluar(c).motivo, 'firma');
});

test('texto cualquiera o código incompleto da error de formato', () => {
  assert.equal(evaluar('hola').motivo, 'formato');
  assert.equal(evaluar('').motivo, 'formato');
  const c = firmarCodigo({ exp: iso(ahora + 3 * dia), emi: iso(ahora) }, SEC, nacl);
  assert.notEqual(evaluar(c.slice(0, 20)).ok, true);
});

test('espacios y saltos de línea al pegar no molestan', () => {
  const c = firmarCodigo({ exp: iso(ahora + 3 * dia), emi: iso(ahora) }, SEC, nacl);
  assert.equal(evaluar(`  ${c.slice(0, 30)}\n${c.slice(30)}  `).ok, true);
});

test('pegar el mensaje completo de WhatsApp (texto alrededor) funciona', () => {
  const c = firmarCodigo({ exp: iso(ahora + 3 * dia), emi: iso(ahora) }, SEC, nacl);
  const mensaje = `Hola! Este es tu código. Vence el 16-12-2026.\n\nAbre la app, pega el código y toca Activar:\n\n${c}`;
  assert.equal(evaluar(mensaje).ok, true);
  // También envuelto en bloque de código de WhatsApp (```...```).
  assert.equal(evaluar('```' + c + '```').ok, true);
});

test('caracteres invisibles (zero-width, NBSP, marcas de dirección) no molestan', () => {
  const c = firmarCodigo({ exp: iso(ahora + 3 * dia), emi: iso(ahora) }, SEC, nacl);
  const sucio = '​' + c.slice(0, 15) + '﻿' + c.slice(15, 40) + ' ' + c.slice(40) + '‬';
  assert.equal(evaluar(sucio).ok, true);
});

test('el código se reconoce aunque falte el prefijo RICP1.', () => {
  const c = firmarCodigo({ exp: iso(ahora + 3 * dia), emi: iso(ahora) }, SEC, nacl);
  assert.equal(evaluar(c.replace('RICP1.', '')).ok, true);
});

test('atrasar el reloj del teléfono se detecta', () => {
  const c = firmarCodigo({ exp: iso(ahora + 30 * dia), emi: iso(ahora) }, SEC, nacl);
  // Ya vimos una fecha posterior (hace 5 días "en el futuro") y ahora el reloj marca antes.
  assert.equal(evaluar(c, { ultimaFechaMs: ahora + 5 * dia }).motivo, 'reloj');
  // Reloj puesto antes de la emisión del código.
  assert.equal(evaluar(c, { ahoraMs: ahora - 3 * dia }).motivo, 'reloj');
  // Pequeños desfases (menos de 12 h) se toleran.
  assert.equal(evaluar(c, { ultimaFechaMs: ahora + 3600000 }).ok, true);
});

test('parsear expone los datos del código', () => {
  const c = firmarCodigo({ exp: '2027-01-15', id: 'x', emi: '2026-12-01' }, SEC, nacl);
  assert.deepEqual(parsearCodigo(c).datos, { exp: '2027-01-15', id: 'x', emi: '2026-12-01' });
});

test('la clave pública de la app es una clave Ed25519 válida (32 bytes)', () => {
  assert.equal(Buffer.from(CLAVE_PUBLICA, 'base64').length, 32);
});

test('la clave privada nunca está en el repositorio', () => {
  for (const f of ['licencia-core.js', 'prueba-licencia.js', 'tools/crear-generador.mjs']) {
    const txt = fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    // Una clave secreta Ed25519 en base64 tiene 88 caracteres (64 bytes).
    assert.doesNotMatch(txt, /[A-Za-z0-9+/]{86}==/, `posible clave privada en ${f}`);
  }
});

test('la versión de prueba no avisa actualizaciones; la normal sí', async () => {
  const { execFileSync } = await import('node:child_process');
  const { default: os } = await import('node:os');
  const { default: path } = await import('node:path');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'www-prueba-'));
  const leer = () => fs.readFileSync(path.join(dir, 'nativo.js'), 'utf8');
  const www = new URL('../tools/www.mjs', import.meta.url).pathname;
  execFileSync(process.execPath, [www], { env: { ...process.env, PRUEBA: '1', WWW_DESTINO: dir }, stdio: 'ignore' });
  assert.match(leer(), /versionNueva\(\) \{\n  return null;/);
  const { PRUEBA, ...sinPrueba } = process.env;
  execFileSync(process.execPath, [www], { env: { ...sinPrueba, WWW_DESTINO: dir }, stdio: 'ignore' });
  assert.doesNotMatch(leer(), /versionNueva\(\) \{\n  return null;/);
  fs.rmSync(dir, { recursive: true, force: true });
});
