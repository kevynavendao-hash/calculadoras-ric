// Código de acceso de la app oficial (APK). Se pide una sola vez por teléfono.
// En el navegador (versión web) no se pide. La APK de prueba no carga este archivo:
// usa sus propios códigos que caducan (prueba-licencia.js).
// Solo se guarda la huella SHA-256 del código, no el código en sí.
const HUELLA = 'c7ea5b1d37c6e251fc63fd73f4a0fa46086be4a4760dc46ab7d4777fae07a9de';
const K_ACCESO = 'accesoApp';

export const normalizarCodigo = (txt) => String(txt || '')
  .replace(/[​-‏‪-‮⁠ ﻿]/g, '')
  .replace(/\s+/g, '')
  .toLowerCase();

export async function huellaDe(txt) {
  const bytes = new TextEncoder().encode(normalizarCodigo(txt));
  const h = await crypto.subtle.digest('SHA-256', bytes);
  return [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const codigoCorrecto = async (txt) => (await huellaDe(txt)) === HUELLA;

const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };

function pantalla() {
  const s = document.createElement('style');
  s.textContent = `
  #acceso-gate{position:fixed;inset:0;z-index:99999;background:#0f3d5e;color:#fff;display:flex;flex-direction:column;
    justify-content:center;align-items:center;padding:24px;gap:16px;font-family:system-ui,-apple-system,sans-serif;text-align:center}
  #acceso-gate h2{margin:0;font-size:22px}
  #acceso-gate p{margin:0;max-width:30rem;line-height:1.5}
  #acceso-gate input{width:100%;max-width:20rem;border-radius:10px;border:0;padding:13px;font-size:17px;text-align:center}
  #acceso-gate button{background:#fff;color:#0f3d5e;border:0;border-radius:10px;padding:13px 26px;font-size:16px;font-weight:700}
  #acceso-gate .err{color:#ffd0d0;min-height:1.2em;font-weight:600}`;
  document.head.appendChild(s);
  const g = document.createElement('div');
  g.id = 'acceso-gate';
  g.innerHTML = `<div style="font-size:40px">⚡</div><h2>Calculadoras RIC</h2>
    <p>Ingresa el código de acceso para usar la app.</p>
    <input id="acceso-input" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Código de acceso">
    <div class="err" id="acceso-err"></div><button id="acceso-ok">Entrar</button>`;
  document.body.appendChild(g);
  const input = g.querySelector('#acceso-input');
  const entrar = async () => {
    if (await codigoCorrecto(input.value)) { guardar(K_ACCESO, HUELLA); g.remove(); s.remove(); }
    else g.querySelector('#acceso-err').textContent = 'Código incorrecto.';
  };
  g.querySelector('#acceso-ok').addEventListener('click', entrar);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') entrar(); });
}

function arrancar() {
  if (!window.Capacitor?.isNativePlatform?.()) return; // versión web: libre
  if (leer(K_ACCESO) === HUELLA) return; // ya activada en este teléfono
  pantalla();
}
if (typeof document !== 'undefined') {
  if (document.body) arrancar(); else document.addEventListener('DOMContentLoaded', arrancar);
}
