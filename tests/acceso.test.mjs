import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { huellaDe, codigoCorrecto } from '../acceso.js';

test('mayúsculas, espacios y caracteres invisibles no cambian la huella', async () => {
  const base = await huellaDe('abc123');
  assert.equal(await huellaDe('  ABC 123\n'), base);
  assert.equal(await huellaDe('​Abc 123'), base);
  assert.match(base, /^[0-9a-f]{64}$/);
});

test('un código cualquiera no entra', async () => {
  assert.equal(await codigoCorrecto(''), false);
  assert.equal(await codigoCorrecto('abc123'), false);
});

test('la app oficial carga el código de acceso y la de prueba no', () => {
  const www = new URL('../tools/www.mjs', import.meta.url).pathname;
  const idx = () => fs.readFileSync(new URL('../www/index.html', import.meta.url), 'utf8');
  const existe = () => fs.existsSync(new URL('../www/acceso.js', import.meta.url));
  execFileSync(process.execPath, [www], { env: { ...process.env, PRUEBA: '1' }, stdio: 'ignore' });
  assert.doesNotMatch(idx(), /acceso\.js/);
  assert.equal(existe(), false);
  const { PRUEBA, ...sinPrueba } = process.env;
  execFileSync(process.execPath, [www], { env: sinPrueba, stdio: 'ignore' });
  assert.match(idx(), /acceso\.js/);
  assert.equal(existe(), true);
});
