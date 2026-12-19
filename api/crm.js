// ============================================================
// Vercel Serverless Function — دخول الإدارة + نظام العملاء (CRM) + بيانات التسعير لنسق للأعمال
// ------------------------------------------------------------
// - الدخول يُتحقق منه على الخادم فقط (كلمة المرور لا تظهر في كود الموقع).
// - البيانات تُحفظ في قاعدة Redis مربوطة بمشروع Vercel نفسه
//   (Vercel → Storage → Upstash Redis)، وليست في متصفح المستخدم.
//
// متغيرات البيئة المطلوبة في Vercel → Settings → Environment Variables:
//   CRM_ADMIN_PASSWORD   كلمة مرور دخول الإدارة (إلزامي)
//   CRM_SESSION_SECRET   نص عشوائي طويل لتوقيع جلسات الدخول (اختياري، يُنصح به)
//   KV_REST_API_URL / KV_REST_API_TOKEN  تُضاف تلقائياً عند ربط قاعدة Redis بالمشروع
//   (أو UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN)
// ============================================================
import crypto from 'node:crypto';
import { PRICING_FACTORS, DEFAULT_PACKAGES } from './_pricing.js';

const DATA_KEY = 'nsaq:crm:data';
const PACKAGES_KEY = 'nsaq:pricing:packages';
const SESSION_HOURS = 12;

function getStore() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

async function redis(store, command) {
  const r = await fetch(store.url, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + store.token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command)
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok || data.error) throw new Error(data.error || ('Redis HTTP ' + r.status));
  return data.result;
}

function secret() {
  return process.env.CRM_SESSION_SECRET || ('nsaq-crm:' + process.env.CRM_ADMIN_PASSWORD);
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex');
}

function makeToken() {
  const exp = String(Date.now() + SESSION_HOURS * 3600 * 1000);
  return exp + '.' + sign(exp);
}

function safeEqual(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  return ba.length === bb.length && crypto.timingSafeEqual(ba, bb);
}

function validToken(token) {
  if (!token || typeof token !== 'string') return false;
  const [exp, sig] = token.split('.');
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  return safeEqual(sig, sign(exp));
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'استخدم POST.' });
    return;
  }
  if (!process.env.CRM_ADMIN_PASSWORD) {
    res.status(500).json({ error: 'لم تُضبط كلمة مرور الإدارة بعد (CRM_ADMIN_PASSWORD) في إعدادات Vercel.' });
    return;
  }

  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  if (!body || !body.action) {
    res.status(400).json({ error: 'صيغة الطلب غير صحيحة.' });
    return;
  }

  // ---- تسجيل الدخول ----
  if (body.action === 'login') {
    if (!safeEqual(body.password || '', process.env.CRM_ADMIN_PASSWORD)) {
      await sleep(800); // إبطاء محاولات التخمين
      res.status(401).json({ error: 'كلمة المرور غير صحيحة.' });
      return;
    }
    res.status(200).json({ token: makeToken(), hours: SESSION_HOURS });
    return;
  }

  // ---- كل ما بعد هذا يتطلب جلسة صالحة ----
  const auth = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!validToken(auth)) {
    res.status(401).json({ error: 'انتهت الجلسة، سجّل الدخول من جديد.' });
    return;
  }

  // ---- التحقق من صلاحية الجلسة فقط ----
  if (body.action === 'verify') {
    res.status(200).json({ ok: true });
    return;
  }

  const store = getStore();

  // ---- بيانات التسعير (لوحة الإدارة وحاسبة عرض السعر) ----
  if (body.action === 'pricing') {
    let packages = DEFAULT_PACKAGES;
    if (store) {
      try {
        const raw = await redis(store, ['GET', PACKAGES_KEY]);
        if (raw) { const p = JSON.parse(raw); if (Array.isArray(p) && p.length) packages = p; }
      } catch (e) { /* نستخدم الافتراضي */ }
    }
    res.status(200).json({ factors: PRICING_FACTORS, packages: packages });
    return;
  }

  if (!store) {
    res.status(500).json({ error: 'لم تُربط قاعدة البيانات بعد. من Vercel: Storage ← Upstash Redis ← اربطها بمشروع nsaq-site.' });
    return;
  }

  try {
    if (body.action === 'load') {
      const raw = await redis(store, ['GET', DATA_KEY]);
      const data = raw ? JSON.parse(raw) : { clients: [], updatedAt: 0 };
      res.status(200).json(data);
      return;
    }

    if (body.action === 'save') {
      const incoming = body.data;
      if (!incoming || !Array.isArray(incoming.clients)) {
        res.status(400).json({ error: 'بيانات غير صالحة.' });
        return;
      }
      // منع الكتابة فوق تعديلات أحدث من جهاز آخر
      const raw = await redis(store, ['GET', DATA_KEY]);
      const current = raw ? JSON.parse(raw) : { updatedAt: 0 };
      if ((current.updatedAt || 0) !== (body.baseUpdatedAt || 0)) {
        res.status(409).json({ error: 'تم تعديل البيانات من جهاز آخر. أعد تحميل الصفحة ثم كرّر التعديل.' });
        return;
      }
      const toSave = { clients: incoming.clients, updatedAt: Date.now() };
      const json = JSON.stringify(toSave);
      if (json.length > 900000) {
        res.status(413).json({ error: 'حجم البيانات كبير جداً.' });
        return;
      }
      await redis(store, ['SET', DATA_KEY, json]);
      // نسخة احتياطية يومية تُحفظ 90 يوماً
      const day = new Date().toISOString().slice(0, 10);
      await redis(store, ['SET', DATA_KEY + ':backup:' + day, json, 'EX', String(90 * 86400)]);
      res.status(200).json({ updatedAt: toSave.updatedAt });
      return;
    }

    if (body.action === 'savePackages') {
      if (!Array.isArray(body.packages) || !body.packages.length) {
        res.status(400).json({ error: 'قائمة الباقات غير صالحة.' });
        return;
      }
      const json = JSON.stringify(body.packages);
      if (json.length > 200000) { res.status(413).json({ error: 'حجم البيانات كبير جداً.' }); return; }
      await redis(store, ['SET', PACKAGES_KEY, json]);
      res.status(200).json({ ok: true });
      return;
    }

    res.status(400).json({ error: 'إجراء غير معروف.' });
  } catch (e) {
    res.status(500).json({ error: 'تعذّر الاتصال بقاعدة البيانات: ' + e.message });
  }
}
