// Pantallas del Informe Visual de Instalación y Verificación (IVIV) para el TE4 (RGR N°01/2024).
import { CONDICIONES, nuevoIVIV, seccionesVisibles, fotosDe, avanceIVIV, tieneGPS, textoCoord, leerCoord, leerExifGPS, fotosLejanas, nombreArchivoIVIV, urlMapa } from './iviv.js';
import { generarPDFIVIV } from './pdf-iviv.js';
import { fechaLarga } from './pdf-cotizacion.js';
import { esNativo, guardarArchivo, compartirArchivo, abrirExterno } from './nativo.js';

export const KEY_IVIV = 'ric-iviv-v1';
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const leer = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const MAX_POR_PUNTO = 4;

let db = { informes: [] };
const cargar = () => { db = leer(KEY_IVIV); db.informes ??= []; return db; };
const guardar = () => { try { localStorage.setItem(KEY_IVIV, JSON.stringify(db)); return true; } catch { alert('No hay espacio para guardar más fotos en este equipo. Descarga el PDF de los informes ya entregados y bórralos (después de respaldarlos).'); return false; } };
const cot = () => { const d = leer('ric-cotiz-v1'); d.clientes ??= []; d.perfil ??= {}; return d; };
const getP = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const setP = (o, p, v) => { const ks = p.split('.'); const last = ks.pop(); ks.reduce((a, k) => (a[k] ??= {}), o)[last] = v; };
const hoy = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export function rutaIVIV(app, sub, ctx, params = new URLSearchParams()) {
  cargar();
  if (!sub) return lista(app, ctx);
  if (sub === 'nuevo') {
    const c = cot();
    const inf = nuevoIVIV({ perfil: c.perfil, hoy: hoy() });
    const k = c.clientes.find((x) => x.id === params.get('cliente'));
    if (k) { inf.clienteId = k.id; inf.cliente = { nombre: k.nombre || '', rut: k.rut || '', direccion: k.direccion || '', comuna: k.comuna || '' }; }
    db.informes.push(inf); guardar();
    location.replace(`#/iviv/${inf.id}`); return;
  }
  const inf = db.informes.find((x) => x.id === sub);
  if (!inf) { location.replace('#/iviv'); return; }
  return editor(app, inf, ctx);
}

function lista(app, ctx) {
  ctx.setTitle('Informe visual IVIV (TE4)');
  const ins = [...db.informes].sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
  app.innerHTML = `
    <p class="intro">Desde la RGR N°01/2024, antes de comunicar la energización (TE4) debes armar el <b>Informe Visual de Instalación y Verificación</b>: fotos de los puntos principales de la instalación, cada una con su latitud y longitud (WGS84), en el orden que pide la SEC. Mientras la SEC no habilite su plataforma, se sube al e-Declarador en PDF como parte del TE4.</p>
    <a class="hero verif-hero" href="#/iviv/nuevo"><span class="ic">📸</span><span><b>+ Nuevo informe IVIV</b><small>Toma las fotos en terreno: la app guarda las coordenadas del GPS, las imprime sobre la foto y arma el PDF por secciones (I a X).</small></span></a>
    <h3>Mis informes IVIV</h3>
    <section>${ins.length ? ins.map((x) => {
      const a = avanceIVIV(x);
      const est = a.listos === a.total && !a.sinGPS ? '<span class="est est-aceptada">Completo</span>' : `<span class="est">${a.listos} de ${a.total}</span>`;
      return `<a class="result cot" href="#/iviv/${x.id}"><div class="cot-h"><b>📸 IVIV${x.folio ? ` · folio ${esc(x.folio)}` : ''}</b>${est}</div>
        <div>${esc(x.cliente?.nombre || 'Sin cliente')}${x.cliente?.direccion ? ` · ${esc(x.cliente.direccion)}` : ''}</div>
        <div class="cot-f"><small>${fechaLarga(x.fecha)} · ${a.fotos} foto${a.fotos === 1 ? '' : 's'}</small></div></a>`;
    }).join('') : '<p class="placeholder">Aún no tienes informes IVIV.</p>'}</section>
    <p class="disclaimer">Las fotos se guardan solo en este equipo y ocupan espacio: después de entregar el PDF, respalda y borra los informes antiguos. Contenido mínimo según la RGR N°01/2024, punto 7.3.5 y disposiciones transitorias. Revisa siempre la instrucción vigente.</p>`;
}

function editor(app, inf, ctx) {
  ctx.setTitle('Informe visual IVIV');
  const c = cot();
  const host = document.createElement('div');
  app.replaceChildren(host);
  let gpsPendiente = null; // ubicación pedida al tocar "Tomar foto"
  let destino = null; // punto al que va la foto

  const f = (p, l, extra = '') => `<label class="field"><span>${l}</span><input data-p="${p}" value="${esc(getP(inf, p))}" ${extra}></label>`;
  const g = (p, l, extra = '') => `<label><span>${l}</span><input data-p="${p}" value="${esc(getP(inf, p))}" ${extra}></label>`;
  const avanceHTML = () => {
    const a = avanceIVIV(inf); const lej = fotosLejanas(inf);
    return `<b>${a.listos} de ${a.total}</b> puntos listos · ${a.fotos} foto${a.fotos === 1 ? '' : 's'}${a.na ? ` · ${a.na} no aplica` : ''}
      ${a.sinGPS ? `<br><span class="bad-t">⚠ ${a.sinGPS} foto${a.sinGPS > 1 ? 's' : ''} sin coordenadas: la SEC exige latitud y longitud en cada imagen. Agrégalas a mano o vuelve a tomarlas con el GPS activo.</span>` : ''}
      ${lej.length ? `<br><span class="bad-t">⚠ ${lej.length} foto${lej.length > 1 ? 's quedaron' : ' quedó'} a más de 300 m del resto: revisa que sea${lej.length > 1 ? 'n' : ''} de esta obra.</span>` : ''}`;
  };
  const fotoHTML = (ft, id, i) => `<figure data-id="${id}" data-fi="${i}"><img src="${ft.src}" alt="">
      <input data-ft="texto" value="${esc(ft.texto)}" placeholder="Qué muestra (opcional)">
      <small class="${tieneGPS(ft) ? 'ok-t' : 'bad-t'}">${tieneGPS(ft) ? `📍 ${esc(textoCoord(ft))}${ft.prec ? ` ±${Math.round(ft.prec)} m` : ''}` : '📍 Sin coordenadas'}${ft.fuente === 'exif' ? ' · de la foto' : ft.fuente === 'gps' ? ' · GPS del teléfono' : ft.fuente === 'manual' ? ' · ingresadas a mano' : ''}</small>
      <details class="vf-gps"><summary>Corregir coordenadas</summary><div class="g2"><label><span>Latitud</span><input data-ft="lat" inputmode="decimal" value="${tieneGPS(ft) ? ft.lat : ''}" placeholder="-33.456789"></label><label><span>Longitud</span><input data-ft="lon" inputmode="decimal" value="${tieneGPS(ft) ? ft.lon : ''}" placeholder="-70.654321"></label></div>
        ${tieneGPS(ft) ? '<button type="button" class="linkbtn" data-a="mapa">Ver en el mapa ›</button>' : ''}</details>
      <button type="button" class="del" data-a="delfoto" aria-label="Quitar foto">✕</button></figure>`;
  const itemHTML = (it) => {
    const x = inf.items[it.id] || {}; const fs = x.fotos || [];
    const listo = fs.length || x.na;
    return `<div class="vf-item ${x.na ? 'vf-na' : listo ? 'vf-ok' : ''}" data-id="${it.id}">
      <div class="vf-t">${esc(it.texto)}</div>
      <div class="vf-fotos">${fs.map((ft, i) => fotoHTML(ft, it.id, i)).join('')}</div>
      ${x.na ? '' : `<div class="actions">${fs.length < MAX_POR_PUNTO ? `<label class="add vf-addfoto" data-cam="${it.id}">📷 Tomar foto<input type="file" accept="image/*" capture="environment" data-foto="${it.id}" hidden></label>
        <label class="add vf-addfoto" data-cam="${it.id}">🖼️ Desde galería<input type="file" accept="image/*" data-foto="${it.id}" hidden></label>` : `<small class="min">Máximo ${MAX_POR_PUNTO} fotos por punto.</small>`}</div>`}
      ${fs.length ? '' : `<button type="button" class="linkbtn" data-a="na">${x.na ? 'No aplica · tocar para volver a pedir la foto' : 'No aplica en esta instalación'}</button>`}
    </div>`;
  };

  const render = () => {
    const secs = seccionesVisibles(inf);
    host.innerHTML = `<form class="calc wiz vf iv" autocomplete="off" onsubmit="return false">
      <p class="note">Toma cada foto desde aquí: la app guarda la latitud y longitud (WGS84) del GPS de la foto o del teléfono y las imprime sobre la imagen con la fecha y hora. Activa la ubicación del teléfono y acepta el permiso la primera vez.</p>
      <div class="g2">${g('folio', 'Folio TE4 (si ya lo tienes)')}<label><span>Fecha</span><input type="date" data-p="fecha" value="${esc(inf.fecha)}"></label></div>
      <h3>Instalación</h3>
      ${c.clientes.length ? `<div class="plant"><select id="elegircl"><option value="">Elegir de mis clientes…</option>${[...c.clientes].sort((a, b) => String(a.nombre).localeCompare(String(b.nombre), 'es')).map((x) => `<option value="${x.id}" ${inf.clienteId === x.id ? 'selected' : ''}>${esc(x.nombre || 'Sin nombre')}</option>`).join('')}</select></div>` : ''}
      ${f('cliente.nombre', 'Propietario')}
      <div class="g2">${g('cliente.rut', 'RUT')}${g('numCliente', 'N° de cliente')}</div>
      ${f('cliente.direccion', 'Dirección')}
      <div class="g2">${g('cliente.comuna', 'Comuna')}${g('potencia', 'Capacidad instalada (kW)', 'inputmode="decimal"')}</div>
      ${f('inversor', 'Inversor (marca y modelo)')}
      <h3>¿Qué tiene esta instalación?</h3>
      <p class="min">Marca lo que corresponda: así aparecen solo las secciones y fotos que te piden.</p>
      ${Object.entries(CONDICIONES).map(([k, t]) => `<label class="chk"><input type="checkbox" data-cond="${k}" ${inf.cond[k] ? 'checked' : ''}> ${t}</label>`).join('')}
      <p class="vf-av" id="ivav">${avanceHTML()}</p>
      ${secs.map((s) => `<div class="vf-sec"><h3>${esc(s.titulo)}</h3>${s.items.map(itemHTML).join('')}</div>`).join('')}
      ${inf.cond.regularizacion ? `<h3>Regularización</h3>
        <label class="field"><span>Motivo de la regularización</span><textarea data-p="regularizacion.motivo" rows="2" placeholder="Ej: ajuste de protecciones, corrección del N° de cliente o de la dirección">${esc(inf.regularizacion.motivo)}</textarea></label>
        <label class="field"><span>Detalle de las modificaciones</span><textarea data-p="regularizacion.detalle" rows="3" placeholder="Qué se cambió en la instalación o en la declaración, y en qué pasos o datos del TE4">${esc(inf.regularizacion.detalle)}</textarea></label>
        <p class="min">Refleja también los cambios en una lámina del plano y en la memoria explicativa, cuando corresponda (RGR N°01, 6.6).</p>` : ''}
      <h3>Observaciones</h3>
      <textarea data-p="observaciones" rows="3" placeholder="Comentarios para el revisor de la SEC">${esc(inf.observaciones)}</textarea>
      <h3>Instalador</h3>
      ${f('instalador.nombre', 'Nombre')}
      <div class="g2">${g('instalador.rut', 'RUT')}${g('instalador.licencia', 'Licencia SEC', 'placeholder="Clase A o B si hay baterías"')}</div>
      ${inf.cond.bess ? '<p class="note">Los proyectos con baterías solo los puede declarar un instalador clase A o B (RGR N°01/2024, 6.2).</p>' : ''}
    </form>
    <div class="actions sticky"><button type="button" data-a="pdf">📄 Descargar PDF</button><button type="button" class="ghost" data-a="share">Compartir</button></div>
    <p id="ivmsg" class="note"></p>
    <div class="actions"><button type="button" class="ghost danger" data-a="del">Eliminar informe</button></div>`;
  };
  const msg = (s) => { const el = host.querySelector('#ivmsg'); if (el) el.textContent = s; };
  const keep = () => { const y = window.scrollY; render(); window.scrollTo(0, y); };
  const actAvance = () => { host.querySelector('#ivav').innerHTML = avanceHTML(); };

  host.addEventListener('input', (e) => {
    const t = e.target;
    if (t.dataset.p) { setP(inf, t.dataset.p, t.value); guardar(); return; }
    const fg = t.closest('figure');
    if (fg && t.dataset.ft) {
      const ft = inf.items[fg.dataset.id].fotos[fg.dataset.fi];
      if (t.dataset.ft === 'texto') { ft.texto = t.value; guardar(); return; }
      const lat = leerCoord(fg.querySelector('[data-ft="lat"]').value, 90); const lon = leerCoord(fg.querySelector('[data-ft="lon"]').value, 180);
      if (lat != null && lon != null) { Object.assign(ft, { lat, lon, fuente: 'manual', prec: null }); guardar(); actAvance(); }
    }
  });
  // Al tocar "Tomar foto" se pide la ubicación en paralelo, para tenerla lista cuando vuelva la cámara
  host.addEventListener('click', (e) => {
    const lb = e.target.closest('[data-cam]');
    if (lb) { destino = lb.dataset.cam; gpsPendiente = obtenerGPS(); }
  }, true);
  host.addEventListener('change', async (e) => {
    const t = e.target;
    if (t.id === 'elegircl') {
      const k = c.clientes.find((x) => x.id === t.value); inf.clienteId = t.value;
      if (k) inf.cliente = { nombre: k.nombre || '', rut: k.rut || '', direccion: k.direccion || '', comuna: k.comuna || '' };
      guardar(); keep(); return;
    }
    if (t.dataset.cond) { inf.cond[t.dataset.cond] = t.checked; guardar(); keep(); return; }
    if (t.dataset.foto && t.files[0]) {
      const id = t.dataset.foto; const file = t.files[0];
      msg('Agregando foto y ubicación…');
      try {
        const buf = await file.arrayBuffer();
        let pos = leerExifGPS(buf); let fuente = 'exif';
        if (!pos) { pos = await (gpsPendiente && destino === id ? gpsPendiente : obtenerGPS()); fuente = pos ? 'gps' : ''; }
        const ahora = new Date();
        const hora = pos?.fecha ? pos.fecha.replace(/^(\d{4}-\d{2}-\d{2}) /, '$1T') : new Date(ahora.getTime() - ahora.getTimezoneOffset() * 60000).toISOString().slice(0, 19);
        const ft = { src: '', texto: '', fuente, hora, lat: pos?.lat ?? null, lon: pos?.lon ?? null, prec: pos?.prec ?? null };
        const titulo = seccionesVisibles(inf).flatMap((s) => s.items.map((it) => ({ ...it, sec: s.id }))).find((it) => it.id === id);
        ft.src = await estampar(file, ft, `IVIV ${titulo?.sec || ''} · ${inf.cliente.direccion || ''}`.trim());
        inf.items[id] ??= {}; inf.items[id].fotos ??= [];
        inf.items[id].fotos.push(ft);
        if (!guardar()) inf.items[id].fotos.pop();
        keep();
        msg(tieneGPS(ft) ? '' : 'La foto quedó sin coordenadas: activa la ubicación y vuelve a tomarla, o ingrésalas a mano en "Corregir coordenadas".');
      } catch (err) { console.error(err); msg('No se pudo leer la foto.'); }
      gpsPendiente = null; destino = null;
    }
  });
  let confirmar = false;
  host.addEventListener('click', async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const a = b.dataset.a; if (!a) return;
    const it = b.closest('.vf-item'); const fg = b.closest('figure');
    if (a === 'na') { const x = (inf.items[it.dataset.id] ??= {}); x.na = !x.na; guardar(); keep(); }
    if (a === 'delfoto') { inf.items[fg.dataset.id].fotos.splice(Number(fg.dataset.fi), 1); guardar(); keep(); }
    if (a === 'mapa') { const ft = inf.items[fg.dataset.id].fotos[fg.dataset.fi]; abrirExterno(urlMapa(ft)); }
    if (a === 'pdf' || a === 'share') accionPDF(a);
    if (a === 'del') {
      if (!confirmar) { confirmar = true; b.textContent = 'Toca de nuevo para eliminar'; setTimeout(() => { confirmar = false; if (b.isConnected) b.textContent = 'Eliminar informe'; }, 4000); return; }
      db.informes = db.informes.filter((x) => x.id !== inf.id); guardar(); location.hash = '#/iviv';
    }
  });

  async function accionPDF(modo) {
    msg('Generando PDF…');
    let blob;
    try { blob = (await generarPDFIVIV(inf, cot().perfil)).output('blob'); } catch (err) { console.error(err); msg('No se pudo generar el PDF. Abre la app con internet una vez para descargar el generador.'); return; }
    const nombre = nombreArchivoIVIV(inf); const titulo = 'Informe visual IVIV (TE4)';
    if (esNativo()) {
      try {
        if (modo === 'share') { await compartirArchivo(blob, nombre, titulo); msg('Listo.'); return; }
        await guardarArchivo(blob, nombre); msg(`PDF guardado en Mis archivos › Documentos › Calculadoras RIC (${nombre}).`);
      } catch (err) { console.error(err); try { await compartirArchivo(blob, nombre, titulo); msg('Elige dónde guardar o enviar el PDF.'); } catch { msg('No se pudo guardar el PDF.'); } }
      return;
    }
    const file = new File([blob], nombre, { type: 'application/pdf' });
    if (modo === 'share' && navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: titulo }); msg('Listo.'); return; } catch (err) { if (err.name === 'AbortError') { msg(''); return; } }
    }
    const url = URL.createObjectURL(blob);
    const el = document.createElement('a'); el.href = url; el.download = nombre; document.body.appendChild(el); el.click(); el.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    msg(`PDF descargado: ${nombre}`);
  }

  render();
}

// Ubicación actual del teléfono, o null si no hay permiso o no responde
export function obtenerGPS(ms = 20000) {
  return new Promise((ok) => {
    if (!navigator.geolocation) { ok(null); return; }
    let listo = false;
    const fin = (v) => { if (!listo) { listo = true; ok(v); } };
    setTimeout(() => fin(null), ms + 1000);
    navigator.geolocation.getCurrentPosition(
      (p) => fin({ lat: p.coords.latitude, lon: p.coords.longitude, prec: p.coords.accuracy }),
      () => fin(null),
      { enableHighAccuracy: true, timeout: ms, maximumAge: 60000 },
    );
  });
}

// Reduce la foto e imprime abajo las coordenadas, la fecha y la hora
function estampar(file, ft, rotulo) {
  return new Promise((ok, err) => {
    const img = new Image();
    img.onload = () => {
      const max = 1280; const k = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.round(img.width * k); const h = Math.round(img.height * k);
      const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
      const gx = cv.getContext('2d'); gx.fillStyle = '#fff'; gx.fillRect(0, 0, w, h); gx.drawImage(img, 0, 0, w, h);
      const fs = Math.max(14, Math.round(w / 40));
      const [d, t] = String(ft.hora || '').split('T');
      const lineas = [tieneGPS(ft) ? textoCoord(ft) + (ft.prec ? ` ±${Math.round(ft.prec)} m` : '') : 'Sin coordenadas GPS',
        `${d ? d.split('-').reverse().join('-') : ''} ${t ? t.slice(0, 5) : ''}${rotulo ? ` · ${rotulo}` : ''}`.trim()];
      const alto = fs * 1.35 * lineas.length + fs * 0.6;
      gx.fillStyle = 'rgba(0,0,0,0.6)'; gx.fillRect(0, h - alto, w, alto);
      gx.fillStyle = '#fff'; gx.font = `600 ${fs}px sans-serif`; gx.textBaseline = 'top';
      lineas.forEach((l, i) => gx.fillText(l, fs * 0.5, h - alto + fs * 0.3 + i * fs * 1.35, w - fs));
      ok(cv.toDataURL('image/jpeg', 0.62)); URL.revokeObjectURL(img.src);
    };
    img.onerror = err; img.src = URL.createObjectURL(file);
  });
}
