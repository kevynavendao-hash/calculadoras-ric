// Checklists editables para el informe de verificación inicial (RIC N°19) y el de puesta a tierra (RIC N°06).
// Plantillas y evaluación de mediciones, sin pantalla, para poder probarlas.

export const TIPOS_INFORME = {
  inicial: { titulo: 'Verificación inicial', sub: 'Inspección, pruebas y ensayos antes de la puesta en servicio · RIC N°19', icon: '📋', pliego: 'RIC N°19' },
  spt: { titulo: 'Puesta a tierra', sub: 'Inspección y medición del sistema de puesta a tierra · RIC N°06', icon: '⏚', pliego: 'RIC N°06' },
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
    : (evaluarSPT(inf.datos).cumple === false ? 1 : 0);
  if (a.hechos < a.total) return `Faltan ${a.total - a.hechos} puntos por revisar.`;
  if (a.no || malas) return `La instalación NO cumple: ${a.no ? `${a.no} punto${a.no > 1 ? 's' : ''} de inspección con observaciones` : ''}${a.no && malas ? ' y ' : ''}${malas ? `${malas} medición${malas > 1 ? 'es' : ''} fuera de rango` : ''}. Deben corregirse y repetirse los ensayos afectados antes de declarar la instalación (RIC N°19 7.1.6 y 8.1.2.2).`;
  return inf.tipo === 'inicial'
    ? 'Se realizó la inspección, las pruebas y los ensayos indicados en el Pliego Técnico RIC N°19, con resultados conformes. La instalación está en condiciones de ser declarada y puesta en servicio.'
    : 'Se inspeccionó y midió el sistema de puesta a tierra según el Pliego Técnico RIC N°06, con resultados conformes.';
}
