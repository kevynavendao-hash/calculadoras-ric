// Interfaz de la sección "Cotizaciones": historial, editor, mis datos y lista de precios.
import {
  GRUPOS, UNIDADES, TIPOS_TRABAJO, ESTADOS, MODALIDADES, PLANTILLAS, CONDICIONES_DEFECTO, RETENCION_DEFECTO,
  totales, pesos, validarRut, formatearRut, nuevaCotizacion, nuevoId, materialesDesdeInstalacion, aplicarPrecios,
} from './cotizacion.js';
import { calcularInstalacion } from './instalacion.js';
import { paramsDesdeEstado } from './asistente.js';
import { generarPDF, nombreArchivo, fechaLarga, sumarDias } from './pdf-cotizacion.js';

const KEY = 'ric-cotiz-v1';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const numCLP = (v) => {
  const s = String(v ?? '').replace(/[$\s.]/g, '').replace(',', '.');
  if (s === '') return '';
  const n = Number(s);
  return Number.isFinite(n) ? n : '';
};
const numDec = (v) => { const s = String(v ?? '').trim().replace(',', '.'); if (s === '') return ''; const n = Number(s); return Number.isFinite(n) ? n : ''; };
const miles = (n) => (n === '' || n == null ? '' : Number(n).toLocaleString('es-CL'));

function cargar() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}
let db = cargar();
db.perfil ??= { siguiente: 1, validez: 15, modalidad: 'factura', retencion: RETENCION_DEFECTO, condiciones: CONDICIONES_DEFECTO };
db.cotizaciones ??= [];
db.precios ??= [];
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch { alert('No hay espacio para guardar. Prueba con un logo más liviano.'); } };

export function rutaCotizaciones(app, sub, ctx) {
  db = cargar();
  db.perfil ??= { siguiente: 1, validez: 15, modalidad: 'factura', retencion: RETENCION_DEFECTO, condiciones: CONDICIONES_DEFECTO };
  db.cotizaciones ??= []; db.precios ??= [];
  if (!sub) return lista(app, ctx);
  if (sub === 'perfil') return perfil(app, ctx);
  if (sub === 'precios') return precios(app, ctx);
  const c = db.cotizaciones.find((x) => x.id === sub);
  if (!c) { location.hash = '#/cotizaciones'; return; }
  return editor(app, c, ctx);
}

// ---------- Historial ----------
function lista(app, ctx) {
  ctx.setTitle('Cotizaciones');
  const p = db.perfil;
  const sinPerfil = !p.nombre && !p.empresa;
  const cs = [...db.cotizaciones].sort((a, b) => (b.fecha + b.numero).localeCompare(a.fecha + a.numero));
  app.innerHTML = `
    ${sinPerfil ? '<p class="example">Primero completa <b>Mis datos</b> (nombre, RUT, licencia SEC, contacto y logo). Aparecerán en todas tus cotizaciones.</p>' : ''}
    <div class="actions"><button type="button" id="nueva">+ Nueva cotización</button></div>
    <div class="actions"><a class="btn ghost" href="#/cotizaciones/perfil">Mis datos</a><a class="btn ghost" href="#/cotizaciones/precios">Mi lista de precios (${db.precios.length})</a></div>
    <section class="cotiz-lista">
      ${cs.length ? cs.map((c) => {
        const tot = totales(c, p);
        return `<a class="result cot" href="#/cotizaciones/${c.id}">
          <div class="cot-h"><b>N° ${esc(c.numero)}</b><span class="est est-${c.estado}">${ESTADOS[c.estado] || c.estado}</span></div>
          <div>${esc(c.cliente?.nombre || 'Sin cliente')} · ${esc(c.tipoTrabajo)}</div>
          <div class="cot-f"><small>${fechaLarga(c.fecha)}</small><b>${pesos(tot.total)}</b></div></a>`;
      }).join('') : '<p class="placeholder">Aún no tienes cotizaciones.</p>'}
    </section>
    <p class="disclaimer">Las cotizaciones se guardan solo en este teléfono. Para respaldarlas, genera el PDF y guárdalo o envíalo.</p>`;
  app.querySelector('#nueva').onclick = () => {
    const c = nuevaCotizacion(db.perfil, db.perfil.siguiente || 1);
    db.perfil.siguiente = (db.perfil.siguiente || 1) + 1;
    db.cotizaciones.push(c); guardar();
    location.hash = `#/cotizaciones/${c.id}`;
  };
}

// ---------- Mis datos ----------
function perfil(app, ctx) {
  ctx.setTitle('Mis datos');
  const p = db.perfil;
  const campo = (k, l, extra = '') => `<label class="field"><span>${l}</span><input data-k="${k}" value="${esc(p[k])}" ${extra}></label>`;
  app.innerHTML = `<form class="calc wiz" autocomplete="off">
    <h3>Instalador o empresa</h3>
    ${campo('empresa', 'Nombre de fantasía o razón social (opcional)')}
    ${campo('nombre', 'Nombre del instalador')}
    ${campo('rut', 'RUT', 'inputmode="text" placeholder="12.345.678-9"')}<small id="rutmsg" class="min"></small>
    ${campo('licencia', 'Licencia SEC (clase y número)', 'placeholder="Clase D N° 12345"')}
    ${campo('telefono', 'Teléfono', 'inputmode="tel" placeholder="+56 9 1234 5678"')}
    ${campo('email', 'Correo', 'inputmode="email"')}
    ${campo('direccion', 'Dirección')}
    ${campo('comuna', 'Comuna y ciudad')}
    <label class="field"><span>Logo (opcional)</span><input type="file" id="logo" accept="image/*"></label>
    <div id="logoprev">${p.logo ? `<img src="${p.logo}" alt="Logo" class="logo-prev"><button type="button" id="quitarlogo" class="del">Quitar logo</button>` : ''}</div>
    <h3>Valores por defecto</h3>
    <label class="field"><span>Validez de la cotización (días)</span><input data-k="validez" inputmode="numeric" value="${esc(p.validez)}"></label>
    <label class="field"><span>Modalidad de cobro</span><select data-k="modalidad">${Object.entries(MODALIDADES).map(([k, l]) => `<option value="${k}" ${p.modalidad === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="field"><span>Retención boleta de honorarios (%)</span><input data-k="retencion" inputmode="decimal" value="${esc(String(p.retencion ?? RETENCION_DEFECTO).replace('.', ','))}"><small>15,25% para boletas emitidas en 2026. Revisa la tasa vigente en el SII.</small></label>
    <label class="field"><span>Próximo número de cotización</span><input data-k="siguiente" inputmode="numeric" value="${esc(p.siguiente)}"></label>
    <label class="field"><span>Condiciones (una por línea)</span><textarea data-k="condiciones" rows="8">${esc(p.condiciones)}</textarea></label>
    <p class="note">Se guarda automáticamente.</p>
  </form>`;
  const rutmsg = app.querySelector('#rutmsg');
  const chkRut = () => { rutmsg.textContent = p.rut ? (validarRut(p.rut) ? `✓ RUT válido: ${formatearRut(p.rut)}` : '✗ RUT no válido, revisa el dígito verificador') : ''; };
  chkRut();
  app.querySelector('form').addEventListener('input', (e) => {
    const k = e.target.dataset.k; if (!k) return;
    let v = e.target.value;
    if (k === 'validez' || k === 'siguiente') v = Number(v) || '';
    if (k === 'retencion') v = numDec(v);
    p[k] = v; guardar(); if (k === 'rut') chkRut();
  });
  app.querySelector('#logo').onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    p.logo = await reducirImagen(f, 400); guardar(); perfil(app, ctx);
  };
  const q = app.querySelector('#quitarlogo'); if (q) q.onclick = () => { delete p.logo; guardar(); perfil(app, ctx); };
}

function reducirImagen(file, max) {
  return new Promise((ok, err) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const cv = document.createElement('canvas');
      cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k);
      const g = cv.getContext('2d');
      const png = /png|svg/.test(file.type);
      if (!png) { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); }
      g.drawImage(img, 0, 0, cv.width, cv.height);
      ok(png ? cv.toDataURL('image/png') : cv.toDataURL('image/jpeg', 0.85));
      URL.revokeObjectURL(img.src);
    };
    img.onerror = err;
    img.src = URL.createObjectURL(file);
  });
}

// ---------- Lista de precios ----------
function precios(app, ctx) {
  ctx.setTitle('Mi lista de precios');
  const filas = db.precios.map((x, i) => `<div class="rec" data-i="${i}">
      <div class="rec-h"><input data-k="desc" value="${esc(x.desc)}" placeholder="Descripción"><button type="button" class="del" data-del>✕</button></div>
      <div class="g3">
        <label><span>Tipo</span><select data-k="grupo">${Object.entries(GRUPOS).map(([k, l]) => `<option value="${k}" ${x.grupo === k ? 'selected' : ''}>${l.split(' (')[0]}</option>`).join('')}</select></label>
        <label><span>Unidad</span><select data-k="unidad">${UNIDADES.map((u) => `<option ${x.unidad === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
        <label><span>Precio neto $</span><input data-k="precio" inputmode="numeric" value="${miles(x.precio)}"></label>
      </div></div>`).join('');
  app.innerHTML = `<form class="calc" autocomplete="off">
      <p class="note">Guarda aquí tus precios de materiales y mano de obra. Al escribir un ítem en una cotización, la app te los sugiere y completa el precio.</p>
      ${filas || '<p class="placeholder">Tu lista está vacía. También puedes guardar los precios desde una cotización.</p>'}
      <button type="button" class="add" id="addp">+ Agregar precio</button>
    </form>`;
  const form = app.querySelector('form');
  form.addEventListener('input', (e) => {
    const r = e.target.closest('[data-i]'); if (!r || !e.target.dataset.k) return;
    const k = e.target.dataset.k;
    db.precios[r.dataset.i][k] = k === 'precio' ? numCLP(e.target.value) : e.target.value; guardar();
  });
  form.addEventListener('click', (e) => {
    if (e.target.matches('[data-del]')) { db.precios.splice(e.target.closest('[data-i]').dataset.i, 1); guardar(); precios(app, ctx); }
  });
  app.querySelector('#addp').onclick = () => { db.precios.push({ desc: '', unidad: 'un', precio: '', grupo: 'mat' }); guardar(); precios(app, ctx); };
}

// ---------- Editor ----------
function editor(app, c, ctx) {
  ctx.setTitle(`Cotización N° ${c.numero}`);
  const p = db.perfil;
  c.cliente ??= {};
  const itemHTML = (i, idx) => `<div class="item" data-i="${idx}">
      <div class="rec-h"><textarea data-k="desc" rows="${Math.min(4, Math.max(1, Math.ceil(String(i.desc || '').length / 34)))}" placeholder="Descripción del ítem">${esc(i.desc)}</textarea><button type="button" class="del" data-del="item" aria-label="Quitar">✕</button></div>
      <div class="sugs"></div>
      <div class="g4">
        <label><span>Unid.</span><select data-k="unidad">${UNIDADES.map((u) => `<option ${i.unidad === u ? 'selected' : ''}>${u}</option>`).join('')}</select></label>
        <label><span>Cant.</span><input data-k="cant" inputmode="decimal" value="${esc(String(i.cant ?? '').replace('.', ','))}"></label>
        <label><span>Precio unit. $</span><input data-k="precio" inputmode="numeric" value="${miles(i.precio)}"></label>
        <label><span>Total</span><output class="it-tot">${pesos((Number(i.cant) || 0) * (Number(i.precio) || 0))}</output></label>
      </div></div>`;
  const grupoHTML = (g) => {
    const its = c.items.map((i, idx) => [i, idx]).filter(([i]) => (i.grupo || 'mat') === g);
    return `<h3>${GRUPOS[g]}</h3>${its.map(([i, idx]) => itemHTML(i, idx)).join('')}
      <button type="button" class="add" data-add="${g}">+ Agregar ${g === 'mat' ? 'material' : g === 'mo' ? 'mano de obra' : 'ítem'}</button>`;
  };
  const cl = c.cliente;
  const cIn = (k, l, extra = '') => `<label class="field"><span>${l}</span><input data-c="${k}" value="${esc(cl[k])}" ${extra}></label>`;

  const render = () => {
    app.innerHTML = `<form class="calc wiz" autocomplete="off">
      <div class="g2">
        <label class="field"><span>N° cotización</span><input data-q="numero" value="${esc(c.numero)}"></label>
        <label class="field"><span>Estado</span><select data-q="estado">${Object.entries(ESTADOS).map(([k, l]) => `<option value="${k}" ${c.estado === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="field"><span>Fecha</span><input type="date" data-q="fecha" value="${esc(c.fecha)}"></label>
        <label class="field"><span>Validez (días)</span><input data-q="validez" inputmode="numeric" value="${esc(c.validez)}"></label>
      </div>
      <h3>Cliente</h3>
      ${cIn('nombre', 'Nombre o razón social')}
      ${cIn('rut', 'RUT', 'placeholder="12.345.678-9"')}<small id="rutc" class="min"></small>
      ${cIn('direccion', 'Dirección de la obra')}
      ${cIn('comuna', 'Comuna')}
      <div class="g2">${cIn('telefono', 'Teléfono', 'inputmode="tel"')}${cIn('email', 'Correo', 'inputmode="email"')}</div>
      <h3>Trabajo</h3>
      <label class="field"><span>Tipo de trabajo</span><select data-q="tipoTrabajo">${TIPOS_TRABAJO.map((t) => `<option ${c.tipoTrabajo === t ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
      <label class="field"><span>Descripción del trabajo</span><textarea data-q="descripcion" rows="4" placeholder="Qué se hará, dónde y con qué alcance">${esc(c.descripcion)}</textarea></label>
      <div class="plant">
        <select id="plant"><option value="">Agregar desde plantilla…</option>${Object.entries(PLANTILLAS).map(([k, x]) => `<option value="${k}">${x.nombre}</option>`).join('')}</select>
        <button type="button" id="addplant">Agregar</button>
      </div>
      <button type="button" class="add" id="importar">⬇ Importar materiales de "Nueva instalación"</button>
      ${Object.keys(GRUPOS).map(grupoHTML).join('')}
      <h3>Totales</h3>
      <div class="g2">
        <label class="field"><span>Modalidad</span><select data-q="modalidad">${Object.entries(MODALIDADES).map(([k, l]) => `<option value="${k}" ${c.modalidad === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="field"><span>Descuento (%)</span><input data-q="descuento" inputmode="decimal" value="${esc(String(c.descuento || '').replace('.', ','))}"></label>
      </div>
      <div id="tot" class="result"></div>
      <h3>Condiciones</h3>
      <label class="field"><span>Una por línea</span><textarea data-q="condiciones" rows="7">${esc(c.condiciones)}</textarea></label>
    </form>
    <div class="actions sticky">
      <button type="button" id="pdf">📄 Generar PDF</button>
      <button type="button" id="share" class="ghost">Compartir</button>
      <button type="button" id="wsp" class="ghost">WhatsApp</button>
    </div>
    <div class="actions">
      <button type="button" id="guardarprecios" class="ghost">Guardar precios en mi lista</button>
      <button type="button" id="dup" class="ghost">Duplicar</button>
      <button type="button" id="del" class="ghost danger">Eliminar</button>
    </div>
    <p id="msg" class="note"></p>`;
    pintarTotales(); chkRut(); bind();
  };

  const pintarTotales = () => {
    const t = totales(c, p);
    const fila = (a, b, cls = '') => `<tr class="${cls}"><td>${a}</td><td>${b}</td></tr>`;
    let h = Object.entries(GRUPOS).map(([g, n]) => (t.sub[g] ? fila(n.split(' (')[0], pesos(t.sub[g])) : '')).join('');
    h += fila('Subtotal', pesos(t.subtotal));
    if (t.descuento) h += fila(`Descuento ${String(t.pctDesc).replace('.', ',')}%`, `- ${pesos(t.descuento)}`);
    if (t.modalidad === 'factura') h += fila('Neto', pesos(t.neto)) + fila('IVA 19%', pesos(t.iva));
    if (t.modalidad === 'honorarios') h += fila('Total bruto', pesos(t.bruto)) + fila(`Retención ${String(t.pctRet).replace('.', ',')}%`, `- ${pesos(t.retencion)}`) + fila('Líquido a recibir', pesos(t.liquido));
    const sinPrecio = c.items.filter((i) => i.desc && (i.precio === '' || i.precio == null)).length;
    document.getElementById('tot').innerHTML = `<table class="kv">${h}</table><div class="big">Total ${pesos(t.total)}</div>
      ${sinPrecio ? `<p class="warn">${sinPrecio} ítem${sinPrecio > 1 ? 's' : ''} sin precio.</p>` : ''}`;
  };
  const chkRut = () => {
    const el = document.getElementById('rutc');
    if (el) el.textContent = cl.rut ? (validarRut(cl.rut) ? '✓ RUT válido' : '✗ RUT no válido') : '';
  };
  const msg = (s) => { const m = document.getElementById('msg'); if (m) m.textContent = s; };
  const keep = (fn) => { const y = window.scrollY; fn(); window.scrollTo(0, y); };

  function bind() {
    const form = app.querySelector('form');
    form.addEventListener('input', (e) => {
      const el = e.target;
      if (el.dataset.c) { cl[el.dataset.c] = el.value; if (el.dataset.c === 'rut') chkRut(); }
      else if (el.dataset.q) {
        const k = el.dataset.q;
        c[k] = k === 'validez' ? (Number(el.value) || '') : k === 'descuento' ? numDec(el.value) : el.value;
        if (k === 'numero') ctx.setTitle(`Cotización N° ${c.numero}`);
        if (k === 'descuento' || k === 'modalidad') pintarTotales();
      } else {
        const row = el.closest('[data-i]'); if (!row || !el.dataset.k) return;
        const it = c.items[row.dataset.i]; const k = el.dataset.k;
        it[k] = k === 'precio' ? numCLP(el.value) : k === 'cant' ? numDec(el.value) : el.value;
        if (k === 'desc') {
          el.rows = Math.min(4, Math.max(1, Math.ceil(el.value.length / 34)));
          const q = el.value.trim().toLowerCase();
          const ms = q.length < 2 ? [] : db.precios.filter((x) => x.desc && x.desc.toLowerCase().includes(q) && x.desc.toLowerCase() !== q).slice(0, 4);
          row.querySelector('.sugs').innerHTML = ms.map((x) => `<button type="button" class="chip" data-sug="${db.precios.indexOf(x)}">${esc(x.desc)} · ${pesos(x.precio)}/${esc(x.unidad)}</button>`).join('');
        }
        row.querySelector('.it-tot').textContent = pesos((Number(it.cant) || 0) * (Number(it.precio) || 0));
        pintarTotales();
      }
      guardar();
    });
    form.addEventListener('change', (e) => {
      const el = e.target;
      if (el.tagName === 'SELECT' && el.dataset.q) { c[el.dataset.q] = el.value; guardar(); pintarTotales(); return; }
      if (el.dataset.k === 'unidad') { c.items[el.closest('[data-i]').dataset.i].unidad = el.value; guardar(); return; }
      if (el.dataset.k === 'precio') { el.value = miles(numCLP(el.value)); return; }
      if (el.dataset.k === 'desc') {
        const it = c.items[el.closest('[data-i]').dataset.i];
        const m = db.precios.find((x) => x.desc.trim().toLowerCase() === el.value.trim().toLowerCase());
        if (m) { if (it.precio === '' || it.precio == null) it.precio = m.precio; it.unidad = m.unidad || it.unidad; if (it.cant === '' || it.cant == null) it.cant = 1; guardar(); keep(render); }
      }
      if (el.dataset.c === 'rut' && validarRut(el.value)) { cl.rut = formatearRut(el.value); el.value = cl.rut; guardar(); }
    });
    form.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.sug) {
        const x = db.precios[b.dataset.sug]; const it = c.items[b.closest('[data-i]').dataset.i];
        Object.assign(it, { desc: x.desc, unidad: x.unidad || it.unidad, precio: x.precio, grupo: it.grupo });
        if (it.cant === '' || it.cant == null) it.cant = 1;
        guardar(); keep(render); return;
      }
      if (b.dataset.add) { c.items.push({ grupo: b.dataset.add, desc: '', unidad: b.dataset.add === 'mat' ? 'un' : 'gl', cant: 1, precio: '' }); guardar(); keep(render); }
      if (b.dataset.del === 'item') { c.items.splice(b.closest('[data-i]').dataset.i, 1); guardar(); keep(render); }
    });
    app.querySelector('#addplant').onclick = () => {
      const k = app.querySelector('#plant').value; if (!k) return;
      const pl = PLANTILLAS[k];
      c.items.push(...aplicarPrecios(structuredClone(pl.items), db.precios));
      if (!c.descripcion) c.descripcion = pl.descripcion;
      guardar(); keep(render); msg(`Se agregaron ${pl.items.length} ítems de "${pl.nombre}". Completa los precios.`);
    };
    app.querySelector('#importar').onclick = () => {
      const est = ctx.state.instalacion;
      if (!est || !(est.recintos || []).length) { msg('Primero completa un proyecto en "Nueva instalación".'); return; }
      let r; const pr = paramsDesdeEstado(est);
      try { r = calcularInstalacion(pr); } catch { msg('No se pudo calcular el proyecto de "Nueva instalación". Revísalo.'); return; }
      const { items, descripcion } = materialesDesdeInstalacion(r, pr);
      c.items.push(...aplicarPrecios(items, db.precios));
      if (!c.descripcion) c.descripcion = descripcion;
      c.tipoTrabajo = 'Instalación eléctrica nueva';
      guardar(); keep(render); msg(`Se importaron ${items.length} ítems con cantidades estimadas. Revísalas y completa los precios.`);
    };
    app.querySelector('#pdf').onclick = () => accionPDF('descargar');
    app.querySelector('#share').onclick = () => accionPDF('compartir');
    app.querySelector('#wsp').onclick = () => {
      const t = totales(c, p);
      const txt = [`*Cotización N° ${c.numero}*${p.empresa || p.nombre ? ` · ${p.empresa || p.nombre}` : ''}`,
        cl.nombre ? `Cliente: ${cl.nombre}` : null, `Trabajo: ${c.tipoTrabajo}`, c.descripcion || null,
        `*Total: ${pesos(t.total)}*${t.modalidad === 'factura' ? ' (IVA incluido)' : ''}`,
        `Válida hasta el ${fechaLarga(sumarDias(c.fecha, c.validez))}.`, 'Te envío el detalle en PDF.'].filter(Boolean).join('\n');
      let tel = String(cl.telefono || '').replace(/\D/g, '');
      if (tel.length === 9 && tel.startsWith('9')) tel = '56' + tel;
      window.open(`https://wa.me/${tel}?text=${encodeURIComponent(txt)}`, '_blank');
      if (c.estado === 'borrador') { c.estado = 'enviada'; guardar(); }
    };
    app.querySelector('#guardarprecios').onclick = () => {
      let n = 0;
      for (const i of c.items) {
        if (!i.desc || i.precio === '' || i.precio == null) continue;
        const m = db.precios.find((x) => x.desc.trim().toLowerCase() === i.desc.trim().toLowerCase());
        if (m) Object.assign(m, { precio: i.precio, unidad: i.unidad, grupo: i.grupo }); else db.precios.push({ desc: i.desc, unidad: i.unidad, precio: i.precio, grupo: i.grupo });
        n++;
      }
      guardar(); msg(`${n} precio${n === 1 ? '' : 's'} guardado${n === 1 ? '' : 's'} en tu lista.`);
    };
    app.querySelector('#dup').onclick = () => {
      const d = { ...structuredClone(c), id: nuevoId(), numero: String(db.perfil.siguiente || 1).padStart(4, '0'), fecha: new Date().toISOString().slice(0, 10), estado: 'borrador' };
      db.perfil.siguiente = (db.perfil.siguiente || 1) + 1;
      db.cotizaciones.push(d); guardar(); location.hash = `#/cotizaciones/${d.id}`;
    };
    app.querySelector('#del').onclick = () => {
      if (!confirm(`¿Eliminar la cotización N° ${c.numero}? No se puede deshacer.`)) return;
      db.cotizaciones = db.cotizaciones.filter((x) => x.id !== c.id); guardar(); location.hash = '#/cotizaciones';
    };
  }

  async function accionPDF(modo) {
    msg('Generando PDF…');
    let blob;
    try { blob = (await generarPDF(c, p)).output('blob'); } catch (err) { console.error(err); msg('No se pudo generar el PDF. Abre la app con internet una vez para descargar el generador.'); return; }
    const nombre = nombreArchivo(c);
    const file = new File([blob], nombre, { type: 'application/pdf' });
    if (modo === 'compartir' && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: `Cotización N° ${c.numero}` }); msg('Listo.'); if (c.estado === 'borrador') { c.estado = 'enviada'; guardar(); } return; } catch (e) { if (e.name === 'AbortError') { msg(''); return; } }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    msg(modo === 'compartir' ? 'Tu teléfono no permite compartir archivos desde aquí; se descargó el PDF.' : `PDF descargado: ${nombre}`);
  }

  render();
}
