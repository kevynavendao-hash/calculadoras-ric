// Cálculos fotovoltaicos (generación distribuida) según la instrucción técnica RGR N°02/2024 de la SEC.
// Funciones puras: la interfaz está en app.js (calculadoras) y fv-ui.js (nueva instalación fotovoltaica).
import { seccionPorCorriente, seccionPorCaida, caidaTension, capacidadCorregida, seccionProteccion } from './calc.js';
import { PROTECCIONES } from './data.js';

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

const fmtN = (x) => Number(x).toLocaleString('es-CL', { maximumFractionDigits: 1 });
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
// RGR N°02/2024 punto 10: la corriente máxima de un circuito fotovoltaico es la suma de las Isc en paralelo × 1,25.
// Punto 11: los conductores de CC se dimensionan para 1,25 veces esa corriente máxima (en total 1,5625 · Isc).
export const imaxString = (Isc, Np = 1) => 1.25 * Np * Isc;
export const idisDC = (Isc, Np = 1) => 1.25 * imaxString(Isc, Np);

// String: Ns módulos en serie; Np strings que comparten el tramo
export function tramoDC({ Ns, Vmp, Imp, Isc, Np = 1, L, S, rho = 0.0206 }) {
  const V = Ns * Vmp;
  const I = Np * Imp;
  const c = caidaDC({ L, I, V, S, rho });
  const Imax = imaxString(Isc, Np);
  const Idis = idisDC(Isc, Np);
  const Iz = AMPACIDAD_FV[S] ?? null;
  const nec = seccionDC({ L, I, V, rho, Iz: Idis });
  return { V, I, ...c, cumple: c.pct < CAIDA_DC_MAX, Imax, Idis, Iz, cumpleI: Iz != null && Iz >= Idis, nec, minimo: S >= 2.5 };
}

// ---------- Protecciones en CC ----------
// RGR N°02/2024 punto 14: los dispositivos de sobrecorriente en CC conducen al menos 1,25 veces la corriente máxima
// del string (que ya es 1,25 · Isc) y no superan la corriente inversa máxima del módulo (fusibles gPV, IEC 60269-6).
// Se pueden omitir solo con hasta dos strings por entrada MPPT, si la suma de sus corrientes no supera
// la capacidad del conductor ni la corriente inversa máxima del módulo.
export function proteccionesDC({ Isc, Voc, Ns, Np = 1, coefVoc = -0.28, Tmin = -5, Irev = 20, S = 4 }) {
  const VocMax = Ns * porTemp(Voc, coefVoc, Tmin);
  const Iz = AMPACIDAD_FV[S] ?? null;
  const Imax = imaxString(Isc);
  const suma = Np * Imax;
  const puedeOmitir = Np <= 2 && suma <= Irev && (Iz == null || suma <= Iz);
  const fusibleMin = 1.25 * Imax;
  const fusible = arriba(FUSIBLES_GPV, fusibleMin);
  const fusibleOk = fusible != null && fusible <= Irev;
  const tensionFusible = VocMax <= 600 ? 600 : VocMax <= 1000 ? 1000 : VocMax <= 1500 ? 1500 : null;
  const Isecc = idisDC(Isc, Np);
  const seccionador = arriba(SECCIONADORES_DC, Isecc);
  return { VocMax, Imax, suma, Iz, puedeOmitir, requiereFusibles: !puedeOmitir, fusibleMin, fusible, fusibleOk, tensionFusible, Isecc, seccionador, Icable: idisDC(Isc), IcableArreglo: Isecc };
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

// ---------- Nueva instalación fotovoltaica (proyecto completo) ----------
export const INVERSORES_KW = [1.5, 2, 2.5, 3, 3.6, 4, 5, 6, 8, 10, 12, 15, 17, 20, 25, 30, 36, 40, 50, 60, 75, 100];
export const PANEL_DEFECTO = { Wp: 550, Voc: 49.6, Vmp: 41.9, Isc: 14, Imp: 13.13, coefVoc: 0.28, coefP: 0.35, Irev: 25, area: 2.6 };
export const INVERSOR_DEFECTO = { Vmax: 600, mpptMin: 90, mpptMax: 560, ImaxMppt: 16, nMppt: 2 }; // monofásico típico
export const INVERSOR_DEFECTO_TRI = { Vmax: 1100, mpptMin: 180, mpptMax: 1000, ImaxMppt: 20, nMppt: 2 }; // trifásico típico

// Inversor comercial con relación kWp / kW de hasta 1,25
export const inversorSugerido = (kWp) => INVERSORES_KW.find((x) => x >= kWp / 1.25 - 1e-9) ?? null;

// Reparte los paneles en strings iguales: m entradas MPPT con np strings de ns módulos cada una.
// Busca la menor cantidad de paneles (≥ n) y, a igualdad, menos strings (más largos: menos cable y más tensión).
export function configurarStrings({ n, NsMin, NsMax, nMppt = 1, NpMax = 1 }) {
  if (!(NsMax >= NsMin) || NsMax < 1) return null;
  let mejor = null;
  for (let m = 1; m <= nMppt; m++) {
    for (let np = 1; np <= Math.max(1, NpMax); np++) {
      const s = m * np;
      const ns = Math.max(NsMin, Math.ceil(n / s));
      if (ns > NsMax) continue;
      const total = ns * s;
      const c = { Ns: ns, Np: np, m, strings: s, total };
      if (!mejor || total < mejor.total || (total === mejor.total && (s < mejor.strings || (s === mejor.strings && np < mejor.Np)))) mejor = c;
    }
  }
  return mejor;
}

export function fvInstalacion(p) {
  const def = (o) => Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v != null && v !== ''));
  const panel = { ...PANEL_DEFECTO, ...def(p.panel) };
  const inv = { ...(p.sistema === 'tri' ? INVERSOR_DEFECTO_TRI : INVERSOR_DEFECTO), ...def(p.inversor) };
  const c = ciudad(p.ciudad);
  const hsp = p.hsp || c?.[2];
  const lat = p.lat || c?.[1];
  const coefVoc = -Math.abs(panel.coefVoc); const coefP = -Math.abs(panel.coefP);
  const Tmin = p.Tmin ?? -5; const Tcel = p.Tcel ?? 70;
  const faltan = [];
  if (!p.kWhMes) faltan.push('el consumo mensual');
  if (!hsp) faltan.push('la ciudad o las horas sol pico');
  if (faltan.length) return { faltan };

  const dim = dimensionarPaneles({ kWhMes: p.kWhMes, hsp, pr: (p.pr ?? 80) / 100, Wp: panel.Wp, cobertura: p.cobertura ?? 100, areaPanel: panel.area });
  const Pac = p.inversor?.Pac || inversorSugerido(dim.kWp);
  if (!Pac) return { dim, hsp, lat, error: `Se necesitan ${fmtN(dim.kWp)} kWp: es más de lo que cubre un inversor de 100 kW. Divide el proyecto en varios inversores o indica la potencia del inversor que vas a usar.` };
  const NsMax = Math.floor(Math.min(inv.Vmax / porTemp(panel.Voc, coefVoc, Tmin), inv.mpptMax / porTemp(panel.Vmp, coefP, Tmin)) + 1e-9);
  const NsMin = Math.ceil(inv.mpptMin / porTemp(panel.Vmp, coefP, Tcel) - 1e-9);
  const NpMax = Math.max(1, Math.floor(inv.ImaxMppt / panel.Isc + 1e-9));
  const cfg = configurarStrings({ n: dim.n, NsMin, NsMax, nMppt: inv.nMppt, NpMax });
  if (!cfg) {
    const max = NsMax * inv.nMppt * NpMax;
    const error = NsMin > NsMax
      ? 'Con este inversor no se puede armar un string que quede dentro del rango MPPT y bajo la tensión máxima en frío. Revisa los datos del inversor o del panel.'
      : `Con los datos de entrada del inversor caben como máximo ${max} paneles (${inv.nMppt} entrada${inv.nMppt > 1 ? 's' : ''} MPPT × ${NpMax} string${NpMax > 1 ? 's' : ''} × ${NsMax} módulos) y se necesitan ${dim.n}. Ingresa los datos de la ficha de un inversor de ${fmtN(Pac)} kW, que suele tener más entradas MPPT o más corriente por entrada, o divide el sistema en varios inversores.`;
    return { dim, hsp, lat, Pac, NsMin, NsMax, NpMax, error };
  }
  const kWp = (cfg.total * panel.Wp) / 1000;
  const invr = verificarInversor({ ...panel, ...inv, coefVoc, coefP, Tmin, Tcel, Ns: cfg.Ns, Np: cfg.Np, nMppt: cfg.m, Pac });
  const prot = proteccionesDC({ Isc: panel.Isc, Voc: panel.Voc, Ns: cfg.Ns, Np: cfg.Np, coefVoc, Tmin, Irev: panel.Irev, S: 4 });
  // Cable de cada string: lo que pida la caída y la corriente, mínimo 4 mm² (lo habitual en strings)
  const rho = p.rho ?? 0.0206;
  const Ldc = p.Ldc || 0;
  const nec = Ldc ? seccionDC({ L: Ldc, I: panel.Imp, V: cfg.Ns * panel.Vmp, rho, Iz: idisDC(panel.Isc) }) : null;
  const Sdc = Math.max(4, nec?.S ?? 4);
  const dc = Ldc ? tramoDC({ Ns: cfg.Ns, Vmp: panel.Vmp, Imp: panel.Imp, Isc: panel.Isc, Np: 1, L: Ldc, S: Sdc, rho }) : null;
  const prod = (dim.prodAnual * kWp) / dim.kWp;
  // Potencia para las exigencias: la del inversor, o los kWp si son menos (la sensibilidad menor siempre cumple)
  const P = Math.min(kWp, Pac);
  const ac = ladoCA({ Pac, Iac: p.inversor?.Iac, sistema: p.sistema, L: p.Lac || 0, P, inyeccionDC: p.inyeccionDC, metodo: p.metodoAC });
  return {
    dim, hsp, lat, ang: lat ? anguloOptimo(lat) : null, panel, inv: { ...inv, Pac }, Pac, kWp, P, prodAnual: prod, prodMes: prod / 12,
    cubre: (prod / (p.kWhMes * 12)) * 100, area: cfg.total * panel.area,
    NsMin, NsMax, NpMax, cfg, invr, prot, Sdc, dc, rho, Ldc, ac,
    empalmeExcedido: p.Iempalme ? ac.I > p.Iempalme : null,
    exig: exigenciasFV({ P, Pac, Ldc, Lac: p.Lac || 0, Ns: cfg.Ns }),
    docs: documentosTE4(P),
  };
}

// ---------- Lado de corriente alterna (RGR N°02/2024 puntos 11 y 14) ----------
const MM2 = [2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240];
export const DIFERENCIALES_A = [25, 40, 63, 80, 100, 125];

// IΔn máxima del diferencial según la potencia de la unidad de generación
export const sensibilidadDiferencial = (kW) => (kW <= 5 ? 30 : kW <= 10 ? 100 : kW <= 300 ? 300 : null);

// Conductor para 1,25 veces la corriente máxima del inversor (RIC N°04 tabla 4.4, 90 °C), protegido por el
// interruptor general; caída menor a 3 % entre el empalme y la protección RI; mínimo 2,5 mm² y tierra de 4 mm².
export function ladoCA({ Pac, Iac, sistema = 'mono', L = 0, P, inyeccionDC = false, metodo = 'B1', temp = 30 }) {
  const tri = sistema === 'tri';
  const V = tri ? 380 : 220;
  const I = Iac || (Pac * 1000) / (tri ? Math.sqrt(3) * V : V);
  const Idis = 1.25 * I;
  const In = PROTECCIONES.find((x) => x >= Idis - 1e-9) ?? null;
  const nConductores = tri ? 3 : 2;
  const pc = In ? seccionPorCorriente({ I: Math.max(In, Idis), tipo: 90, metodo, temp, nConductores }) : null;
  const pca = L ? seccionPorCaida({ sistema, V, I, L, rho: 0.018, pctMax: CAIDA_AC_MAX }) : null;
  const necesaria = Math.max(pc?.S ?? Infinity, pca?.Snorm ?? 0, 2.5);
  const S = MM2.find((x) => x >= necesaria - 1e-9) ?? null;
  const Iz = S ? capacidadCorregida({ S, tipo: 90, metodo, temp, nConductores })?.Ic ?? null : null;
  const caida = S && L ? caidaTension({ sistema, V, I, L, S, rho: 0.018 }) : null;
  const Spe = S ? Math.max(4, MM2.find((x) => x >= seccionProteccion(S) - 1e-9) ?? S) : 4;
  const kW = P ?? Pac;
  return {
    tri, V, I, Idis, In, polos: tri ? 4 : 2, metodo, S, Iz, caida, cumpleCaida: caida ? caida.pct < CAIDA_AC_MAX : null, Spe, L,
    IDn: sensibilidadDiferencial(kW), tipoDif: inyeccionDC ? 'B' : 'A', InDif: In ? DIFERENCIALES_A.find((x) => x >= In) ?? null : null,
    tableroFV: L > 30,
  };
}

// ---------- Exigencias de la instalación y del trámite ----------
export function exigenciasFV({ P, Pac, Ldc = 0, Lac = 0 }) {
  return {
    afciLargo: Ldc > 80, // del AFCI al último módulo, máximo 80 m de conductor CC (punto 12)
    modbus: Pac > 5, // inversores sobre 5 kW (o EG con varios inversores sobre 20 kW)
    tableroFV: Lac > 30, // inversor a más de 30 m de sus protecciones de CA
    sobreLimite: P > 300, // net billing hasta 300 kW
  };
}

// Documentos para la comunicación de energización (TE4), RGR N°01/2024 tabla N°1
export function documentosTE4(P) {
  const d = [
    { doc: 'Planos en DWG o PDF, con diagrama unilineal y cuadro de datos del sistema', ref: 'b' },
    { doc: 'Informe de imágenes de la instalación terminada', ref: 'c' },
    { doc: 'Informe de operación de la unidad generadora y declaración del propietario, firmado por el instalador y el propietario', ref: 'd' },
  ];
  if (P >= 10) d.push({ doc: 'Memoria explicativa en PDF (desde 10 kW)', ref: 'e' });
  if (P >= 30) d.push({ doc: 'Memoria de cálculo estructural firmada por el profesional que la hizo (desde 30 kW)', ref: 'f' });
  if (P > 3) d.push({ doc: 'Informe de ensayos y mediciones del generador (sobre 3 kW)', ref: 'g' });
  d.push({ doc: 'Declaración de ajustes de la protección RI integrada al inversor, si no cumple lo del numeral 6.4.4', ref: 'i' });
  if (P > 100) d.push({ doc: 'Documentación de la protección RI centralizada (sobre 100 kW)', ref: 'j' });
  d.push({ doc: 'Certificado del fabricante del limitador de inyección, solo si la instalación lo tiene', ref: 'h' });
  d.push({ doc: 'Formularios SCR y su respuesta, solo si la solicitud de conexión se hizo en forma presencial', ref: 'a' });
  return d;
}

// ---------- Materiales para la cotización ----------
const red5 = (m) => Math.ceil(m / 5) * 5;
const coma = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
export function materialesFV(r) {
  const items = [];
  const add = (grupo, desc, unidad, cant) => { if (cant > 0) items.push({ grupo, desc, unidad, cant, precio: '' }); };
  const { cfg, panel, ac, prot } = r;
  const Ldc = r.Ldc || 20;
  add('mat', `Panel fotovoltaico ${panel.Wp} Wp`, 'un', cfg.total);
  add('mat', `Inversor on-grid ${coma(r.Pac)} kW ${ac.tri ? 'trifásico' : 'monofásico'}, con detección de arco (AFCI) y protección RI, autorizado por la SEC`, 'un', 1);
  add('mat', `Estructura de montaje para ${cfg.total} paneles (rieles, anclajes, grapas y unión a tierra)`, 'gl', 1);
  add('mat', `Cable solar H1Z2Z2-K ${coma(r.Sdc)} mm² rojo (+)`, 'm', red5(cfg.strings * Ldc * 1.1));
  add('mat', `Cable solar H1Z2Z2-K ${coma(r.Sdc)} mm² negro (−)`, 'm', red5(cfg.strings * Ldc * 1.1));
  add('mat', 'Conectores MC4 (par macho y hembra)', 'un', cfg.strings * 2 + 2);
  if (prot.requiereFusibles) {
    add('mat', `Caja de conexión CC IP65 con seccionador bajo carga ${prot.seccionador ?? ''} A, DPS tipo 2 CC y portafusibles`, 'un', 1);
    add('mat', `Fusible gPV ${prot.fusible ?? ''} A ${prot.tensionFusible ?? ''} V CC (polo positivo y negativo de cada string)`, 'un', cfg.strings * 2);
  }
  add('mat', 'Tablero CA fotovoltaico con puerta, riel DIN y placa de identificación', 'un', 1);
  if (ac.In) add('mat', `Interruptor termomagnético general ${ac.polos}P ${ac.In} A, capacidad de ruptura sobre la Icc de la distribuidora`, 'un', 1);
  if (ac.InDif && ac.IDn) add('mat', `Protector diferencial ${ac.polos}P ${ac.InDif} A ${ac.IDn} mA tipo ${ac.tipoDif}`, 'un', 1);
  const Lac = (ac.L || 10) * 1.1;
  if (ac.S) add('mat', `Conductor ${coma(ac.S)} mm² 90 °C, inversor a tablero (${ac.tri ? '3 fases y neutro' : 'fase y neutro'})`, 'm', red5((ac.tri ? 4 : 2) * Lac));
  add('mat', `Conductor de protección ${coma(ac.Spe)} mm² verde/amarillo (estructura, inversor y tableros)`, 'm', red5(Lac + Ldc + 10));
  add('mat', 'Canalización para CC y CA (tubería metálica o resistente a UV, cajas y prensaestopas)', 'm', red5((Ldc + (ac.L || 10)) * 1.1));
  add('mat', 'Señalética de peligro, placas de identificación y rótulos de strings (RGR N°02, punto 18)', 'gl', 1);
  add('mo', 'Montaje de estructura y paneles', 'un', cfg.total);
  add('mo', 'Instalación del inversor, tableros CC y CA, protecciones y cableado', 'gl', 1);
  add('mo', 'Pruebas, mediciones y puesta en servicio (RGR N°02, punto 24)', 'gl', 1);
  add('otros', 'Planos, documentos y comunicación de energización TE4 ante la SEC', 'gl', 1);
  return items;
}

export function descripcionCotizacionFV(r) {
  return `Suministro e instalación de sistema fotovoltaico conectado a la red de ${coma(r.kWp)} kWp (${r.cfg.total} paneles de ${r.panel.Wp} Wp) `
    + `con inversor de ${coma(r.Pac)} kW ${r.ac.tri ? 'trifásico' : 'monofásico'}, según la instrucción técnica RGR N°02/2024, `
    + `y declaración TE4 ante la SEC para generación distribuida (net billing, Ley 20.571). Producción estimada: ${Math.round(r.prodMes)} kWh al mes.`;
}
