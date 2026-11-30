// Cálculos fotovoltaicos (generación distribuida) según la instrucción técnica RGR N°02/2024 de la SEC.
// Funciones puras: la interfaz está en app.js.

// Ciudades: latitud sur (°) y radiación global horizontal promedio anual (kWh/m²·día = horas sol pico).
// Valores referenciales y redondeados; para un proyecto usa el Explorador Solar del Ministerio de Energía.
export const CIUDADES = [
  ['Arica', 18.48, 5.6], ['Iquique', 20.21, 5.8], ['Calama', 22.46, 7.3], ['Antofagasta', 23.65, 5.9],
  ['Copiapó', 27.37, 6.3], ['La Serena', 29.9, 5.2], ['Valparaíso', 33.05, 4.8], ['Santiago', 33.45, 5.0],
  ['Rancagua', 34.17, 5.0], ['Talca', 35.43, 4.8], ['Chillán', 36.61, 4.5], ['Concepción', 36.83, 4.2],
  ['Los Ángeles', 37.47, 4.4], ['Temuco', 38.74, 3.8], ['Valdivia', 39.81, 3.5], ['Osorno', 40.57, 3.4],
  ['Puerto Montt', 41.47, 3.2], ['Coyhaique', 45.57, 3.1], ['Punta Arenas', 53.16, 2.6],
];
export const ciudad = (nombre) => CIUDADES.find((c) => c[0] === nombre) || null;

// Secciones de cable solar y capacidad referencial al aire a 60 °C (EN 50618, cable H1Z2Z2-K unipolar)
export const SECCIONES_FV = [2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120];
export const AMPACIDAD_FV = { 2.5: 41, 4: 55, 6: 70, 10: 98, 16: 132, 25: 176, 35: 218, 50: 276, 70: 347, 95: 416, 120: 488 };
export const FUSIBLES_GPV = [1, 2, 3, 4, 5, 6, 8, 10, 12, 15, 16, 20, 25, 30, 32, 40, 50, 63];
export const SECCIONADORES_DC = [16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250];
export const CAIDA_DC_MAX = 1.5; // % (RGR N°02/2024)
export const CAIDA_AC_MAX = 3; // % entre el empalme y la protección RI (RGR N°02/2024)

const arriba = (lista, x) => lista.find((v) => v >= x - 1e-9) ?? null;

// ---------- Paneles a partir del consumo ----------
// kWp = consumo anual · cobertura / (HSP · 365 · PR)
export function dimensionarPaneles({ kWhMes, hsp, pr = 0.8, Wp = 550, cobertura = 100, areaPanel = 2.6 }) {
  const Eanual = kWhMes * 12 * (cobertura / 100);
  const kWpNec = Eanual / (hsp * 365 * pr);
  const n = Math.max(1, Math.ceil((kWpNec * 1000) / Wp - 1e-9));
  const kWp = (n * Wp) / 1000;
  const prodAnual = kWp * hsp * 365 * pr;
  return { Eanual, kWpNec, n, kWp, prodAnual, prodMes: prodAnual / 12, area: n * areaPanel, cubre: (prodAnual / (kWhMes * 12)) * 100 };
}

// ---------- Ángulo de inclinación ----------
// Óptimo anual aproximado β = 3,7 + 0,69 · |φ| (Lorenzo). Orientación al norte en Chile.
export function anguloOptimo(lat) {
  const phi = Math.abs(lat);
  return { anual: 3.7 + 0.69 * phi, invierno: phi + 15, verano: Math.max(0, phi - 15) };
}

// ---------- Temperatura ----------
// Tensión de un string corregida por temperatura de celda; coef en %/°C (negativo)
export const porTemp = (V, coef, T) => V * (1 + (coef / 100) * (T - 25));

// ---------- Caída de tensión en CC ----------
// ΔV = 2 · L · I · ρ / S (ida y vuelta)
export function caidaDC({ L, I, V, S, rho = 0.0206 }) {
  const dV = (2 * L * I * rho) / S;
  return { dV, pct: (dV / V) * 100, Pperd: dV * I };
}
export function seccionDC({ L, I, V, rho = 0.0206, pctMax = CAIDA_DC_MAX, Iz = 0 }) {
  const Smin = (2 * L * I * rho) / ((pctMax / 100) * V);
  const porCaida = arriba(SECCIONES_FV, Math.max(Smin, 2.5));
  const porCorriente = SECCIONES_FV.find((s) => AMPACIDAD_FV[s] >= Iz) ?? null;
  const S = porCaida != null && porCorriente != null ? Math.max(porCaida, porCorriente) : null;
  return { Smin, porCaida, porCorriente, S };
}
// String: Ns módulos en serie; Np strings que comparten el tramo
export function tramoDC({ Ns, Vmp, Imp, Isc, Np = 1, L, S, rho = 0.0206 }) {
  const V = Ns * Vmp;
  const I = Np * Imp;
  const c = caidaDC({ L, I, V, S, rho });
  const Idis = 1.25 * Np * Isc;
  const Iz = AMPACIDAD_FV[S] ?? null;
  const nec = seccionDC({ L, I, V, rho, Iz: Idis });
  return { V, I, ...c, cumple: c.pct < CAIDA_DC_MAX, Idis, Iz, cumpleI: Iz != null && Iz >= Idis, nec, minimo: S >= 2.5 };
}

// ---------- Protecciones en CC ----------
// RGR N°02/2024: fusibles ≥ 1,25 · corriente máxima del string y ≤ corriente inversa máxima del módulo (gPV, IEC 60269-6).
// Se pueden omitir solo con hasta dos strings por entrada MPPT, si la suma de sus corrientes no supera
// la capacidad del conductor ni la corriente inversa máxima del módulo.
export function proteccionesDC({ Isc, Voc, Ns, Np = 1, coefVoc = -0.28, Tmin = -5, Irev = 20, S = 4 }) {
  const VocMax = Ns * porTemp(Voc, coefVoc, Tmin);
  const Iz = AMPACIDAD_FV[S] ?? null;
  const suma = Np * Isc;
  const puedeOmitir = Np <= 2 && suma <= Irev && (Iz == null || suma <= Iz);
  const fusibleMin = 1.25 * Isc;
  const fusible = arriba(FUSIBLES_GPV, fusibleMin);
  const fusibleOk = fusible != null && fusible <= Irev;
  const tensionFusible = VocMax <= 600 ? 600 : VocMax <= 1000 ? 1000 : VocMax <= 1500 ? 1500 : null;
  const Isecc = 1.25 * Np * Isc;
  const seccionador = arriba(SECCIONADORES_DC, Isecc);
  return { VocMax, suma, Iz, puedeOmitir, requiereFusibles: !puedeOmitir, fusibleMin, fusible, fusibleOk, tensionFusible, Isecc, seccionador, Icable: 1.25 * Isc, IcableArreglo: Isecc };
}

// ---------- Inversor ----------
export function verificarInversor(p) {
  const { Wp, Voc, Vmp, Isc, coefVoc = -0.28, coefP = -0.35, Tmin = -5, Tcel = 70, Ns, Np = 1, nMppt = 1, Pac, Vmax, mpptMin, mpptMax, ImaxMppt } = p;
  const n = Ns * Np * nMppt;
  const Pdc = (n * Wp) / 1000;
  const ratio = Pdc / Pac;
  const VocFrio = Ns * porTemp(Voc, coefVoc, Tmin);
  const VmpCalor = Ns * porTemp(Vmp, coefP, Tcel);
  const VmpFrio = Ns * porTemp(Vmp, coefP, Tmin);
  const Ient = Np * Isc;
  const NsMax = Math.floor(Math.min(Vmax / porTemp(Voc, coefVoc, Tmin), mpptMax / porTemp(Vmp, coefP, Tmin)) + 1e-9);
  const NsMin = Math.ceil(mpptMin / porTemp(Vmp, coefP, Tcel) - 1e-9);
  const ok = {
    vmax: VocFrio <= Vmax,
    mpptMin: VmpCalor >= mpptMin,
    mpptMax: VmpFrio <= mpptMax,
    corriente: ImaxMppt ? Ient <= ImaxMppt : null,
    ratio: ratio >= 0.9 && ratio <= 1.35,
  };
  return { n, Pdc, ratio, VocFrio, VmpCalor, VmpFrio, Ient, NsMin, NsMax, ok, cumple: ok.vmax && ok.mpptMin && ok.mpptMax && ok.corriente !== false };
}
