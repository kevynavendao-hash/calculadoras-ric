// Funciones de cálculo puras. Sin dependencias de la interfaz para poder probarlas.
import {
  SECCIONES, AMPACIDAD, factorFn, factorFt, DEMANDA, factorSimultaneidad,
  PROTECCIONES, CURVAS, FACTORES_MOTOR, AISLAMIENTO,
} from './data.js';

export const SQRT3 = Math.sqrt(3);
export const RHO_CU_20 = 0.017241; // Ω·mm²/m, cobre 100% IACS a 20 °C
export const ALFA_CU = 0.00393;

export function rhoCobre(tempC) {
  return RHO_CU_20 * (1 + ALFA_CU * (tempC - 20));
}

// ---------- Básicos ----------
// sistema: 'mono' | 'tri'. V en volts (fase-neutro en mono, fase-fase en tri).
export function corrienteDesdePotencia({ P, V, fp = 1, sistema }) {
  return sistema === 'tri' ? P / (SQRT3 * V * fp) : P / (V * fp);
}
export function potenciaDesdeCorriente({ I, V, fp = 1, sistema }) {
  const S = sistema === 'tri' ? SQRT3 * V * I : V * I;
  const P = S * fp;
  const Q = S * Math.sin(Math.acos(fp));
  return { S, P, Q };
}
// Ley de Ohm: entrega los dos valores faltantes a partir de dos conocidos
export function leyOhm({ V, I, R, P }) {
  const k = [V, I, R, P].filter((x) => x != null && !Number.isNaN(x)).length;
  if (k < 2) return null;
  if (V != null && I != null) return { V, I, R: V / I, P: V * I };
  if (V != null && R != null) return { V, I: V / R, R, P: (V * V) / R };
  if (V != null && P != null) return { V, I: P / V, R: (V * V) / P, P };
  if (I != null && R != null) return { V: I * R, I, R, P: I * I * R };
  if (I != null && P != null) return { V: P / I, I, R: P / (I * I), P };
  if (R != null && P != null) return { V: Math.sqrt(P * R), I: Math.sqrt(P / R), R, P };
  return null;
}

// ---------- Caída de tensión (RIC N°03, 5.1.3) ----------
// L en m, S en mm², I en A, X en Ω/km. Para mono V es fase-neutro; para tri V es fase-fase.
export function caidaTension({ sistema, V, I, L, S, fp = 1, rho = 0.018, X = 0 }) {
  const k = sistema === 'tri' ? SQRT3 : 2;
  const R = rho / S; // Ω/m
  const Xm = X / 1000; // Ω/m
  const sen = Math.sin(Math.acos(fp));
  const dV = k * I * L * (R * fp + Xm * sen);
  const pct = (dV / V) * 100;
  return { dV, pct, Vfinal: V - dV };
}
// Sección mínima para no exceder un porcentaje de caída (despreciando reactancia)
export function seccionPorCaida({ sistema, V, I, L, fp = 1, rho = 0.018, pctMax }) {
  const k = sistema === 'tri' ? SQRT3 : 2;
  const dVmax = (V * pctMax) / 100;
  const Smin = (k * I * L * rho * fp) / dVmax;
  return { Smin, Snorm: seccionNormalizada(Smin) };
}
export function seccionNormalizada(Smin, lista = SECCIONES) {
  return lista.find((s) => s >= Smin - 1e-9) ?? null;
}

// ---------- Capacidad de corriente (RIC N°04, 6.2) ----------
export function capacidadCorregida({ S, tipo, metodo, temp, nConductores }) {
  const col = AMPACIDAD[tipo]?.[metodo];
  if (!col) return null;
  const i = SECCIONES.indexOf(S);
  const It = col[i];
  if (It == null) return null;
  const fn = factorFn(nConductores);
  const ft = factorFt(temp, tipo, metodo);
  if (ft == null) return null;
  return { It, fn, ft, Ic: It * fn * ft };
}
export function seccionPorCorriente({ I, tipo, metodo, temp, nConductores }) {
  for (const S of SECCIONES) {
    const c = capacidadCorregida({ S, tipo, metodo, temp, nConductores });
    if (c && c.Ic >= I) return { S, ...c };
  }
  return null;
}

// RIC N°06, Anexo 6.7: sección mínima del conductor de protección (cobre)
export function seccionProteccion(S) {
  if (S <= 25) return S;
  if (S <= 50) return 25;
  return seccionNormalizada(S / 2);
}

// Dimensionamiento completo: corriente + caída + mínimos
export function dimensionarConductor(p) {
  const porCorriente = seccionPorCorriente(p);
  const porCaida = seccionPorCaida({ ...p, pctMax: p.pctMax });
  const minimo = p.uso === 'alimentador' ? 4 : p.uso === 'subalimentador' ? 2.5 : p.uso === 'motor3hp' ? 2.5 : 1.5;
  const candidatos = [porCorriente?.S, porCaida.Snorm, minimo].filter((x) => x != null);
  const S = porCorriente && porCaida.Snorm ? seccionNormalizada(Math.max(...candidatos)) : null;
  const caida = S ? caidaTension({ ...p, S }) : null;
  const cap = S ? capacidadCorregida({ ...p, S }) : null;
  return { porCorriente, porCaida, minimo, S, caida, cap, Spe: S ? seccionProteccion(S) : null };
}

// ---------- Demanda (RIC N°03, 6.3 y 6.5) ----------
export function demandaAlumbrado({ tipo, kW }) {
  const { tramos } = DEMANDA[tipo];
  let resto = kW;
  let desde = 0;
  let total = 0;
  const detalle = [];
  for (const [hasta, f] of tramos) {
    if (resto <= 0) break;
    const tramo = Math.min(resto, hasta - desde);
    total += tramo * f;
    detalle.push({ desde, hasta: desde + tramo, kW: tramo, f, dem: tramo * f });
    resto -= tramo;
    desde = hasta;
  }
  return { total, detalle, factorGlobal: kW > 0 ? total / kW : 0 };
}
export function demandaViviendas({ n, kWPorVivienda }) {
  const fs = factorSimultaneidad(n);
  return { fs, total: n * kWPorVivienda * fs };
}

// ---------- Protecciones (RIC N°10, 5.1.4) ----------
export function seleccionarProteccion({ Ib, Iz }) {
  const In = PROTECCIONES.find((x) => x >= Ib) ?? null;
  return { In, cumple: In != null && (Iz == null || In <= Iz) };
}
// Circuito de alumbrado: potencia + 10% -> protección inmediatamente superior
export function circuitoAlumbrado({ P, V = 220 }) {
  const Preq = P * 1.1;
  const Ib = Preq / V;
  const In = PROTECCIONES.find((x) => x >= Ib) ?? null;
  return { Preq, Ib, In };
}
// Cantidad de centros: suma de potencias = 90% de la capacidad del circuito
export function centrosMaximos({ In, V = 220, Pcentro }) {
  const Pdisp = 0.9 * In * V;
  return { Pdisp, n: Math.floor(Pdisp / Pcentro + 1e-9) };
}
export function rangoDisparo({ curva, In }) {
  const c = CURVAS[curva];
  return { Imin: c.min * In, Imax: c.max * In };
}
// RIC N°05, 8.7: esquema TT, RA × Ia ≤ UL
export function verificarTT({ RA, Ia, UL = 50 }) {
  return { Ut: RA * Ia, RAmax: UL / Ia, cumple: RA * Ia <= UL };
}

// ---------- Puesta a tierra (RIC N°06) ----------
export function resistividadWenner({ a, R }) {
  return 2 * Math.PI * a * R;
}
// Schlumberger: a = separación de electrodos de potencial, n·a = distancia de cada electrodo de corriente al de potencial más cercano
export function resistividadSchlumberger({ a, n, R }) {
  return Math.PI * n * (n + 1) * a * R;
}
// RIC N°06, Tabla N°6.4
export function resistenciaElectrodo({ tipo, rho, L, P }) {
  if (tipo === 'placa') return (0.8 * rho) / P;
  if (tipo === 'pica') return rho / L;
  if (tipo === 'horizontal') return (2 * rho) / L;
  return null;
}
// RIC N°06, 7.3: RTP = VS / I0
export function resistenciaProteccionMax({ VS = 50, I0 }) {
  return VS / I0;
}

// ---------- Motores (RIC N°07, 5.5 y 5.6) ----------
export function corrienteMotor({ PkW, V, fp, eta, sistema }) {
  const Pe = (PkW * 1000) / eta;
  return corrienteDesdePotencia({ P: Pe, V, fp, sistema });
}
export function conductorMotor({ In, regimen = 'permanente', periodo = 0 }) {
  if (regimen === 'permanente') return { factor: 1.25, Idis: In * 1.25 };
  const f = FACTORES_MOTOR[regimen].f[periodo];
  return { factor: f, Idis: f == null ? null : In * f };
}
export function protectorSobrecarga({ In, fs115 = true }) {
  const f = fs115 ? 1.25 : 1.15;
  return { factor: f, Imax: In * f };
}
// Grupo de motores en régimen permanente (RIC N°07, 5.5.5)
export function grupoMotores(corrientes) {
  if (!corrientes.length) return null;
  const max = Math.max(...corrientes);
  const suma = corrientes.reduce((a, b) => a + b, 0);
  return { Imayor: max, Idis: suma + 0.25 * max };
}

// ---------- Ductos (RIC N°04, Tabla N°4.21) ----------
export function ocupacionDucto({ dDucto, conductores }) {
  const area = (d) => (Math.PI * d * d) / 4;
  const n = conductores.reduce((a, c) => a + c.cantidad, 0);
  const Acond = conductores.reduce((a, c) => a + c.cantidad * area(c.diametro), 0);
  const Aducto = area(dDucto);
  const pct = (Acond / Aducto) * 100;
  const limite = n === 1 ? 50 : 33;
  return { n, Acond, Aducto, pct, limite, cumple: pct <= limite };
}

// ---------- Aislamiento (RIC N°19, Tabla N°19.1) ----------
export function verificarAislamiento({ id, MOhm }) {
  const t = AISLAMIENTO.find((x) => x.id === id);
  return { ...t, cumple: MOhm >= t.min };
}

// ---------- Ducto según cantidad de conductores (RIC N°04, tablas 4.17, 4.19 y 4.21) ----------
import { DUCTOS, DUCTOS_NOMINALES, DUCTOS_SUB, DUCTOS_SUB_NOMINALES } from './data.js';
const INTERIOR = 0.82; // relación aproximada Ø interior / Ø nominal en tubería conduit
// cables: [{ familia:'dom'|'fuerza', S, n }]
export function dimensionarDucto(cables, { subterraneo = false } = {}) {
  const validos = cables.filter((c) => DUCTOS[c.familia]?.filas[c.S] && c.n > 0);
  if (!validos.length) return null;
  const n = validos.reduce((a, c) => a + c.n, 0);
  const area = validos.reduce((a, c) => a + c.n * DUCTOS[subterraneo ? 'fuerza' : c.familia].filas[c.S][1], 0);
  let d;
  let metodo;
  if (subterraneo) {
    // RIC N°04, tabla 4.29 (cables de fuerza). Con secciones distintas o más de 5: sección interior ≥ 4 veces la ocupada.
    if (validos.length === 1 && n <= 5) {
      d = DUCTOS_SUB[validos[0].S][n - 1];
      metodo = 'tabla 4.29';
    } else {
      d = DUCTOS_SUB_NOMINALES.find((x) => Math.PI * (x * INTERIOR) ** 2 / 4 >= 4 * area) ?? null;
      metodo = `nota de la tabla 4.29 (sección interior ≥ 4 veces los ${Math.round(area)} mm² de conductores)`;
    }
    if (d != null && d < 25) d = 25;
    return { d, n, metodo, area };
  }
  if (validos.length === 1 && n <= 5) {
    d = DUCTOS[validos[0].familia].filas[validos[0].S][2][n - 1];
    metodo = `tabla ${DUCTOS[validos[0].familia].tabla}`;
  } else {
    const pct = n === 1 ? 0.5 : 0.33;
    d = DUCTOS_NOMINALES.find((x) => Math.PI * (x * INTERIOR) ** 2 / 4 * pct >= area) ?? null;
    metodo = `tabla 4.21 (${Math.round(pct * 100)}% de ocupación, área de conductores ${Math.round(area)} mm²)`;
  }
  return { d, n, metodo, area };
}

// ---------- Climatización (estimación de carga y circuito, RIC N°07 sección 7) ----------
// Carga de enfriamiento referencial: BTU/h por m² según exposición al sol (incluye 2 personas),
// corregida por altura sobre 2,5 m, más 600 BTU/h por persona adicional y el calor de los equipos.
export const BTU_M2 = { bajo: 500, normal: 600, alto: 700 };
export const EQUIPOS_AA = [9000, 12000, 18000, 24000, 30000, 36000, 48000, 60000];
export const BTU_POR_W = 3.412;
export function climatizacion({ area, alto = 2.5, sol = 'normal', personas = 2, equiposW = 0, eer = 3.2, V = 220, fp = 0.95, sistema = 'mono' }) {
  const base = area * (BTU_M2[sol] ?? 600) * Math.max(1, alto / 2.5);
  const pers = Math.max(0, personas - 2) * 600;
  const equipos = equiposW * BTU_POR_W;
  const BTU = base + pers + equipos;
  const equipo = EQUIPOS_AA.find((x) => x >= BTU - 1e-9) ?? null;
  const cap = equipo ?? BTU;
  const Wfrio = cap / BTU_POR_W;
  const Pel = Wfrio / eer;
  const I = corrienteDesdePotencia({ P: Pel, V, fp, sistema });
  const Idis = 1.25 * I; // RIC N°07, 7.3.4
  const In = PROTECCIONES.find((x) => x >= Idis) ?? null;
  return { base, pers, equipos, BTU, equipo, Wfrio, kcal: cap * 0.252, TR: cap / 12000, Pel, I, Idis, In, Smin: 2.5 };
}
