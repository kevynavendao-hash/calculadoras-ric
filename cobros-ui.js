// Pantallas de "Cobros": obras con lo acordado, facturas o boletas emitidas, pagos y lo que te deben.
import { TIPOS_DOC, ESTADOS_OBRA, ESTADOS_COBRO, estadoCobro, saldoCobro, diasVencido, resumenObra, resumenGeneral, nuevaObra, nuevoCobro, textoRecordatorio, hoyISO } from './cobros.js';
import { totales, pesos } from './cotizacion.js';
import { fechaLarga } from './pdf-cotizacion.js';
import { abrirExterno } from './nativo.js';

export const KEY_COBROS = 'ric-cobros-v1';
const KEY_COT = 'ric-cotiz-v1';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const numCLP = (v) => { const s = String(v ?? '').replace(/[$\s.]/g, '').replace(',', '.'); if (s === '') return ''; const x = Number(s); return Number.isFinite(x) ? Math.round(x) : ''; };
const miles = (x) => (x === '' || x == null ? '' : Number(x).toLocaleString('es-CL'));
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };

let db = { obras: [] };
const cargar = () => { db = leer(KEY_COBROS); db.obras ??= []; return db; };
const guardar = () => { try { localStorage.setItem(KEY_COBROS, JSON.stringify(db)); } catch { alert('No hay espacio para guardar en este equipo.'); } };
const cot = () => { const d = leer(KEY_COT); d.clientes ??= []; d.cotizaciones ??= []; d.perfil ??= {}; return d; };
const telWsp = (t) => { let tel = String(t || '').replace(/\D/g, ''); if (tel.length === 9 && tel.startsWith('9')) tel = '56' + tel; return tel; };

// Obras de un cliente, para mostrarlas en su ficha
export function obrasDeCliente(clienteId) {
  cargar();
  return db.obras.filter((o) => o.clienteId === clienteId).map((o) => ({ ...o, r: resumenObra(o) }));
}
export function obraDeCotizacion(cotId) { cargar(); return db.obras.find((o) => o.cotizacionId === cotId) || null; }

export function rutaCobros(app, sub, ctx, params = new URLSearchParams()) {
  cargar();
  if (!sub) return lista(app, ctx);
  if (sub === 'nueva') {
    const c = cot();
    const q = c.cotizaciones.find((x) => x.id === params.get('cot'));
    const ya = q && db.obras.find((o) => o.cotizacionId === q.id);
    if (ya) { location.replace(`#/cobros/${ya.id}`); return; }
    const k = params.get('cliente') && c.clientes.find((x) => x.id === params.get('cliente'));
    const o = nuevaObra();
    if (q) Object.assign(o, desdeCotizacion(q, c));
    else if (k) Object.assign(o, { clienteId: k.id, cliente: k.nombre || '' });
    db.obras.push(o); guardar();
    location.replace(`#/cobros/${o.id}`); return;
  }
  const o = db.obras.find((x) => x.id === sub);
  if (!o) { location.replace('#/cobros'); return; }
  return ficha(app, o, ctx);
}

function desdeCotizacion(q, c) {
  const k = q.clienteId ? c.clientes.find((x) => x.id === q.clienteId) : null;
  return {
    nombre: [q.tipoTrabajo, q.cliente?.direccion].filter(Boolean).join(' · ') || `Cotización N° ${q.numero}`,
    cotizacionId: q.id, clienteId: k?.id || q.clienteId || '', cliente: k?.nombre || q.cliente?.nombre || '',
    telefono: k?.telefono || q.cliente?.telefono || '', monto: totales(q, c.perfil).total,
  };
}

const barra = (pct) => `<div class="cob-bar" title="${pct}% pagado"><i style="width:${pct}%"></i></div>`;
const badge = (est) => `<span class="est cob-${est}">${ESTADOS_COBRO[est]}</span>`;

// ---------- Lista de obras ----------
let filtro = 'saldo';
function lista(app, ctx) {
  ctx.setTitle('Cobros');
  const c = cot();
  const g = resumenGeneral(db.obras);
  const libres = c.cotizaciones.filter((q) => q.estado === 'aceptada' && !db.obras.some((o) => o.cotizacionId === q.id));
  const host = document.createElement('div');
  app.replaceChildren(host);
  const pintar = () => {
    const obras = [...db.obras].map((o) => ({ o, r: resumenObra(o) }))
      .filter(({ o, r }) => (filtro === 'todas' ? true : filtro === 'cerradas' ? o.estado === 'cerrada' : o.estado !== 'cerrada' && (r.teDeben > 0 || !r.acordado)))
      .sort((a, b) => b.r.vencido - a.r.vencido || b.r.teDeben - a.r.teDeben || String(b.o.inicio).localeCompare(String(a.o.inicio)));
    host.querySelector('#coblista').innerHTML = obras.length ? obras.map(({ o, r }) => `<a class="result cot" href="#/cobros/${o.id}">
      <div class="cot-h"><b>${esc(o.nombre || 'Obra sin nombre')}</b>${r.vencido ? badge('vencido') : `<span class="est">${ESTADOS_OBRA[o.estado] || ''}</span>`}</div>
      <div>${esc(o.cliente || 'Sin cliente')}</div>
      ${barra(r.avance)}
      <div class="cot-f"><small>Pagado ${pesos(r.pagado)}${r.acordado ? ` de ${pesos(r.acordado)}` : ''}</small><b>${r.teDeben ? `Te deben ${pesos(r.teDeben)}` : '✓ Al día'}</b></div></a>`).join('')
      : `<p class="placeholder">${db.obras.length ? 'No hay obras en esta lista.' : 'Aún no tienes obras. Crea una desde una cotización aceptada o desde cero.'}</p>`;
    host.querySelectorAll('[data-f]').forEach((b) => b.classList.toggle('on', b.dataset.f === filtro));
  };
  host.innerHTML = `
    <section class="result cob-res">
      <small>Te deben en total</small>
      <div class="big">${pesos(g.teDeben)}</div>
      <div class="cob-g">
        <div><small>Vencido</small><b class="${g.vencido ? 'warn' : ''}">${pesos(g.vencido)}</b></div>
        <div><small>Por facturar</small><b>${pesos(g.porFacturar)}</b></div>
        <div><small>Cobrado este mes</small><b>${pesos(g.cobradoMes)}</b></div>
      </div>
    </section>
    <div class="actions"><a class="btn" href="#/cobros/nueva">+ Nueva obra</a></div>
    ${libres.length ? `<div class="plant"><select id="desdecot"><option value="">Crear obra desde una cotización aceptada…</option>${libres.map((q) => `<option value="${q.id}">N° ${esc(q.numero)} · ${esc(q.cliente?.nombre || 'Sin cliente')} · ${pesos(totales(q, c.perfil).total)}</option>`).join('')}</select></div>` : ''}
    <div class="filtros"><button type="button" data-f="saldo">Por cobrar</button><button type="button" data-f="todas">Todas</button><button type="button" data-f="cerradas">Cerradas</button></div>
    <section id="coblista"></section>
    <p class="disclaimer">Los cobros se guardan solo en este equipo. Inclúyelos en tu <a href="#/respaldo">respaldo</a>. Esto es un control personal: no emite documentos tributarios.</p>`;
  host.addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { filtro = b.dataset.f; pintar(); } });
  const s = host.querySelector('#desdecot');
  if (s) s.onchange = () => { if (s.value) location.hash = `#/cobros/nueva?cot=${s.value}`; };
  pintar();
}

// ---------- Ficha de la obra ----------
function ficha(app, o, ctx) {
  ctx.setTitle(o.nombre || 'Obra');
  o.cobros ??= [];
  const c = cot();
  const host = document.createElement('div');
  app.replaceChildren(host);
  const q = () => c.cotizaciones.find((x) => x.id === o.cotizacionId);
  const k = () => c.clientes.find((x) => x.id === o.clienteId);
  const f = (key, l, extra = '', val = o[key]) => `<label class="field"><span>${l}</span><input data-o="${key}" value="${esc(val)}" ${extra}></label>`;
  const resumenHTML = () => {
    const r = resumenObra(o);
    return `<div class="big">${r.teDeben ? `Te deben ${pesos(r.teDeben)}` : '✓ Al día'}</div>
      ${barra(r.avance)}
      <div class="cob-g">
        <div><small>Acordado</small><b>${pesos(r.acordado)}</b></div>
        <div><small>Cobrado (emitido)</small><b>${pesos(r.facturado)}</b></div>
        <div><small>Pagado</small><b>${pesos(r.pagado)}</b></div>
        <div><small>Pendiente de pago</small><b>${pesos(r.porCobrar)}</b></div>
        <div><small>Vencido</small><b class="${r.vencido ? 'warn' : ''}">${pesos(r.vencido)}</b></div>
        <div><small>Falta por cobrar</small><b>${pesos(r.porFacturar)}</b></div>
      </div>
      ${r.facturado > r.acordado && r.acordado ? '<p class="warn-s">Lo cobrado supera el monto acordado. Revisa los montos o actualiza lo acordado si hubo adicionales.</p>' : ''}`;
  };
  const cobroHTML = (x, i) => {
    const est = estadoCobro(x); const dv = diasVencido(x);
    return `<div class="item cob-item" data-i="${i}">
      <div class="cot-h"><b>${TIPOS_DOC[x.tipo] || 'Cobro'}${x.numero ? ` N° ${esc(x.numero)}` : ''}</b><span data-badge>${badge(est)}</span></div>
      <div class="g2">
        <label><span>Tipo</span><select data-c="tipo">${Object.entries(TIPOS_DOC).map(([v, l]) => `<option value="${v}" ${x.tipo === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label><span>N° documento</span><input data-c="numero" value="${esc(x.numero)}" inputmode="numeric"></label>
        <label><span>Emitido</span><input type="date" data-c="fecha" value="${esc(x.fecha)}"></label>
        <label><span>Vence</span><input type="date" data-c="vence" value="${esc(x.vence)}"></label>
        <label><span>Monto $</span><input data-c="monto" inputmode="numeric" value="${miles(x.monto)}"></label>
        <label><span>Pagado $</span><input data-c="pagado" inputmode="numeric" value="${miles(x.pagado || '')}"></label>
      </div>
      <label class="field"><span>Detalle (opcional)</span><input data-c="glosa" value="${esc(x.glosa)}" placeholder="Ej: anticipo 50%, estado de pago 2"></label>
      <small class="min" data-saldo>${saldoCobro(x) ? `Saldo ${pesos(saldoCobro(x))}${dv ? ` · vencido hace ${dv} día${dv === 1 ? '' : 's'}` : ''}` : (x.fechaPago ? `Pagado el ${fechaLarga(x.fechaPago)}` : '')}</small>
      <div class="actions">
        ${saldoCobro(x) ? `<button type="button" data-a="pagar">✓ Marcar pagado</button><button type="button" class="ghost" data-a="wsp">💬 Recordar cobro</button>` : ''}
        <button type="button" class="ghost danger" data-a="del">Quitar</button>
      </div></div>`;
  };
  const render = () => {
    const kk = k(); const qq = q();
    host.innerHTML = `<form class="calc wiz" autocomplete="off">
      ${f('nombre', 'Nombre de la obra o proyecto', 'placeholder="Ej: Casa Pérez, ampliación tablero"')}
      <label class="field"><span>Cliente</span><select data-o="clienteId"><option value="">${c.clientes.length ? 'Elegir de mis clientes…' : 'Sin clientes guardados'}</option>${[...c.clientes].sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es')).map((x) => `<option value="${x.id}" ${o.clienteId === x.id ? 'selected' : ''}>${esc(x.nombre || 'Sin nombre')}</option>`).join('')}</select></label>
      ${kk ? '' : f('cliente', 'Nombre del cliente (si no está en tu lista)')}
      <label class="field"><span>Cotización</span><select data-o="cotizacionId"><option value="">Sin cotización</option>${[...c.cotizaciones].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha))).map((x) => `<option value="${x.id}" ${o.cotizacionId === x.id ? 'selected' : ''}>N° ${esc(x.numero)} · ${esc(x.cliente?.nombre || 'Sin cliente')} · ${pesos(totales(x, c.perfil).total)}</option>`).join('')}</select></label>
      <div class="g2">
        <label><span>Monto acordado $</span><input data-o="monto" inputmode="numeric" value="${miles(o.monto)}"></label>
        <label><span>Estado</span><select data-o="estado">${Object.entries(ESTADOS_OBRA).map(([v, l]) => `<option value="${v}" ${o.estado === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      ${qq && Number(o.monto) !== totales(qq, c.perfil).total ? `<small class="min">La cotización N° ${esc(qq.numero)} suma ${pesos(totales(qq, c.perfil).total)}. <button type="button" class="linkbtn" data-a="usarcot">Usar ese monto</button></small>` : ''}
      <label class="field"><span>Notas</span><textarea data-o="notas" rows="2" placeholder="Forma de pago acordada, adicionales, datos de transferencia…">${esc(o.notas)}</textarea></label>
    </form>
    <div class="actions">${qq ? `<a class="btn ghost" href="#/cotizaciones/${qq.id}">🧾 Ver cotización N° ${esc(qq.numero)}</a>` : ''}${kk ? `<a class="btn ghost" href="#/clientes/${kk.id}">👥 Ficha del cliente</a>` : ''}</div>
    <section class="result cob-res" id="cobres">${resumenHTML()}</section>
    <h3>Facturas, boletas y pagos</h3>
    <section id="cobitems">${o.cobros.length ? o.cobros.map(cobroHTML).join('') : '<p class="placeholder">Agrega cada factura, boleta o anticipo que le cobres al cliente y marca cuando te paguen.</p>'}</section>
    <button type="button" class="add" data-a="add">+ Agregar factura, boleta o anticipo</button>
    <div class="actions"><button type="button" class="ghost danger" data-a="delobra">Eliminar obra</button></div>
    <p class="note">Se guarda automáticamente.</p>`;
  };
  const refrescar = (item) => {
    host.querySelector('#cobres').innerHTML = resumenHTML();
    if (!item) return;
    const x = o.cobros[item.dataset.i]; const dv = diasVencido(x);
    item.querySelector('[data-badge]').innerHTML = badge(estadoCobro(x));
    item.querySelector('[data-saldo]').textContent = saldoCobro(x) ? `Saldo ${pesos(saldoCobro(x))}${dv ? ` · vencido hace ${dv} día${dv === 1 ? '' : 's'}` : ''}` : '';
  };
  host.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.o && t.tagName !== 'SELECT') {
      o[t.dataset.o] = t.dataset.o === 'monto' ? numCLP(t.value) : t.value;
      if (t.dataset.o === 'nombre') ctx.setTitle(o.nombre || 'Obra');
      guardar(); refrescar(); return;
    }
    const item = t.closest('.cob-item');
    if (item && t.dataset.c && t.tagName !== 'SELECT') {
      const x = o.cobros[item.dataset.i];
      if (t.dataset.c === 'monto' || t.dataset.c === 'pagado') {
        x[t.dataset.c] = numCLP(t.value);
        if (t.dataset.c === 'pagado') x.fechaPago = x.pagado ? (x.fechaPago || hoyISO()) : '';
      } else x[t.dataset.c] = t.value;
      guardar(); refrescar(item);
    }
  });
  host.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.o === 'clienteId') { const x = c.clientes.find((y) => y.id === t.value); o.clienteId = t.value; if (x) { o.cliente = x.nombre || ''; o.telefono = x.telefono || ''; } guardar(); render(); }
    else if (t.dataset.o === 'cotizacionId') {
      const x = c.cotizaciones.find((y) => y.id === t.value); o.cotizacionId = t.value;
      if (x) { const d = desdeCotizacion(x, c); if (!o.monto) o.monto = d.monto; if (!o.clienteId && d.clienteId) { o.clienteId = d.clienteId; o.cliente = d.cliente; } if (!o.nombre) o.nombre = d.nombre; }
      guardar(); render();
    } else if (t.dataset.o === 'estado') { o.estado = t.value; guardar(); }
    else if (t.dataset.c === 'tipo') { o.cobros[t.closest('.cob-item').dataset.i].tipo = t.value; guardar(); render(); }
    else if (t.dataset.c === 'monto' || t.dataset.c === 'pagado') t.value = miles(o.cobros[t.closest('.cob-item').dataset.i][t.dataset.c]);
    else if (t.dataset.o === 'monto') t.value = miles(o.monto);
  });
  let confirmar = false;
  host.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const item = b.closest('.cob-item'); const x = item && o.cobros[item.dataset.i];
    const a = b.dataset.a;
    if (a === 'add') { o.cobros.push(nuevoCobro({ tipo: c.perfil.modalidad === 'honorarios' ? 'boleta' : 'factura', monto: resumenObra(o).porFacturar || '' })); guardar(); render(); host.querySelector('.cob-item:last-of-type input[data-c="numero"]')?.focus(); }
    if (a === 'usarcot') { o.monto = totales(q(), c.perfil).total; guardar(); render(); }
    if (a === 'pagar') { x.pagado = Number(x.monto) || 0; x.fechaPago = hoyISO(); guardar(); render(); }
    if (a === 'del') { o.cobros.splice(Number(item.dataset.i), 1); guardar(); render(); }
    if (a === 'wsp') {
      const tel = telWsp(k()?.telefono || o.telefono);
      abrirExterno(`https://wa.me/${tel}?text=${encodeURIComponent(textoRecordatorio({ ...o, cliente: (k()?.nombre || o.cliente || '').split(' ')[0] }, x, c.perfil, pesos, fechaLarga))}`);
    }
    if (a === 'delobra') {
      if (!confirmar) { confirmar = true; b.textContent = 'Toca de nuevo para eliminar'; setTimeout(() => { confirmar = false; if (b.isConnected) b.textContent = 'Eliminar obra'; }, 4000); return; }
      db.obras = db.obras.filter((y) => y.id !== o.id); guardar(); location.hash = '#/cobros';
    }
  });
  render();
}
