// Checklists editables para el informe de verificación inicial (RIC N°19) y el de puesta a tierra (RIC N°06).
// Plantillas y evaluación de mediciones, sin pantalla, para poder probarlas.

export const TIPOS_INFORME = {
  inicial: { titulo: 'Verificación inicial', sub: 'Inspección, pruebas y ensayos antes de la puesta en servicio · RIC N°19', icon: '📋', pliego: 'RIC N°19' },
  spt: { titulo: 'Puesta a tierra', sub: 'Inspección y medición del sistema de puesta a tierra · RIC N°06', icon: '⏚', pliego: 'RIC N°06' },
  emergF: { titulo: 'Vivienda de emergencia (Anexo F)', sub: 'Pruebas mínimas de verificación · procedimiento de excepción por catástrofe, Ñuble y Biobío (REX SEC 37325/2026)', icon: '🏕️', pliego: 'REX 37325 Anexo F' },
  emergE: { titulo: 'Instalación apta para energización (Anexo E)', sub: 'Certificado para viviendas existentes con daños menores · procedimiento de excepción por catástrofe (REX SEC 37325/2026)', icon: '🔥', pliego: 'REX 37325 Anexo E' },
};
export const ESTADOS_ITEM = { ok: 'Cumple', no: 'No cumple', na: 'No aplica' };

// [texto, referencia]
export const PLANTILLAS = {
  inicial: [
    { titulo: 'Revisión documental del proyecto', items: [
      ['El proyecto cumple con los pliegos técnicos RIC que le aplican', 'RIC N°19 6.2.1'],
      ['Lo ejecutado en terreno coincide con el proyecto declarado', 'RIC N°19 6.2.2'],
      ['Materiales y equipos elegidos e instalados según el pliego y las instrucciones del fabricante', 'RIC N°19 6.2.3'],
      ['Materiales y equipos con la certificación o autorización exigida (sello SEC)', 'RIC N°19 6.2.4'],
      ['Fichas técnicas e instrucciones de los fabricantes concuerdan con lo instalado', 'RIC N°19 6.2.5'],
      ['La instalación no presenta daños ni riesgos visibles para personas o cosas', 'RIC N°19 6.2.6'],
    ] },
    { titulo: 'Inspección visual (sin tensión)', items: [
      ['Protección contra contactos directos: barreras, envolventes, obstáculos y distancias de seguridad', 'RIC N°19 6.3.1'],
      ['Barreras cortafuego y sellos contra propagación del fuego, si corresponde', 'RIC N°19 6.3.2'],
      ['Conductores de sección adecuada a la corriente, la caída de tensión y la puesta a tierra', 'RIC N°19 6.3.3'],
      ['Protecciones y dispositivos de control presentes, bien elegidos, instalados y regulados', 'RIC N°19 6.3.4'],
      ['Dispositivos de seccionamiento y mando presentes y bien instalados', 'RIC N°19 6.3.5'],
      ['Equipos y protecciones adecuados al ambiente (humedad, polvo, sol, altura, explosividad)', 'RIC N°19 6.3.6'],
      ['Código de colores: neutro, tierra de protección y fases identificados; circuitos rotulados', 'RIC N°19 6.3.7'],
      ['Seccionamiento unipolar, bipolar, tripolar o tetrapolar correcto en fases y neutro', 'RIC N°19 6.3.8'],
      ['Tableros rotulados, diagrama unilineal en el tablero y señalética de advertencia', 'RIC N°19 6.3.9'],
      ['Circuitos, protecciones, bornes, barras y alimentadores identificados', 'RIC N°19 6.3.10'],
      ['Conexiones firmes y aisladas, con terminales adecuados', 'RIC N°19 6.3.11'],
      ['Conductores de protección y uniones equipotenciales presentes y bien conectados', 'RIC N°19 6.3.12'],
      ['Sistemas de emergencia y respaldo operativos y señalizados, si existen', 'RIC N°19 6.3.13'],
      ['Canalizaciones bien ubicadas y fijadas según el ambiente', 'RIC N°19 6.3.14'],
      ['Acceso cómodo para operar y mantener; distancias de seguridad respetadas', 'RIC N°19 6.3.15'],
    ] },
    { titulo: 'Pruebas y ensayos', items: [
      ['Continuidad de conductores de protección y equipotenciales (fuente 4 a 24 V, mín. 0,2 A)', 'RIC N°19 7.2'],
      ['Resistencia de aislamiento de cada circuito, con los equipos desconectados', 'RIC N°19 7.3 y tabla 19.1'],
      ['Separación de circuitos MBTS, MBTP o separación eléctrica, si existe', 'RIC N°19 7.4'],
      ['Aislamiento de suelos y paredes, si se usa como medida de protección', 'RIC N°19 7.5'],
      ['Resistencia de la puesta a tierra medida con corriente alterna', 'RIC N°19 7.6.5 y RIC N°06'],
      ['Impedancia del bucle de falla (instrumento IEC 61557-3)', 'RIC N°19 7.6.6'],
      ['Disparo de protectores diferenciales con instrumento (IEC 61557-6), no solo con el botón', 'RIC N°19 7.6.7 y 7.7'],
      ['Polaridad: los interruptores unipolares cortan solo la fase', 'RIC N°19 7.8'],
      ['Orden de fases en circuitos trifásicos (IEC 61557-7)', 'RIC N°19 7.9'],
      ['Caída de tensión dentro de lo permitido', 'RIC N°19 7.10 y RIC N°03'],
      ['Funcionamiento de equipos, motores, enclavamientos, mandos y protecciones', 'RIC N°19 7.11'],
    ] },
    { titulo: 'Cierre del informe', items: [
      ['Resultados registrados para cada tablero de la instalación', 'RIC N°19 8.1.2.3'],
      ['Registro fotográfico de cada prueba y de las etapas de ejecución (tableros, protecciones, canalizaciones)', 'RIC N°19 8.1.2.3'],
      ['Toda falta u omisión detectada quedó corregida antes de declarar la instalación', 'RIC N°19 8.1.2.2'],
      ['Instrumentos con certificado de calibración vigente', 'RIC N°19 7.1'],
    ] },
  ],
  emergF: [
    { titulo: 'Pruebas mínimas de verificación', items: [
      ['Instalación 100 % ejecutada y terminada: alimentador (medidor a TDA) instalado; aparatos, canalización y TDA de la vivienda instalados', 'RIC N°01 5.4.3'],
      ['Polaridad y tensión nominal de 220 V en el TDA', 'RIC N°19 5.1 y 7.8'],
      ['Existen puestas a tierra de servicio y de protección (verificación visual)', 'RIC N°06 5.5'],
      ['Conductores protegidos por las protecciones y con sección mínima: 1,5 mm² en iluminación y 2,5 mm² en enchufes', 'RIC N°04 6.1.1'],
      ['Todo circuito de iluminación y enchufes protegido por un diferencial de 30 mA o menos', 'RIC N°10 5.1.2.9'],
      ['El protector diferencial opera correctamente con el botón de prueba', 'RIC N°19 7.6.7 y 7.11.2'],
      ['Canalizaciones y aparatos sin daños mecánicos ni conductores sin aislación', 'RIC N°04 7.1.3.2 y 7.16.1.3, RIC N°05 5.3, RIC N°19 7.11.1'],
      ['La capacidad de los módulos de enchufe no es menor que la protección del circuito', 'RIC N°10 5.1.2.9'],
    ] },
    { titulo: 'Estándar base de la vivienda de emergencia (Anexo A, I)', items: [
      ['Mínimo 4 centros de iluminación (2 interiores, 1 baño, 1 exterior) con interruptores propios, circuito exclusivo de 10 A y conductor de tierra', 'Anexo A I.1'],
      ['Luminaria del baño IPX4 y del exterior IPX5; nada dentro del volumen 2 (0,6 m del borde de la ducha)', 'Anexo A I.2 y RIC N°11'],
      ['Mínimo 4 enchufes dobles o triples (3 en la vivienda y 1 en el baño), circuito exclusivo de 10 A, o 16 A con módulos 10/16 A', 'Anexo A I.3'],
      ['Moldura o tubo de 16 mm mínimo; sin tubo no metálico expuesto al sol salvo que esté aprobado y marcado', 'Anexo A I.5'],
      ['Conductores unipolares con código de colores: 1,5 mm² iluminación y 2,5 mm² enchufes (THHN, H07V-U, H07Z1-U o RV-K)', 'Anexo A I.6'],
      ['TDA de 8 puestos: general 20 A curva C, diferencial 2×25 A 30 mA, iluminación 10 A B o C, enchufes 10 o 16 A C, barras de distribución y de tierra, circuitos rotulados', 'Anexo A I.7 y I.8'],
      ['Barra copperweld 5/8" × 1 m con tierra de protección y de servicio de 4 mm², neutralización (TN-S), camarilla accesible y chicote para medir', 'Anexo A I.9'],
      ['Caja de conexión exterior IP54 de 100 × 100 mm mínimo, fuera del alcance de niños y bajo el alero; aterrizada si es metálica', 'Anexo A I.10'],
      ['Conductor TDA a caja exterior (fase, neutro y tierra) de 4 mm² RV-K, con 20 cm de largo dentro de la caja', 'Anexo A I.11'],
      ['Uniones aisladas al nivel del conductor (cinta de goma más cinta aislante)', 'Anexo A I.12'],
    ] },
  ],
  emergE: [
    { titulo: 'Diagnóstico y reparación', items: [
      ['Revisión de daños en empalme, alimentador, tablero, canalizaciones, conductores y aparatos', 'Procedimiento de excepción, caso 3'],
      ['Reparaciones y normalizaciones ejecutadas o supervisadas por el instalador autorizado', 'Procedimiento de excepción, caso 3'],
      ['Sin conductores quemados, derretidos o sin aislación; sin aparatos dañados', 'RIC N°19 6.3'],
    ] },
    { titulo: 'Pruebas y ensayos (RIC N°19)', items: [
      ['Continuidad de los conductores de protección', 'RIC N°19 7.2'],
      ['Resistencia de aislamiento de cada circuito', 'RIC N°19 7.3'],
      ['Resistencia de la puesta a tierra', 'RIC N°19 7.6.5'],
      ['Disparo de los diferenciales con instrumento', 'RIC N°19 7.6.7'],
      ['Polaridad y tensión', 'RIC N°19 7.8'],
      ['Funcionamiento de protecciones, mandos y equipos', 'RIC N°19 7.11'],
    ] },
  ],
  spt: [
    { titulo: 'Inspección visual', items: [
      ['Punto de medición accesible: camarilla de 160 mm de diámetro o cámara de 30 × 30 cm como mínimo', 'RIC N°06 5.15 y 11.3'],
      ['Borne principal de tierra; cada conductor se desconecta por separado y solo con herramienta', 'RIC N°06 5.11 y 5.14'],
      ['Electrodos y conductores desnudos de cobre nuevo; sin aluminio, fierro ni acero sin protección en contacto con el suelo', 'RIC N°06 8.9'],
      ['Conductor desnudo del electrodo de 25 mm² como mínimo', 'RIC N°06 8.7'],
      ['Malla o electrodo enterrado a 0,5 m de profundidad como mínimo', 'RIC N°06 8.11'],
      ['Uniones enterradas con soldadura exotérmica o conector apto para enterrar', 'RIC N°06 7.11 c'],
      ['Conductor de tierra al tablero de igual sección que el alimentador, mínimo 4 mm²', 'RIC N°06 7.11 b'],
      ['Sin interruptores ni fusibles en el conductor de protección', 'RIC N°06 7.6'],
      ['No se usan cañerías de agua o gas, estructuras, ductos flexibles ni bandejas como conductor de protección', 'RIC N°06 5.12 y 7.10'],
      ['Neutro conectado a la tierra de servicio lo más cerca posible del empalme', 'RIC N°06 6.3 y 6.4'],
      ['Protección general con corte omnipolar (fase y neutro)', 'RIC N°06 6.5'],
      ['Masas metálicas de equipos y tableros conectadas a la tierra de protección', 'RIC N°06 7.2'],
      ['Estructura metálica del edificio conectada al sistema de puesta a tierra', 'RIC N°06 5.9'],
      ['Uniones a la vista identificables, accesibles y protegidas de golpes y corrosión', 'RIC N°06 8.10'],
    ] },
    { titulo: 'Pruebas', items: [
      ['Ensayo de equipotencialidad', 'RIC N°06 12.2 a'],
      ['Medición de la resistencia de puesta a tierra (anexo 6.3, IEEE 81 o IEC 61557-5)', 'RIC N°06 11.1 y 12.2 b'],
      ['Medición de corrientes falsas o no deseadas por el conductor de tierra', 'RIC N°06 12.2 c'],
      ['Prueba de continuidad de los conductores de protección', 'RIC N°06 12.2 d'],
    ] },
    { titulo: 'Registro de la inspección', items: [
      ['Instrumento con certificado de calibración de 24 meses o menos', 'RIC N°06 11.4'],
      ['Registro fotográfico de la medición', 'RIC N°06 11.4 y 12.3 h'],
      ['Estado general de los conductores y nivel de corrosión', 'RIC N°06 12.3 a y b'],
      ['Estado de las uniones y componentes', 'RIC N°06 12.3 c'],
      ['Desviaciones respecto de los requisitos y cambios desde la última inspección', 'RIC N°06 12.3 e y f'],
      ['Mejoras o rediseño propuestos, si se requieren', 'RIC N°06 12.3 i'],
    ] },
  ],
};

const nid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
// Copia de la plantilla (la de fábrica o la que guardó el instalador) para un informe nuevo
export function seccionesDesde(plantilla) {
  return plantilla.map((s) => ({ titulo: s.titulo, items: s.items.map((it) => (Array.isArray(it) ? { id: nid(), texto: it[0], ref: it[1] || '', estado: '', nota: '' } : { id: nid(), texto: it.texto, ref: it.ref || '', estado: '', nota: '' })) }));
}
// Guarda la estructura de un informe como plantilla propia (sin resultados)
export const plantillaDesde = (secciones) => secciones.map((s) => ({ titulo: s.titulo, items: s.items.map((i) => ({ texto: i.texto, ref: i.ref })) }));

export function nuevoInforme(tipo, { plantilla, perfil = {}, hoy = new Date().toISOString().slice(0, 10) } = {}) {
  const base = { id: nid(), tipo, fecha: hoy, numero: '', clienteId: '', cliente: { nombre: '', rut: '', direccion: '', comuna: '' }, obraId: '',
    instrumento: { marca: '', serie: '', calibracion: '' }, secciones: seccionesDesde(plantilla || PLANTILLAS[tipo]), observaciones: '', conclusion: '', fotos: [],
    inspector: { nombre: perfil.nombre || '', licencia: perfil.licencia || '', rut: perfil.rut || '' } };
  if (tipo === 'inicial') Object.assign(base, { datos: { tension: '220', sistema: 'mono', esquema: 'TT', potencia: '', tensionEnsayo: '500', rTierra: '', mediciones: [] } });
  else if (tipo === 'emergF' || tipo === 'emergE') Object.assign(base, { datos: { numCliente: '', region: '', fibe: '', utm: '', hora: '', celular: '', profesion: '', clase: '' } });
  else Object.assign(base, { datos: { uso: 'ambas', electrodo: 'Barra copperweld', metodo: 'Caída de potencial (62%)', suelo: 'seco', lecturas: [], rFinal: '', cond62: false, vs: '50', i0: '0,03' } });
  return base;
}

export function avance(inf) {
  const its = inf.secciones.flatMap((s) => s.items);
  const r = { total: its.length, hechos: 0, ok: 0, no: 0, na: 0 };
  for (const i of its) if (i.estado) { r.hechos++; r[i.estado]++; }
  return r;
}

const num = (v) => { const s = String(v ?? '').trim().replace(',', '.'); if (s === '') return null; const x = Number(s); return Number.isFinite(x) ? x : null; };
export { num };

// Resistencia de aislamiento mínima según la tensión de ensayo (tabla N°19.1)
export const MIN_AISLACION = { 250: 0.25, 500: 0.5, 1000: 1.0 };
export const T_DIF_MAX = 300; // ms, disparo a IΔn de un diferencial de tipo general (IEC 61008/61009)
export const CAIDA_MAX = 5; // %, total al punto más desfavorable (RIC N°03)

// Evalúa una fila de mediciones de un circuito: devuelve los valores fuera de rango
export function evaluarCircuito(m, tensionEnsayo = '500') {
  const min = MIN_AISLACION[tensionEnsayo] ?? 0.5;
  const malos = [];
  for (const k of ['aFF', 'aFN', 'aFT', 'aNT']) { const v = num(m[k]); if (v != null && v < min) malos.push(k); }
  const t = num(m.tdis); if (t != null && t > T_DIF_MAX) malos.push('tdis');
  const c = num(m.caida); if (c != null && c > CAIDA_MAX) malos.push('caida');
  const hay = ['aFF', 'aFN', 'aFT', 'aNT', 'tdis', 'caida', 'cont', 'zs'].some((k) => num(m[k]) != null);
  return { malos, cumple: hay ? malos.length === 0 : null, min };
}

// Puesta a tierra: valor final, límites y si cumple
export function evaluarSPT(d) {
  const lects = (d.lecturas || []).map((l) => num(l.r)).filter((x) => x != null);
  const rFinal = num(d.rFinal) ?? (lects.length ? Math.round((lects.reduce((a, b) => a + b, 0) / lects.length) * 100) / 100 : null);
  const limServicio = d.cond62 ? 80 : 20; // RIC N°06 6.1 y 6.2
  const vs = num(d.vs) || 50; const i0 = num(d.i0);
  const limProteccion = i0 ? Math.round((vs / i0) * 10) / 10 : null; // RIC N°06 7.3: RTP = Vs / I0
  const cumpleS = rFinal == null || d.uso === 'proteccion' ? null : rFinal <= limServicio;
  const cumpleP = rFinal == null || d.uso === 'servicio' || limProteccion == null ? null : rFinal <= limProteccion;
  const partes = [cumpleS, cumpleP].filter((x) => x != null);
  return { rFinal, limServicio, limProteccion, cumpleS, cumpleP, cumple: partes.length ? partes.every(Boolean) : null, promedio: !num(d.rFinal) && lects.length > 0 };
}

// Calibración vigente: 24 meses o menos (RIC N°06 11.4)
export function calibracionVigente(fechaCal, hoy = new Date().toISOString().slice(0, 10)) {
  if (!fechaCal) return null;
  const [y, m, d] = fechaCal.split('-').map(Number);
  const vence = new Date(y + 2, m - 1, d);
  const [hy, hm, hd] = hoy.split('-').map(Number);
  return new Date(hy, hm - 1, hd) <= vence;
}

// Conclusión sugerida según lo marcado y medido
export function conclusionSugerida(inf) {
  const a = avance(inf);
  const malas = inf.tipo === 'inicial'
    ? (inf.datos.mediciones || []).filter((m) => evaluarCircuito(m, inf.datos.tensionEnsayo).cumple === false).length
    : inf.tipo === 'spt' ? (evaluarSPT(inf.datos).cumple === false ? 1 : 0) : 0;
  if (inf.tipo === 'emergF' || inf.tipo === 'emergE') {
    if (a.hechos < a.total) return `Faltan ${a.total - a.hechos} puntos por revisar.`;
    if (a.no) return inf.tipo === 'emergF'
      ? 'La instalación NO cumple las pruebas mínimas. Queda desconectada y se informa a SENAPRED para coordinar la reparación (procedimiento de excepción, caso 2).'
      : 'La instalación NO está apta para energización: deben corregirse las observaciones y repetirse las pruebas.';
    return inf.tipo === 'emergF'
      ? 'La instalación cumple las pruebas mínimas de verificación y no presenta riesgo para las personas. Se declara mediante TE1 "Proceso Catástrofe" dentro de 5 días hábiles desde las pruebas y la conexión.'
      : 'Se revisó la instalación, se hicieron las reparaciones y normalizaciones necesarias y las pruebas del RIC N°19 con resultados satisfactorios. La instalación está apta para su puesta en servicio y no presenta riesgos para las personas y cosas.';
  }
  if (a.hechos < a.total) return `Faltan ${a.total - a.hechos} puntos por revisar.`;
  if (a.no || malas) return `La instalación NO cumple: ${a.no ? `${a.no} punto${a.no > 1 ? 's' : ''} de inspección con observaciones` : ''}${a.no && malas ? ' y ' : ''}${malas ? `${malas} medición${malas > 1 ? 'es' : ''} fuera de rango` : ''}. Deben corregirse y repetirse los ensayos afectados antes de declarar la instalación (RIC N°19 7.1.6 y 8.1.2.2).`;
  return inf.tipo === 'inicial'
    ? 'Se realizó la inspección, las pruebas y los ensayos indicados en el Pliego Técnico RIC N°19, con resultados conformes. La instalación está en condiciones de ser declarada y puesta en servicio.'
    : 'Se inspeccionó y midió el sistema de puesta a tierra según el Pliego Técnico RIC N°06, con resultados conformes.';
}

// Coordenadas geográficas a UTM WGS84 (el Anexo F pide la coordenada en UTM). Chile: husos 18 y 19 sur.
export function aUTM(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const a = 6378137; const f = 1 / 298.257223563; const k0 = 0.9996;
  const e2 = f * (2 - f); const ep2 = e2 / (1 - e2);
  const zona = Math.floor((lon + 180) / 6) + 1;
  const lon0 = ((zona - 1) * 6 - 180 + 3) * Math.PI / 180;
  const φ = lat * Math.PI / 180; const λ = lon * Math.PI / 180;
  const N = a / Math.sqrt(1 - e2 * Math.sin(φ) ** 2); const T = Math.tan(φ) ** 2; const C = ep2 * Math.cos(φ) ** 2; const A = Math.cos(φ) * (λ - lon0);
  const M = a * ((1 - e2 / 4 - 3 * e2 ** 2 / 64 - 5 * e2 ** 3 / 256) * φ - (3 * e2 / 8 + 3 * e2 ** 2 / 32 + 45 * e2 ** 3 / 1024) * Math.sin(2 * φ) + (15 * e2 ** 2 / 256 + 45 * e2 ** 3 / 1024) * Math.sin(4 * φ) - (35 * e2 ** 3 / 3072) * Math.sin(6 * φ));
  const este = k0 * N * (A + (1 - T + C) * A ** 3 / 6 + (5 - 18 * T + T ** 2 + 72 * C - 58 * ep2) * A ** 5 / 120) + 500000;
  let norte = k0 * (M + N * Math.tan(φ) * (A ** 2 / 2 + (5 - T + 9 * C + 4 * C ** 2) * A ** 4 / 24 + (61 - 58 * T + T ** 2 + 600 * C - 330 * ep2) * A ** 6 / 720));
  if (lat < 0) norte += 10000000;
  return { zona, hemisferio: lat < 0 ? 'S' : 'N', este: Math.round(este), norte: Math.round(norte) };
}
export const textoUTM = (u) => (u ? `Huso ${u.zona}${u.hemisferio} · E ${u.este.toLocaleString('es-CL')} · N ${u.norte.toLocaleString('es-CL')} (WGS84)` : '');
