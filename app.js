import * as C from './calc.js';
import * as D from './data.js';
import { vistaAsistente } from './asistente.js';
import { vistaBuscador } from './buscador.js';
import { vistaMemoria } from './memoria-ui.js';
import { guiaMedicion, NOTA_RIC_MEDICION } from './medicion.js';
import { rutaCotizaciones, destinoAtras } from './cotizaciones.js';
import { esNativo, iniciarNativo, versionNueva, abrirExterno, APK_URL } from './nativo.js';

const $ = (s, el = document) => el.querySelector(s);
const fmt = (x, d = 2) => (x == null || Number.isNaN(x) || !Number.isFinite(x) ? '–' : Number(x).toLocaleString('es-CL', { maximumFractionDigits: d, minimumFractionDigits: 0 }));
const num = (v) => {
  if (v == null) return null;
  const s = String(v).trim().replace(/\s/g, '').replace(',', '.');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
};
const secLabel = (s) => `${fmt(s)} mm²${D.AWG[s] ? ` (${D.AWG[s]} ${s > 120 ? 'kcmil' : 'AWG'})` : ''}`;
const ok = (b, si = 'Cumple', no = 'No cumple') => `<span class="badge ${b ? 'ok' : 'bad'}">${b ? si : no}</span>`;
const ref = (t) => `<p class="ref">📘 ${t}</p>`;

// ---------- Definición de campos ----------
const sistemaField = { id: 'sistema', label: 'Sistema', type: 'seg', options: [['mono', 'Monofásico'], ['tri', 'Trifásico']], def: 'mono' };
const opts = (obj) => Object.entries(obj).map(([k, v]) => [k, typeof v === 'string' ? v : v.nombre]);

const CALCS = [
  {
    id: 'basicos', icon: '⚡', titulo: 'Corriente y potencia', sub: 'Mono y trifásico',
    fields: [
      sistemaField,
      { id: 'modo', label: 'Calcular', type: 'seg', options: [['I', 'Corriente'], ['P', 'Potencia']], def: 'I' },
      { id: 'V', label: 'Tensión (V)', hint: 'Mono: fase-neutro (220). Tri: entre fases (380).', def: '220' },
      { id: 'P', label: 'Potencia activa (W)', show: (v) => v.modo === 'I' },
      { id: 'I', label: 'Corriente (A)', show: (v) => v.modo === 'P' },
      { id: 'fp', label: 'Factor de potencia (cos φ)', def: '1' },
    ],
    ejemplo: { sistema: 'tri', modo: 'I', V: '380', P: '15000', fp: '0,9' },
    ejemploTxt: 'Taller con 15 kW trifásicos a 380 V y cos φ 0,9.',
    calc(v) {
      if (v.modo === 'I') {
        if (!v.V || !v.P || !v.fp) return null;
        const I = C.corrienteDesdePotencia(v);
        const formula = v.sistema === 'tri' ? 'I = P / (√3 · V · cos φ)' : 'I = P / (V · cos φ)';
        return `<div class="big">${fmt(I)} A</div><p class="formula">${formula}</p>
          <p>Potencia aparente: ${fmt(v.P / v.fp / 1000)} kVA</p>`;
      }
      if (!v.V || !v.I || !v.fp) return null;
      const r = C.potenciaDesdeCorriente(v);
      return `<div class="big">${fmt(r.P / 1000, 3)} kW</div>
        <table class="kv"><tr><td>Aparente S</td><td>${fmt(r.S / 1000, 3)} kVA</td></tr>
        <tr><td>Reactiva Q</td><td>${fmt(r.Q / 1000, 3)} kVAr</td></tr></table>`;
    },
  },
  {
    id: 'ohm', icon: 'Ω', titulo: 'Ley de Ohm', sub: 'V, I, R y P',
    fields: [
      { id: 'V', label: 'Tensión V (V)' }, { id: 'I', label: 'Corriente I (A)' },
      { id: 'R', label: 'Resistencia R (Ω)' }, { id: 'P', label: 'Potencia P (W)' },
    ],
    nota: 'Ingresa dos valores cualesquiera y deja los otros en blanco.',
    ejemplo: { V: '220', P: '2000' }, ejemploTxt: 'Calefactor resistivo de 2.000 W a 220 V.',
    calc(v) {
      const r = C.leyOhm(v);
      if (!r) return null;
      return `<table class="kv"><tr><td>V</td><td>${fmt(r.V)} V</td></tr><tr><td>I</td><td>${fmt(r.I)} A</td></tr>
        <tr><td>R</td><td>${fmt(r.R, 3)} Ω</td></tr><tr><td>P</td><td>${fmt(r.P)} W</td></tr></table>
        <p class="note">Válido para cargas resistivas (cos φ = 1).</p>`;
    },
  },
  {
    id: 'caida', icon: '📉', titulo: 'Caída de tensión', sub: 'RIC N°03 · 3% y 5%',
    fields: [
      sistemaField,
      { id: 'tramo', label: 'Tramo', type: 'seg', options: [['alim', 'Alimentador (3%)'], ['total', 'Hasta punto final (5%)']], def: 'alim' },
      { id: 'V', label: 'Tensión (V)', hint: 'Mono: 220 V. Tri: 380 V entre fases.', def: '220' },
      { id: 'I', label: 'Corriente (A)' },
      { id: 'L', label: 'Largo del tramo (m)', hint: 'Distancia de ida, la fórmula ya considera el retorno.' },
      { id: 'S', label: 'Sección del conductor (mm²)', type: 'select', options: D.SECCIONES.map((s) => [String(s), secLabel(s)]), def: '2.5' },
      { id: 'fp', label: 'Factor de potencia (cos φ)', def: '1' },
      { id: 'rho', label: 'Resistividad del cobre', type: 'select', options: [['0.018', '0,018 Ω·mm²/m (práctica habitual)'], ['0.0206', '0,0206 a 70 °C'], ['0.0221', '0,0221 a 90 °C'], ['0.017241', '0,0172 a 20 °C']], def: '0.018' },
      { id: 'X', label: 'Reactancia (Ω/km), opcional', hint: 'Déjalo en 0 para secciones pequeñas. Típico 0,08 en cables mayores.', def: '0' },
    ],
    ejemplo: { sistema: 'mono', tramo: 'total', V: '220', I: '16', L: '35', S: '2.5', fp: '1', rho: '0.018', X: '0' },
    ejemploTxt: 'Circuito de enchufes de 16 A, a 35 m del tablero, en 2,5 mm².',
    calc(v) {
      if (!v.V || !v.I || !v.L || !v.S) return null;
      const pctMax = v.tramo === 'alim' ? 3 : 5;
      const r = C.caidaTension(v);
      const nec = C.seccionPorCaida({ ...v, pctMax });
      const formula = v.sistema === 'tri' ? 'ΔV = √3 · I · L · (R·cos φ + X·sen φ)' : 'ΔV = 2 · I · L · (R·cos φ + X·sen φ)';
      return `<div class="big">${fmt(r.pct)} % ${ok(r.pct <= pctMax)}</div>
        <table class="kv"><tr><td>Caída ΔV</td><td>${fmt(r.dV)} V</td></tr>
        <tr><td>Tensión en el extremo</td><td>${fmt(r.Vfinal)} V</td></tr>
        <tr><td>Límite</td><td>${pctMax} % = ${fmt((v.V * pctMax) / 100)} V</td></tr>
        <tr><td>Sección mínima por caída</td><td>${fmt(nec.Smin)} mm² → usar ${nec.Snorm ? secLabel(nec.Snorm) : 'sobre 300 mm²'}</td></tr></table>
        <p class="formula">${formula}, con R = ρ / S</p>
        ${ref('RIC N°03, punto 5.1.3: máximo 3% en alimentadores y subalimentadores, y 5% total hasta el punto más desfavorable.')}`;
    },
  },
  {
    id: 'conductor', icon: '🧵', titulo: 'Sección de conductor', sub: 'RIC N°04 · Tablas 4.4, 4.6, 4.7',
    fields: [
      sistemaField,
      { id: 'uso', label: 'Uso', type: 'select', options: [['circuito', 'Circuito final (mín. 1,5 mm²)'], ['subalimentador', 'Subalimentador (mín. 2,5 mm²)'], ['alimentador', 'Alimentador (mín. 4 mm²)'], ['motor3hp', 'Motor sobre 3 HP (mín. 2,5 mm²)']], def: 'circuito' },
      { id: 'I', label: 'Corriente de diseño (A)', hint: 'Para motores usa 1,25 × In (calculadora de motores).' },
      { id: 'V', label: 'Tensión (V)', def: '220' },
      { id: 'L', label: 'Largo (m)' },
      { id: 'fp', label: 'Factor de potencia', def: '1' },
      { id: 'pctMax', label: 'Caída máxima permitida (%)', type: 'select', options: [['3', '3% (alimentador)'], ['5', '5% (total)']], def: '3' },
      { id: 'tipo', label: 'Tipo de cable', type: 'select', options: opts(D.TIPOS_CABLE), def: '70' },
      { id: 'metodo', label: 'Método de instalación', type: 'select', options: (v) => Object.keys(D.AMPACIDAD[v.tipo || 70]).map((k) => [k, D.METODOS[k]]), def: 'B1' },
      { id: 'temp', label: 'Temperatura ambiente (°C)', hint: 'En D1/D2 usa la temperatura del suelo.', def: '30' },
      { id: 'nConductores', label: 'Conductores activos en el ducto', hint: 'El neutro de un circuito trifásico y la tierra no se cuentan.', def: '2' },
    ],
    ejemplo: { sistema: 'tri', uso: 'alimentador', I: '45', V: '380', L: '60', fp: '0,9', pctMax: '3', tipo: '90', metodo: 'B1', temp: '35', nConductores: '3' },
    ejemploTxt: 'Alimentador trifásico de 45 A, 60 m, THHN en ducto adosado, 35 °C.',
    calc(v) {
      if (!v.I || !v.V || !v.L) return null;
      const r = C.dimensionarConductor({ ...v, tipo: Number(v.tipo), rho: 0.018 });
      if (!r.porCorriente) return `<p class="warn">Ninguna sección de la tabla 4.4 alcanza esa corriente con estas condiciones. Revisa método, temperatura o usa conductores en paralelo.</p>`;
      return `<div class="big">${secLabel(r.S)}</div>
        <table class="kv">
        <tr><td>Por capacidad de corriente</td><td>${secLabel(r.porCorriente.S)}</td></tr>
        <tr><td>Por caída de tensión (${v.pctMax}%)</td><td>${r.porCaida.Snorm ? secLabel(r.porCaida.Snorm) : 'sobre 300 mm²'}</td></tr>
        <tr><td>Mínimo reglamentario</td><td>${fmt(r.minimo)} mm²</td></tr>
        <tr><td>It tabla 4.4</td><td>${fmt(r.cap.It)} A</td></tr>
        <tr><td>fn (tabla 4.6) · ft (tabla 4.7)</td><td>${fmt(r.cap.fn)} · ${fmt(r.cap.ft)}</td></tr>
        <tr><td>Capacidad corregida Ic</td><td>${fmt(r.cap.Ic)} A</td></tr>
        <tr><td>Caída con esta sección</td><td>${fmt(r.caida.pct)} %</td></tr>
        <tr><td>Conductor de protección</td><td>${secLabel(r.Spe)}</td></tr></table>
        <p class="formula">Ic = It · fn · ft ≥ I</p>
        ${ref('RIC N°04 tablas 4.4, 4.6 y 4.7, punto 6.2.6. RIC N°03 punto 5.1.2 (mínimos). RIC N°06 anexo 6.7 (protección).')}
        <p class="note">La protección del circuito debe quedar entre la corriente de diseño y Ic (usa la calculadora de protecciones).</p>`;
    },
  },
  {
    id: 'demanda', icon: '🏠', titulo: 'Demanda de alimentadores', sub: 'RIC N°03 · Tablas 3.1 y 3.2',
    fields: [
      { id: 'modo', label: 'Caso', type: 'seg', options: [['uno', 'Un consumidor'], ['conjunto', 'Conjunto de viviendas']], def: 'uno' },
      { id: 'tipo', label: 'Tipo de consumidor', type: 'select', options: opts(D.DEMANDA), def: 'casa', show: (v) => v.modo === 'uno' },
      { id: 'kW', label: 'Potencia instalada de alumbrado (kW)', show: (v) => v.modo === 'uno' },
      { id: 'n', label: 'Número de viviendas', show: (v) => v.modo === 'conjunto' },
      { id: 'kWPorVivienda', label: 'Demanda por vivienda (kW)', show: (v) => v.modo === 'conjunto' },
      { id: 'V', label: 'Tensión (V) para calcular corriente', def: '220' },
      sistemaField,
    ],
    ejemplo: { modo: 'uno', tipo: 'casa', kW: '12', V: '220', sistema: 'mono' },
    ejemploTxt: 'Casa con 12 kW instalados de alumbrado y enchufes.',
    calc(v) {
      let total, html;
      if (v.modo === 'uno') {
        if (!v.kW) return null;
        const r = C.demandaAlumbrado(v);
        total = r.total;
        html = `<table class="grid"><tr><th>Tramo (kW)</th><th>Factor</th><th>Demanda</th></tr>${r.detalle.map((d) => `<tr><td>${fmt(d.desde)} a ${fmt(d.hasta)}</td><td>${fmt(d.f)}</td><td>${fmt(d.dem)} kW</td></tr>`).join('')}</table>
          <p>Factor global: ${fmt(r.factorGlobal, 3)}</p>`;
      } else {
        if (!v.n || !v.kWPorVivienda) return null;
        const r = C.demandaViviendas(v);
        total = r.total;
        html = `<p>Factor de simultaneidad Fs = ${fmt(r.fs, 3)}</p>`;
      }
      const I = C.corrienteDesdePotencia({ P: total * 1000, V: v.V || 220, fp: 1, sistema: v.sistema });
      return `<div class="big">${fmt(total)} kW</div>${html}
        <p>Corriente de demanda: <b>${fmt(I)} A</b></p>
        ${ref('RIC N°03, puntos 6.3 y 6.5. No aplicar estos factores a subalimentadores ni circuitos finales.')}`;
    },
  },
  {
    id: 'proteccion', icon: '🛡️', titulo: 'Protecciones y curvas', sub: 'RIC N°10 · N°05',
    fields: [
      { id: 'tipoCirc', label: 'Tipo de circuito', type: 'select', options: [['ilum', 'Iluminación'], ['enchufes', 'Enchufes'], ['general', 'Protección general'], ['electronica', 'Electrónica'], ['motor', 'Motor (guardamotor)']], def: 'ilum' },
      { id: 'P', label: 'Potencia del circuito (W)', hint: 'Se le suma 10% de reserva (RIC N°10, 5.1.4.1).' },
      { id: 'V', label: 'Tensión (V)', def: '220' },
      { id: 'Iz', label: 'Capacidad corregida del conductor Ic (A), opcional' },
      { id: 'Pcentro', label: 'Potencia por centro (W)', hint: '100 W por luminaria si no se conoce; 250 W por enchufe.', def: '100' },
    ],
    ejemplo: { tipoCirc: 'enchufes', P: '2500', V: '220', Iz: '21', Pcentro: '250' },
    ejemploTxt: 'Circuito de enchufes de 2.500 W en 2,5 mm² B1 (Ic 21 A).',
    calc(v) {
      if (!v.P || !v.V) return null;
      const r = C.circuitoAlumbrado(v);
      const curva = { ilum: 'B', enchufes: 'C', general: 'D', electronica: 'Z', motor: 'MA' }[v.tipoCirc];
      const rg = r.In ? C.rangoDisparo({ curva, In: r.In }) : null;
      const cen = r.In && v.Pcentro ? C.centrosMaximos({ In: r.In, V: v.V, Pcentro: v.Pcentro }) : null;
      const cumpleIz = v.Iz == null ? null : r.In <= v.Iz;
      return `<div class="big">${r.In ?? '–'} A · curva ${curva}</div>
        <table class="kv"><tr><td>Potencia + 10%</td><td>${fmt(r.Preq)} W</td></tr>
        <tr><td>Corriente de diseño Ib</td><td>${fmt(r.Ib)} A</td></tr>
        ${cumpleIz == null ? '' : `<tr><td>In ≤ Ic del conductor</td><td>${ok(cumpleIz)}</td></tr>`}
        ${rg ? `<tr><td>Disparo magnético curva ${curva}</td><td>${fmt(rg.Imin)} a ${fmt(rg.Imax)} A</td></tr>` : ''}
        ${cen ? `<tr><td>Centros máximos (90% de capacidad)</td><td>${cen.n} de ${fmt(v.Pcentro)} W</td></tr>` : ''}
        <tr><td>Diferencial</td><td>30 mA por circuito, máx. 3 circuitos por diferencial</td></tr></table>
        <p class="note">${D.CURVAS[curva].uso}. Rangos de disparo según IEC 60898-1.</p>
        ${ref('RIC N°10 puntos 5.1.3.7, 5.1.4.1, 5.1.4.2, 5.1.4.4 a 5.1.4.6. RIC N°05 punto 7.8.')}`;
    },
  },
  {
    id: 'tt', icon: '🔌', titulo: 'Diferencial y tierra TT', sub: 'RIC N°05 · RA × Ia ≤ UL',
    fields: [
      { id: 'RA', label: 'Resistencia de tierra RA (Ω)' },
      { id: 'Ia', label: 'Sensibilidad del diferencial (mA)', type: 'select', options: [['30', '30 mA'], ['100', '100 mA'], ['300', '300 mA'], ['500', '500 mA']], def: '30' },
      { id: 'UL', label: 'Tensión de contacto límite UL', type: 'select', options: [['50', '50 V (lugares secos)'], ['24', '24 V (lugares húmedos)']], def: '50' },
    ],
    ejemplo: { RA: '80', Ia: '300', UL: '50' }, ejemploTxt: 'Tierra de 80 Ω con diferencial general de 300 mA.',
    calc(v) {
      if (v.RA == null || !v.Ia) return null;
      const r = C.verificarTT({ RA: v.RA, Ia: v.Ia / 1000, UL: v.UL });
      return `<div class="big">${fmt(r.Ut)} V ${ok(r.cumple)}</div>
        <table class="kv"><tr><td>Tensión de contacto RA × Ia</td><td>${fmt(r.Ut)} V</td></tr>
        <tr><td>RA máxima admisible</td><td>${fmt(r.RAmax, 1)} Ω</td></tr></table>
        <h4>Tiempos máximos de desconexión (Tabla 5.1)</h4>
        <table class="grid"><tr><th>U0</th><th>CA (s)</th><th>CC (s)</th></tr>${D.TIEMPOS_DESCONEXION.map((t) => `<tr><td>${t.u0}</td><td>${fmt(t.ca)}</td><td>${fmt(t.cc)}</td></tr>`).join('')}</table>
        ${ref('RIC N°05, puntos 5.8 y 8.7. Tensión de seguridad 50 V CA en lugares secos y 24 V CA en húmedos.')}`;
    },
  },
  {
    id: 'tierra', icon: '🌍', titulo: 'Puesta a tierra', sub: 'RIC N°06 · Wenner, electrodos',
    fields: [
      { id: 'modo', label: 'Calcular', type: 'seg', options: [['rho', 'Resistividad medida'], ['electrodo', 'Resistencia del electrodo']], def: 'rho' },
      { id: 'metodo', label: 'Método de medición', type: 'seg', options: [['wenner', 'Wenner'], ['schl', 'Schlumberger']], def: 'wenner', show: (v) => v.modo === 'rho' },
      { id: 'a', label: 'Separación a (m)', hint: 'Wenner: distancia entre electrodos. Schlumberger: entre electrodos de potencial.', show: (v) => v.modo === 'rho' },
      { id: 'n', label: 'Factor n (Schlumberger)', hint: 'Distancia electrodo de corriente a potencial = n · a.', show: (v) => v.modo === 'rho' && v.metodo === 'schl' },
      { id: 'R', label: 'Lectura del telurómetro R (Ω)', show: (v) => v.modo === 'rho' },
      { id: 'tipo', label: 'Tipo de electrodo', type: 'select', options: [['pica', 'Barra o pica vertical'], ['placa', 'Placa enterrada'], ['horizontal', 'Conductor horizontal enterrado']], def: 'pica', show: (v) => v.modo === 'electrodo' },
      { id: 'rho', label: 'Resistividad del terreno ρ (Ω·m)', type: 'combo', options: D.RESISTIVIDAD_MEDIA.map((x) => [String(x.rho), `${x.rho} · ${x.nombre}`]), show: (v) => v.modo === 'electrodo' },
      { id: 'L', label: 'Longitud L (m)', show: (v) => v.modo === 'electrodo' && v.tipo !== 'placa' },
      { id: 'P', label: 'Perímetro de la placa (m)', show: (v) => v.modo === 'electrodo' && v.tipo === 'placa' },
      { id: 'I0', label: 'Corriente de operación de la protección I0 (A), opcional', hint: 'Para verificar RTP = VS / I0. Con diferencial usa su sensibilidad.', show: (v) => v.modo === 'electrodo' },
    ],
    ejemplo: { modo: 'electrodo', tipo: 'pica', rho: '50', L: '1,5', I0: '0,3' },
    ejemploTxt: 'Barra Copperweld de 1,5 m en terreno cultivable, diferencial de 300 mA.',
    calc(v) {
      if (v.modo === 'rho') {
        const guia = guiaMedicion(v.metodo) + ref(NOTA_RIC_MEDICION);
        const rho = !v.a || !v.R ? null : v.metodo === 'wenner' ? C.resistividadWenner(v) : v.n ? C.resistividadSchlumberger(v) : null;
        if (rho == null) return `<p class="placeholder">Ingresa la separación y la lectura para calcular. Abajo tienes cómo hacer la medición.</p>${guia}`;
        const f = v.metodo === 'wenner' ? 'ρ = 2 · π · a · R' : 'ρ = π · n · (n + 1) · a · R';
        return `<div class="big">${fmt(rho, 1)} Ω·m</div><p class="formula">${f}</p>
          <p class="note">Esta es la resistividad aparente a una profundidad aproximada a la separación. Repite con varias separaciones (sondeo eléctrico vertical, anexo 6.6) y alas de hasta 100 m.</p>
          ${tablaSuelos()}${guia}`;
      }
      if (!v.rho || (v.tipo === 'placa' ? !v.P : !v.L)) return null;
      const R = C.resistenciaElectrodo(v);
      const f = { pica: 'R = ρ / L', placa: 'R = 0,8 · ρ / P', horizontal: 'R = 2 · ρ / L' }[v.tipo];
      const rtp = v.I0 ? C.resistenciaProteccionMax({ VS: 50, I0: v.I0 }) : null;
      return `<div class="big">${fmt(R, 1)} Ω</div><p class="formula">${f}</p>
        <table class="kv"><tr><td>Tierra de servicio ≤ 20 Ω</td><td>${ok(R <= 20)}</td></tr>
        <tr><td>Tierra de servicio ≤ 80 Ω (casos del punto 6.2)</td><td>${ok(R <= 80)}</td></tr>
        ${rtp ? `<tr><td>RTP máx. = 50 V / I0</td><td>${fmt(rtp, 1)} Ω ${ok(R <= rtp)}</td></tr>` : ''}</table>
        <p class="note">Es una estimación. El valor real se debe medir al poner en servicio (RIC N°06, 8.14 y 9.2).</p>
        ${ref('RIC N°06, tabla 6.4, puntos 6.1, 6.2 y 7.3.')}`;
    },
  },
  {
    id: 'motor', icon: '⚙️', titulo: 'Motores', sub: 'RIC N°07 · 1,25 × In',
    fields: [
      sistemaField,
      { id: 'unidad', label: 'Potencia en', type: 'seg', options: [['kW', 'kW'], ['HP', 'HP']], def: 'kW' },
      { id: 'Pot', label: 'Potencia del motor (en el eje)' },
      { id: 'V', label: 'Tensión (V)', def: '380' },
      { id: 'fp', label: 'Factor de potencia', def: '0,85' },
      { id: 'eta', label: 'Rendimiento (%)', def: '88' },
      { id: 'Iplaca', label: 'Corriente de placa (A), opcional', hint: 'Si la conoces, se usa en lugar de la calculada (RIC N°07, 5.3.1).' },
      { id: 'regimen', label: 'Régimen', type: 'select', options: [['permanente', 'Permanente'], ...opts(D.FACTORES_MOTOR)], def: 'permanente' },
      { id: 'periodo', label: 'Período de funcionamiento', type: 'select', options: D.PERIODOS_MOTOR.map((p, i) => [String(i), p]), def: '0', show: (v) => v.regimen !== 'permanente' },
      { id: 'fs', label: 'Factor de servicio ≥ 1,15', type: 'seg', options: [['si', 'Sí'], ['no', 'No']], def: 'si' },
    ],
    ejemplo: { sistema: 'tri', unidad: 'HP', Pot: '10', V: '380', fp: '0,85', eta: '88', regimen: 'permanente', fs: 'si' },
    ejemploTxt: 'Bomba de 10 HP trifásica a 380 V, régimen permanente.',
    calc(v) {
      if ((!v.Pot && !v.Iplaca) || !v.V) return null;
      const PkW = v.Pot ? (v.unidad === 'HP' ? v.Pot * 0.746 : v.Pot) : null;
      const In = v.Iplaca || C.corrienteMotor({ PkW, V: v.V, fp: v.fp || 0.85, eta: (v.eta || 100) / 100, sistema: v.sistema });
      const c = C.conductorMotor({ In, regimen: v.regimen, periodo: Number(v.periodo || 0) });
      const s = C.protectorSobrecarga({ In, fs115: v.fs === 'si' });
      const hp = PkW ? PkW / 0.746 : null;
      return `<div class="big">In = ${fmt(In)} A</div>
        <table class="kv"><tr><td>Corriente para el conductor</td><td>${c.Idis == null ? 'Factor no definido' : `${fmt(c.Idis)} A (× ${fmt(c.factor)})`}</td></tr>
        <tr><td>Protector de sobrecarga, ajuste máx.</td><td>${fmt(s.Imax)} A (× ${fmt(s.factor)})</td></tr>
        ${hp != null && hp > 3 ? '<tr><td>Sección mínima (> 3 HP)</td><td>2,5 mm²</td></tr>' : ''}
        ${In >= 3 ? '<tr><td>Protecciones exigidas</td><td>Termomagnético y guardamotor dedicados</td></tr>' : ''}</table>
        <p class="note">Usa la corriente para el conductor en la calculadora de sección de conductor.</p>
        ${ref('RIC N°07, puntos 5.4.11, 5.5.1 a 5.5.3, tabla 7.1 y punto 5.6.1.2.')}`;
    },
  },
  {
    id: 'ducto', icon: '🚇', titulo: 'Ducto y llenado', sub: 'RIC N°04 · Tablas 4.17 a 4.21',
    fields: [
      { id: 'modo', label: 'Calcular', type: 'seg', options: [['tabla', 'Diámetro de ducto'], ['manual', 'Verificar llenado']], def: 'tabla' },
      { id: 'familia', label: 'Tipo de cable', type: 'select', options: [['dom', 'H07V / H07Z1 (domiciliario, tabla 4.17)'], ['fuerza', 'RV-K / RZ1-K (fuerza, tabla 4.19)']], def: 'dom', show: (v) => v.modo === 'tabla' },
      { id: 'S1', label: 'Sección de los conductores (mm²)', type: 'select', options: Object.keys(D.DUCTOS.dom.filas).map((k) => [k, `${k.replace('.', ',')} mm²`]), def: '2.5', show: (v) => v.modo === 'tabla' },
      { id: 'n1', label: 'Cantidad de conductores (incluye neutro y tierra)', def: '3', show: (v) => v.modo === 'tabla' },
      { id: 'S2', label: 'Otra sección, opcional (mm²)', type: 'select', options: [['', 'Ninguna'], ...Object.keys(D.DUCTOS.dom.filas).map((k) => [k, `${k.replace('.', ',')} mm²`])], def: '', show: (v) => v.modo === 'tabla' },
      { id: 'n2', label: 'Cantidad de esa otra sección', show: (v) => v.modo === 'tabla' && v.S2 },
      { id: 'cond', label: '¿Cómo irá el ducto?', type: 'select', options: Object.entries(D.TIPO_DUCTO).map(([k, t]) => [k, t.nombre]), def: 'embutido', show: (v) => v.modo === 'tabla' },
      { id: 'dDucto', label: 'Diámetro interior del ducto (mm)', show: (v) => v.modo === 'manual' },
      { id: 'c1', label: 'Cantidad de conductores tipo 1', show: (v) => v.modo === 'manual' }, { id: 'd1', label: 'Diámetro exterior tipo 1 (mm)', hint: 'Con aislación. Ver ficha del fabricante o tablas 4.17 a 4.20.', show: (v) => v.modo === 'manual' },
      { id: 'c2', label: 'Cantidad de conductores tipo 2, opcional', show: (v) => v.modo === 'manual' }, { id: 'd2', label: 'Diámetro exterior tipo 2 (mm)', show: (v) => v.modo === 'manual' },
    ],
    ejemplo: { modo: 'tabla', familia: 'dom', S1: '2.5', n1: '6', S2: '1.5', n2: '3', cond: 'embutido' },
    ejemploTxt: 'Dos circuitos de enchufes (F, N, T en 2,5 mm²) y uno de iluminación (1,5 mm²) en el mismo tubo.',
    calc(v) {
      if (v.modo === 'tabla') {
        if (!v.S1 || !v.n1) return null;
        const cables = [{ familia: v.familia, S: v.S1, n: v.n1 }];
        if (v.S2 && v.n2) cables.push({ familia: v.familia, S: v.S2, n: v.n2 });
        const sub = v.cond === 'subterraneo';
        const r = C.dimensionarDucto(cables, { subterraneo: sub });
        if (!r || r.d == null) return '<p class="warn">Supera el ducto más grande de la tabla. Divide en más ductos o usa bandeja.</p>';
        const activos = cables.reduce((a, c) => a + c.n, 0);
        const td = D.TIPO_DUCTO[v.cond || 'embutido'];
        const tabla = sub ? 'tabla 4.29 (cables RV-K / RZ1-K)' : `tabla ${D.DUCTOS[v.familia].tabla} (cables ${D.DUCTOS[v.familia].cables})`;
        return `<div class="big">Ducto Ø ${r.d} mm</div>
          ${sub && v.familia === 'dom' ? '<p class="warn">Enterrado no se pueden usar H07V, H07Z1 ni THHN. Usa RV-K o RZ1-K; el diámetro se calculó con esos cables.</p>' : ''}
          <table class="kv"><tr><td>Conductores</td><td>${r.n}</td></tr><tr><td>Criterio</td><td>${r.metodo}</td></tr>
          ${sub ? '<tr><td>Diámetro mínimo enterrado</td><td>25 mm</td></tr>' : ''}</table>
          <h4>Tipo de ducto: ${td.nombre.toLowerCase()}</h4>
          <p>${td.ducto}</p>
          <ul>${td.items.map((x) => `<li>${x}</li>`).join('')}</ul>
          <p class="note">Diámetro nominal del ducto. ${activos > 3 ? 'Con más de 3 conductores activos en el mismo ducto aplica el factor fn de la tabla 4.6 (0,8 de 4 a 6 conductores) a la capacidad de cada conductor. El neutro de un circuito trifásico y la tierra no se cuentan como activos. ' : ''}En lugares de reunión de personas, la tubería no metálica debe ser libre de halógenos (5.5).</p>
          ${ref(`${td.ref}; ${tabla}.`)}`;
      }
      if (!v.dDucto || !v.c1 || !v.d1) return null;
      const cond = [{ cantidad: v.c1, diametro: v.d1 }];
      if (v.c2 && v.d2) cond.push({ cantidad: v.c2, diametro: v.d2 });
      const r = C.ocupacionDucto({ dDucto: v.dDucto, conductores: cond });
      return `<div class="big">${fmt(r.pct, 1)} % ${ok(r.cumple)}</div>
        <table class="kv"><tr><td>Conductores</td><td>${r.n}</td></tr><tr><td>Área ocupada</td><td>${fmt(r.Acond, 1)} mm²</td></tr>
        <tr><td>Área del ducto</td><td>${fmt(r.Aducto, 1)} mm²</td></tr><tr><td>Límite</td><td>${r.limite} %</td></tr></table>
        <p class="note">Incluye el conductor de tierra. En tuberías de unión de tableros de hasta 1 m se acepta 60%. Sobre 3 conductores activos aplica fn (tabla 4.6).</p>
        ${ref('RIC N°04, punto 7.16.1.14 y tabla 4.21.')}`;
    },
  },
  {
    id: 'aislamiento', icon: '🔍', titulo: 'Resistencia de aislamiento', sub: 'RIC N°19 · Tabla 19.1',
    fields: [
      { id: 'id', label: 'Tensión nominal del circuito', type: 'select', options: D.AISLAMIENTO.map((a) => [a.id, a.nombre]), def: 'bt' },
      { id: 'MOhm', label: 'Valor medido (MΩ)' },
    ],
    ejemplo: { id: 'bt', MOhm: '0,8' }, ejemploTxt: 'Circuito de 220 V medido con megóhmetro a 500 V CC.',
    calc(v) {
      if (v.MOhm == null) return null;
      const r = C.verificarAislamiento(v);
      return `<div class="big">${fmt(v.MOhm)} MΩ ${ok(r.cumple)}</div>
        <table class="kv"><tr><td>Tensión de ensayo</td><td>${r.ensayo} V CC</td></tr><tr><td>Mínimo exigido</td><td>≥ ${fmt(r.min)} MΩ</td></tr></table>
        <p class="note">Mide con los aparatos desconectados, entre conductores activos y entre cada uno y tierra.</p>
        ${ref('RIC N°19, punto 7.3 y tabla 19.1.')}`;
    },
  },
];

function tablaSuelos() {
  return `<details><summary>Valores orientativos por tipo de terreno (tabla 6.2)</summary><table class="grid"><tr><th>Terreno</th><th>Ω·m</th></tr>${D.RESISTIVIDAD_SUELOS.map(([n, r]) => `<tr><td>${n}</td><td>${r}</td></tr>`).join('')}</table></details>`;
}

// ---------- Render ----------
const app = $('#app');
const STORE = 'ric-calc-v1';
const state = (() => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; } })();
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch {} };

function home() {
  $('#title').textContent = 'Calculadoras RIC';
  $('#back').hidden = true;
  app.innerHTML = `<div id="aviso-app"></div><p class="intro">Cálculos para instalaciones de consumo según los pliegos técnicos RIC de la SEC.</p>
    <a class="hero" href="#/instalacion"><span class="ic">🏗️</span><span><b>Nueva instalación</b><small>Responde unas preguntas y obtén circuitos, protecciones, tablero, conductores, ductos y materiales según RIC.</small></span></a>
    <a class="hero cot-hero" href="#/cotizaciones"><span class="ic">🧾</span><span><b>Cotizaciones</b><small>Arma cotizaciones profesionales de instalaciones y mantenciones, con IVA o boleta de honorarios, y envíalas en PDF.</small></span></a>
    <a class="hero memo-hero" href="#/memoria"><span class="ic">📐</span><span><b>Memoria de cálculo</b><small>Industrias, comercios y viviendas: cuadro de cargas, factor de potencia, alimentadores, cortocircuito, canalizaciones y puesta a tierra, con PDF.</small></span></a>
    <a class="hero alt" href="#/preguntas"><span class="ic">💬</span><span><b>Preguntas RIC</b><small>Escribe una duda, por ejemplo "a qué altura va la canalización", y ve los puntos del pliego que la responden.</small></span></a>
    <div class="tiles">${CALCS.map((c) => `<a class="tile" href="#/${c.id}"><span class="ic">${c.icon}</span><b>${c.titulo}</b><small>${c.sub}</small></a>`).join('')}</div>
    <p class="disclaimer">Herramienta de apoyo. Los resultados no reemplazan el proyecto firmado por un instalador autorizado ni la revisión del pliego vigente.</p>`;
  avisoVersion();
}

// En la app Android: avisa si hay un APK más nuevo publicado
let versionWeb;
async function avisoVersion() {
  if (!esNativo()) return;
  versionWeb ??= await versionNueva();
  const el = $('#aviso-app');
  if (!versionWeb || !el) return;
  el.innerHTML = `<button type="button" class="aviso-app">⬆ Hay una versión nueva de la app (${versionWeb}). Toca aquí para descargarla e instalarla encima: tus datos se mantienen.</button>`;
  el.firstChild.onclick = () => abrirExterno(APK_URL);
}

function fieldHTML(f, v) {
  if (f.show && !f.show(v)) return '';
  const val = v[f.id] ?? '';
  const options = typeof f.options === 'function' ? f.options(v) : f.options;
  let input;
  if (f.type === 'seg') {
    input = `<div class="seg">${options.map(([k, l]) => `<button type="button" data-id="${f.id}" data-val="${k}" class="${val === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  } else if (f.type === 'select') {
    input = `<select name="${f.id}">${options.map(([k, l]) => `<option value="${k}" ${String(val) === k ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  } else if (f.type === 'combo') {
    input = `<input name="${f.id}" inputmode="decimal" value="${val}" list="dl-${f.id}" autocomplete="off"><datalist id="dl-${f.id}">${options.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</datalist>`;
  } else {
    input = `<input name="${f.id}" inputmode="decimal" value="${val}" autocomplete="off">`;
  }
  return `<label class="field"><span>${f.label}</span>${input}${f.hint ? `<small>${f.hint}</small>` : ''}</label>`;
}

function values(calc) {
  const raw = state[calc.id];
  const out = {};
  for (const f of calc.fields) {
    const r = raw[f.id];
    out[f.id] = f.type === 'seg' || (f.type === 'select' && !/^[\d.]+$/.test(r ?? '')) ? r : num(r);
  }
  // Selects que son numéricos pero se usan como texto
  if ('tipo' in out && typeof out.tipo === 'number') out.tipo = String(out.tipo);
  if ('id' in out && typeof out.id === 'number') out.id = String(out.id);
  return out;
}

function ensureDefaults(calc) {
  state[calc.id] ??= Object.fromEntries(calc.fields.filter((f) => f.def != null).map((f) => [f.id, f.def]));
  const s = state[calc.id];
  for (const f of calc.fields) if (f.def != null && s[f.id] === undefined) s[f.id] = f.def;
  // Método válido para el tipo de cable
  if (calc.id === 'conductor' && !(s.metodo in D.AMPACIDAD[s.tipo])) s.metodo = 'B1';
}

function view(calc) {
  ensureDefaults(calc);
  $('#title').textContent = calc.titulo;
  $('#back').hidden = false;
  const raw = state[calc.id];
  app.innerHTML = `<form class="calc" autocomplete="off">
      ${calc.nota ? `<p class="note">${calc.nota}</p>` : ''}
      ${calc.fields.map((f) => fieldHTML(f, raw)).join('')}
      <div class="actions"><button type="button" id="ej">Cargar ejemplo</button><button type="button" id="clr" class="ghost">Limpiar</button></div>
    </form>
    <section id="res" class="result"></section>`;
  const form = $('form', app);
  form.addEventListener('input', (e) => {
    if (e.target.tagName === 'SELECT') return;
    raw[e.target.name] = e.target.value;
    raw._ej = false;
    compute(calc);
  });
  form.addEventListener('change', (e) => { if (e.target.tagName === 'SELECT') { raw[e.target.name] = e.target.value; raw._ej = false; rerender(calc); } });
  form.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-id]');
    if (b) { raw[b.dataset.id] = b.dataset.val; raw._ej = false; rerender(calc); }
  });
  $('#ej').onclick = () => { state[calc.id] = { ...Object.fromEntries(calc.fields.filter((f) => f.def != null).map((f) => [f.id, f.def])), ...calc.ejemplo, _ej: true }; view(calc); $('#res').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  $('#clr').onclick = () => { delete state[calc.id]; view(calc); };
  compute(calc);
}

function rerender(calc) {
  const y = window.scrollY;
  view(calc);
  window.scrollTo(0, y);
}

function compute(calc) {
  const res = $('#res');
  let html = null;
  try { html = calc.calc(values(calc)); } catch (err) { console.error(err); html = '<p class="warn">Revisa los datos ingresados.</p>'; }
  const ej = state[calc.id]._ej ? `<p class="example">💡 Ejemplo: ${calc.ejemploTxt}</p>` : '';
  save();
  res.innerHTML = html ? ej + html : '<p class="placeholder">Completa los datos para ver el resultado.</p>';
}

function route() {
  const id = location.hash.replace(/^#\/?/, '');
  const calc = CALCS.find((c) => c.id === id);
  if (id.startsWith('cotizaciones')) { $('#back').hidden = false; rutaCotizaciones(app, id.split('/')[1], { state, setTitle: (t) => { $('#title').textContent = t; } }); }
  else if (id === 'preguntas') { $('#back').hidden = false; vistaBuscador(app, (t) => { $('#title').textContent = t; }); }
  else if (id === 'memoria') { $('#back').hidden = false; vistaMemoria(app, state, save, (t) => { $('#title').textContent = t; }); }
  else if (id === 'instalacion') { $('#back').hidden = false; vistaAsistente(app, state, save, (t) => { $('#title').textContent = t; }); }
  else calc ? view(calc) : home();
  window.scrollTo(0, 0);
}

$('#back').onclick = () => { location.hash = location.hash.startsWith('#/cotizaciones/') ? destinoAtras() : ''; };
window.addEventListener('hashchange', route);
route();

// Botón atrás de Android: hace lo mismo que la flecha ‹ y, en el inicio, minimiza la app
iniciarNativo({ atras: (salir) => { const b = $('#back'); if (!b.hidden) b.click(); else salir(); } });

if ('serviceWorker' in navigator && location.protocol !== 'file:' && !esNativo()) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
