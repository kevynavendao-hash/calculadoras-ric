// Copia los archivos de la app web a www/ para empaquetarla en la app Android (Capacitor).
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const destino = path.join(raiz, 'www');
// La versión de prueba (PRUEBA=1) añade la pantalla de activación con código que caduca.
// En la app normal esos archivos no se copian y no cambia nada.
const PRUEBA = !!process.env.PRUEBA;
const soloPrueba = ['prueba-licencia.js', 'licencia-core.js'];
const archivos = fs.readdirSync(raiz).filter((f) => /\.(html|js|css|json|webmanifest)$/.test(f)
  && !['package.json', 'package-lock.json', 'capacitor.config.json'].includes(f)
  && (PRUEBA || !soloPrueba.includes(f)));
const carpetas = ['icons', 'vendor'];

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino);
for (const f of archivos) fs.copyFileSync(path.join(raiz, f), path.join(destino, f));
for (const d of carpetas) fs.cpSync(path.join(raiz, d), path.join(destino, d), { recursive: true });

if (PRUEBA) {
  // Inyecta la librería de firma y la pantalla de activación justo antes de app.js.
  const idx = path.join(destino, 'index.html');
  let html = fs.readFileSync(idx, 'utf8');
  const inyectar = '<script src="vendor/nacl.min.js"></script>\n<script type="module" src="prueba-licencia.js"></script>\n';
  html = html.replace('<script type="module" src="app.js"></script>', inyectar + '<script type="module" src="app.js"></script>');
  fs.writeFileSync(idx, html);
  console.log('www/: versión de PRUEBA (activación con código que caduca)');
}
console.log(`www/: ${archivos.length} archivos y ${carpetas.join(', ')}`);
