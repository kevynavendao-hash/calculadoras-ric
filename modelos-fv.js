// Modelos de paneles e inversores: la lista común (fv.js) más los que guarda la persona en el teléfono.
// Los propios se guardan en state.fvModelos = { paneles: [], inversores: [] } y entran en el respaldo.
import { MODELOS_PANEL, MODELOS_INVERSOR, CAMPOS_PANEL, CAMPOS_INVERSOR } from './fv.js';

const TIPOS = {
  panel: { lista: MODELOS_PANEL, campos: CAMPOS_PANEL, clave: 'paneles', minimos: ['Voc', 'Vmp', 'Isc'] },
  inversor: { lista: MODELOS_INVERSOR, campos: CAMPOS_INVERSOR, clave: 'inversores', minimos: ['Vmax', 'mpptMin', 'mpptMax'] },
};
const NOMBRES = { Voc: 'Voc', Vmp: 'Vmp', Isc: 'Isc', Vmax: 'tensión máxima', mpptMin: 'MPPT mínimo', mpptMax: 'MPPT máximo' };

const num = (v) => {
  if (v == null) return null;
  const s = String(v).trim().replace(/\s/g, '').replace(',', '.');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
const coma = (x) => String(Math.round(x * 1000) / 1000).replace('.', ',');

export function propios(state, tipo) {
  state.fvModelos ??= {};
  const k = TIPOS[tipo].clave;
  if (!Array.isArray(state.fvModelos[k])) state.fvModelos[k] = [];
  return state.fvModelos[k];
}

export function buscarModelo(state, tipo, id) {
  if (!id) return null;
  if (id.startsWith('u:')) return propios(state, tipo).find((m) => `u:${m.id}` === id) || null;
  return TIPOS[tipo].lista.find((m) => m.id === id) || null;
}

// Opciones para un select: escribir a mano, los propios (⭐) y la lista común. sistema filtra inversores mono/tri.
export function opcionesModelo(state, tipo, sistema = null) {
  const comunes = TIPOS[tipo].lista.filter((m) => !sistema || !m.fase || m.fase === sistema);
  return [
    ['', '✏️ Escribir los datos a mano'],
    ...propios(state, tipo).map((m) => [`u:${m.id}`, `⭐ ${m.nombre}`]),
    ...comunes.map((m) => [m.id, m.nombre]),
  ];
}

/**
 * Copia los datos del modelo en un objeto de textos (el estado de un formulario).
 * campos: solo esos destinos; mapa: nombre del campo destino cuando difiere (por ejemplo { area: 'areaPanel' }).
 */
export function aplicarModelo(state, tipo, id, destino, { campos = null, mapa = {} } = {}) {
  const m = buscarModelo(state, tipo, id);
  if (!m) return false;
  for (const k of TIPOS[tipo].campos) {
    const d = mapa[k] || k;
    if (campos && !campos.includes(d)) continue;
    destino[d] = m[k] == null ? '' : coma(m[k]);
  }
  return true;
}

// Guarda los datos escritos como modelo propio. Devuelve { id } o { error }.
export function guardarModelo(state, tipo, nombre, origen, { mapa = {} } = {}) {
  const n = String(nombre || '').trim();
  if (!n) return { error: 'Escribe un nombre para el modelo.' };
  const m = { id: String(Date.now()), nombre: n };
  for (const k of TIPOS[tipo].campos) { const v = num(origen[mapa[k] || k]); if (v != null) m[k] = v; }
  const faltan = TIPOS[tipo].minimos.filter((k) => m[k] == null);
  if (faltan.length) return { error: `Faltan datos: ${faltan.map((k) => NOMBRES[k]).join(', ')}.` };
  const lista = propios(state, tipo);
  const igual = lista.find((x) => x.nombre.toLowerCase() === n.toLowerCase());
  if (igual) { Object.assign(igual, m, { id: igual.id }); return { id: `u:${igual.id}` }; }
  lista.push(m);
  return { id: `u:${m.id}` };
}

export function borrarModelo(state, tipo, id) {
  const lista = propios(state, tipo);
  const i = lista.findIndex((m) => `u:${m.id}` === id);
  if (i >= 0) lista.splice(i, 1);
  return i >= 0;
}

export const nombreModelo = (state, tipo, id) => buscarModelo(state, tipo, id)?.nombre || '';
