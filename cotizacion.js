// Cotizaciones: lógica pura (totales, RUT, plantillas, importación desde "Nueva instalación").
import { CANALIZACIONES } from './instalacion.js';

export const IVA = 0.19;
export const RETENCION_DEFECTO = 15.25; // Retención de boletas de honorarios en 2026 (Ley 21.133). Editable en "Mis datos".

export const GRUPOS = { mat: 'Materiales', mo: 'Mano de obra', otros: 'Otros (traslados, trámites, arriendo de equipos)' };
export const UNIDADES = ['un', 'm', 'gl', 'hr', 'día', 'kit', 'rollo', 'caja'];
export const TIPOS_TRABAJO = [
  'Instalación eléctrica nueva', 'Ampliación o modificación', 'Mantención preventiva', 'Reparación de falla',
  'Regularización y declaración TE1 (SEC)', 'Cambio o normalización de tablero', 'Puesta a tierra',
  'Cargador de vehículo eléctrico (RIC N°15)', 'Iluminación', 'Otro',
];
export const ESTADOS = { borrador: 'Borrador', enviada: 'Enviada', aceptada: 'Aceptada', rechazada: 'Rechazada' };
export const MODALIDADES = {
  factura: 'Factura (neto + IVA 19%)',
  honorarios: 'Boleta de honorarios (con retención)',
  exento: 'Sin impuestos (precio final)',
};

export const CONDICIONES_DEFECTO = [
  'Forma de pago: 50% al aceptar la cotización y 50% contra entrega del trabajo.',
  'Plazo de ejecución: a convenir con el cliente una vez aceptada la cotización.',
  'Garantía de 6 meses en mano de obra. Los materiales tienen la garantía de su fabricante.',
  'Trabajos ejecutados según el DS N°8/2019 del Ministerio de Energía y sus pliegos técnicos RIC.',
  'No incluye reparación de terminaciones (yeso, pintura, cerámica) salvo que se indique en los ítems.',
  'Cualquier trabajo adicional no indicado se cotizará por separado.',
].join('\n');

// ---------- Utilidades ----------
export const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
export const pesos = (n) => '$ ' + Math.round(n || 0).toLocaleString('es-CL');

export function limpiarRut(r) { return String(r || '').replace(/[^0-9kK]/g, '').toUpperCase(); }
export function dvRut(cuerpo) {
  let s = 0; let m = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) { s += Number(cuerpo[i]) * m; m = m === 7 ? 2 : m + 1; }
  const r = 11 - (s % 11);
  return r === 11 ? '0' : r === 10 ? 'K' : String(r);
}
export function validarRut(r) {
  const c = limpiarRut(r);
  if (c.length < 2) return false;
  return dvRut(c.slice(0, -1)) === c.slice(-1);
}
export function formatearRut(r) {
  const c = limpiarRut(r);
  if (c.length < 2) return r || '';
  const cuerpo = c.slice(0, -1).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${cuerpo}-${c.slice(-1)}`;
}

// ---------- Totales ----------
export function totales(c, perfil = {}) {
  const items = c.items || [];
  const sub = {};
  for (const g of Object.keys(GRUPOS)) sub[g] = 0;
  for (const it of items) sub[it.grupo || 'mat'] += (Number(it.cant) || 0) * (Number(it.precio) || 0);
  const subtotal = Object.values(sub).reduce((a, b) => a + b, 0);
  const pctDesc = Math.min(100, Math.max(0, Number(c.descuento) || 0));
  const descuento = Math.round(subtotal * pctDesc / 100);
  const base = subtotal - descuento;
  const mod = c.modalidad || 'factura';
  if (mod === 'factura') {
    const neto = Math.round(base);
    const iva = Math.round(neto * IVA);
    return { sub, subtotal, pctDesc, descuento, modalidad: mod, neto, iva, total: neto + iva };
  }
  if (mod === 'honorarios') {
    const pct = Number(c.retencion ?? perfil.retencion ?? RETENCION_DEFECTO) || 0;
    const bruto = Math.round(base);
    const retencion = Math.round(bruto * pct / 100);
    return { sub, subtotal, pctDesc, descuento, modalidad: mod, bruto, pctRet: pct, retencion, liquido: bruto - retencion, total: bruto };
  }
  return { sub, subtotal, pctDesc, descuento, modalidad: mod, total: Math.round(base) };
}

// ---------- Plantillas ----------
const it = (grupo, desc, unidad = 'un', cant = 1) => ({ grupo, desc, unidad, cant, precio: '' });
export const PLANTILLAS = {
  mantencion: {
    nombre: 'Mantención preventiva de tablero e instalación',
    descripcion: 'Mantención preventiva de la instalación eléctrica: inspección del tablero, reapriete de conexiones, pruebas de protecciones y mediciones según RIC N°17 y RIC N°19, con informe técnico.',
    items: [
      it('mo', 'Inspección visual de tablero, canalizaciones y puntos de consumo', 'gl'),
      it('mo', 'Limpieza interior de tablero y reapriete de conexiones', 'gl'),
      it('mo', 'Prueba de protectores diferenciales (botón de prueba y disparo)', 'un'),
      it('mo', 'Medición de resistencia de aislamiento por circuito (RIC N°19, tabla 19.1)', 'gl'),
      it('mo', 'Medición de resistencia de puesta a tierra (RIC N°06)', 'gl'),
      it('mo', 'Revisión de temperatura y estado de conductores y protecciones', 'gl'),
      it('mo', 'Informe técnico con resultados y recomendaciones', 'un'),
      it('otros', 'Traslado', 'gl'),
    ],
  },
  enchufe: {
    nombre: 'Instalación de enchufe o centro adicional',
    descripcion: 'Instalación de nuevos puntos de enchufe y/o iluminación desde circuito existente o circuito nuevo, con canalización y protección según RIC N°04 y RIC N°10.',
    items: [
      it('mat', 'Enchufe doble 10/16 A con caja', 'un'),
      it('mat', 'Conductor 2,5 mm² (fase, neutro y tierra)', 'm', 30),
      it('mat', 'Tubería conduit 20 mm', 'm', 10),
      it('mat', 'Caja de derivación', 'un', 2),
      it('mo', 'Mano de obra instalación de punto de enchufe', 'un'),
    ],
  },
  tablero: {
    nombre: 'Cambio o normalización de tablero',
    descripcion: 'Reemplazo de tablero eléctrico por uno normalizado según RIC N°02, con protección general omnipolar, protectores diferenciales de 30 mA (máximo 3 circuitos por diferencial) y rotulación de circuitos.',
    items: [
      it('mat', 'Gabinete de tablero con riel DIN, barra de neutro y barra de tierra', 'un'),
      it('mat', 'Interruptor termomagnético general 2P', 'un'),
      it('mat', 'Protector diferencial 2P 40 A 30 mA', 'un', 2),
      it('mat', 'Interruptor termomagnético 1P 10 A curva B', 'un', 2),
      it('mat', 'Interruptor termomagnético 1P 16 A curva C', 'un', 2),
      it('mat', 'Terminales, peinetas y rotulación', 'gl'),
      it('mo', 'Desmontaje de tablero existente y montaje de tablero nuevo', 'gl'),
      it('mo', 'Pruebas y mediciones de puesta en servicio (RIC N°19)', 'gl'),
    ],
  },
  tierra: {
    nombre: 'Puesta a tierra',
    descripcion: 'Construcción de puesta a tierra con barra Copperweld y camarilla de registro, medición de resistencia según RIC N°06.',
    items: [
      it('mat', 'Barra Copperweld 5/8" x 1,5 m con conector', 'un'),
      it('mat', 'Conductor de cobre desnudo o aislado para tierra', 'm', 10),
      it('mat', 'Camarilla de registro (Ø mínimo 160 mm, RIC N°06 5.15)', 'un'),
      it('mat', 'Aditivo mejorador de terreno', 'un'),
      it('mo', 'Excavación, instalación de electrodo y conexión', 'gl'),
      it('mo', 'Medición de resistencia de puesta a tierra con telurómetro', 'gl'),
    ],
  },
  te1: {
    nombre: 'Regularización y declaración TE1 ante SEC',
    descripcion: 'Levantamiento de la instalación, elaboración de planos y memoria según RIC N°18, mediciones de puesta en servicio según RIC N°19 y declaración TE1 ante la SEC.',
    items: [
      it('mo', 'Levantamiento de la instalación existente', 'gl'),
      it('mo', 'Elaboración de planos y cuadro de cargas (RIC N°18)', 'gl'),
      it('mo', 'Mediciones de aislamiento, puesta a tierra y diferenciales (RIC N°19)', 'gl'),
      it('otros', 'Trámite de declaración TE1 ante la SEC', 'gl'),
    ],
  },
  ve: {
    nombre: 'Cargador de vehículo eléctrico',
    descripcion: 'Instalación de punto de carga para vehículo eléctrico con circuito exclusivo y protecciones según RIC N°15.',
    items: [
      it('mat', 'Cargador (wallbox) de vehículo eléctrico', 'un'),
      it('mat', 'Conductor para circuito exclusivo del cargador', 'm', 20),
      it('mat', 'Canalización del circuito', 'm', 15),
      it('mat', 'Protección termomagnética y diferencial para el cargador', 'gl'),
      it('mo', 'Instalación de circuito exclusivo y cargador', 'gl'),
      it('otros', 'Declaración TE6 ante la SEC', 'gl'),
    ],
  },
};

// ---------- Importar materiales desde "Nueva instalación" ----------
const fmtS = (s) => String(s).replace('.', ',');
const red5 = (m) => Math.ceil(m / 5) * 5;

export function materialesDesdeInstalacion(r, p) {
  const items = [];
  const add = (grupo, desc, unidad, cant) => { if (cant > 0) items.push({ grupo, desc, unidad, cant, precio: '' }); };
  const canal = p.canalizaciones?.[0] || 'embutido';
  const L = p.largoCircuito || 15;
  const tri = p.sistema === 'tri';

  // Tablero y protecciones
  add('mat', `Gabinete de tablero ${r.tablero.gabinete} módulos con riel DIN, barra de neutro y barra de tierra`, 'un', 1);
  if (r.InGeneral) add('mat', `Interruptor termomagnético general ${r.tablero.general.polos}P ${r.InGeneral} A`, 'un', 1);
  const dif = {};
  for (const d of r.diferenciales) { const k = `Protector diferencial ${d.polos}P ${d.In} A 30 mA`; dif[k] = (dif[k] || 0) + 1; }
  for (const [k, n] of Object.entries(dif)) add('mat', k, 'un', n);
  const aut = {};
  for (const c of r.circuitos) { const k = `Interruptor termomagnético 1P ${c.In} A curva ${c.curva}`; aut[k] = (aut[k] || 0) + 1; }
  for (const [k, n] of Object.entries(aut)) add('mat', k, 'un', n);

  // Conductores y ductos de circuitos: fase, neutro y tierra, largo + 20% de holgura
  const cond = {}; const duct = {};
  for (const c of r.circuitos) {
    const kc = `Conductor ${c.conductor} ${fmtS(c.S)} mm²`;
    cond[kc] = (cond[kc] || 0) + 3 * L * 1.2;
    if (c.ducto?.d) { const kd = `Tubería Ø ${c.ducto.d} mm (${CANALIZACIONES[canal].toLowerCase()})`; duct[kd] = (duct[kd] || 0) + L * 1.1; }
  }
  // Alimentador
  const al = r.alimentador;
  if (al?.Smm && p.largoAlimentador) {
    const La = p.largoAlimentador * 1.1;
    const kf = `Conductor ${al.conductor} ${fmtS(al.Smm)} mm² (alimentador)`;
    cond[kf] = (cond[kf] || 0) + (tri ? 4 : 2) * La;
    const kt = `Conductor de protección ${fmtS(al.SpeMm)} mm² (alimentador)`;
    cond[kt] = (cond[kt] || 0) + La;
    if (al.ducto?.d) { const kd = `Tubería Ø ${al.ducto.d} mm para alimentador (${CANALIZACIONES[p.canalAlimentador || canal].toLowerCase()})`; duct[kd] = (duct[kd] || 0) + La; }
  }
  for (const [k, m] of Object.entries(cond)) add('mat', k, 'm', red5(m));
  for (const [k, m] of Object.entries(duct)) add('mat', k, 'm', red5(m));

  // Puntos
  const centros = r.recintos.reduce((a, x) => a + (x.nC || 0), 0);
  const enchufes = r.recintos.reduce((a, x) => a + (x.nE || 0), 0);
  const recCentros = r.recintos.filter((x) => x.nC > 0).length;
  add('mat', 'Enchufe doble o triple 10/16 A con caja', 'un', enchufes);
  add('mat', 'Interruptor de iluminación con caja (revisar según comandos)', 'un', recCentros);
  add('mat', 'Caja de derivación para centro de iluminación', 'un', centros);
  add('mat', 'Puesta a tierra: barra Copperweld, conector y camarilla de registro', 'kit', 1);
  add('mat', 'Fijaciones, terminales, huincha aislante y misceláneos', 'gl', 1);

  // Mano de obra (cantidades orientativas)
  add('mo', `Mano de obra instalación de ${r.circuitos.length} circuitos (${centros} centros y ${enchufes} enchufes)`, 'gl', 1);
  add('mo', 'Montaje y conexionado de tablero', 'gl', 1);
  if (p.largoAlimentador) add('mo', `Tendido de alimentador (${p.largoAlimentador} m)`, 'gl', 1);
  add('mo', 'Mediciones de puesta en servicio: aislamiento, tierra y diferenciales (RIC N°19)', 'gl', 1);
  add('otros', 'Planos, memoria y declaración TE1 ante la SEC (RIC N°18)', 'gl', 1);

  const descripcion = `${r.tipoInfo.nombre}: ${r.circuitos.length} circuitos, demanda de ${(r.kWdem).toLocaleString('es-CL', { maximumFractionDigits: 2 })} kW, protección general de ${r.InGeneral ?? '–'} A, según pliegos técnicos RIC.`;
  return { items, descripcion };
}

// Completa precios con la lista de precios del usuario (coincidencia exacta de descripción, sin distinguir mayúsculas)
export function aplicarPrecios(items, lista = []) {
  const mapa = new Map(lista.map((x) => [x.desc.trim().toLowerCase(), x]));
  return items.map((i) => {
    const m = mapa.get(String(i.desc).trim().toLowerCase());
    return m && (i.precio === '' || i.precio == null) ? { ...i, precio: m.precio, unidad: i.unidad || m.unidad } : i;
  });
}

export function nuevaCotizacion(perfil = {}, contador = 1) {
  const hoy = new Date();
  return {
    id: nuevoId(), numero: String(contador).padStart(4, '0'), fecha: hoy.toISOString().slice(0, 10), validez: perfil.validez || 15,
    estado: 'borrador', cliente: {}, tipoTrabajo: TIPOS_TRABAJO[0], descripcion: '', items: [],
    descuento: 0, modalidad: perfil.modalidad || 'factura', condiciones: perfil.condiciones || CONDICIONES_DEFECTO,
  };
}
