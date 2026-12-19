// ============================================================
// جلسات دخول الإدارة لنسق — مشتركة بين نظام العملاء ولوحة الإدارة وأدوات الذكاء الاصطناعي.
// الرمز = وقت الانتهاء + توقيع HMAC بسرّ لا يعرفه إلا الخادم.
// الملفات التي يبدأ اسمها بـ _ داخل مجلد api لا تتحول إلى روابط عامة في Vercel.
// ============================================================
import crypto from 'node:crypto';

export const SESSION_HOURS = 12;

function secret() {
  return process.env.CRM_SESSION_SECRET || ('nsaq-crm:' + process.env.CRM_ADMIN_PASSWORD);
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex');
}

export function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

export function makeToken() {
  const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000);
  return exp + '.' + sign(exp);
}

export function validToken(token) {
  if (!process.env.CRM_ADMIN_PASSWORD) return false;
  if (!token || typeof token !== 'string') return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}

export function bearer(req) {
  return String((req.headers && req.headers.authorization) || '').replace(/^Bearer\s+/i, '');
}

export function isAdminRequest(req) {
  return validToken(bearer(req));
}
