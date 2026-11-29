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
    const nC = det.nC || 0; const nE = det.nE || 0; const nI = nC ? 1 : 0;
    rec.pts ??= {};
    rec.pts.c = ajustar(rec.pts.c, 'c', nC, d.w, d.h);
    rec.pts.e = ajustar(rec.pts.e, 'e', nE, d.w, d.h);
    rec.pts.i = ajustar(rec.pts.i, 'i', nI, d.w, d.h);
    // i: posición entre los recintos calculados; k: posición en s.recintos
    return { i, k: idx[i], nombre: det.nombre || rec.nombre || rec.tipo, tipo: rec.tipo, x: rec.px, y: rec.py, w: d.w, h: d.h, pts: rec.pts };
  });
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
      e.px = dest ? r1(dest.x + dest.w * (0.25 + 0.2 * (n % 3))) : n; e.py = dest ? r1(dest.y + dest.h * 0.75) : 0;
    }
    equipos.push({ k, nombre, x: e.px, y: e.py });
  }
  return { salas, tablero: s.plano.tablero || [0, 0], equipos, alto: num(s.plano.alto) || ALTO_DEFECTO };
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
      (sala.pts[t] || []).forEach((f, j) => { const [x, y] = absoluto(sala, f); meter(`${sala.i}|${t}`, { x, y, tipo: t, sala: sala.i, j }); });
    }
  }
  for (const e of modelo.equipos) meter(`q|${e.nombre}`, { x: e.x, y: e.y, tipo: 'q', k: e.k });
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
  const porCircuito = {}; const lista = [];
  const interruptoresUsados = new Set();
  (r.circuitos || []).forEach((c, ci) => {
    const tipoPunto = c.tipo === 'Iluminación' ? 'c' : 'e';
    const puntos = [];
    for (const parte of demanda.get(c) || []) {
      if (!parte.n) continue;
      const si = salaPorNombre.get(parte.nombre);
      const clave = si != null ? `${si}|${tipoPunto}` : `q|${parte.nombre}`;
      const disp = pozo.get(clave) || [];
      puntos.push(...disp.splice(0, si != null ? parte.n : 1));
      if (si != null && tipoPunto === 'c' && !interruptoresUsados.has(si)) {
        interruptoresUsados.add(si);
        puntos.push(...(pozo.get(`${si}|i`) || []).splice(0));
      }
    }
    const nodos = [T, ...puntos];
    const { padre, desde, largo } = arbol(nodos);
    const bajadas = puntos.reduce((a, p) => a + bajada(p.tipo, alto), 0);
    const canal = puntos.length ? largo + bajadas + bajT : 0;
    const masLejano = puntos.length ? Math.max(...puntos.map((p, j) => desde[j + 1] + bajada(p.tipo, alto))) + bajT : 0;
    const est = {
      id: c.id, tipo: c.tipo, nombre: c.tipo === 'Equipo dedicado' ? (c.partes?.[0]?.nombre || c.tipo) : c.tipo.split(' (')[0],
      color: COLORES[ci % COLORES.length], puntos: puntos.length,
      canal: Math.ceil(canal), cable: Math.ceil(canal * CONDUCTORES * HOLGURA), masLejano: Math.ceil(masLejano),
      tramos: padre.map((p, v) => (p >= 0 ? [nodos[p], nodos[v]] : null)).filter(Boolean),
      nodos: puntos,
    };
    porCircuito[c.id] = est; lista.push(est);
  });
  const total = { canal: lista.reduce((a, x) => a + x.canal, 0), cable: lista.reduce((a, x) => a + x.cable, 0) };
  const masLejano = lista.reduce((a, x) => Math.max(a, x.masLejano), 0);
  return { porCircuito, lista, total, masLejano, alto };
}

// Atajo para la cotización: estimación desde el estado guardado, sin modificarlo. Devuelve null si el plano no se usa.
export function estimacionDesdeEstado(s, r) {
  if (!s?.plano?.usar) return null;
  const copia = structuredClone(s);
  return estimarRecorridos(prepararPlano(copia, r), r);
}
