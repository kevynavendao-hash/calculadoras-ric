// Proceso de conexión de generación distribuida (net billing, Ley 20.571 modificada por la Ley 21.118).
// Fuentes: diagrama SEC "Norma Técnica" del proceso de conexión (Bizagi), formularios SEC
// 1.SI, 2.OSI, 3.RSI, 4.SC, 5.OSC, 6.RSC, 9.ANC y 10.PC con sus anexos, y el modelo de Poder Simple.

export const PORTAL_GC = 'https://www.sec.cl/generacion-ciudadana-te4/';

export const TIPOS_SOLICITUD = {
  individual: { t: 'Individual', anexos: null },
  remotos: { t: 'Individual con descuentos remotos', anexos: { SI: 'A.1', RSI: 'A.2', SC: 'A.3', RSC: 'A.6' } },
  conjunta: { t: 'Propiedad conjunta', anexos: { SI: 'B.1', RSI: 'B.2', SC: 'B.3', RSC: 'B.6' } },
  habitacional: { t: 'Conjunto habitacional', anexos: { SI: 'C.1', SC: 'C.3' } },
  multiple: { t: 'Solicitudes múltiples (mismo transformador)', anexos: { SI: 'D.1', SC: 'D.3' } },
};

export const CASOS = {
  1: { dias: 5, calculo: false, t: 'FV en BT bajo 10 kW y la suma de GD no supera el 10 % del transformador (art. 10, art. 27 bis y segundo transitorio).' },
  2: { dias: 5, calculo: false, t: 'Ya tienes la Respuesta a la SI y el EG es menor a la CIP y la IEP informadas y a la capacidad del empalme (art. 10, Oficio Circular SEC N°29341/2018).' },
  3: { dias: 10, calculo: true, t: 'Sin Respuesta a la SI, con el EG menor a la CIP, la IEP y la capacidad del empalme (art. 10, Oficio Circular SEC N°29341/2018).' },
  4: { dias: 20, calculo: true, t: 'El EG o su inyección supera la CIP, la IEP o la capacidad del empalme. 30 días hábiles en zonas rurales extremas (art. 10, Oficio Circular SEC N°29341/2018).' },
  5: { dias: 20, calculo: true, t: 'La conexión del suministro o la ampliación del servicio se pide junto con la SC del EG.' },
  6: { dias: 20, calculo: true, t: 'Conjunto habitacional, edificio u otro similar con los usuarios en el mismo transformador.' },
  7: { dias: 20, calculo: true, t: 'Conjunto habitacional o similar que requiere modificar la red de distribución o diseñar redes nuevas (40 días hábiles si son redes nuevas).' },
};

export const PASOS = [
  ['SI', 'Solicitud de Información (opcional)', 'Si no tienes los datos de la red. La distribuidora responde (RSI) en 10 días hábiles con la CIP, la IEP y los datos del empalme. Si la SI está incompleta, la observa (OSI).'],
  ['SC', 'Solicitud de Conexión', 'Formulario 4.SC con sus adjuntos. Si falta algo, la distribuidora la observa (OSC) y tienes 5 días hábiles para corregirla.'],
  ['RSC', 'Respuesta a la SC', 'Plazo según el caso (5, 10, 20, 30 o 40 días hábiles). Informa capacidades permitidas, obras adicionales, ajustes y costos. Vigencia de 6 meses.'],
  ['MC', 'Manifestación de Conformidad', 'Solo si el EG supera el 40 % de la CIP. Tienes 20 días hábiles para entregarla y la distribuidora la revisa en 5.'],
  ['TE4', 'Instalación y declaración TE4', 'Un instalador autorizado ejecuta el EG y lo declara en la SEC (plataforma TE4).'],
  ['NC', 'Notificación de Conexión', 'Con el TE4 aprobado, se notifica a la distribuidora. Responde (ANC) en 5 días hábiles, o 10 en propiedad conjunta, y agenda la conexión.'],
  ['PC', 'Protocolo de Conexión', 'La distribuidora supervisa, cambia o programa el medidor y firma el protocolo dentro de 15 días.'],
];

export const VIGENCIA_SC = 'La respuesta a la SC vale 6 meses y se renueva una vez por otros 6. Para tecnologías distintas a la FV, o si el EG se financia con fondos públicos, se renueva por 24 meses.';

export const EXPEDITIVO = [
  'El EG se conecta a través de inversores.',
  'La capacidad instalada es menor o igual a la del empalme y menor a 10 kW en BT o 30 kW en MT.',
  'En BT, el EG más los otros GD conectados o previstos no supera el 20 % del transformador.',
  'En MT, el EG más los otros GD no supera el 15 % de la capacidad del alimentador en cabecera.',
];

export const PODER_SIMPLE = [
  'Solo si el formulario o el contrato lo firma un tercero distinto del propietario (por ejemplo, el instalador).',
  'Se adjunta con la copia de la cédula de identidad del propietario.',
  'En un EG conjunto lo otorgan al menos dos de los interesados.',
  'Facultades a marcar: firmar formularios, reclamar ante la SEC, tramitar la inyección y autorizar el cobro de la tramitación en la boleta.',
  'No permite aceptar ni pagar obras adicionales ni el cambio de empalme: eso lo firma el propietario.',
];

/** Capacidad instalada del EG: la menor entre la suma de los módulos y la del inversor (nota 6 del formulario SC). */
export function capacidadInstalada(kwModulos, kwInversor) {
  const a = Number(kwModulos), b = Number(kwInversor);
  if (!(a > 0) && !(b > 0)) return null;
  if (!(a > 0)) return b;
  if (!(b > 0)) return a;
  return Math.min(a, b);
}

/** Revisa los criterios del proceso expeditivo (formulario 6.RSC). d: { inversor, kw, empalmeKw, red:'BT'|'MT', pctTrafo, pctAlim } */
export function revisarExpeditivo(d) {
  const fallas = [];
  if (!d.inversor) fallas.push('No se conecta por inversores.');
  const lim = d.red === 'MT' ? 30 : 10;
  if (!(d.kw > 0)) fallas.push('Falta la capacidad instalada.');
  else {
    if (d.kw >= lim) fallas.push(`La capacidad instalada no es menor a ${lim} kW en ${d.red}.`);
    if (d.empalmeKw > 0 && d.kw > d.empalmeKw) fallas.push('La capacidad instalada supera la del empalme.');
  }
  if (d.red !== 'MT' && d.pctTrafo != null && d.pctTrafo > 20) fallas.push('Los GD superan el 20 % del transformador.');
  if (d.red === 'MT' && d.pctAlim != null && d.pctAlim > 15) fallas.push('Los GD superan el 15 % del alimentador.');
  return { cumple: fallas.length === 0, fallas, plazo: 5 };
}

/**
 * Plan de conexión. d: { tipo, rsi, fv, red, kw, iny, cip, iep, empalmeKw, pctTrafo, conSuministro, modRed, redesNuevas, rural, tercero, sinFines }
 */
export function planConexion(d) {
  const tipo = TIPOS_SOLICITUD[d.tipo] ? d.tipo : 'individual';
  const avisos = [];
  let caso;
  if (d.conSuministro) caso = 5;
  else if (tipo === 'habitacional' || tipo === 'multiple') caso = d.modRed ? 7 : 6;
  else if (d.rsi) {
    const bajo = d.kw > 0 && d.cip > 0 && d.kw < d.cip && (!(d.iep > 0) || !(d.iny > 0) || d.iny < d.iep) && (!(d.empalmeKw > 0) || d.kw <= d.empalmeKw);
    caso = bajo ? 2 : 4;
  } else if (d.fv && d.red !== 'MT' && d.kw > 0 && d.kw < 10 && d.pctTrafo != null && d.pctTrafo <= 10) caso = 1;
  else caso = null; // 3 o 4: depende de la CIP que calcule la distribuidora
  let dias;
  if (caso === 4) dias = d.rural ? 30 : 20;
  else if (caso === 7) dias = d.redesNuevas ? 40 : 20;
  else if (caso) dias = CASOS[caso].dias;
  if (!caso) avisos.push('Sin la Respuesta a la SI, la distribuidora define si es caso 3 (10 días hábiles) o caso 4 (20 días, 30 en zona rural extrema). Pide antes la SI si quieres saber la CIP y la IEP.');
  const mc = d.rsi && d.cip > 0 && d.kw > 0 ? d.kw > 0.4 * d.cip : null;
  if (mc === true) avisos.push('El EG supera el 40 % de la CIP: tendrás que entregar la Manifestación de Conformidad (20 días hábiles) tras la respuesta a la SC.');
  if (mc === null && caso !== 1) avisos.push('Si el EG supera el 40 % de la CIP que informe la distribuidora, habrá Manifestación de Conformidad.');
  const ax = TIPOS_SOLICITUD[tipo].anexos;
  const formularios = [
    d.rsi ? null : `Opcional: 1.SI Solicitud de Información${ax?.SI ? ` + Anexo ${ax.SI}` : ''}`,
    `4.SC Solicitud de Conexión${ax?.SC ? ` + Anexo ${ax.SC}` : ''}`,
    'Formulario de Notificación de Conexión (tras el TE4)',
  ].filter(Boolean);
  const adjuntos = [];
  if (d.rsi || caso === 4 || caso === 3 || !caso) adjuntos.push('Comprobante de pago de la respuesta a la SC (si hubo SI previa o el EG supera la CIP o la IEP)');
  if (d.tercero) adjuntos.push('Poder simple firmado por el propietario', 'Copia de la cédula de identidad del propietario');
  if (d.sinFines) adjuntos.push('Antecedentes que acrediten la persona jurídica sin fines de lucro');
  if (tipo === 'habitacional') adjuntos.push('Permiso de edificación de la DOM');
  if (d.red === 'MT') adjuntos.push('Fotos del empalme, del transformador y de la protección del EG', 'Plano unilineal de las instalaciones existentes con el transformador y el circuito donde se conecta el EG');
  adjuntos.push('Copia de la boleta (opcional)');
  const pago = tipo === 'conjunta' ? 'Los remanentes de un EG conjunto no se pagan: solo se descuentan.'
    : tipo === 'remotos' && !d.sinFines ? 'Los remanentes de un EG con descuentos remotos no se pagan, salvo que sea de una persona jurídica sin fines de lucro.'
    : 'Los remanentes se pagan si el EG está dimensionado para no generarlos en un año normal. Residenciales hasta 20 kW conectados, o sin fines de lucro hasta 50 kW, no necesitan cumplir esa condición.';
  return { caso, dias, calculo: caso ? CASOS[caso].calculo : true, mc, formularios, adjuntos, avisos, pago };
}
