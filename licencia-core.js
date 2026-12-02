// Lógica de los códigos de prueba que caducan. Sin servidor, sin internet.
// El código lleva dentro su fecha de vencimiento y va firmado (Ed25519) con una
// clave que solo tiene el autor. La app trae solo la clave PÚBLICA, que sirve
// para VERIFICAR el código, nunca para crearlo. Este archivo no toca la pantalla:
// las mismas funciones se usan en la app, en la herramienta generadora y en las pruebas.

// Clave pública de la app de prueba (verificar). La clave privada vive fuera del repositorio.
export const CLAVE_PUBLICA = 'Vg+DjpDan484fWnE0kgvoixJUbW6pZ6J2zkmyG3kLZs=';
export const PREFIJO = 'RICP1.';
// Margen de tolerancia para el reloj del teléfono (12 horas en milisegundos).
export const TOLERANCIA_MS = 12 * 60 * 60 * 1000;

function bytesABase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoaCompat(s);
}
function base64ABytes(b64) {
  const s = atobCompat(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}
// base64 / base64url en navegador y en Node (sin depender de window).
function btoaCompat(s) {
  if (typeof btoa === 'function') return btoa(s);
  return Buffer.from(s, 'binary').toString('base64');
}
function atobCompat(b64) {
  if (typeof atob === 'function') return atob(b64);
  return Buffer.from(b64, 'base64').toString('binary');
}
const aUrl = (b64) => b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deUrl = (u) => {
  let b = u.replace(/-/g, '+').replace(/_/g, '/');
  while (b.length % 4) b += '=';
  return b;
};
function textoABytes(txt) {
  if (typeof TextEncoder === 'function') return new TextEncoder().encode(txt);
  return new Uint8Array(Buffer.from(txt, 'utf8'));
}
function bytesATexto(bytes) {
  if (typeof TextDecoder === 'function') return new TextDecoder().decode(bytes);
  return Buffer.from(bytes).toString('utf8');
}

// Fecha de vencimiento interpretada hasta el final de ese día (hora local del teléfono).
function finDelDia(iso) {
  const [a, m, d] = String(iso).split('-').map(Number);
  return new Date(a, m - 1, d, 23, 59, 59, 999).getTime();
}
function inicioDelDia(iso) {
  const [a, m, d] = String(iso).split('-').map(Number);
  return new Date(a, m - 1, d, 0, 0, 0, 0).getTime();
}

// Crea un código firmado. Solo la herramienta del autor usa esto, con la clave privada.
// datos: { exp: 'YYYY-MM-DD', id?: 'etiqueta', emi?: 'YYYY-MM-DD' }
export function firmarCodigo(datos, claveSecretaB64, nacl) {
  const payload = { exp: datos.exp };
  if (datos.id) payload.id = String(datos.id);
  payload.emi = datos.emi || new Date().toISOString().slice(0, 10);
  const payloadBytes = textoABytes(JSON.stringify(payload));
  const secreta = base64ABytes(claveSecretaB64);
  const firma = nacl.sign.detached(payloadBytes, secreta);
  return PREFIJO + aUrl(bytesABase64(payloadBytes)) + '.' + aUrl(bytesABase64(firma));
}

// Separa un código en sus partes. Lanza error si el formato no es válido.
// Es tolerante con cómo llega pegado desde WhatsApp u otras apps:
// quita caracteres invisibles (zero-width, NBSP, marcas de dirección) y espacios,
// y extrae solo el código aunque la persona pegue el mensaje completo alrededor.
export function parsearCodigo(codigo) {
  const txt = String(codigo || '')
    .replace(/[​-‏‪-‮⁠ ﻿]/g, '')
    .replace(/\s+/g, '');
  // 1) Con prefijo RICP1. en cualquier parte del texto pegado.
  let nucleo = null;
  const conPrefijo = txt.match(/RICP1\.([A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)/);
  if (conPrefijo) nucleo = conPrefijo[1];
  // 2) Si falta el prefijo, busca dos bloques base64url (payload.firma) largos.
  if (!nucleo) {
    const sinPrefijo = txt.match(/[A-Za-z0-9_-]{24,}\.[A-Za-z0-9_-]{24,}/);
    if (sinPrefijo) nucleo = sinPrefijo[0];
  }
  if (!nucleo) throw new Error('formato');
  const partes = nucleo.split('.');
  if (partes.length !== 2) throw new Error('formato');
  const payloadBytes = base64ABytes(deUrl(partes[0]));
  const firmaBytes = base64ABytes(deUrl(partes[1]));
  let datos;
  try { datos = JSON.parse(bytesATexto(payloadBytes)); } catch { throw new Error('formato'); }
  if (!datos || !datos.exp) throw new Error('formato');
  return { payloadBytes, firmaBytes, datos };
}

// Evalúa un código: comprueba firma, vencimiento y que no hayan atrasado el reloj.
// Devuelve { ok, motivo, venceMs, diasRestantes }.
// motivo: 'ok' | 'formato' | 'firma' | 'vencido' | 'reloj'
export function evaluarCodigo({ codigo, ahoraMs, ultimaFechaMs = 0, clavePublicaB64 = CLAVE_PUBLICA, nacl }) {
  let partes;
  try { partes = parsearCodigo(codigo); } catch { return { ok: false, motivo: 'formato' }; }
  const pub = base64ABytes(clavePublicaB64);
  const firmaOk = nacl.sign.detached.verify(partes.payloadBytes, partes.firmaBytes, pub);
  if (!firmaOk) return { ok: false, motivo: 'firma' };

  const venceMs = finDelDia(partes.datos.exp);
  // Reloj atrasado: antes de la fecha de emisión del código, o antes de la última fecha ya vista.
  if (partes.datos.emi && ahoraMs < inicioDelDia(partes.datos.emi) - TOLERANCIA_MS) {
    return { ok: false, motivo: 'reloj', venceMs };
  }
  if (ultimaFechaMs && ahoraMs < ultimaFechaMs - TOLERANCIA_MS) {
    return { ok: false, motivo: 'reloj', venceMs };
  }
  if (ahoraMs > venceMs) return { ok: false, motivo: 'vencido', venceMs };

  // Días de calendario hasta el vencimiento (0 = vence hoy).
  const hoy = new Date(ahoraMs);
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  const diasRestantes = Math.max(0, Math.round((inicioDelDia(partes.datos.exp) - inicioHoy) / 86400000));
  return { ok: true, motivo: 'ok', venceMs, diasRestantes, id: partes.datos.id || '' };
}
