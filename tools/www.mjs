// Copia los archivos de la app web a www/ para empaquetarla en la app Android (Capacitor).
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const destino = path.join(raiz, 'www');
const archivos = fs.readdirSync(raiz).filter((f) => /\.(html|js|css|json|webmanifest)$/.test(f) && !['package.json', 'package-lock.json', 'capacitor.config.json'].includes(f));
const carpetas = ['icons', 'vendor'];

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino);
for (const f of archivos) fs.copyFileSync(path.join(raiz, f), path.join(destino, f));
for (const d of carpetas) fs.cpSync(path.join(raiz, d), path.join(destino, d), { recursive: true });
console.log(`www/: ${archivos.length} archivos y ${carpetas.join(', ')}`);
