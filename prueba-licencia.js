// Pantalla de activación de la versión de PRUEBA. Pide un código que caduca.
// Se carga solo en la APK de prueba (el script lo inyecta la compilación de prueba).
// Valida el código sin internet usando la clave pública incluida en licencia-core.js.
import { evaluarCodigo, CLAVE_PUBLICA } from './licencia-core.js';

const K_CODIGO = 'pruebaCodigo';
const K_ULTIMA = 'pruebaUltimaFecha';
const CONTACTO = 'Pídele un código nuevo a quien te compartió la app.';

const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

// El reloj avanza: guardamos la fecha más alta que hemos visto para detectar si la atrasan.
function ratchetFecha(ahoraMs) {
  const prev = Number(leer(K_ULTIMA)) || 0;
  if (ahoraMs > prev) guardar(K_ULTIMA, String(ahoraMs));
  return Math.max(prev, ahoraMs);
}

function estilos() {
  if (document.getElementById('prueba-css')) return;
  const s = document.createElement('style');
  s.id = 'prueba-css';
  s.textContent = `
  #prueba-gate{position:fixed;inset:0;z-index:99999;background:#0f3d5e;color:#fff;
    display:flex;flex-direction:column;justify-content:center;align-items:center;
    padding:24px;gap:16px;font-family:system-ui,-apple-system,sans-serif;text-align:center;overflow:auto}
  #prueba-gate h2{margin:0;font-size:22px}
  #prueba-gate p{margin:0;max-width:30rem;line-height:1.5;opacity:.95}
  #prueba-gate textarea{width:100%;max-width:30rem;min-height:92px;border-radius:10px;border:0;
    padding:12px;font-size:15px;font-family:monospace;resize:vertical}
  #prueba-gate button{background:#fff;color:#0f3d5e;border:0;border-radius:10px;
    padding:13px 26px;font-size:16px;font-weight:700;cursor:pointer}
  #prueba-gate .err{color:#ffd0d0;min-height:1.2em;font-weight:600}
  #prueba-gate .logo{font-size:40px}
  #prueba-banner{position:fixed;left:0;right:0;bottom:0;z-index:9000;background:#0f3d5e;color:#fff;
    font:600 13px system-ui,sans-serif;text-align:center;padding:7px 12px}
  html.prueba-activa #app{padding-bottom:34px}`;
  document.head.appendChild(s);
}

function textoMotivo(motivo) {
  switch (motivo) {
    case 'formato': return 'Ese código no es válido. Revisa que lo copiaste completo.';
    case 'firma': return 'Ese código no es válido o fue modificado.';
    case 'vencido': return 'Este código ya venció. ' + CONTACTO;
    case 'reloj': return 'La fecha del teléfono parece cambiada. Ajústala a la fecha real para continuar.';
    default: return 'No se pudo activar. ' + CONTACTO;
  }
}

function mostrarGate(mensajeInicial) {
  estilos();
  if (document.getElementById('prueba-gate')) return;
  const gate = document.createElement('div');
  gate.id = 'prueba-gate';
  gate.innerHTML = `
    <div class="logo">⚡</div>
    <h2>Versión de prueba</h2>
    <p>Pega el código de activación que te compartieron para usar la app.</p>
    <textarea id="prueba-input" placeholder="RICP1...." autocapitalize="off" autocomplete="off" spellcheck="false"></textarea>
    <div class="err" id="prueba-err"></div>
    <button id="prueba-ok">Activar</button>
    <p style="font-size:13px;opacity:.8">${CONTACTO}</p>`;
  document.body.appendChild(gate);
  const err = gate.querySelector('#prueba-err');
  if (mensajeInicial) err.textContent = mensajeInicial;
  gate.querySelector('#prueba-ok').addEventListener('click', () => {
    const codigo = gate.querySelector('#prueba-input').value;
    const ahora = Date.now();
    const r = evaluarCodigo({ codigo, ahoraMs: ahora, ultimaFechaMs: Number(leer(K_ULTIMA)) || 0, clavePublicaB64: CLAVE_PUBLICA, nacl: window.nacl });
    if (r.ok) {
      guardar(K_CODIGO, String(codigo).trim());
      ratchetFecha(ahora);
      gate.remove();
      bannerDias(r.diasRestantes);
    } else {
      err.textContent = textoMotivo(r.motivo);
      if (r.motivo === 'vencido' || r.motivo === 'firma' || r.motivo === 'formato') guardar(K_CODIGO, '');
    }
  });
}

function bannerDias(dias) {
  estilos();
  document.documentElement.classList.add('prueba-activa');
  let b = document.getElementById('prueba-banner');
  if (!b) { b = document.createElement('div'); b.id = 'prueba-banner'; document.body.appendChild(b); }
  b.textContent = dias <= 0 ? 'Versión de prueba · vence hoy' :
    (dias === 1 ? 'Versión de prueba · queda 1 día' : `Versión de prueba · quedan ${dias} días`);
}

function arrancar() {
  estilos();
  const ahora = Date.now();
  const codigo = leer(K_CODIGO);
  if (!codigo) { mostrarGate(''); return; }
  const r = evaluarCodigo({ codigo, ahoraMs: ahora, ultimaFechaMs: Number(leer(K_ULTIMA)) || 0, clavePublicaB64: CLAVE_PUBLICA, nacl: window.nacl });
  if (r.ok) {
    ratchetFecha(ahora);
    bannerDias(r.diasRestantes);
  } else {
    mostrarGate(textoMotivo(r.motivo));
  }
}

// Esperamos a que la librería de firma (nacl) esté cargada antes de evaluar.
function listo() {
  if (!window.nacl || !window.nacl.sign) { setTimeout(listo, 30); return; }
  if (document.body) arrancar();
  else document.addEventListener('DOMContentLoaded', arrancar);
}
listo();
