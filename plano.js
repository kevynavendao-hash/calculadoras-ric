// Plano simple de la instalación: recintos con medidas, puntos (centros, enchufes, interruptores, equipos) y tablero.
// Con las posiciones estima la canalización y el cable de cada circuito. Es una aproximación: los recorridos se
// calculan en línea recta por el cielo (en ángulo recto), con bajadas verticales a cada caja.

export const ALTO_DEFECTO = 2.4; // altura de cielo (m)
// Alturas de montaje sobre el piso (m). Interruptores entre 0,80 y 1,40 m (RIC N°10, 5.1.2.4); enchufes según uso (5.1.2.7).
export const ALTURAS = { c: null, e: 0.3, i: 1.1, q: 0.6, t: 1.5 };
export const HOLGURA = 1.1; // +10% de cable para conexiones y curvas
export const CONDUCTORES = 3; // fase, neutro y tierra
export const COLORES = ['#1f77b4', '#d62728', '#2ca02c', '#9467bd', '#ff7f0e', '#17becf', '#8c564b', '#e377c2', '#7f7f7f', '#bcbd22'];

const num = (v) => {
  if (v == null || v === '') return null;
  const n = Number(String(v).trim().replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const r1 = (x) => Math.round(x * 10) / 10;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// Medidas de un recinto: ancho × largo si están; si no, un cuadrado con su superficie; si no, 3 × 3 m
export function dimensiones(rec) {
  const a = num(rec.ancho); const l = num(rec.largo);
  if (a > 0 && l > 0) return { w: a, h: l };
  const s = num(rec.area);
  if (s > 0) { const lado = Math.max(1, r1(Math.sqrt(s))); return { w: lado, h: r1(s / lado) || lado }; }
  return { w: 3, h: 3 };
}

// Ubica en filas los recintos que aún no tienen posición
export function autoUbicar(recs, forzar = false) {
  const dims = recs.map(dimensiones);
  const total = dims.reduce((a, d) => a + d.w * d.h, 0);
  const anchoFila = Math.max(8, r1(Math.sqrt(total) * 1.4));
  let x = 0; let y = 0; let altoFila = 0;
  if (!forzar) {
    const ub = recs.filter((r) => r.px != null && r.py != null);
    if (ub.length) { // los nuevos van debajo de lo ya dibujado
      y = Math.max(...ub.map((r) => r.py + dimensiones(r).h)) + 0.5;
    }
  }
  recs.forEach((r, i) => {
    if (!forzar && r.px != null && r.py != null) return;
    const d = dims[i];
    if (x > 0 && x + d.w > anchoFila) { x = 0; y += altoFila; altoFila = 0; }
    r.px = r1(x); r.py = r1(y);
    x += d.w; altoFila = Math.max(altoFila, d.h);
  });
}

// Posiciones relativas (0 a 1) de n puntos de un tipo dentro de un recinto de w × h
export function repartir(tipo, n, w = 3, h = 3) {
  if (!n) return [];
  if (tipo === 'c') {
    const cols = Math.max(1, Math.round(Math.sqrt(n * w / h)));
    const filas = Math.ceil(n / cols);
    return Array.from({ length: n }, (_, k) => {
      const f = Math.floor(k / cols); const enFila = f === filas - 1 ? n - f * cols : cols; const c = k % cols;
      return [Math.round(((c + 0.5) / enFila) * 100) / 100, Math.round(((f + 0.5) / filas) * 100) / 100];
    });
  }
  if (tipo === 'i') return Array.from({ length: n }, (_, k) => [Math.min(0.9, 0.12 + k * 0.1), 1]);
  // Enchufes repartidos por el perímetro, partiendo por la pared de arriba
  const P = 2 * (w + h);
  return Array.from({ length: n }, (_, k) => {
    let t = ((k + 0.5) / n) * P;
    if (t < w) return [t / w, 0];
    t -= w; if (t < h) return [1, t / h];
    t -= h; if (t < w) return [1 - t / w, 1];
    t -= w; return [0, 1 - t / h];
  }).map(([a, b]) => [Math.round(a * 100) / 100, Math.round(b * 100) / 100]);
}

// Tipo de canalización de cada tramo: 'embutido' o 'vista' (sobrepuesta). Por defecto, el de la instalación.
export const TIPOS_TRAMO = { embutido: 'Embutido', vista: 'Sobrepuesto' };
export const tramoDefecto = (canalizaciones) => {
  const l = canalizaciones || [];
  return l.find((x) => x === 'embutido' || x === 'vista') ?? (l.includes('intemperie') ? 'vista' : 'embutido');
};
const tipoValido = (v) => (v === 'embutido' || v === 'vista' ? v : null);

// Letras de comando: a, b, … z, aa, ab, …
export const letra = (n) => (n < 26 ? '' : letra(Math.floor(n / 26) - 1)) + String.fromCharCode(97 + (n % 26));
const ajustarLetras = (lista, n) => Array.from({ length: n }, (_, j) => (Array.isArray(lista) ? lista[j] ?? null : null));

/**
 * Cada interruptor lleva una letra y cada centro la letra del interruptor que lo enciende (convención de planos).
 * Los interruptores nuevos toman la primera letra libre; un centro sin letra válida queda con la del primer
 * interruptor de su recinto. Dos interruptores con la misma letra son una combinación (escalera).
 */
export function asignarLetras(recs) {
  const usadas = new Set();
  for (const rec of recs) {
    rec.let ??= {};
    rec.let.i = ajustarLetras(rec.let.i, rec.pts?.i?.length || 0);
    rec.let.c = ajustarLetras(rec.let.c, rec.pts?.c?.length || 0);
    rec.let.i.forEach((l) => l && usadas.add(l));
  }
  let n = 0;
  const libre = () => { while (usadas.has(letra(n))) n++; const l = letra(n); usadas.add(l); return l; };
  for (const rec of recs) rec.let.i = rec.let.i.map((l) => l || libre());
  const deInterruptor = new Set(recs.flatMap((rec) => rec.let.i));
  for (const rec of recs) rec.let.c = rec.let.c.map((l) => (l && deInterruptor.has(l) ? l : rec.let.i[0] || null));
}

const ajustar = (lista, tipo, n, w, h) => {
  const actual = Array.isArray(lista) ? lista.slice(0, n) : [];
  if (actual.length === n) return actual;
  const nuevos = repartir(tipo, n, w, h);
  return [...actual, ...nuevos.slice(actual.length)];
};

// Equipos con circuito propio (aparecen como punto en el plano)
const equiposDedicados = (r) => (r.circuitos || []).filter((c) => c.tipo === 'Equipo dedicado').map((c) => c.partes?.[0]?.nombre).filter(Boolean);
const COCINA = /horno|cocina|encimera|campana|lavavajilla|microond/i;
const BANO = /termo|calef[oó]n|ducha|secador/i;

/**
 * Completa en el estado del asistente (s) las posiciones del plano y devuelve el modelo con coordenadas absolutas.
 * r es el resultado de calcularInstalacion con los mismos recintos y equipos.
 */
export function prepararPlano(s, r) {
  s.plano ??= {};
  const idx = (s.recintos || []).map((x, k) => (x && x.tipo ? k : -1)).filter((k) => k >= 0);
  const recs = idx.map((k) => s.recintos[k]);
  autoUbicar(recs);
  const salas = recs.map((rec, i) => {
    const d = dimensiones(rec);
    const det = r.recintos?.[i] || {};
    // Al menos un interruptor si hay centros; los que agregue la persona se mantienen
    const nC = det.nC || 0; const nE = det.nE || 0; const nI = nC ? Math.max(1, rec.pts?.i?.length || 0) : 0;
    rec.pts ??= {};
    rec.pts.c = ajustar(rec.pts.c, 'c', nC, d.w, d.h);
    rec.pts.e = ajustar(rec.pts.e, 'e', nE, d.w, d.h);
    rec.pts.i = ajustar(rec.pts.i, 'i', nI, d.w, d.h);
    // Tipo del tramo que llega a cada punto (null = el de la instalación)
    rec.can ??= {};
    for (const t of ['c', 'e', 'i']) rec.can[t] = Array.from({ length: rec.pts[t].length }, (_, j) => tipoValido(rec.can[t]?.[j]));
    // i: posición entre los recintos calculados; k: posición en s.recintos
    return { i, k: idx[i], nombre: det.nombre || rec.nombre || rec.tipo, tipo: rec.tipo, x: rec.px, y: rec.py, w: d.w, h: d.h, pts: rec.pts };
  });
  asignarLetras(recs);
  salas.forEach((sa, i) => { sa.let = recs[i].let; sa.can = recs[i].can; });
  // Tablero: por defecto en la pared izquierda del primer recinto
  if (!Array.isArray(s.plano.tablero) && salas[0]) s.plano.tablero = [salas[0].x, r1(salas[0].y + Math.min(1, salas[0].h / 2))];
  // Equipos con circuito propio
  const nombres = equiposDedicados(r);
  const usados = new Set();
  const equipos = [];
  for (const nombre of nombres) {
    const k = (s.equipos || []).findIndex((e, j) => !usados.has(j) && (e.nombre || 'Equipo') === nombre);
    if (k < 0) continue;
    usados.add(k);
    const e = s.equipos[k];
    if (e.px == null || e.py == null) {
      const dest = salas.find((x) => (COCINA.test(nombre) && x.tipo === 'cocina') || (BANO.test(nombre) && x.tipo === 'bano')) || salas[0];
      const n = equipos.length;
      e.px = dest ? r1(dest.x + dest.w * (0.25 + 0.2 * (n % 3))) : n; e.py = dest ? r1(dest.y + dest.h * 0.92) : 0; // junto a la pared, sin tapar los centros
    }
    equipos.push({ k, nombre, x: e.px, y: e.py, can: tipoValido(e.can) });
  }
  return { salas, tablero: s.plano.tablero || [0, 0], equipos, alto: num(s.plano.alto) || ALTO_DEFECTO, canal: tramoDefecto(s.canalizaciones) };
}

// Coordenadas absolutas de los puntos de una sala
export const absoluto = (sala, [fx, fy]) => [sala.x + fx * sala.w, sala.y + fy * sala.h];

const manhattan = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
const bajada = (tipo, alto) => (ALTURAS[tipo] == null ? 0 : Math.max(0, alto - ALTURAS[tipo]));

// Árbol de mínima longitud (Prim) con distancias en ángulo recto, desde el tablero (nodo 0)
function arbol(nodos) {
  const n = nodos.length;
  const en = Array(n).fill(false); const dist = Array(n).fill(Infinity); const padre = Array(n).fill(-1); const desde = Array(n).fill(0);
  dist[0] = 0;
  for (let it = 0; it < n; it++) {
    let u = -1;
    for (let v = 0; v < n; v++) if (!en[v] && (u < 0 || dist[v] < dist[u])) u = v;
    en[u] = true;
    if (padre[u] >= 0) desde[u] = desde[padre[u]] + manhattan(nodos[u], nodos[padre[u]]);
    for (let v = 0; v < n; v++) {
      const d = manhattan(nodos[u], nodos[v]);
      if (!en[v] && d < dist[v]) { dist[v] = d; padre[v] = u; }
    }
  }
  const largo = padre.reduce((a, p, v) => a + (p >= 0 ? manhattan(nodos[p], nodos[v]) : 0), 0);
  return { padre, desde, largo };
}

/**
 * Reparte los puntos del plano entre los circuitos y estima canalización, cable y el recorrido más largo de cada uno.
 */
export function estimarRecorridos(modelo, r) {
  const alto = modelo.alto || ALTO_DEFECTO;
  const pozo = new Map();
  const meter = (k, p) => { if (!pozo.has(k)) pozo.set(k, []); pozo.get(k).push(p); };
  for (const sala of modelo.salas) {
    for (const t of ['c', 'e', 'i']) {
      (sala.pts[t] || []).forEach((f, j) => { const [x, y] = absoluto(sala, f); meter(`${sala.i}|${t}`, { x, y, tipo: t, sala: sala.i, j, letra: sala.let?.[t]?.[j] ?? null, can: sala.can?.[t]?.[j] ?? null, clave: `${sala.i}|${t}|${j}` }); });
    }
  }
  modelo.equipos.forEach((e, n) => meter(`q|${e.nombre}`, { x: e.x, y: e.y, tipo: 'q', k: e.k, can: e.can ?? null, clave: `q|${n}` }));
  const defecto = modelo.canal || 'embutido';
  const tipoDe = (p) => p.can || defecto;
  const salaPorNombre = new Map(modelo.salas.map((s) => [s.nombre, s.i]));

  // Demanda de cada circuito; los circuitos "(división)" se llevan la mitad de los puntos de su circuito de origen
  const demanda = new Map((r.circuitos || []).map((c) => [c, (c.partes || []).map((p) => ({ ...p }))]));
  for (const d of r.circuitos || []) {
    const p0 = d.partes?.[0];
    if (!p0 || !/ \(división\)$/.test(p0.nombre)) continue;
    const nombres = p0.nombre.replace(/ \(división\)$/, '');
    const orig = (r.circuitos || []).find((c) => c !== d && c.tipo === d.tipo && c.partes.map((x) => x.nombre).join(', ') === nombres);
    if (!orig) { demanda.set(d, []); continue; }
    const lista = demanda.get(orig); const nueva = [];
    let k = p0.n;
    for (let j = lista.length - 1; j >= 0 && k > 0; j--) {
      const t = Math.min(k, lista[j].n);
      lista[j].n -= t; k -= t; nueva.unshift({ nombre: lista[j].nombre, n: t });
    }
    demanda.set(d, nueva);
  }

  const T = { x: modelo.tablero[0], y: modelo.tablero[1], tipo: 't' };
  const bajT = bajada('t', alto);
  const circuitos = r.circuitos || [];

  // 1) Centros, enchufes y equipos de cada circuito
  const feeds = circuitos.map((c) => {
    const tipoPunto = c.tipo === 'Iluminación' ? 'c' : 'e';
    const puntos = [];
    for (const parte of demanda.get(c) || []) {
      if (!parte.n) continue;
      const si = salaPorNombre.get(parte.nombre);
      const clave = si != null ? `${si}|${tipoPunto}` : `q|${parte.nombre}`;
      puntos.push(...(pozo.get(clave) || []).splice(0, si != null ? parte.n : 1));
    }
    return puntos;
  });

  // 2) Cada interruptor va con el circuito de iluminación que tiene más centros con su letra
  const luces = circuitos.map((c, ci) => (c.tipo === 'Iluminación' ? ci : -1)).filter((ci) => ci >= 0);
  const interruptores = circuitos.map(() => []);
  for (const sala of modelo.salas) {
    for (const s of pozo.get(`${sala.i}|i`) || []) {
      let mejor = -1; let nMejor = 0;
      for (const ci of luces) {
        const n = feeds[ci].filter((p) => p.tipo === 'c' && p.letra === s.letra).length;
        if (n > nMejor) { mejor = ci; nMejor = n; }
      }
      if (mejor < 0) mejor = luces.find((ci) => feeds[ci].some((p) => p.sala === s.sala)) ?? luces[0] ?? -1;
      if (mejor >= 0) interruptores[mejor].push(s);
    }
  }

  // 3) Metros por circuito. Iluminación: fase, neutro y tierra entre el tablero y los centros; a cada interruptor
  //    baja fase y retorno (3 hilos si es combinación) y el retorno sigue a los centros de su letra.
  const porCircuito = {}; const lista = [];
  circuitos.forEach((c, ci) => {
    const feed = feeds[ci]; const sws = interruptores[ci];
    const nodos = [T, ...feed];
    const { padre, desde, largo } = arbol(nodos);
    const bajadas = feed.reduce((a, p) => a + bajada(p.tipo, alto), 0);
    const base = feed.length ? largo + bajadas + bajT : 0;
    // Metros por tipo: cada tramo (horizontal + bajada) toma el tipo del punto al que llega; la bajada del tablero, el de la instalación
    const porTipo = { embutido: 0, vista: 0 }; const puntosTipo = { embutido: 0, vista: 0 };
    const tramos = [];
    padre.forEach((pa, v) => {
      if (pa < 0) return;
      const n = nodos[v]; const tipo = tipoDe(n);
      porTipo[tipo] += manhattan(nodos[pa], n) + bajada(n.tipo, alto);
      if (n.tipo !== 'q') puntosTipo[tipo]++;
      tramos.push({ a: nodos[pa], b: n, tipo, clave: n.clave });
    });
    // La bajada del tablero va como los tramos que salen de él (embutida si alguno lo es)
    const hijos = tramos.filter((x) => x.a === T);
    if (feed.length) porTipo[hijos.length ? (hijos.some((x) => x.tipo === 'embutido') ? 'embutido' : 'vista') : defecto] += bajT;
    let canalSw = 0; let cableSw = 0; let lejos = feed.length ? Math.max(...feed.map((p, j) => desde[j + 1] + bajada(p.tipo, alto))) : 0;
    for (const s of sws) {
      const grupo = feed.filter((p) => p.tipo === 'c' && p.letra === s.letra);
      const cand = grupo.length ? grupo : feed;
      let dest = T; let jd = 0;
      for (const p of cand) if (dest === T || manhattan(s, p) < manhattan(s, dest)) { dest = p; jd = nodos.indexOf(p); }
      const seg = manhattan(s, dest) + bajada('i', alto);
      const hilos = sws.filter((x) => x.letra === s.letra).length >= 2 ? 3 : 2;
      canalSw += seg; cableSw += seg * hilos;
      const tipo = tipoDe(s); porTipo[tipo] += seg; puntosTipo[tipo]++;
      tramos.push({ a: dest, b: s, tipo, clave: s.clave });
      lejos = Math.max(lejos, desde[jd] + seg);
    }
    let retorno = 0;
    for (const L of new Set(sws.map((s) => s.letra))) {
      const g = feed.filter((p) => p.tipo === 'c' && p.letra === L);
      if (g.length >= 2) retorno += arbol(g).largo;
    }
    const canal = base + canalSw;
    const cable = (base * CONDUCTORES + cableSw + retorno) * HOLGURA;
    const todos = [...feed, ...sws];
    const est = {
      id: c.id, tipo: c.tipo, nombre: c.tipo === 'Equipo dedicado' ? (c.partes?.[0]?.nombre || c.tipo) : c.tipo.split(' (')[0],
      color: COLORES[ci % COLORES.length], puntos: todos.length, interruptores: sws.length,
      canal: Math.ceil(canal), cable: Math.ceil(cable), retorno: Math.ceil(retorno), masLejano: todos.length ? Math.ceil(lejos + bajT) : 0,
      porTipo, puntosTipo, tramos,
      nodos: todos,
    };
    porCircuito[c.id] = est; lista.push(est);
  });
  const total = { canal: lista.reduce((a, x) => a + x.canal, 0), cable: lista.reduce((a, x) => a + x.cable, 0),
    porTipo: { embutido: lista.reduce((a, x) => a + x.porTipo.embutido, 0), vista: lista.reduce((a, x) => a + x.porTipo.vista, 0) } };
  const masLejano = lista.reduce((a, x) => Math.max(a, x.masLejano), 0);
  const nInterruptores = lista.reduce((a, x) => a + x.interruptores, 0);
  return { porCircuito, lista, total, masLejano, alto, interruptores: nInterruptores, defecto };
}

// Atajo para la cotización: estimación desde el estado guardado, sin modificarlo. Devuelve null si el plano no se usa.
export function estimacionDesdeEstado(s, r) {
  if (!s?.plano?.usar) return null;
  const copia = structuredClone(s);
  return estimarRecorridos(prepararPlano(copia, r), r);
}
