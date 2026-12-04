// Acceso a la app de Google Play: 7 días de prueba gratis y luego suscripción mensual o anual.
// Solo lo carga la versión para Google Play (PLAY=1 en tools/www.mjs). La APK de GitHub sigue con
// acceso.js (código fijo) y la de prueba con prueba-licencia.js; ambas se cierran con cierre.js.
import { decidirAcceso, resumenPlanes } from './suscripcion-core.js';

const K_SUSCRIPCION = 'suscripcionPlay';
// Página con la política de privacidad y los términos (la pide Google Play)
export const URL_PRIVACIDAD = 'https://kevynavendao-hash.github.io/kv-app-2026/privacidad.html';

const leer = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch { /* sin almacenamiento */ } };
const leerCache = () => { try { return JSON.parse(leer(K_SUSCRIPCION) || 'null'); } catch { return null; } };

const Cap = () => window.Capacitor;
const play = (metodo, op = {}) => Cap().nativePromise('Suscripcion', metodo, op);
const hayPlay = () => !!Cap()?.isPluginAvailable?.('Suscripcion');

function guardarEstado(r) {
  guardar(K_SUSCRIPCION, JSON.stringify({ activa: !!r.activa, verificadoMs: Date.now() }));
}

/** Pregunta a Google Play si la suscripción está activa (sirve también para "Restaurar compra"). */
async function consultar() {
  const r = await play('estado');
  guardarEstado(r);
  return r;
}

const ESTILO = `
#suscripcion-gate{position:fixed;inset:0;z-index:99999;background:#0f3d5e;color:#fff;display:flex;flex-direction:column;
  align-items:center;padding:max(24px,env(safe-area-inset-top)) 20px 24px;gap:14px;font-family:system-ui,-apple-system,sans-serif;text-align:center;overflow-y:auto}
#suscripcion-gate>*{flex-shrink:0}
#suscripcion-gate .esp{flex:1 0 8px}
#suscripcion-gate h2{margin:0;font-size:22px}
#suscripcion-gate p{margin:0;max-width:30rem;line-height:1.5}
#suscripcion-gate ul{margin:0;padding:0;list-style:none;text-align:left;max-width:22rem;line-height:1.6}
#suscripcion-gate .planes{display:flex;flex-direction:column;gap:10px;width:100%;max-width:22rem}
#suscripcion-gate .plan{position:relative;background:#fff;color:#0f3d5e;border:3px solid transparent;border-radius:14px;padding:14px;font:inherit;text-align:left;cursor:pointer}
#suscripcion-gate .plan.rec{border-color:#f2a900}
#suscripcion-gate .plan b{font-size:17px;display:block}
#suscripcion-gate .plan small{display:block;color:#33566f;margin-top:2px}
#suscripcion-gate .plan .tag{position:absolute;top:-11px;right:12px;background:#f2a900;color:#14202b;font-size:12px;font-weight:700;border-radius:20px;padding:2px 10px}
#suscripcion-gate .sus-btn{background:#fff;color:#0f3d5e;border:0;border-radius:10px;padding:13px 26px;font-size:16px;font-weight:700}
#suscripcion-gate .sus-link{background:none;border:0;color:#cfe6f7;text-decoration:underline;font:inherit;font-size:14px;padding:6px}
#suscripcion-gate .legal{font-size:12px;opacity:.8;max-width:26rem}
#suscripcion-gate .err{color:#ffd0d0;min-height:1.2em;font-weight:600}`;

function pantalla() {
  if (document.getElementById('suscripcion-gate')) return;
  const s = document.createElement('style');
  s.id = 'suscripcion-estilo';
  s.textContent = ESTILO;
  document.head.appendChild(s);
  const g = document.createElement('div');
  g.id = 'suscripcion-gate';
  document.body.appendChild(g);
  mostrarPlanes(g);
}

function cerrar() {
  document.getElementById('suscripcion-gate')?.remove();
  document.getElementById('suscripcion-estilo')?.remove();
}

const escapar = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function mostrarPlanes(g) {
  g.innerHTML = `<div class="esp"></div><div style="font-size:40px">⚡</div><h2>Calculadoras RIC</h2>
    <p>Cargando planes de Google Play…</p><div class="esp"></div>`;
  let planes = [];
  let error = '';
  try { planes = resumenPlanes((await play('planes')).planes); } catch (e) { error = e?.message || String(e); }
  const prueba = Math.max(0, ...planes.map((p) => p.diasPrueba || 0));
  const botones = planes.map((p) => `<button class="plan${p.recomendado ? ' rec' : ''}" data-plan="${escapar(p.plan)}">
      ${p.ahorro ? `<span class="tag">${escapar(p.ahorro)}</span>` : ''}
      <b>${escapar(p.titulo)}</b>
      <small>${p.diasPrueba ? `${p.diasPrueba} días gratis, luego ` : ''}${escapar(p.detalle)}</small></button>`).join('');
  g.innerHTML = `<div class="esp"></div><div style="font-size:40px">⚡</div><h2>Calculadoras RIC</h2>
    <p>${prueba ? `Pruébala <b>${prueba} días gratis</b>. ` : ''}Suscríbete para usar todas las calculadoras, el asistente de instalaciones, la memoria de cálculo, los planos y las cotizaciones.</p>
    ${planes.length ? `<div class="planes">${botones}</div>` : `<p class="err">${escapar(error || 'No se pudieron cargar los planes.')}</p>
      <p style="font-size:14px">Revisa tu conexión y que Google Play esté instalado y con tu cuenta iniciada.</p>
      <button class="sus-btn" data-accion="reintentar">Reintentar</button>`}
    <div class="err" id="suscripcion-err"></div>
    <button class="sus-link" data-accion="restaurar">Ya pagué: restaurar compra</button>
    <p class="legal">El pago se hace con tu cuenta de Google Play. La suscripción se renueva sola al final de cada periodo
      hasta que la canceles en Google Play › Pagos y suscripciones. Si cancelas durante la prueba gratis, no se cobra nada.
      <a href="${URL_PRIVACIDAD}" style="color:#cfe6f7">Privacidad y términos</a></p>
    <div class="esp"></div>`;
  const err = g.querySelector('#suscripcion-err');
  const ocupado = (si) => g.querySelectorAll('button').forEach((b) => { b.disabled = si; });
  g.querySelectorAll('[data-plan]').forEach((b) => b.addEventListener('click', async () => {
    err.textContent = '';
    ocupado(true);
    try {
      const r = await play('comprar', { plan: b.dataset.plan });
      guardarEstado(r);
      if (r.activa) cerrar();
      else err.textContent = r.pendiente ? 'El pago quedó pendiente. La app se abrirá cuando Google Play lo confirme.' : 'La compra no quedó activa.';
    } catch (e) {
      if (e?.code !== 'cancelada') err.textContent = e?.message || 'No se pudo completar la compra.';
    }
    ocupado(false);
  }));
  g.querySelector('[data-accion="reintentar"]')?.addEventListener('click', () => mostrarPlanes(g));
  g.querySelector('[data-accion="restaurar"]').addEventListener('click', async () => {
    err.textContent = '';
    ocupado(true);
    try {
      const r = await consultar();
      if (r.activa) cerrar();
      else err.textContent = 'No encontramos una suscripción activa en la cuenta de Google de este teléfono.';
    } catch (e) { err.textContent = e?.message || 'No se pudo consultar Google Play.'; }
    ocupado(false);
  });
}

async function arrancar() {
  if (!Cap()?.isNativePlatform?.()) return; // versión web: libre
  if (!hayPlay()) { pantalla(); return; } // no debería pasar: la versión de Play siempre trae el plugin
  const d = decidirAcceso({ cache: leerCache(), enLinea: navigator.onLine });
  if (!d.entrar) pantalla();
  // Pagos pendientes que se confirman con la app abierta
  try { Cap().nativeCallback('Suscripcion', 'addListener', { eventName: 'cambio' }, (r) => { if (!r) return; guardarEstado(r); if (r.activa) cerrar(); }); } catch { /* sin eventos */ }
  if (!d.revisar) return;
  try {
    const r = await consultar();
    if (r.activa) cerrar();
    else pantalla(); // se canceló o venció: vuelve a pedir la suscripción
  } catch {
    // Sin conexión con Google Play: si ya estaba dentro (gracia), sigue; si no, la pantalla ya muestra el error al cargar planes
  }
}
if (typeof document !== 'undefined') {
  if (document.body) arrancar(); else document.addEventListener('DOMContentLoaded', arrancar);
}
