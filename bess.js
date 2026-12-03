// Sistemas de almacenamiento con baterías (BESS) según la instrucción técnica RGR N°06/2024 de la SEC
// (versión 4, con las modificaciones de la REX N°33.038/2025). Funciones puras: la interfaz está en app.js.

export const QUIMICAS = { litio: 'Iones de litio (LFP, NMC)', plomo: 'Plomo ácido (VRLA, OPzV, abierta)' };

export const UBICACIONES = {
  interior: 'Dentro de la vivienda o local de reunión de personas',
  exterior: 'Muro exterior, techumbre o dependencia anexa (bodega, garaje)',
  sala: 'Sala eléctrica junto a otros equipos',
  caseta: 'Caseta o gabinete exclusivo a la intemperie',
};

// Punto 5.9 (REX N°33.038/2025): sobre 120 V CC se exigen medidas adicionales contra choque y arco;
// hasta 60 V CC sin riesgo de arco sostenido quedan exceptuados.
export function claseTension(V) {
  if (V == null) return null;
  if (V <= 60) return { id: 'mbt', txt: 'Hasta 60 V CC: exceptuado de las medidas adicionales si no hay riesgo de arco sostenido' };
  if (V <= 120) return { id: 'bt', txt: 'Entre 60 y 120 V CC: medidas normales de la RGR N°06 y del fabricante' };
  return { id: 'at', txt: 'Sobre 120 V CC: medidas adicionales contra choque eléctrico y arco eléctrico (aislamiento para desconectar el banco con seguridad y diseño que limite la energía de arco en los puntos de acceso)' };
}

// Anexo D: profundidad de descarga máxima (litio 90 %, plomo 80 %, recomendado 50 % en plomo)
export const DOD = { litio: 0.9, plomo: 0.8 };
export const DOD_RECOMENDADA_PLOMO = 0.5;

/**
 * Anexo D 4.1 (litio): módulos en paralelo para que la corriente del inversor no supere la de los módulos.
 * La RGR escribe la regla con 220 V; con bancos de menor tensión la corriente real es P / V del banco,
 * así que se usa la menor de las dos tensiones (la condición más exigente).
 */
export function modulosParalelo({ Pnom, Ppeak, Vbanco, Idc, Idp }) {
  const V = Math.min(Vbanco || 220, 220);
  const Inom = Pnom ? Pnom / V : null;
  const Ipeak = Ppeak ? Ppeak / V : null;
  const nNom = Inom && Idc ? Math.ceil(Inom / Idc - 1e-9) : null;
  const nPeak = Ipeak && Idp ? Math.ceil(Ipeak / Idp - 1e-9) : null;
  return { V, Inom, Ipeak, nNom, nPeak, n: Math.max(nNom ?? 0, nPeak ?? 0) || null };
}

// Anexo D 4.4 a 4.6 (plomo ácido): corriente de carga máxima 2 · I10, tensiones del banco = celda · N en serie
export function cargaPlomo({ C10, nParalelo = 1, nSerie = 1, Vabs, Vflot, compMv }) {
  const C = C10 * nParalelo;
  const I10 = C / 10;
  return {
    C, I10, Imax: 2 * I10,
    Vabs: Vabs ? Vabs * nSerie : null, Vflot: Vflot ? Vflot * nSerie : null,
    comp: compMv ? compMv * nSerie : null,
    paraleloMal: nParalelo > 1,
  };
}

// Anexo C (plomo ácido): Q = v · q · s · n · Igas · Crt · 10⁻³ [m³/h], con v = 49 (2 % de H₂),
// q = 0,42·10⁻³ m³/Ah a 0 °C (× 1,095 a 25 °C) y s = 5.
export const IGAS = {
  vrla_float: { nombre: 'VRLA en flotación', v: 1 },
  vrla_boost: { nombre: 'VRLA en carga rápida', v: 8 },
  abierta_float: { nombre: 'Abierta (ventilada) en flotación', v: 5 },
  abierta_boost: { nombre: 'Abierta (ventilada) en carga rápida', v: 20 },
};
export function ventilacionPlomo({ nCeldas, C10, Igas, a25 = true, vAire = 0.1 }) {
  const q = 0.42e-3 * (a25 ? 1.095 : 1);
  const Q = 49 * q * 5 * nCeldas * Igas * C10 * 1e-3;
  // Área de cada abertura (entrada y salida): caudal / velocidad, en cm²
  const A = (Q / 3600 / vAire) * 1e4;
  return { q, Q, A };
}

// Sección 8: exigencias de ubicación según el lugar, la química y la capacidad
export function exigenciasUbicacion({ ubicacion, quimica, kWh, intemperie = false }) {
  const avisos = [];
  let permitido = true;
  if (ubicacion === 'interior') {
    if (quimica !== 'litio') { permitido = false; avisos.push('Dentro de la vivienda solo se permite tecnología de litio (BESS integrado ensamblado o BS de litio).'); }
    if (kWh > 20) { permitido = false; avisos.push(`Dentro de la vivienda la capacidad nominal no puede superar 20 kWh (tienes ${String(kWh).replace('.', ',')} kWh).`); }
    avisos.push('No en entretechos, dormitorios, salas de clases, baños ni cocinas.');
    avisos.push('Muro o tabique de apoyo con resistencia al fuego RF60.');
    avisos.push('600 mm libres alrededor, sin materiales encima ni debajo.');
    avisos.push('Si está en un pasillo hacia una salida de incendios, deja un paso de al menos 1 m.');
    avisos.push('Carcasa o gabinete provisto o aprobado por el fabricante de los módulos.');
  } else if (ubicacion === 'exterior') {
    avisos.push('Banco confinado en su carcasa o en un gabinete con llave (sección 9).');
    avisos.push('Protegido de la lluvia y del sol directo con cubierta o estructura.');
  } else if (ubicacion === 'sala') {
    avisos.push(`Muros de la sala con resistencia al fuego ${quimica === 'plomo' ? 'RF120 (plomo ácido)' : 'RF60 (litio)'}.`);
    avisos.push('Ventilación, temperatura y espacio libre según los fabricantes de todos los equipos de la sala.');
  } else if (ubicacion === 'caseta') {
    avisos.push('Caseta o gabinete IP55 como mínimo, sobre radier de hormigón u otro anclaje adecuado.');
    avisos.push(`A 1 m o más de cualquier edificación, o con elementos cortafuego ${quimica === 'plomo' ? 'RF120' : 'RF60'}.`);
  }
  if (intemperie || ubicacion === 'caseta') avisos.push('A la intemperie solo con IP55 o más y protección contra lluvia constante y acumulación de agua.');
  return {
    permitido, avisos,
    restringidas: [
      'A menos de 600 mm a los lados de salidas o escapes.',
      'A menos de 600 mm a los lados de calefones, aire acondicionado u otros aparatos ajenos al BESS, o 1200 mm por debajo de ellos.',
      'En entretechos, bajo escaleras o bajo pasarelas de acceso.',
      'Bajo ventanas o ingresos de ventilación, ni a menos de 600 mm de sus lados.',
      'En zonas con riesgo de explosión o incendio (RIC N°12) ni cerca de fuentes de calor localizadas.',
    ],
  };
}

export function resumenBESS({ quimica = 'litio', kWh, Vbanco, ubicacion = 'exterior', intemperie = false }) {
  const dod = DOD[quimica] ?? 0.9;
  return {
    util: kWh ? kWh * dod : null,
    utilRecomendada: quimica === 'plomo' && kWh ? kWh * DOD_RECOMENDADA_PLOMO : null,
    dod,
    tension: claseTension(Vbanco),
    ubic: exigenciasUbicacion({ ubicacion, quimica, kWh: kWh ?? 0, intemperie }),
  };
}
