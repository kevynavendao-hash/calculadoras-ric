// Cambia los emojis de la interfaz por íconos lineales coherentes (SVG).
// Solo actúa sobre lo que ya se dibujó en pantalla: no cambia ninguna funcionalidad.
import { TRAZOS, ICONOS } from './iconos-datos.js';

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

function pasar(raiz) {
  raiz.querySelectorAll?.('.ic').forEach(iconizar);
  raiz.querySelectorAll?.('.grupo-h').forEach(titulo);
  const hist = document.getElementById('hist');
  if (hist && !hist.dataset.icono) { hist.dataset.icono = 'history'; hist.innerHTML = svgIcono('history'); }
  const back = document.getElementById('back');
  if (back && !back.dataset.icono) { back.dataset.icono = 'chevron'; back.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>'; }
}

if (typeof document !== 'undefined') {
  const iniciar = () => {
    pasar(document);
    new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) pasar(n.parentNode || n); })
      .observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) iniciar(); else document.addEventListener('DOMContentLoaded', iniciar);
}
