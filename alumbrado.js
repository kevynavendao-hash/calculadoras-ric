// Alumbrado público (trámite TE2): clases y niveles del DS N°2/2014 (vías de tránsito vehicular) y del
// DS N°51/2015 (tránsito peatonal), cálculo por el método del flujo y lo que pide la memoria (REX SEC 29935/2019).
// Funciones puras para poder probarlas.

// DS 2/2014, Tabla I: vías con separación entre usuarios (M)
export const VIAS_M = [
  { id: '1', texto: 'Autopista con calzadas separadas, sin cruces a nivel, accesos controlados y 120 km/h o más', clases: { alto: 'M1', medio: 'M2', bajo: 'M3' }, por: 'transito' },
  { id: '2', texto: 'Vía de doble sentido con control de tránsito y hasta 120 km/h', clases: { pobre: 'M1', bueno: 'M2' }, por: 'control' },
  { id: '3', texto: 'Vía expresa o circunvalación con control de tránsito y menos de 100 km/h', clases: { pobre: 'M2', bueno: 'M3' }, por: 'control' },
  { id: '4', texto: 'Vía troncal, colectora, de servicio o local con control de tránsito y hasta 80 km/h', clases: { pobre: 'M4', bueno: 'M5' }, por: 'control' },
];
export const TRANSITO_M = { alto: 'Más de 1.200 vehículos/hora', medio: '500 a 1.200 vehículos/hora', bajo: 'Menos de 500 vehículos/hora' };
export const CONTROL = { pobre: 'Control de tránsito escaso o inexistente (Pobre)', bueno: 'Con señales, demarcación y semáforos (Bueno)' };

// DS 2/2014, Tabla II: luminancia media mantenida (cd/m²) y uniformidades
export const LUMINANCIAS = {
  M1: { Lmax: 2.5, Lmin: 2.0, U0: 0.4, TI: 10, Ul: 0.7, SR: 0.5 },
  M2: { Lmax: 1.8, Lmin: 1.5, U0: 0.4, TI: 10, Ul: 0.7, SR: 0.5 },
  M3: { Lmax: 1.3, Lmin: 1.0, U0: 0.4, TI: 10, Ul: 0.7, SR: 0.5 },
  M4: { Lmax: 0.9, Lmin: 0.75, U0: 0.4, TI: 10, Ul: 0.6, SR: 0.5 },
  M5: { Lmax: 0.6, Lmin: 0.5, U0: 0.4, TI: 10, Ul: 0.5, SR: 0.5 },
};

// DS 2/2014 Tabla III y DS 51/2015 Tabla I: clase P según peatones por hora
export function clasePeatonal(peatones, historica = false) {
  const p = Number(peatones);
  if (!Number.isFinite(p) || p < 0) return null;
  if (p > 480) return 'P1';
  if (p >= 300) return 'P2';
  if (p >= 121) return 'P3';
  if (p >= 60) return 'P4';
  return historica ? 'P5' : 'P6';
}

// DS 2/2014 Tabla IV y DS 51/2015 Tabla III: iluminancia horizontal (lux)
export const ILUMINANCIAS_P = {
  P1: { Emax: 25, Emed: 20, Emin: 7.5 }, P2: { Emax: 12.5, Emed: 10, Emin: 3 }, P3: { Emax: 9.5, Emed: 7.5, Emin: 1.5 },
  P4: { Emax: 6.5, Emed: 5, Emin: 1 }, P5: { Emax: 4, Emed: 3, Emin: 0.6 }, P6: { Emax: 2.5, Emed: 2, Emin: 0.4 },
};
// DS 51/2015 Tablas IV y V: reconocimiento facial hasta P3 (lux)
export const VERTICAL_P = { P1: 5, P2: 3, P3: 2.5 };
export const SEMICILINDRICA_P = { P1: 3, P2: 2, P3: 1.5 };

// DS 51/2015 Tabla II: aceras junto a vías con separación (según la clase M de la vía y los peatones por hora)
export function claseAcera(claseM, peatones) {
  const p = Number(peatones); const fila = { M1: 0, M2: 1, M3: 2, M4: 3, M5: 3 }[claseM];
  if (fila == null || !Number.isFinite(p)) return null;
  const col = p > 480 ? 0 : p >= 120 ? 1 : 2;
  return `P${fila + col + 1}`;
}

// DS 2/2014 Tabla VI: áreas conflictivas (iluminancia mínima mantenida, Um 0,40)
export const CONFLICTIVAS = { C0: 50, C1: 30, C2: 20, C3: 15, C4: 10 };
// El área conflictiva va una clase sobre la vía M que llega a ella (M4 → C3); si es M1, C0
export const claseConflictiva = (claseM) => ({ M1: 'C0', M2: 'C1', M3: 'C2', M4: 'C3', M5: 'C4' }[claseM] || null);

// DS 2/2014 Tabla V: pavimentos (coeficiente de luminancia medio Q0)
export const PAVIMENTOS = {
  R1: { q0: 0.10, s1: 0.25, texto: 'R1 · Hormigón o asfalto difuso con 15 % de agregados brillantes' },
  R2: { q0: 0.07, s1: 0.58, texto: 'R2 · Asfalto con tratamiento superficial (grava de más de 10 mm)' },
  R3: { q0: 0.07, s1: 1.11, texto: 'R3 · Concreto asfáltico, asfalto regular con agregados oscuros' },
  R4: { q0: 0.08, s1: 1.55, texto: 'R4 · Asfalto muy liso, tipo sello bituminoso' },
};

// DS 51/2015 art. 21: espacios especiales (lux media y mínima)
export const ESPACIOS = {
  pasarela: { texto: 'Pasarela peatonal y sus accesos', Emed: 30, Emin: 12 },
  bajonivel: { texto: 'Paso bajo nivel peatonal (hasta 100 m y con salida visible)', Emed: 30, Emin: 15 },
  bajonivelLargo: { texto: 'Paso bajo nivel de más de 100 m o sin ver la salida', Emed: 100, Emin: 50 },
  plaza: { texto: 'Plaza, parque, jardín, área peatonal, juegos o máquinas de ejercicio', Emed: 25, Emin: 5 },
};

// Factor de utilización mínimo según A/H (manual TE2, anexo 5)
export const FU_MIN = [[0.5, 20], [1.0, 38], [1.5, 45], [2.0, 50]];
export function fuMinimo(AH) {
  const x = Number(AH); if (!Number.isFinite(x) || x <= 0) return null;
  if (x <= FU_MIN[0][0]) return FU_MIN[0][1];
  for (let i = 1; i < FU_MIN.length; i++) {
    const [x0, y0] = FU_MIN[i - 1]; const [x1, y1] = FU_MIN[i];
    if (x <= x1) return Math.round((y0 + (y1 - y0) * (x - x0) / (x1 - x0)) * 10) / 10;
  }
  return FU_MIN.at(-1)[1];
}

export const DISPOSICIONES = { unilateral: 'Unilateral', tresbolillo: 'Tresbolillo', pareado: 'Pareado (enfrentadas)', axial: 'Axial (bandejón central, doble brazo)' };
// Luminarias por cada vano de largo S que iluminan el ancho A de la calzada
const POR_VANO = { unilateral: 1, tresbolillo: 1, pareado: 2, axial: 2 };

// Método del flujo: Em = n · Φ · FU · FM / (A · S)
export function metodoFlujo({ flujo, fu, fm = 0.85, ancho, vano, disposicion = 'unilateral', altura }) {
  const F = Number(flujo); const U = Number(fu) / 100; const M = Number(fm); const A = Number(ancho); const S = Number(vano);
  if (!(F > 0 && U > 0 && M > 0 && A > 0 && S > 0)) return null;
  const n = POR_VANO[disposicion] || 1;
  const Em = n * F * U * M / (A * S);
  const AH = Number(altura) > 0 ? A / Number(altura) : null;
  const fuMin = AH ? fuMinimo(AH) : null;
  return { Em, n, AH, fuMin, fuOk: fuMin == null ? null : Number(fu) >= fuMin, fmOk: M >= 0.85 };
}
// Vano máximo para lograr una iluminancia media E
export function vanoMaximo({ flujo, fu, fm = 0.85, ancho, disposicion = 'unilateral' }, E) {
  const F = Number(flujo); const U = Number(fu) / 100; const M = Number(fm); const A = Number(ancho);
  if (!(F > 0 && U > 0 && M > 0 && A > 0 && E > 0)) return null;
  return (POR_VANO[disposicion] || 1) * F * U * M / (A * E);
}

// Compara la iluminancia media calculada con la clase
export function evaluarClase(clase, Em, pavimento = 'R3') {
  if (!clase || !Number.isFinite(Em)) return null;
  if (clase.startsWith('P')) {
    const r = ILUMINANCIAS_P[clase];
    return { tipo: 'E', objetivo: r.Emed, max: r.Emax, valor: Em, cumple: Em >= r.Emed && Em <= r.Emax, sobre: Em > r.Emax };
  }
  if (clase.startsWith('C')) { const e = CONFLICTIVAS[clase]; return { tipo: 'E', objetivo: e, valor: Em, cumple: Em >= e }; }
  if (clase.startsWith('M')) {
    const r = LUMINANCIAS[clase]; const q0 = PAVIMENTOS[pavimento]?.q0 || 0.07;
    const L = Em * q0; // DS 2/2014 art. 20: conversión de iluminancia a luminancia con Q0 del pavimento
    return { tipo: 'L', objetivo: r.Lmin, max: r.Lmax, valor: L, Enecesaria: r.Lmin / q0, cumple: L >= r.Lmin && L <= r.Lmax, sobre: L > r.Lmax };
  }
  if (ESPACIOS[clase]) { const r = ESPACIOS[clase]; return { tipo: 'E', objetivo: r.Emed, valor: Em, cumple: Em >= r.Emed }; }
  return null;
}

// Contenido mínimo de la memoria TE2 (manual explicativo de la memoria, REX SEC 29935/2019)
export const MEMORIA_TE2 = {
  vehicular: ['Tipo de vía y clase de alumbrado (M1–M5 o P1–P6)', 'Diseño: disposición (unilateral, pareado, tresbolillo, axial), ancho de calzada, altura de montaje, inclinación, avance y vano',
    'Luminancia media mantenida, U0, Ul, TI y SR (vías M) o iluminancia media y mínima (vías P)', 'Tipo de pavimento según serie R (R2 o R3) con Q0 y S1',
    'Áreas conflictivas identificadas con su clase C, iluminancia y uniformidad', 'Factor de mantenimiento de 0,85 o más', 'Factor de utilización (relación A/H) sobre el mínimo',
    'Marca, modelo y potencia de luminarias y lámparas, eficacia (lm/W) y certificado, sello o QR SEC', 'Software de cálculo usado y matriz fotométrica certificada del fabricante',
    'Resultados numéricos y gráficos del cálculo', 'Tabla de los puntos medidos en terreno', 'Relación L/E', 'Eficiencia energética: encendido (fotocelda o reloj astronómico), reducción de flujo (hasta 50 %) y valores en régimen reducido',
    'Programa de mantenimiento preventivo'],
  peatonal: ['Emplazamiento de la instalación', 'Evaluación de las necesidades de iluminación (orientarse, detectar obstáculos, reconocer personas, leer señales y números)',
    'Tipo de vía y clase de alumbrado (P1–P6) o espacio especial (pasarela, paso bajo nivel, plaza)', 'Diseño geométrico de la disposición de luminarias', 'Iluminancia media y mínima; vertical y semicilíndrica hasta P3',
    'Factor de mantenimiento de 0,85 o más', 'Luminarias y lámparas: marca, modelo, potencia y certificado SEC', 'Software de cálculo y matriz fotométrica',
    'Resultados numéricos y gráficos', 'Tabla de los puntos medidos en terreno', 'Relación L/E', 'Eficiencia energética', 'Programa de mantenimiento preventivo'],
};
