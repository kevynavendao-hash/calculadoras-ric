// Cambia los emojis de la interfaz por íconos lineales coherentes (SVG).
// Solo actúa sobre lo que ya se dibujó en pantalla: no cambia ninguna funcionalidad.
import { TRAZOS, ICONOS, EN_TEXTO } from './iconos-datos.js';

const limpiar = (t) => String(t || '').replace(/[️‍]/g, '').trim();
const buscar = (t) => ICONOS[limpiar(t)] || ICONOS[[...limpiar(t)][0]];
export const svgIcono = (nombre) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[nombre]}</svg>`;

function iconizar(el) {
  if (el.dataset.icono) return;
  const hit = buscar(el.textContent);
  if (!hit) return;
  el.dataset.icono = hit[0];
  el.dataset.color = hit[1];
  el.innerHTML = svgIcono(hit[0]);
}

// Títulos de grupo como "⚡ Electricidad (RIC)": se quita el emoji y se pone el ícono.
function titulo(el) {
  if (el.dataset.icono) return;
  const m = el.textContent.match(/^(\S+)\s+(.*)$/s);
  const hit = m && buscar(m[1]);
  if (!hit) return;
  el.dataset.icono = hit[0];
  el.innerHTML = `<span class="ic-t" data-color="${hit[1]}">${svgIcono(hit[0])}</span>${m[2]}`;
}

// Emojis al inicio de un texto ("📘 RIC N°03...", "⚠️ Resultado...", "🕘 Guardar"): se cambian por un ícono en línea.
const INICIO = /^(\s*)(\S+?)️?(\s)/u;
const SALTAR = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'SELECT', 'OPTION', 'INPUT', 'svg', 'text', 'tspan']);
function enTexto(raiz) {
  if (!raiz || raiz.nodeType !== 1 || SALTAR.has(raiz.nodeName) || raiz.closest?.('svg')) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement && !SALTAR.has(n.parentElement.nodeName) && !n.parentElement.closest('svg,.ic,.ic-in') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT) });
  const cambios = [];
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const m = n.data.match(INICIO);
    const nombre = m && EN_TEXTO[limpiar(m[2])];
    if (nombre && TRAZOS[nombre]) cambios.push([n, m, nombre]);
  }
  for (const [n, m, nombre] of cambios) {
    const sp = document.createElement('span');
    sp.className = 'ic-in';
    sp.innerHTML = svgIcono(nombre);
    n.data = n.data.slice(m[0].length - 1);
    n.parentNode.insertBefore(sp, n);
    if (m[1]) n.parentNode.insertBefore(document.createTextNode(m[1]), sp);
  }
}

function pasar(raiz) {
  enTexto(raiz);
  const gate = document.querySelector('#acceso-gate > div:first-child');
  if (gate && !gate.classList.contains('ic')) { gate.className = 'ic'; gate.removeAttribute('style'); iconizar(gate); }
  raiz.querySelectorAll?.('.ic').forEach(iconizar);
  raiz.querySelectorAll?.('.grupo-h').forEach(titulo);
  const hist = document.getElementById('hist');
  if (hist && !hist.dataset.icono) { hist.dataset.icono = 'history'; hist.innerHTML = svgIcono('history'); }
  const perfil = document.getElementById('perfil');
  if (perfil && !perfil.dataset.icono) { perfil.dataset.icono = 'settings'; perfil.innerHTML = svgIcono('settings'); }
  const back = document.getElementById('back');
  if (back && !back.dataset.icono) { back.dataset.icono = 'chevron'; back.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>'; }
}

if (typeof document !== 'undefined') {
  const iniciar = () => {
    pasar(document.body);
    new MutationObserver((ms) => {
      const raices = new Set();
      for (const m of ms) if (m.addedNodes.length) raices.add(m.target);
      for (const r of raices) if (r.isConnected && ![...raices].some((o) => o !== r && o.contains(r))) pasar(r);
    })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
}
