// PDF del Informe Visual de Instalación y Verificación (IVIV) del TE4, con jsPDF.
import { cargarJsPDF, fechaLarga } from './pdf-cotizacion.js';
import { formatearRut } from './cotizacion.js';
import { CONDICIONES, seccionesVisibles, fotosDe, avanceIVIV, tieneGPS, textoCoord, urlMapa } from './iviv.js';

const t = (s) => String(s ?? '').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/→/g, '->').replace(/Ω/g, 'ohm').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/[^\x09\x0A\x0D\x20-\x7E -ÿ•–—€]/g, '');
const AZUL = [15, 61, 94]; const GRIS = [242, 244, 246]; const ROJO = [179, 38, 30];

export async function generarPDFIVIV(inf, perfil = {}) {
  const jsPDF = await cargarJsPDF();
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const W = 210; const H = 297; const M = 15; const ANCHO = W - 2 * M; const BAJO = H - 18;
  const texto = (s, x, yy, o = {}) => doc.text(Array.isArray(s) ? s.map(t) : t(s), x, yy, o);
  const lineas = (s, w) => doc.splitTextToSize(t(s), w);
  let y = M;
  const salto = (h) => { if (y + h > BAJO) { doc.addPage(); y = M; return true; } return false; };
  const titulo = (s) => { salto(18); y += 5.5; doc.setTextColor(...AZUL); doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); texto(s.toUpperCase(), M, y); y += 1.5; doc.setDrawColor(...AZUL); doc.setLineWidth(0.4); doc.line(M, y, W - M, y); y += 4; };

  // Encabezado
  let xInfo = M;
  if (perfil.logo) {
    try { const pr = doc.getImageProperties(perfil.logo); const r = pr.width / pr.height; let h = 20; let w = r * h; if (w > 38) { w = 38; h = w / r; } doc.addImage(perfil.logo, pr.fileType || 'PNG', M, y, w, h); xInfo = M + w + 5; } catch { /* logo inválido */ }
  }
  doc.setTextColor(...AZUL); doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
  texto(perfil.empresa || perfil.nombre || inf.instalador?.nombre || 'Instalador eléctrico', xInfo, y + 5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(60);
  const info = [perfil.rut ? `RUT ${formatearRut(perfil.rut)}` : null, perfil.licencia ? `Instalador eléctrico autorizado SEC ${perfil.licencia}` : null, [perfil.telefono, perfil.email].filter(Boolean).join(' · ') || null].filter(Boolean);
  info.forEach((l, i) => texto(l, xInfo, y + 10 + i * 4));
  const bx = W - M - 66;
  doc.setFillColor(...AZUL); doc.roundedRect(bx, y, 66, 24, 2, 2, 'F');
  doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5);
  texto('INFORME VISUAL DE INSTALACIÓN', bx + 33, y + 6, { align: 'center' });
  texto('Y VERIFICACIÓN (IVIV) · TE4', bx + 33, y + 10.5, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3);
  texto('RGR N°01/2024, punto 7.3.5', bx + 33, y + 15.5, { align: 'center' });
  texto(`Fecha: ${fechaLarga(inf.fecha)}`, bx + 33, y + 20, { align: 'center' });
  y += Math.max(28, 12 + info.length * 4);
  doc.setDrawColor(...AZUL); doc.setLineWidth(0.6); doc.line(M, y, W - M, y); y += 5;

  // Datos
  const cl = inf.cliente || {};
  const marcadas = Object.entries(CONDICIONES).filter(([k]) => inf.cond?.[k]).map(([, v]) => v);
  const filas = [['Propietario', cl.nombre], ['RUT', cl.rut ? formatearRut(cl.rut) : ''], ['N° de cliente', inf.numCliente], ['Dirección', [cl.direccion, cl.comuna].filter(Boolean).join(', ')],
    ['Capacidad instalada', inf.potencia ? `${String(inf.potencia).replace('.', ',')} kW` : ''], ['Inversor', inf.inversor], ['Folio TE4', inf.folio], ['Características', marcadas.join('; ') || 'Generadora fotovoltaica sin elementos especiales']];
  doc.setFontSize(8.8);
  const alturas = filas.map(([, v]) => lineas(v || '-', ANCHO - 45).length);
  const alto = alturas.reduce((a, b) => a + b, 0) * 4.6 + 5;
  doc.setFillColor(...GRIS); doc.rect(M, y, ANCHO, alto, 'F');
  let yy = y + 5.5;
  filas.forEach(([k, v], i) => { doc.setFont('helvetica', 'bold'); doc.setTextColor(30); texto(`${k}:`, M + 3, yy); doc.setFont('helvetica', 'normal'); texto(lineas(v || '-', ANCHO - 45), M + 42, yy); yy += alturas[i] * 4.6; });
  y += alto + 3;
  const a = avanceIVIV(inf);
  doc.setFontSize(8.3); doc.setTextColor(70);
  const nota = lineas(`Cada imagen indica su latitud y longitud en el sistema de referencia geodésico WGS84, impresas sobre la foto y bajo ella (con enlace al mapa). Puntos documentados: ${a.listos} de ${a.total} · ${a.fotos} fotografías.${a.sinGPS ? ` ${a.sinGPS} sin coordenadas.` : ''}`, ANCHO);
  texto(nota, M, y); y += nota.length * 3.6 + 1;

  // Secciones
  const fw = (ANCHO - 6) / 2;
  for (const s of seccionesVisibles(inf)) {
    titulo(s.titulo);
    for (const it of s.items) {
      const x = inf.items?.[it.id] || {}; const fs = fotosDe(inf, it.id);
      doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.setTextColor(25);
      const ls = lineas(it.texto, ANCHO);
      salto(ls.length * 4 + (fs.length ? 40 : 6));
      texto(ls, M, y + 3); y += ls.length * 4 + 1.5;
      if (x.na || !fs.length) { doc.setFont('helvetica', 'italic'); doc.setFontSize(8.3); doc.setTextColor(...(x.na ? [110, 110, 110] : ROJO)); texto(x.na ? 'No aplica en esta instalación.' : 'Sin fotografía.', M, y + 2.5); y += 6; continue; }
      for (let i = 0; i < fs.length; i += 2) {
        const par = fs.slice(i, i + 2).map((f) => { try { const pr = doc.getImageProperties(f.src); return { f, h: Math.min(78, fw * pr.height / pr.width), pr }; } catch { return null; } }).filter(Boolean);
        if (!par.length) continue;
        const h = Math.max(...par.map((p) => p.h));
        salto(h + 14);
        par.forEach((p, j) => {
          const w = p.h * p.pr.width / p.pr.height; const x0 = M + j * (fw + 6);
          try { doc.addImage(p.f.src, p.pr.fileType || 'JPEG', x0 + (fw - w) / 2, y, w, p.h); } catch { /* foto dañada */ }
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.4);
          const cx = x0 + fw / 2; let ty = y + h + 3.5;
          if (tieneGPS(p.f)) { doc.setTextColor(...AZUL); doc.textWithLink(t(textoCoord(p.f)), cx - doc.getTextWidth(t(textoCoord(p.f))) / 2, ty, { url: urlMapa(p.f) }); }
          else { doc.setTextColor(...ROJO); texto('Sin coordenadas', cx, ty, { align: 'center' }); }
          ty += 3.3; doc.setTextColor(80);
          const [d, hh] = String(p.f.hora || '').split('T');
          texto(lineas([d ? d.split('-').reverse().join('-') : '', hh ? hh.slice(0, 5) : '', p.f.texto].filter(Boolean).join(' · '), fw)[0] || '', cx, ty, { align: 'center' });
        });
        y += h + 11;
      }
    }
  }

  if (inf.cond?.regularizacion) {
    titulo('Regularización');
    doc.setFontSize(9); doc.setTextColor(30); doc.setFont('helvetica', 'normal');
    for (const [k, v] of [['Motivo', inf.regularizacion?.motivo], ['Detalle de las modificaciones', inf.regularizacion?.detalle]]) {
      doc.setFont('helvetica', 'bold'); salto(6); texto(`${k}:`, M, y + 3); y += 5; doc.setFont('helvetica', 'normal');
      for (const l of lineas(v || '-', ANCHO)) { salto(5); texto(l, M, y + 2); y += 4.3; }
      y += 2;
    }
  }
  if (String(inf.observaciones || '').trim()) {
    titulo('Observaciones');
    doc.setFontSize(9); doc.setTextColor(30); doc.setFont('helvetica', 'normal');
    for (const l of lineas(inf.observaciones, ANCHO)) { salto(5); texto(l, M, y + 2); y += 4.3; }
  }

  // Firma
  salto(32); y += 20;
  doc.setDrawColor(120); doc.setLineWidth(0.3); doc.line(M + 5, y, M + 80, y);
  doc.setFontSize(8); doc.setTextColor(60); doc.setFont('helvetica', 'normal');
  const ip = inf.instalador || {};
  texto('Instalador eléctrico autorizado SEC', M + 42.5, y + 4, { align: 'center' });
  texto([ip.nombre, ip.rut ? formatearRut(ip.rut) : ''].filter(Boolean).join(' · '), M + 42.5, y + 8, { align: 'center' });
  if (ip.licencia) texto(`Licencia ${ip.licencia}`, M + 42.5, y + 12, { align: 'center' });

  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setFontSize(7.3); doc.setTextColor(120); doc.setFont('helvetica', 'normal');
    texto(`IVIV · TE4 · ${cl.nombre || ''}${inf.folio ? ` · folio ${inf.folio}` : ''}`, M, 289);
    texto(`Página ${i} de ${n}`, W - M, 289, { align: 'right' });
  }
  return doc;
}
