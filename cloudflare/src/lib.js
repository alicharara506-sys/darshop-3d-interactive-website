// Small helpers shared by the API Worker.

export class HttpError extends Error {
  constructor(status, message, code) { super(message); this.status = status; this.code = code || message; }
}
export const fail = (status, message, code) => { throw new HttpError(status, message, code); };

export const now = () => new Date().toISOString();
export const round2 = n => Math.round(Number(n) * 100) / 100;

// D1 stores booleans as 0/1; the website and the admin panel expect true/false.
const BOOLS = ['active', 'featured', 'coming_soon', 'handled'];
export function shape(row) {
  if (!row) return row;
  for (const k of BOOLS) if (k in row) row[k] = Boolean(row[k]);
  return row;
}
export const shapeAll = rows => rows.map(shape);

// Turn database errors into the same codes the Supabase version used, so the admin panel's
// messages ("this category already exists", "products still use it") keep working.
export function dbError(e) {
  const m = String(e?.message || e);
  if (/UNIQUE constraint failed/i.test(m)) return new HttpError(409, 'Already exists', '23505');
  if (/FOREIGN KEY constraint failed/i.test(m)) return new HttpError(409, 'Still in use', '23503');
  if (/CHECK constraint failed/i.test(m)) return new HttpError(400, 'A value is not allowed', '23514');
  if (/NOT NULL constraint failed/i.test(m)) return new HttpError(400, 'A required value is missing', '23502');
  return e;
}

export async function readJson(req) {
  try { return await req.json(); } catch { fail(400, 'The request body must be JSON', 'BAD_JSON'); }
}

// Keep only the allowed columns from what the admin panel sent, with 0/1 for booleans.
export function pick(body, allowed) {
  const out = {};
  for (const k of allowed) {
    if (!(k in (body || {}))) continue;
    let v = body[k];
    if (typeof v === 'boolean') v = v ? 1 : 0;
    if (typeof v === 'string') { v = v.trim(); if (v === '') v = null; }
    if (v !== null && typeof v === 'object') fail(400, `Bad value for ${k}`, 'BAD_VALUE');
    out[k] = v;
  }
  return out;
}

const enc = new TextEncoder();
export const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
export const unhex = s => new Uint8Array(s.match(/../g).map(h => parseInt(h, 16)));
export const randomHex = (bytes = 32) => hex(crypto.getRandomValues(new Uint8Array(bytes)));
export const sha256 = async text => hex(await crypto.subtle.digest('SHA-256', enc.encode(text)));

// PBKDF2-SHA256, the same recipe tools/add-staff.mjs uses to save the password.
export async function hashPassword(password, saltHex, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations }, key, 256));
}
export function sameText(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Order reference: PREFIX-YYMMDD-XXXX, with the date in Beirut.
export function orderRef(prefix = 'DAR') {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Beirut', year: '2-digit', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date()).map(p => [p.type, p.value]));
  const tail = randomHex(2).toUpperCase();
  return `${prefix}-${parts.year}${parts.month}${parts.day}-${tail}`;
}

export const PHONE_RE = /^\+?[0-9 -]{7,20}$/;
export const text = (v, max = 4000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

// Lebanese phone numbers in any form (+961 70 123 456, 0096170123456, 070123456, 70123456)
// reduce to the same local digits, so a customer can track an order however they type it.
export function localPhone(v) {
  let d = String(v || '').replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('961') && d.length > 8) d = d.slice(3);
  return d.replace(/^0+/, '');
}
