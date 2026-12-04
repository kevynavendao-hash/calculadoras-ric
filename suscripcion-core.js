// Reglas de acceso de la app oficial con suscripción de Google Play (sin pantalla: se puede probar en Node).

export const DIA = 86400000;
// Con la suscripción ya confirmada, la app abre sin esperar a Google Play durante estos días
// (y la vuelve a confirmar en segundo plano). Sin internet, sigue abriendo hasta GRACIA_SIN_RED.
export const REVALIDAR = 1 * DIA;
export const GRACIA_SIN_RED = 7 * DIA;

/**
 * Decide qué mostrar al abrir la app.
 *  cache: { activa, verificadoMs } último estado confirmado con Google Play (o null)
 * Devuelve { entrar, revisar }: entrar sin esperar y revisar con Google Play (en segundo plano o antes de decidir).
 */
export function decidirAcceso({ cache = null, ahoraMs = Date.now(), enLinea = true }) {
  if (cache?.activa && Number.isFinite(cache.verificadoMs) && cache.verificadoMs <= ahoraMs + DIA) {
    const edad = ahoraMs - cache.verificadoMs;
    if (edad < REVALIDAR) return { entrar: true, revisar: false, motivo: 'suscripcion' };
    if (!enLinea && edad < GRACIA_SIN_RED) return { entrar: true, revisar: false, motivo: 'sin-red' };
    if (enLinea && edad < GRACIA_SIN_RED) return { entrar: true, revisar: true, motivo: 'suscripcion' };
  }
  return { entrar: false, revisar: true, motivo: 'consultar' };
}

/** Ordena y describe los planes que entrega Google Play para la pantalla de suscripción. */
export function resumenPlanes(planes = []) {
  const base = {};
  for (const p of planes) {
    if (!p?.plan || !p.precio) continue;
    const prev = base[p.plan];
    // Si hay varias ofertas del mismo plan, la que trae prueba gratis manda
    if (!prev || (p.diasPrueba || 0) > (prev.diasPrueba || 0)) base[p.plan] = p;
  }
  const m = base.mensual; const a = base.anual;
  const out = [];
  if (m) out.push({ ...m, titulo: 'Mensual', detalle: `${m.precio} al mes` });
  if (a) {
    let ahorro = '';
    if (m?.micros && a.micros && m.moneda === a.moneda) {
      const pct = Math.round((1 - a.micros / (12 * m.micros)) * 100);
      if (pct > 0) ahorro = `Ahorras ${pct}%`;
    }
    out.push({ ...a, titulo: 'Anual', detalle: `${a.precio} al año`, ahorro, recomendado: true });
  }
  return out;
}

// Cierre de las apps que no son de Google Play.
//  - APK de prueba (códigos que caducan): se cierra el 17-12-2026 a las 00:00 de Chile (UTC-3 en verano).
//    Se puede mover con "cierrePrueba" en version.json.
//  - APK de GitHub (código fijo): sigue activa hasta que la app de Google Play esté publicada. No tiene fecha
//    propia: se cierra solo cuando se pone "cierre": "AAAA-MM-DDTHH:MM:SS-03:00" en version.json.
export const CIERRE_PRUEBA = '2026-12-17T00:00:00-03:00';
export const ID_PLAY = 'cl.ric.calculadoras.play';
export const URL_PLAY = `https://play.google.com/store/apps/details?id=${ID_PLAY}`;

/** Estado del cierre: 'abierta' (sin aviso), 'aviso' (quedan pocos días) o 'cerrada'. Sin fecha válida: 'abierta'. */
export function estadoCierre({ ahoraMs = Date.now(), cierre = null, avisoDias = 30 } = {}) {
  const fin = cierre ? Date.parse(cierre) : NaN;
  if (!Number.isFinite(fin)) return { estado: 'abierta', dias: Infinity, finMs: null };
  const dias = Math.ceil((fin - ahoraMs) / DIA);
  if (ahoraMs >= fin) return { estado: 'cerrada', dias: 0, finMs: fin };
  return { estado: dias <= avisoDias ? 'aviso' : 'abierta', dias, finMs: fin };
}
