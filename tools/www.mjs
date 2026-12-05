// Copia los archivos de la app web a www/ para empaquetarla en la app Android (Capacitor).
import fs from 'node:fs';
import path from 'node:path';

const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
// WWW_DESTINO: otra carpeta de salida (las pruebas usan una propia para no pisarse al correr en paralelo)
const destino = process.env.WWW_DESTINO ? path.resolve(process.env.WWW_DESTINO) : path.join(raiz, 'www');
// Tres versiones de la app Android:
//  - normal (APK de GitHub): pide el código de acceso fijo (acceso.js) y se cierra en la fecha de cierre.js.
//  - PRUEBA=1: activación con código que caduca (prueba-licencia.js) y también se cierra con cierre.js.
//  - PLAY=1 (Google Play): 7 días gratis y luego suscripción (suscripcion.js). Sin código, sin cierre
//    y sin aviso de APK nueva (Google Play se encarga de las actualizaciones).
const PRUEBA = !!process.env.PRUEBA;
const PLAY = !!process.env.PLAY;
if (PRUEBA && PLAY) throw new Error('PRUEBA y PLAY no se pueden usar juntas');
const soloPrueba = ['prueba-licencia.js', 'licencia-core.js'];
const soloPlay = ['suscripcion.js'];
const fueraDePlay = ['acceso.js', 'cierre.js'];
const archivos = fs.readdirSync(raiz).filter((f) => /\.(html|js|css|json|webmanifest)$/.test(f)
  && !['package.json', 'package-lock.json', 'capacitor.config.json'].includes(f)
  && (PRUEBA || !soloPrueba.includes(f))
  && (PLAY || !soloPlay.includes(f))
  && !(PLAY && fueraDePlay.includes(f))
  && !(PRUEBA && f === 'acceso.js'));
const carpetas = ['icons', 'vendor'];

fs.rmSync(destino, { recursive: true, force: true });
fs.mkdirSync(destino);
for (const f of archivos) fs.copyFileSync(path.join(raiz, f), path.join(destino, f));
for (const d of carpetas) fs.cpSync(path.join(raiz, d), path.join(destino, d), { recursive: true });

const idx = path.join(destino, 'index.html');
const nat = path.join(destino, 'nativo.js');
const sinAvisoDeApk = () => {
  const original = fs.readFileSync(nat, 'utf8');
  const sinAviso = original.replace('export async function versionNueva() {', 'export async function versionNueva() {\n  return null;');
  if (sinAviso === original) throw new Error('No se pudo desactivar el aviso de actualización');
  fs.writeFileSync(nat, sinAviso);
};

if (PLAY) {
  let html = fs.readFileSync(idx, 'utf8');
  const conSuscripcion = html.replace('<script type="module" src="acceso.js"></script>', '<script type="module" src="suscripcion.js"></script>');
  if (conSuscripcion === html) throw new Error('No se encontró acceso.js en index.html');
  fs.writeFileSync(idx, conSuscripcion);
  sinAvisoDeApk();
  console.log('www/: versión de GOOGLE PLAY (prueba gratis y suscripción)');
} else {
  // APK de GitHub y APK de prueba: aviso y cierre en la fecha fijada (la app oficial pasa a Google Play)
  const html = fs.readFileSync(idx, 'utf8');
  fs.writeFileSync(idx, html.replace('<script type="module" src="app.js"></script>', '<script type="module" src="cierre.js"></script>\n<script type="module" src="app.js"></script>'));
}

if (PRUEBA) {
  // Inyecta la librería de firma y la pantalla de activación justo antes de app.js.
  let html = fs.readFileSync(idx, 'utf8');
  // La prueba usa sus códigos que caducan, no el código de acceso de la app oficial.
  html = html.replace('<script type="module" src="acceso.js"></script>\n', '');
  const inyectar = '<script src="vendor/nacl.min.js"></script>\n<script type="module" src="prueba-licencia.js"></script>\n';
  html = html.replace('<script type="module" src="app.js"></script>', inyectar + '<script type="module" src="app.js"></script>');
  fs.writeFileSync(idx, html);
  // Sin aviso de actualización: la app de prueba no debe mandar a instalar la versión oficial (sin código).
  sinAvisoDeApk();
  console.log('www/: versión de PRUEBA (activación con código que caduca)');
}
console.log(`www/: ${archivos.length} archivos y ${carpetas.join(', ')}`);
