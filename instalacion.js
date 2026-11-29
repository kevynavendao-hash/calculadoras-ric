// Asistente "Nueva instalación": reglas y cálculo de un proyecto preliminar.
// Fuentes: RIC N°02, N°03, N°04, N°05, N°10 y N°11. Resultado orientativo, no reemplaza el proyecto.
import { PROTECCIONES } from './data.js';
import { demandaAlumbrado, dimensionarConductor, seccionPorCorriente, caidaTension, corrienteDesdePotencia, dimensionarDucto } from './calc.js';

export const TIPOS_INSTALACION = {
  vivienda: { nombre: 'Casa habitación o departamento', demanda: 'casa', reunion: false },
  comercio: { nombre: 'Local comercial', demanda: 'comercio', reunion: false },
  oficina: { nombre: 'Oficina', demanda: 'comercio', reunion: false },
  reunion: { nombre: 'Lugar de reunión de personas (colegio, restaurante, iglesia, gimnasio, teatro)', demanda: 'otro', reunion: true },
  salud: { nombre: 'Centro asistencial (hospital, clínica, consulta)', demanda: 'hospital', reunion: true },
  hotel: { nombre: 'Hotel o motel', demanda: 'hotel', reunion: false },
  bodega: { nombre: 'Bodega', demanda: 'bodega', reunion: false },
  industrial: { nombre: 'Taller o industria pequeña', demanda: 'otro', reunion: false },
};

export const RECINTOS = {
  dormitorio: 'Dormitorio', living: 'Living', comedor: 'Comedor', estar: 'Sala de estar',
  cocina: 'Cocina', bano: 'Baño', lavadero: 'Lavadero', pasillo: 'Pasillo o hall',
  exterior: 'Patio o exterior', local: 'Sala de ventas o local', oficina: 'Oficina',
  sala: 'Sala de reuniones o comedor público', aula: 'Sala de clases', bodega: 'Bodega', taller: 'Taller',
};

export const CANALIZACIONES = {
  embutido: 'Embutida en muros o losas',
  vista: 'A la vista (sobrepuesta) en interior',
  intemperie: 'A la vista en exterior (intemperie)',
  subterraneo: 'Subterránea (enterrada en ductos)',
};

const W_CENTRO_DEFECTO = 100; // RIC N°10, 5.1.4.5
const W_ENCHUFE_DEFECTO = 250; // RIC N°10, 5.1.4.6
const V_MONO = 220;
const V_TRI = 380;

// ---------- Mínimos por recinto ----------
export function minimosRecinto(tipoInst, r) {
  const area = r.area || 0;
  const perim = r.perimetro || (area ? 4 * Math.sqrt(area) : 0);
  const out = { centros: 0, enchufes: 0, notas: [] };
  if (tipoInst === 'vivienda') {
    if (['dormitorio', 'living', 'comedor', 'estar', 'cocina', 'bano'].includes(r.tipo)) {
      out.centros = area > 10 ? 2 : 1;
    } else if (['pasillo', 'lavadero', 'exterior'].includes(r.tipo)) out.centros = 1;
    if (['dormitorio', 'living', 'comedor', 'estar'].includes(r.tipo) && perim) out.enchufes = Math.ceil(perim / 8);
    if (r.tipo === 'cocina') out.enchufes = 3;
    if (r.tipo === 'lavadero') out.enchufes = 1;
    out.ref = 'RIC N°10, 5.2.3';
  } else if (tipoInst === 'oficina' || r.tipo === 'oficina') {
    if (area) out.enchufes = area < 40 ? Math.ceil(perim / 6) : 5 + 3 * Math.ceil((area - 40) / 40);
    out.ref = 'RIC N°10, 5.3';
  } else if (tipoInst === 'comercio' && r.tipo === 'local') {
    if (area) out.enchufes = Math.max(3, Math.ceil(area / 15));
    out.ref = 'RIC N°10, 5.3';
  } else if (r.tipo === 'aula') {
    if (area) out.enchufes = Math.ceil(area / 5);
    out.ref = 'RIC N°11, 4.3.6 (recintos educacionales)';
  }
  if (r.tipo === 'bano') out.notas.push('Respeta los volúmenes 0 a 3 del baño: sin enchufes ni interruptores en volúmenes 0, 1 y 2, y equipos IPX4 en volúmenes 1 y 2 (RIC N°11, sección 6).');
  if (r.tipo === 'exterior') out.notas.push('Equipos exteriores IP44 bajo alero e IP54 expuestos a la lluvia, con protección UV si les da el sol (RIC N°10, 5.2.4).');
  return out;
}

// ---------- Selección de materiales ----------
export function materiales({ tipo, canalizaciones = [], costero = false }) {
  const reunion = TIPOS_INSTALACION[tipo]?.reunion;
  const conductores = [];
  const canal = [];
  const generales = [];

  if (reunion) {
    conductores.push({ uso: 'Circuitos finales', tipo: 'H07Z1-U / H07Z1-K (libre de halógenos, 70 °C)', ref: 'RIC N°04, tabla 4.2' });
    conductores.push({ uso: 'Alimentadores y subalimentadores', tipo: 'RZ1-K (libre de halógenos, 90 °C, 0,6/1 kV)', ref: 'RIC N°04, tabla 4.2' });
    conductores.push({ uso: 'Circuitos de emergencia y seguridad contra incendio', tipo: 'RZ1-K (AS+) resistente al fuego', ref: 'RIC N°04, tabla 4.2' });
    generales.push('Lugar de reunión de personas: conductores, tuberías, bandejas y cajas no metálicas deben ser retardantes de llama, no propagadores de incendio, de baja emisión de humos, libres de halógenos y de baja toxicidad. Las canalizaciones metálicas se consideran aptas (RIC N°04, 5.5, 5.6 y 5.12.1).');
    generales.push('Excepción: en circuitos finales embutidos con barrera térmica F90 (F120 en edificios de más de 5 pisos) se pueden usar ductos no metálicos comunes. No aplica a alimentadores ni circuitos de emergencia (RIC N°04, 5.7).');
  } else {
    conductores.push({ uso: 'Circuitos finales en ambiente seco', tipo: 'H07V-U / H07V-K (70 °C) o THHN (90 °C)', ref: 'RIC N°04, tabla 4.2' });
    conductores.push({ uso: 'Alimentadores y subalimentadores', tipo: 'THHN / THWN-2 en ducto, o RV-K (0,6/1 kV)', ref: 'RIC N°04, tabla 4.2' });
  }
  if (tipo === 'salud') generales.push('Centro asistencial: clasifica los consumos por grupos de continuidad de servicio y considera sistemas de emergencia (RIC N°11 sección 3 y RIC N°08). Requiere estudio de selectividad.');

  if (canalizaciones.includes('embutido')) canal.push({
    titulo: CANALIZACIONES.embutido,
    items: [
      'Tubería no metálica rígida o curvable (conduit) con las características de la tabla 4.25; si va en hormigón, la tabla 4.26 (compresión fuerte).',
      'Cubrir la tubería con al menos 1 cm de mortero (RIC N°04, 7.16.5.3).',
      'Recorridos verticales u horizontales: a 0,30 m del cielo o 0,20 m del piso (RIC N°04, 7.16.3.3).',
      'Cambios de dirección con curvas, o con codos y "T" que tengan tapa de registro (7.16.5.5).',
      reunion ? 'Tubería y cajas libres de halógenos, salvo la excepción del punto 5.7.' : 'Cajas de derivación no propagadoras de la llama, con un máximo de 50% de las entradas ocupadas (5.12).',
    ],
  });
  if (canalizaciones.includes('vista')) canal.push({
    titulo: CANALIZACIONES.vista,
    items: [
      'Tubería preferentemente rígida (PVC conduit o metálica tipo EMT/galvanizada) según la tabla 4.23, fijada con abrazaderas (RIC N°04, 7.16.4).',
      'Soportes: tubería metálica cada 1,5 m como máximo; PVC de 16 a 25 mm cada 1,2 m y de 32 a 63 mm cada 1,5 m; abrazadera a 0,4 m de cajas y tableros (tabla 4.24).',
      'Molduras o bandejas livianas: solo a la vista en recintos secos y limpios, a 0,20 m o más del piso, IP 4X e IK 07 (7.7.2 y 7.7.5).',
      'Las tuberías metálicas se conectan a tierra y no se usan como conductor de protección ni neutro (7.16.2.4 y 7.16.2.5).',
      reunion ? 'Molduras, tuberías y cajas no metálicas libres de halógenos (5.5).' : 'Con conductores aislados sin cubierta (H07V, THHN) siempre usar tubería o moldura, nunca fijación directa (tabla 4.8).',
    ],
  });
  if (canalizaciones.includes('intemperie')) canal.push({
    titulo: CANALIZACIONES.intemperie,
    items: [
      'Tubería metálica galvanizada, o PVC marcada en forma indeleble como apta para radiación solar. El PVC común no puede quedar expuesto al sol (RIC N°04, 7.16.3.2 c).',
      'Conductores aptos para ambientes húmedos: THWN-2, RV-K o RZ1-K, y resistentes a UV si quedan expuestos (tabla 4.2 y 7.7.2).',
      'Enchufes, interruptores, luminarias y tableros IP44 bajo alero e IP54 expuestos a lluvia (RIC N°10, 5.2.4).',
      costero ? 'Zona costera o ambiente agresivo: canalización metálica con protección a la corrosión alta, código 4 (notas de las tablas 4.23 y 4.27).' : 'En zona costera o con agentes químicos, la canalización metálica debe tener protección alta contra la corrosión (código 4).',
    ],
  });
  if (canalizaciones.includes('subterraneo')) canal.push({
    titulo: CANALIZACIONES.subterraneo,
    items: [
      'Ductos según la tabla 4.28 (PVC o HDPE para uso subterráneo), diámetro mínimo 25 mm (RIC N°04, 7.9.7.1).',
      'Profundidad mínima hasta la parte superior del ducto: 0,45 m en zonas peatonales o jardines, y 0,80 m con tránsito vehicular, con protección mecánica (7.9.7.2).',
      'Cama de arena y pendiente mínima de 0,25% hacia las cámaras; cámaras tipo A, B o C según el punto 7.9.8.4 (7.9.7.3).',
      'Conductores aptos para subterráneo: RV-K o RZ1-K. No se aceptan H07V ni THHN en ductos subterráneos con cámaras a la intemperie (tabla 4.2 y 7.9.1).',
      'No se permite enterrar cables directamente, salvo en industrias con personal calificado permanente, a 1 m de profundidad (7.9.3).',
    ],
  });
  return { conductores, canal, generales };
}

// ---------- Conductor según instalación (RIC N°04, tabla 4.2 y punto 5.5) ----------
export function conductorPara(tipoInst, canal, rol) {
  const reunion = TIPOS_INSTALACION[tipoInst]?.reunion;
  const exterior = canal === 'intemperie' || canal === 'subterraneo';
  if (rol === 'alimentador' || exterior) {
    return reunion
      ? { nombre: 'RZ1-K 0,6/1 kV (libre de halógenos)', familia: 'fuerza', tipo: 90 }
      : { nombre: 'RV-K 0,6/1 kV', familia: 'fuerza', tipo: 90 };
  }
  return reunion
    ? { nombre: 'H07Z1-K (libre de halógenos)', familia: 'dom', tipo: 70 }
    : { nombre: 'H07V-K (o THHN)', familia: 'dom', tipo: 70 };
}

// ---------- Cálculo del proyecto ----------
const mismoGrupoCocina = (t) => t === 'cocina' || t === 'lavadero';

function empaquetar(items, capW) {
  // items: [{nombre, W, n}] -> circuitos [{W, partes:[]}]
  const circs = [];
  let cur = null;
  for (const it of items) {
    let restN = it.n;
    const wUnit = it.W / it.n;
    while (restN > 0) {
      if (!cur || cur.W + wUnit > capW + 1e-9) { cur = { W: 0, partes: [] }; circs.push(cur); }
      const caben = Math.max(1, Math.floor((capW - cur.W) / wUnit + 1e-9));
      const k = Math.min(restN, caben);
      cur.W += k * wUnit;
      const ult = cur.partes[cur.partes.length - 1];
      if (ult && ult.nombre === it.nombre) ult.n += k; else cur.partes.push({ nombre: it.nombre, n: k });
      restN -= k;
    }
  }
  return circs;
}

function siguienteProteccion(I, min = 10) {
  return PROTECCIONES.find((x) => x >= Math.max(I, min)) ?? null;
}

const METODO_CANAL = { embutido: 'A1', vista: 'B1', intemperie: 'B1', subterraneo: 'D1' };

export function calcularInstalacion(p) {
  const tipoInfo = TIPOS_INSTALACION[p.tipo];
  const faltantes = [];
  const avisos = [];
  const tri = p.sistema === 'tri';
  const recintos = (p.recintos || []).filter((r) => r && r.tipo);
  if (!recintos.length) faltantes.push('Agrega al menos un recinto con su superficie.');

  // Cargas por recinto
  const luces = [];
  const enchufesGen = [];
  const enchufesCocina = [];
  const detalleRecintos = [];
  for (const [i, r] of recintos.entries()) {
    const mismos = recintos.filter((x) => x.tipo === r.tipo);
    const nombre = r.nombre || (mismos.length > 1 ? `${RECINTOS[r.tipo]} ${mismos.indexOf(r) + 1}` : RECINTOS[r.tipo]);
    const min = minimosRecinto(p.tipo, r);
    const nC = r.centros ?? min.centros;
    const nE = r.enchufes ?? min.enchufes;
    const wC = r.wCentro || W_CENTRO_DEFECTO;
    const wE = r.wEnchufe || W_ENCHUFE_DEFECTO;
    if (!r.area) faltantes.push(`Superficie de "${nombre}" (sirve para verificar los mínimos de centros y enchufes).`);
    if (r.centros == null) avisos.push(`"${nombre}": no indicaste cantidad de centros, se usó el mínimo (${nC}).`);
    if (r.enchufes == null && nE) avisos.push(`"${nombre}": no indicaste cantidad de enchufes, se usó el mínimo (${nE}).`);
    if (!r.wCentro && nC) avisos.push(`"${nombre}": sin potencia por luminaria, se consideraron ${W_CENTRO_DEFECTO} W (RIC N°10, 5.1.4.5).`);
    const bajoMin = [];
    if (r.centros != null && r.centros < min.centros) bajoMin.push(`centros: tiene ${r.centros}, mínimo ${min.centros}`);
    if (r.enchufes != null && r.enchufes < min.enchufes) bajoMin.push(`enchufes: tiene ${r.enchufes}, mínimo ${min.enchufes}`);
    if (nC) luces.push({ nombre, n: nC, W: nC * wC });
    if (nE) (p.tipo === 'vivienda' && mismoGrupoCocina(r.tipo) ? enchufesCocina : enchufesGen).push({ nombre, n: nE, W: nE * wE });
    detalleRecintos.push({ nombre, tipo: r.tipo, area: r.area, nC, wC, nE, wE, min, bajoMin });
  }

  const equipos = (p.equipos || []).filter((e) => e && e.W);
  const Pluz = luces.reduce((a, x) => a + x.W, 0);
  const Penchufes = [...enchufesGen, ...enchufesCocina].reduce((a, x) => a + x.W, 0);
  const Pequipos = equipos.reduce((a, e) => a + e.W, 0);
  const Ptotal = Pluz + Penchufes + Pequipos;

  // Circuitos
  const circuitos = [];
  const capLuz = 0.9 * 10 * V_MONO; // 10 A, centros al 90% (RIC N°10, 5.1.4.4)
  const capEnch = 0.9 * 16 * V_MONO;
  for (const c of empaquetar(luces, capLuz)) circuitos.push({ tipo: 'Iluminación', W: c.W, In: 10, curva: 'B', S: 1.5, partes: c.partes });
  for (const c of empaquetar(enchufesGen, capEnch)) circuitos.push({ tipo: 'Enchufes', W: c.W, In: 16, curva: 'C', S: 2.5, partes: c.partes });
  if (p.tipo === 'vivienda' && (enchufesCocina.length || recintos.some((r) => mismoGrupoCocina(r.tipo)))) {
    const cs = empaquetar(enchufesCocina.length ? enchufesCocina : [{ nombre: 'Cocina/lavadero', n: 1, W: W_ENCHUFE_DEFECTO }], capEnch);
    for (const c of cs) circuitos.push({ tipo: 'Enchufes cocina y lavadero (exclusivo)', W: c.W, In: 16, curva: 'C', S: 2.5, partes: c.partes });
  }
  for (const e of equipos) {
    const Ib = (e.W * 1.1) / V_MONO;
    if (e.W >= 1500 || e.dedicado) {
      const In = siguienteProteccion(Ib, 16);
      circuitos.push({ tipo: 'Equipo dedicado', W: e.W, In, curva: e.motor ? 'D' : 'C', S: null, partes: [{ nombre: e.nombre || 'Equipo', n: 1 }] });
    } else {
      // Equipos menores se suman al último circuito de enchufes generales
      const ench = circuitos.filter((c) => c.tipo === 'Enchufes');
      const dest = ench.find((c) => c.W + e.W <= capEnch);
      if (dest) { dest.W += e.W; dest.partes.push({ nombre: e.nombre || 'Equipo', n: 1 }); }
      else circuitos.push({ tipo: 'Enchufes', W: e.W, In: 16, curva: 'C', S: 2.5, partes: [{ nombre: e.nombre || 'Equipo', n: 1 }] });
    }
  }

  // Mínimo de circuitos en vivienda (RIC N°10, 5.2 b)
  if (p.tipo === 'vivienda') {
    const areaTotal = p.areaTotal || recintos.reduce((a, r) => a + (r.area || 0), 0);
    const minCirc = areaTotal >= 30 ? 3 : 2;
    while (circuitos.length && circuitos.length < minCirc) {
      const mayor = [...circuitos].sort((a, b) => b.partes.reduce((s, x) => s + x.n, 0) - a.partes.reduce((s, x) => s + x.n, 0))[0];
      const total = mayor.partes.reduce((s, x) => s + x.n, 0);
      if (total < 2) break;
      const mitad = { ...mayor, W: mayor.W / 2, partes: [{ nombre: `${mayor.partes.map((x) => x.nombre).join(', ')} (división)`, n: Math.floor(total / 2) }] };
      mayor.W /= 2;
      circuitos.push(mitad);
    }
    if (circuitos.length < minCirc) avisos.push(`Una vivienda de ${areaTotal >= 30 ? '30 m² o más' : 'menos de 30 m²'} necesita al menos ${minCirc} circuitos (RIC N°10, 5.2 b).`);
  }

  // Sección y caída de cada circuito
  const Lcirc = p.largoCircuito || 15;
  const canalPrincipal = p.canalizaciones?.[0] || 'embutido';
  const metodoCirc = METODO_CANAL[canalPrincipal] === 'D1' ? 'B1' : METODO_CANAL[canalPrincipal];
  const pctMaxCirc = 5 - Math.min(3, p.pctAlimentador ?? 3);
  for (const c of circuitos) {
    const Ib = (c.W * 1.1) / V_MONO;
    if (c.tipo === 'Equipo dedicado') c.In = siguienteProteccion(Ib, 16);
    const Smin = c.tipo.startsWith('Ilum') ? 1.5 : 2.5; // RIC N°04, 5.4
    const porI = seccionPorCorriente({ I: c.In, tipo: 70, metodo: metodoCirc, temp: p.temp || 30, nConductores: 2 });
    const SECC = [1.5, 2.5, 4, 6, 10, 16, 25, 35];
    let S = SECC.find((x) => x >= Math.max(Smin, porI?.S ?? Smin)) ?? 35;
    let cd = caidaTension({ sistema: 'mono', V: V_MONO, I: Ib, L: Lcirc, S, rho: 0.018 });
    while (cd.pct > pctMaxCirc && SECC.find((x) => x > S)) {
      S = SECC.find((x) => x > S);
      cd = caidaTension({ sistema: 'mono', V: V_MONO, I: Ib, L: Lcirc, S, rho: 0.018 });
    }
    const cond = conductorPara(p.tipo, canalPrincipal, 'circuito');
    const ducto = dimensionarDucto([{ familia: cond.familia, S, n: 3 }], { subterraneo: canalPrincipal === 'subterraneo' });
    Object.assign(c, { Ib, S, caida: cd.pct, Sminima: Smin, conductor: cond.nombre, ducto });
  }

  // Fases en trifásico: balance simple
  if (tri) {
    const fases = { L1: 0, L2: 0, L3: 0 };
    for (const c of [...circuitos].sort((a, b) => b.W - a.W)) {
      const f = Object.keys(fases).sort((a, b) => fases[a] - fases[b])[0];
      c.fase = f; fases[f] += c.W;
    }
    circuitos.fases = fases;
  }

  // Demanda (RIC N°03, Tabla 3.1). Se aplica a la potencia de alumbrado (luces + enchufes); equipos dedicados al 100%.
  const dem = demandaAlumbrado({ tipo: tipoInfo.demanda, kW: (Pluz + Penchufes) / 1000 });
  const kWdem = dem.total + Pequipos / 1000;
  const Vsis = tri ? V_TRI : V_MONO;
  const Idem = corrienteDesdePotencia({ P: kWdem * 1000, V: Vsis, fp: p.fp || 1, sistema: tri ? 'tri' : 'mono' });
  // Con fases desbalanceadas, la fase más cargada manda
  let Idis = Idem;
  if (tri && circuitos.fases) {
    const maxFase = Math.max(...Object.values(circuitos.fases));
    const factor = kWdem * 1000 / Ptotal || 1;
    Idis = Math.max(Idem, (maxFase * factor) / V_MONO);
  }
  const minGeneral = p.tipo === 'vivienda' ? 25 : 10; // RIC N°10, 5.2
  const InGeneral = siguienteProteccion(Idis, minGeneral);

  // Alimentador
  const canalAlim = p.canalAlimentador || canalPrincipal;
  const metodoAlim = METODO_CANAL[canalAlim];
  let alimentador = null;
  if (p.largoAlimentador && InGeneral) {
    alimentador = dimensionarConductor({
      sistema: tri ? 'tri' : 'mono', uso: 'alimentador', I: InGeneral, V: Vsis, L: p.largoAlimentador, fp: p.fp || 1,
      pctMax: p.pctAlimentador ?? 3, tipo: 90, metodo: metodoAlim, temp: metodoAlim === 'D1' ? 20 : p.temp || 30, nConductores: tri ? 3 : 2, rho: 0.018,
    });
  } else faltantes.push('Largo del alimentador, desde el empalme o medidor hasta el tablero.');
  const condAlim = conductorPara(p.tipo, canalAlim, 'alimentador');
  if (alimentador?.S) {
    const Sd = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240].find((x) => x >= alimentador.S);
    const Spe = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120].find((x) => x >= alimentador.Spe);
    alimentador.Smm = Sd;
    alimentador.caidaMm = caidaTension({ sistema: tri ? 'tri' : 'mono', V: Vsis, I: InGeneral, L: p.largoAlimentador, fp: p.fp || 1, S: Sd, rho: 0.018 }).pct;
    alimentador.SpeMm = Spe;
    alimentador.conductor = condAlim.nombre;
    alimentador.ducto = dimensionarDucto(Spe === Sd
      ? [{ familia: condAlim.familia, S: Sd, n: tri ? 5 : 3 }]
      : [{ familia: condAlim.familia, S: Sd, n: tri ? 4 : 2 }, { familia: condAlim.familia, S: Spe, n: 1 }], { subterraneo: canalAlim === 'subterraneo' });
  }

  // Diferenciales: máximo 3 circuitos por diferencial (RIC N°10, 5.1.3.7)
  // En trifásico se agrupan por fase, para que cada diferencial bipolar quede en una sola fase.
  const DIFS = [25, 40, 63, 80, 100];
  const diferenciales = [];
  const pendientes = tri ? ['L1', 'L2', 'L3'].flatMap((f) => circuitos.filter((c) => c.fase === f)).concat(circuitos.filter((c) => !c.fase)) : [...circuitos];
  while (pendientes.length) {
    const fase = pendientes[0].fase;
    const n = pendientes.slice(0, 3).filter((c) => c.fase === fase).length;
    let grupo = pendientes.splice(0, n);
    const req = (g) => Math.min(g.reduce((a, c) => a + c.In, 0), InGeneral ?? Infinity);
    while (grupo.length > 1 && !DIFS.find((d) => d >= req(grupo))) pendientes.unshift(grupo.pop());
    const In = DIFS.find((d) => d >= req(grupo)) ?? 100;
    diferenciales.push({ In, sens: 30, polos: tri && (grupo.some((c) => c.trifasico) || new Set(grupo.map((c) => c.fase)).size > 1) ? 4 : 2, fase: tri ? fase : undefined, circuitos: grupo });
  }
  // Numeración en el orden del tablero
  const enOrden = diferenciales.flatMap((d) => d.circuitos);
  circuitos.splice(0, circuitos.length, ...enOrden);
  circuitos.forEach((c, i) => { c.id = `C${i + 1}`; });

  // Tablero: módulos DIN, 25% de reserva (RIC N°02, 6.1.16.3)
  const modGeneral = tri ? 4 : 2;
  const modulos = modGeneral + diferenciales.reduce((a, d) => a + d.polos, 0) + circuitos.length;
  const modulosConReserva = Math.ceil(modulos * 1.25);
  const GABINETES = [4, 8, 12, 18, 24, 36, 48, 54, 72, 96];
  const gabinete = GABINETES.find((g) => g >= modulosConReserva) ?? modulosConReserva;

  if (!p.largoCircuito) avisos.push('No indicaste el largo típico de los circuitos; se usaron 15 m para la caída de tensión.');
  if (p.tipo === 'vivienda') avisos.push('Esquema de tierra TN-S, protección general con corte omnipolar y diferencial de 30 mA en todos los circuitos (RIC N°10, 5.2).');
  avisos.push('El tablero no puede ir en dormitorios, baños, lavaderos ni cocinas (RIC N°10, 5.1.3.2).');

  return {
    tipoInfo, Pluz, Penchufes, Pequipos, Ptotal, demanda: dem, kWdem, Idem, Idis, InGeneral, Vsis,
    alimentador, circuitos, fases: circuitos.fases, diferenciales,
    tablero: { modulos, modulosConReserva, gabinete, general: { In: InGeneral, polos: tri ? 4 : 2 } },
    recintos: detalleRecintos, faltantes, avisos, materiales: materiales(p),
  };
}
