// Cierre de las apps instaladas fuera de Google Play (APK de GitHub con código y APK de prueba).
// Antes de la fecha muestra un aviso; desde la fecha la app se bloquea y manda a descargar la
// versión de Google Play. Deja entrar a Respaldo para llevarse los datos a la app nueva.
//  - APK de prueba: fecha CIERRE_PRUEBA, se puede mover con "cierrePrueba" en version.json.
//  - APK de GitHub: sin fecha; se cierra solo cuando version.json trae "cierre" (al lanzar la app de Play).
import { estadoCierre, CIERRE_PRUEBA, URL_PLAY } from './suscripcion-core.js';
import { abrirExterno } from './nativo.js';

const VERSION_WEB = 'https://kevynavendao-hash.github.io/kv-app-2026/version.json';
const esPrueba = () => !!document.querySelector('script[src="prueba-licencia.js"]');
const CAMPO = () => (esPrueba() ? 'cierrePrueba' : 'cierre');
const POR_DEFECTO = () => (esPrueba() ? CIERRE_PRUEBA : null);
const K_CIERRE = 'cierreApp';
const K_AVISO = 'cierreAvisoVisto';
const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

const fechaTexto = (ms) => new Date(ms - 1).toLocaleDateString('es-CL', { day: 'numeric', month: 'long', timeZone: 'America/Santiago' });

const ESTILO = `
#cierre-gate{position:fixed;inset:0;z-index:100000;background:#0f3d5e;color:#fff;display:flex;flex-direction:column;justify-content:center;
  align-items:center;padding:24px;gap:14px;font-family:system-ui,-apple-system,sans-serif;text-align:center;overflow-y:auto}
#cierre-gate h2{margin:0;font-size:22px}
#cierre-gate p{margin:0;max-width:30rem;line-height:1.5}
#cierre-gate ol{margin:0;max-width:26rem;text-align:left;line-height:1.6;padding-left:22px}
#cierre-gate .cierre-btn{background:#fff;color:#0f3d5e;border:0;border-radius:10px;padding:13px 26px;font:inherit;font-size:16px;font-weight:700}
#cierre-gate .cierre-sec{background:none;color:#fff;border:2px solid #fff;border-radius:10px;padding:11px 22px;font:inherit;font-size:15px;font-weight:600}
#cierre-barra,#cierre-aviso{position:sticky;top:0;z-index:50;background:#f2a900;color:#14202b;padding:10px 14px;font:14px/1.4 system-ui,sans-serif;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
#cierre-barra button,#cierre-aviso button{font:inherit;font-weight:700;border:0;border-radius:8px;padding:7px 12px;background:#0f3d5e;color:#fff}
#cierre-aviso .x{background:none;color:#14202b;margin-left:auto}`;

function estilo() {
  if (document.getElementById('cierre-estilo')) return;
  const s = document.createElement('style');
  s.id = 'cierre-estilo';
  s.textContent = ESTILO;
  document.head.appendChild(s);
}

function bloquear(finMs) {
  estilo();
  const enRespaldo = location.hash === '#/respaldo';
  document.getElementById('cierre-gate')?.remove();
  document.getElementById('cierre-barra')?.remove();
  if (enRespaldo) {
    // Solo se permite Respaldo, para guardar los datos y llevarlos a la app de Google Play
    const b = document.createElement('div');
    b.id = 'cierre-barra';
    b.innerHTML = '<span>Guarda o comparte tu respaldo y restáuralo en la app de Google Play.</span><button type="button">Volver</button>';
    b.querySelector('button').onclick = () => { location.hash = '#/'; };
    document.body.prepend(b);
    return;
  }
  const g = document.createElement('div');
  g.id = 'cierre-gate';
  g.innerHTML = `<div style="font-size:42px">⚡</div><h2>Calculadoras RIC ahora está en Google Play</h2>
    <p>Esta versión funcionó hasta el ${fechaTexto(finMs)}. Descarga la app oficial desde Google Play: tiene 7 días de prueba gratis.</p>
    <ol><li>Toca <b>Respaldar mis datos</b> y guarda o comparte el archivo.</li>
      <li>Instala <b>Calculadoras RIC</b> desde Google Play.</li>
      <li>En la app nueva, entra a <b>Respaldo</b> y restaura el archivo.</li></ol>
    <button type="button" class="cierre-btn" data-a="play">Descargar desde Google Play</button>
    <button type="button" class="cierre-sec" data-a="respaldo">Respaldar mis datos</button>`;
  g.querySelector('[data-a="play"]').onclick = () => abrirExterno(URL_PLAY);
  g.querySelector('[data-a="respaldo"]').onclick = () => { location.hash = '#/respaldo'; };
  document.body.appendChild(g);
}

function avisar(finMs, dias) {
  const hoy = new Date().toISOString().slice(0, 10);
  if (leer(K_AVISO) === hoy || document.getElementById('cierre-aviso')) return;
  estilo();
  const a = document.createElement('div');
  a.id = 'cierre-aviso';
  a.innerHTML = `<span>Esta versión funciona hasta el ${fechaTexto(finMs)} (${dias <= 1 ? 'hoy es el último día' : `quedan ${dias} días`}). Descarga la app oficial desde Google Play.</span>
    <button type="button" data-a="play">Ir a Google Play</button><button type="button" class="x" aria-label="Cerrar aviso">✕</button>`;
  a.querySelector('[data-a="play"]').onclick = () => abrirExterno(URL_PLAY);
  a.querySelector('.x').onclick = () => { guardar(K_AVISO, hoy); a.remove(); };
  document.body.prepend(a);
}

function revisar() {
  const e = estadoCierre({ cierre: leer(K_CIERRE) || POR_DEFECTO() });
  if (e.estado === 'cerrada') bloquear(e.finMs);
  else if (e.estado === 'aviso') avisar(e.finMs, e.dias);
}

async function actualizarFecha() {
  if (!navigator.onLine) return;
  try {
    const v = await fetch(VERSION_WEB, { cache: 'no-store' }).then((r) => r.json());
    const f = v[CAMPO()];
    const nueva = f && Number.isFinite(Date.parse(f)) ? f : '';
    if (nueva !== (leer(K_CIERRE) || '')) {
      guardar(K_CIERRE, nueva);
      // Si se postergó la fecha, quita el bloqueo que ya estaba puesto
      document.getElementById('cierre-gate')?.remove();
      document.getElementById('cierre-barra')?.remove();
      revisar();
    }
  } catch { /* sin conexión: se usa la última fecha conocida */ }
}

function arrancar() {
  if (!window.Capacitor?.isNativePlatform?.()) return; // en el navegador no se cierra nada
  revisar();
  actualizarFecha();
  addEventListener('hashchange', () => { if (document.getElementById('cierre-gate') || document.getElementById('cierre-barra')) revisar(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { revisar(); actualizarFecha(); } });
}
if (typeof document !== 'undefined') {
  if (document.body) arrancar(); else document.addEventListener('DOMContentLoaded', arrancar);
}
