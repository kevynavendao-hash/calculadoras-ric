// Pantallas de "Bodega": materiales con stock, stock mínimo, entradas y movimientos.
import { KEY_BODEGA, iniciarBodega, nuevoMaterial, nivel, alertas, moverStock, ajustarStock, traerDeMisMateriales, porDesc, MOTIVOS, normal } from './bodega.js';
import { UNIDADES, CATEGORIAS_MAT, catDe } from './cotizacion.js';

const KEY_COT = 'ric-cotiz-v1';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const numDec = (v) => { const s = String(v ?? '').trim().replace(',', '.'); if (s === '') return ''; const n = Number(s); return Number.isFinite(n) ? n : ''; };
export const cantTxt = (x) => Number(x || 0).toLocaleString('es-CL', { maximumFractionDigits: 2 });
const fecha = (iso) => { try { return new Date(`${iso}T12:00:00`).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' }); } catch { return iso; } };

// Bodega guardada en este equipo (otras pantallas la usan para alertas y descuentos)
export function leerBodega() { try { return iniciarBodega(JSON.parse(localStorage.getItem(KEY_BODEGA)) || {}); } catch { return iniciarBodega({}); } }
export function guardarBodega(b) { try { localStorage.setItem(KEY_BODEGA, JSON.stringify(b)); } catch { alert('No hay espacio para guardar en este equipo.'); } }
const precios = () => { try { return JSON.parse(localStorage.getItem(KEY_COT))?.precios || []; } catch { return []; } };

const ETQ = { agotado: 'Sin stock', bajo: 'Stock bajo', ok: 'OK' };
export const badgeNivel = (m) => { const n = nivel(m); return n === 'ok' ? '' : `<span class="est bod-${n}">${n === 'agotado' && Number(m.stock) < 0 ? `Faltan ${cantTxt(-m.stock)}` : ETQ[n]}</span>`; };

export function rutaBodega(app, sub, ctx) {
  if (sub === 'movimientos') return movimientos(app, ctx);
  return lista(app, ctx);
}

let abierto = null; // material con la ficha abierta (se mantiene al volver a pintar)
function lista(app, ctx) {
  ctx.setTitle('Bodega');
  const b = leerBodega();
  const guardar = () => guardarBodega(b);
  let q = '';
  const host = document.createElement('div');
  app.replaceChildren(host);

  const fila = (m) => {
    const ab = abierto === m.id;
    return `<details class="result bod" data-id="${m.id}" ${ab ? 'open' : ''}>
      <summary><span class="bod-d">${esc(m.desc || 'Material sin nombre')}${m.minimo !== '' && m.minimo != null ? `<small>Mínimo ${cantTxt(m.minimo)} ${esc(m.unidad)}</small>` : ''}</span>
        <span class="bod-s"><b class="${nivel(m) === 'ok' ? '' : 'warn'}">${cantTxt(m.stock)} ${esc(m.unidad)}</b>${badgeNivel(m)}</span></summary>
      <div class="bod-f">
        <label class="field"><span>Material</span><input data-m="desc" value="${esc(m.desc)}" list="bod-sug" placeholder="Ej: Cable THHN 2,5 mm² rojo"></label>
        <div class="g2">
          <label class="field"><span>Unidad</span><select data-m="unidad">${UNIDADES.map((u) => `<option ${m.unidad === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
          <label class="field"><span>Stock mínimo (alerta)</span><input data-m="minimo" inputmode="decimal" placeholder="Sin alerta" value="${esc(String(m.minimo ?? '').replace('.', ','))}"></label>
        </div>
        <label class="field"><span>Categoría</span><select data-m="cat">${Object.entries(CATEGORIAS_MAT).filter(([k]) => !['mo', 'otros'].includes(k)).map(([k, l]) => `<option value="${k}" ${catDe(m) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <div class="bod-mov">
          <input data-cant inputmode="decimal" placeholder="Cantidad">
          <button type="button" data-a="entrada">+ Entrada</button>
          <button type="button" data-a="salida" class="ghost">− Salida</button>
          <button type="button" data-a="ajuste" class="ghost" title="Deja el stock en la cantidad que contaste">= Contar</button>
        </div>
        <small class="min">Entrada: compraste material. Salida: lo usaste sin cotización. Contar: deja el stock en lo que contaste en la bodega.</small>
        <div class="actions"><button type="button" data-a="borrar" class="ghost danger">Quitar de la bodega</button></div>
      </div></details>`;
  };

  const pintarLista = () => {
    const xs = b.materiales.filter((m) => !q || normal(m.desc).includes(normal(q)));
    const el = host.querySelector('#bodl');
    if (!b.materiales.length) { el.innerHTML = '<p class="placeholder">Tu bodega está vacía. Trae los materiales de tu lista de precios o agrégalos uno a uno, con lo que tienes guardado.</p>'; return; }
    el.innerHTML = Object.entries(CATEGORIAS_MAT).map(([k, l]) => {
      const ms = xs.filter((m) => catDe(m) === k).sort((a, z) => String(a.desc).localeCompare(String(z.desc), 'es'));
      return ms.length ? `<h3 class="grupo">${l} <small>(${ms.length})</small></h3>${ms.map(fila).join('')}` : '';
    }).join('') || '<p class="placeholder">Ningún material coincide.</p>';
  };
  const pintarAlertas = () => {
    const al = alertas(b);
    host.querySelector('#bodal').innerHTML = al.length ? `<div class="result bod-alerta"><b>⚠️ ${al.length} material${al.length > 1 ? 'es' : ''} con stock bajo o sin stock</b>
      <ul>${al.map((m) => `<li>${esc(m.desc)}: ${Number(m.stock) < 0 ? `faltan ${cantTxt(-m.stock)}` : `quedan ${cantTxt(m.stock)}`} ${esc(m.unidad)}${m.minimo !== '' && m.minimo != null ? ` (mínimo ${cantTxt(m.minimo)})` : ''}</li>`).join('')}</ul></div>` : '';
  };
  const pintar = () => { pintarAlertas(); pintarLista(); };
  const msg = (t) => { host.querySelector('#bodmsg').textContent = t; };

  if (!b.activa) {
    host.innerHTML = `<div class="result"><h3>📦 Bodega desactivada</h3>
      <p>Si guardas materiales en una bodega, actívala para llevar su stock: la app descuenta los materiales cuando una cotización queda <b>aceptada</b>, los devuelve si la anulas y te avisa cuando algo está bajo el mínimo o falta para una cotización.</p>
      <p class="note">Si no tienes bodega, déjala apagada: así no hay alertas ni descuentos. Puedes cambiarlo cuando quieras en ⚙ Ajustes.</p>
      <div class="actions"><button type="button" id="bodon">Activar bodega</button></div></div>`;
    host.querySelector('#bodon').onclick = () => { b.activa = true; guardar(); lista(app, ctx); };
    return;
  }
  const porTraer = precios().filter((x) => (x.grupo || 'mat') === 'mat' && String(x.desc || '').trim() && !porDesc(b, x.desc)).length;
  host.innerHTML = `
    <div id="bodal"></div>
    <div class="actions"><button type="button" id="bodnuevo">+ Nuevo material</button>${porTraer ? `<button type="button" id="bodtraer" class="ghost">📦 Traer de mis materiales (${porTraer})</button>` : ''}</div>
    <div class="actions"><a class="btn ghost" href="#/bodega/movimientos">🕘 Movimientos</a></div>
    <input id="bodq" type="search" placeholder="Buscar material">
    <datalist id="bod-sug">${precios().filter((x) => (x.grupo || 'mat') === 'mat' && x.desc).map((x) => `<option value="${esc(x.desc)}">`).join('')}</datalist>
    <section id="bodl"></section>
    <p id="bodmsg" class="note"></p>
    <p class="disclaimer">El stock baja solo cuando marcas una cotización como <b>Aceptada</b> y vuelve si la cambias de estado o la eliminas. Los ítems se enlazan por nombre: usa en la cotización el mismo nombre del material de la bodega (al elegirlo de tu lista queda igual). Se guarda en este equipo y entra en tu <a href="#/respaldo">respaldo</a>.</p>`;
  pintar();

  host.querySelector('#bodq').addEventListener('input', (e) => { q = e.target.value; pintarLista(); });
  host.querySelector('#bodnuevo').onclick = () => {
    const m = nuevoMaterial(); b.materiales.push(m); abierto = m.id; q = ''; host.querySelector('#bodq').value = ''; guardar(); pintar();
    host.querySelector(`[data-id="${m.id}"] [data-m=desc]`)?.focus();
  };
  const bt = host.querySelector('#bodtraer');
  if (bt) bt.onclick = () => { const n = traerDeMisMateriales(b, precios()); guardar(); bt.remove(); pintar(); msg(`Se agregaron ${n} materiales con stock 0. Abre cada uno y anota lo que tienes con "= Contar".`); };

  const sec = host.querySelector('#bodl');
  sec.addEventListener('toggle', (e) => { const d = e.target.closest?.('[data-id]'); if (d) abierto = d.open ? d.dataset.id : (abierto === d.dataset.id ? null : abierto); }, true);
  sec.addEventListener('input', (e) => {
    const k = e.target.dataset.m; if (!k) return;
    const m = b.materiales.find((x) => x.id === e.target.closest('[data-id]').dataset.id);
    m[k] = k === 'minimo' ? numDec(e.target.value) : e.target.value;
    if (k === 'desc') { const p = precios().find((x) => normal(x.desc) === normal(m.desc)); if (p && !m.unidadFija) { m.unidad = p.unidad || m.unidad; if (p.cat) m.cat = p.cat; } }
    guardar(); pintarAlertas();
  });
  sec.addEventListener('change', (e) => {
    const k = e.target.dataset.m; if (!k) return;
    const m = b.materiales.find((x) => x.id === e.target.closest('[data-id]').dataset.id);
    if (k === 'unidad') m.unidadFija = true;
    m[k] = k === 'minimo' ? numDec(e.target.value) : e.target.value; guardar(); pintar();
  });
  sec.addEventListener('click', (e) => {
    const bt = e.target.closest('button[data-a]'); if (!bt) return;
    const d = bt.closest('[data-id]'); const id = d.dataset.id;
    const m = b.materiales.find((x) => x.id === id);
    if (bt.dataset.a === 'borrar') {
      if (!confirm(`¿Quitar "${m.desc || 'este material'}" de la bodega? Las cotizaciones aceptadas que lo usaban ya no lo devolverán.`)) return;
      b.materiales = b.materiales.filter((x) => x.id !== id); guardar(); pintar(); return;
    }
    const cant = numDec(d.querySelector('[data-cant]').value);
    if (cant === '' || (bt.dataset.a !== 'ajuste' && !(cant > 0)) || cant < 0) { msg('Escribe una cantidad.'); d.querySelector('[data-cant]').focus(); return; }
    if (bt.dataset.a === 'entrada') moverStock(b, id, cant, 'entrada');
    if (bt.dataset.a === 'salida') moverStock(b, id, -cant, 'salida');
    if (bt.dataset.a === 'ajuste') ajustarStock(b, id, cant);
    abierto = id; guardar(); pintar();
    msg(`${m.desc}: ahora hay ${cantTxt(m.stock)} ${m.unidad}.`);
  });
}

function movimientos(app, ctx) {
  ctx.setTitle('Movimientos de bodega');
  const b = leerBodega();
  const xs = [...b.movs].reverse();
  app.innerHTML = xs.length ? `<section>${xs.map((v) => `<div class="result bod-mv">
      <div class="cot-h"><b>${esc(v.desc)}</b><b class="${v.cant < 0 ? 'warn' : 'ok'}">${v.cant > 0 ? '+' : ''}${cantTxt(v.cant)}</b></div>
      <div class="cot-f"><small>${fecha(v.fecha)} · ${MOTIVOS[v.motivo] || v.motivo}${v.nota && v.motivo !== 'ajuste' ? ` · ${esc(v.nota)}` : ''}</small><small>Quedó en ${cantTxt(v.stock)}</small></div></div>`).join('')}</section>
      <p class="disclaimer">Se guardan los últimos 600 movimientos.</p>`
    : '<p class="placeholder">Aún no hay movimientos. Se anotan las entradas, salidas, conteos y las cotizaciones aceptadas.</p>';
}
