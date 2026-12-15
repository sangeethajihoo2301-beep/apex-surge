import express from "express";
import path from "path";
import fs from "fs";
import os from "os";
import crypto from "crypto";
import { fileURLToPath } from "url";
import * as webPush from "web-push";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// -------------------------------------------------------------
// 0. Firebase Config & Stateless Firestore REST Helper
// -------------------------------------------------------------
let firebaseConfig: { projectId?: string; firestoreDatabaseId?: string } = {};
try {
  const cfgPath = path.join(__dirname, "firebase-applet-config.json");
  if (fs.existsSync(cfgPath)) {
    firebaseConfig = JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
  }
} catch {}

const FIREBASE_PROJECT_ID =
  process.env.FIREBASE_PROJECT_ID || firebaseConfig.projectId || "";
const FIRESTORE_DATABASE_ID =
  process.env.FIRESTORE_DATABASE_ID ||
  firebaseConfig.firestoreDatabaseId ||
  "(default)";

function getFirestoreBaseUrl() {
  if (!FIREBASE_PROJECT_ID) return null;
  const dbId = encodeURIComponent(FIRESTORE_DATABASE_ID || "(default)");
  return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    FIREBASE_PROJECT_ID
  )}/databases/${dbId}/documents`;
}

// Optional OAuth2 JWT token generator when FIREBASE_SERVICE_ACCOUNT env var is provided
let _cachedSaToken: { token: string; expiresAt: number } | null = null;
async function getServiceAccountAccessToken(): Promise<string | null> {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  if (_cachedSaToken && _cachedSaToken.expiresAt > Date.now() + 60_000) {
    return _cachedSaToken.token;
  }
  try {
    const sa = JSON.parse(raw);
    if (!sa?.client_email || !sa?.private_key) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    const header = Buffer.from(
      JSON.stringify({ alg: "RS256", typ: "JWT" })
    ).toString("base64url");
    const claimSet = Buffer.from(
      JSON.stringify({
        iss: sa.client_email,
        scope: "https://www.googleapis.com/auth/datastore",
        aud: sa.token_uri || "https://oauth2.googleapis.com/token",
        iat: nowSec,
        exp: nowSec + 3600,
      })
    ).toString("base64url");
    const unsigned = `${header}.${claimSet}`;
    const signer = crypto.createSign("RSA-SHA256");
    signer.update(unsigned);
    signer.end();
    const signature = signer.sign(sa.private_key).toString("base64url");
    const assertion = `${unsigned}.${signature}`;

    const tokenRes = await fetch(
      sa.token_uri || "https://oauth2.googleapis.com/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
          assertion,
        }),
      }
    );
    if (!tokenRes.ok) return null;
    const tokenJson: any = await tokenRes.json();
    if (!tokenJson?.access_token) return null;
    _cachedSaToken = {
      token: tokenJson.access_token,
      expiresAt: Date.now() + (Number(tokenJson.expires_in) || 3500) * 1000,
    };
    return _cachedSaToken.token;
  } catch {
    return null;
  }
}

function toFirestoreValue(val: any): any {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return { nullValue: null };
    return Number.isInteger(val)
      ? { integerValue: String(val) }
      : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === "object") {
    const fields: Record<string, any> = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(val: any): any {
  if (!val || typeof val !== "object") return null;
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return Boolean(val.booleanValue);
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("stringValue" in val) return String(val.stringValue);
  if ("timestampValue" in val) return String(val.timestampValue);
  if ("arrayValue" in val) {
    const vals = val.arrayValue?.values;
    return Array.isArray(vals) ? vals.map(fromFirestoreValue) : [];
  }
  if ("mapValue" in val) {
    const fields = val.mapValue?.fields || {};
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

function fromFirestoreDoc(docObj: any): Record<string, any> | null {
  if (!docObj || !docObj.fields) return null;
  const out: Record<string, any> = {};
  for (const [k, v] of Object.entries(docObj.fields)) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

function extractBearerToken(req: express.Request): string | null {
  const authHeader = String(req.headers.authorization || "");
  if (authHeader.startsWith("Bearer ")) {
    const tok = authHeader.slice(7).trim();
    if (tok.length > 20 && tok.length < 8192) return tok;
  }
  return null;
}

function sanitizeDocId(str: any, fallback = "device_default"): string {
  const cleaned = String(str || "")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 120);
  return cleaned || fallback;
}

function buildFirestorePushPayload(record: any) {
  return {
    id: record.id,
    deviceId: record.id,
    uid: record.uid || null,
    subscription: record.subscription,
    slots: Array.isArray(record.slots) ? record.slots : [],
    tasks: Array.isArray(record.tasks) ? record.tasks : [],
    reminders: Array.isArray(record.reminders) ? record.reminders : [],
    timezone: record.timezone || record.timeZone || "Asia/Kolkata",
    timeZone: record.timezone || record.timeZone || "Asia/Kolkata",
    lastSentKeys:
      record.lastSentKeys && typeof record.lastSentKeys === "object"
        ? record.lastSentKeys
        : {},
    updatedAt: record.updatedAt || Date.now(),
    lastDispatchedAt: record.lastDispatchedAt || null,
  };
}

async function readPushRecordFromFirestore(
  uid: string | null,
  deviceId: string,
  bearerToken: string | null
): Promise<Record<string, any> | null> {
  const baseUrl = getFirestoreBaseUrl();
  if (!baseUrl) return null;

  const safeDeviceId = sanitizeDocId(deviceId);
  const safeUid = uid && uid !== "local-guest-user" ? sanitizeDocId(uid, "") : "";
  const token = bearerToken || (await getServiceAccountAccessToken());
  if (!token) return null;

  const docPath = safeUid
    ? `${baseUrl}/users/${encodeURIComponent(safeUid)}/pushSubscriptions/${encodeURIComponent(safeDeviceId)}`
    : `${baseUrl}/push_schedules/${encodeURIComponent(safeDeviceId)}`;

  try {
    const res = await fetch(docPath, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return null;
    const json = await res.json();
    return fromFirestoreDoc(json);
  } catch {
    return null;
  }
}

async function writePushRecordToFirestore(
  record: any,
  bearerToken: string | null = null
): Promise<boolean> {
  const baseUrl = getFirestoreBaseUrl();
  if (!baseUrl || !record?.id || !record?.subscription?.endpoint) return false;

  const safeDeviceId = sanitizeDocId(record.id);
  const safeUid =
    record.uid && record.uid !== "local-guest-user"
      ? sanitizeDocId(record.uid, "")
      : "";
  const saToken = await getServiceAccountAccessToken();
  const payloadObj = buildFirestorePushPayload(record);
  const body = JSON.stringify({
    fields: toFirestoreValue(payloadObj).mapValue.fields,
  });

  const targets: Array<{ url: string; token: string }> = [];
  if (safeUid && (bearerToken || saToken)) {
    targets.push({
      url: `${baseUrl}/users/${encodeURIComponent(
        safeUid
      )}/pushSubscriptions/${encodeURIComponent(safeDeviceId)}`,
      token: (bearerToken || saToken)!,
    });
  }
  if (saToken || (safeUid && bearerToken)) {
    targets.push({
      url: `${baseUrl}/push_schedules/${encodeURIComponent(safeDeviceId)}`,
      token: (saToken || bearerToken)!,
    });
  }

  let anySaved = false;
  for (const target of targets) {
    try {
      const res = await fetch(target.url, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${target.token}`,
        },
        body,
      });
      if (res.ok) anySaved = true;
    } catch {}
  }
  return anySaved;
}

async function hydrateSubscriptionsFromFirestoreIfConfigured(): Promise<number> {
  const baseUrl = getFirestoreBaseUrl();
  const saToken = await getServiceAccountAccessToken();
  if (!baseUrl || !saToken) return 0;

  let mergedCount = 0;
  try {
    const res = await fetch(`${baseUrl}/push_schedules?pageSize=200`, {
      headers: { Authorization: `Bearer ${saToken}` },
    });
    if (!res.ok) return 0;
    const json: any = await res.json();
    const docs = Array.isArray(json?.documents) ? json.documents : [];
    for (const d of docs) {
      const parsed = fromFirestoreDoc(d);
      if (!parsed || !parsed.id || !parsed.subscription?.endpoint) continue;
      const existing = subscriptionsMap.get(parsed.id);
      if (!existing || Number(parsed.updatedAt || 0) >= Number(existing.updatedAt || 0)) {
        const mergedLastSent = {
          ...(existing?.lastSentKeys || {}),
          ...(parsed.lastSentKeys || {}),
        };
        subscriptionsMap.set(parsed.id, {
          ...existing,
          ...parsed,
          timezone: parsed.timezone || parsed.timeZone || "Asia/Kolkata",
          timeZone: parsed.timezone || parsed.timeZone || "Asia/Kolkata",
          lastSentKeys: mergedLastSent,
        });
        mergedCount++;
      } else if (parsed.lastSentKeys) {
        existing.lastSentKeys = {
          ...(parsed.lastSentKeys || {}),
          ...(existing.lastSentKeys || {}),
        };
      }
    }
  } catch {}
  return mergedCount;
}

// -------------------------------------------------------------
// 1. Persistent VAPID Key Configuration (Env First, Disk Fallback)
// -------------------------------------------------------------
function resolveWritableDataDir(): string {
  const primary = path.join(__dirname, ".data");
  try {
    fs.mkdirSync(primary, { recursive: true });
    const probe = path.join(primary, ".write_test");
    fs.writeFileSync(probe, "1");
    fs.unlinkSync(probe);
    return primary;
  } catch {
    const fallback = path.join(os.tmpdir(), "apex-surge-data");
    try {
      fs.mkdirSync(fallback, { recursive: true });
    } catch {}
    return fallback;
  }
}

const DATA_DIR = resolveWritableDataDir();

const LEGACY_VAPID_FILE = path.join(__dirname, ".vapid.json");
const VAPID_FILE = path.join(DATA_DIR, ".vapid.json");
let vapidKeys: { publicKey: string; privateKey: string };
let vapidFromEnv = false;

try {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    vapidKeys = {
      publicKey: String(process.env.VAPID_PUBLIC_KEY).trim(),
      privateKey: String(process.env.VAPID_PRIVATE_KEY).trim(),
    };
    vapidFromEnv = true;
  } else if (fs.existsSync(VAPID_FILE)) {
    vapidKeys = JSON.parse(fs.readFileSync(VAPID_FILE, "utf-8"));
  } else if (fs.existsSync(LEGACY_VAPID_FILE)) {
    vapidKeys = JSON.parse(fs.readFileSync(LEGACY_VAPID_FILE, "utf-8"));
    try {
      fs.writeFileSync(VAPID_FILE, JSON.stringify(vapidKeys, null, 2), "utf-8");
    } catch {}
  } else {
    vapidKeys = webPush.generateVAPIDKeys();
    try {
      fs.writeFileSync(VAPID_FILE, JSON.stringify(vapidKeys, null, 2), "utf-8");
    } catch {}
  }
} catch {
  vapidKeys = webPush.generateVAPIDKeys();
}

try {
  webPush.setVapidDetails(
    "mailto:support@apexsurge.app",
    vapidKeys.publicKey,
    vapidKeys.privateKey
  );
} catch {
  vapidKeys = webPush.generateVAPIDKeys();
  vapidFromEnv = false;
  try {
    webPush.setVapidDetails(
      "mailto:support@apexsurge.app",
      vapidKeys.publicKey,
      vapidKeys.privateKey
    );
  } catch {}
}

// -------------------------------------------------------------
// 2. Persistent Local + In-Memory Subscription & Reminder Store
// -------------------------------------------------------------
const LEGACY_SUBS_FILE = path.join(__dirname, ".push_subscriptions.json");
const SUBS_FILE = path.join(DATA_DIR, ".push_subscriptions.json");
const subscriptionsMap = new Map<string, any>();

try {
  const subsSource = fs.existsSync(SUBS_FILE)
    ? SUBS_FILE
    : fs.existsSync(LEGACY_SUBS_FILE)
    ? LEGACY_SUBS_FILE
    : null;
  if (subsSource) {
    const raw = fs.readFileSync(subsSource, "utf-8");
    const arr = JSON.parse(raw);
    if (Array.isArray(arr)) {
      for (const item of arr) {
        if (item && item.id && item.subscription?.endpoint) {
          subscriptionsMap.set(item.id, {
            ...item,
            timezone: item.timezone || item.timeZone || "Asia/Kolkata",
            timeZone: item.timezone || item.timeZone || "Asia/Kolkata",
            lastSentKeys:
              item.lastSentKeys && typeof item.lastSentKeys === "object"
                ? item.lastSentKeys
                : {},
          });
        }
      }
    }
    if (subsSource === LEGACY_SUBS_FILE && subscriptionsMap.size > 0) {
      fs.writeFileSync(
        SUBS_FILE,
        JSON.stringify(Array.from(subscriptionsMap.values()), null, 2),
        "utf-8"
      );
    }
  }
} catch {}

function saveSubscriptionsToFile() {
  try {
    const arr = Array.from(subscriptionsMap.values());
    const tmpFile = `${SUBS_FILE}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(arr, null, 2), "utf-8");
    fs.renameSync(tmpFile, SUBS_FILE);
  } catch {}
}

const BACKUP_DIR = path.join(DATA_DIR, "backups");
try {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
} catch {}

function sanitizeBackupKey(str: any) {
  return String(str || "default")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, "_");
}

function isValidPushSubscription(sub: any): boolean {
  if (!sub || typeof sub !== "object") return false;
  if (typeof sub.endpoint !== "string" || sub.endpoint.length < 16 || sub.endpoint.length > 2048) {
    return false;
  }
  try {
    const u = new URL(sub.endpoint);
    if (u.protocol !== "https:") return false;
    const host = u.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "0.0.0.0" ||
      host.startsWith("169.254.") ||
      host.startsWith("10.") ||
      host.startsWith("192.168.") ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
  } catch {
    return false;
  }
  if (!sub.keys || typeof sub.keys.p256dh !== "string" || typeof sub.keys.auth !== "string") {
    return false;
  }
  return sub.keys.p256dh.length > 10 && sub.keys.auth.length > 6;
}

// -------------------------------------------------------------
// 3. Strict Asia/Kolkata (IST) Date/Time & Deterministic Tag Helpers
// -------------------------------------------------------------
const DEFAULT_TIMEZONE = "Asia/Kolkata";
const DEFAULT_IST_OFFSET_MINUTES = -330;

function getISTDateTimeParts(timeZone = DEFAULT_TIMEZONE) {
  const effectiveTz = typeof timeZone === "string" && timeZone ? timeZone : DEFAULT_TIMEZONE;
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: effectiveTz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = fmt.formatToParts(new Date());
    const map: Record<string, string> = {};
    for (const p of parts) map[p.type] = p.value;
    if (map.year && map.month && map.day && map.hour !== undefined && map.minute !== undefined) {
      let h = parseInt(map.hour, 10);
      if (h === 24) h = 0;
      const m = parseInt(map.minute, 10);
      const s = parseInt(map.second || "0", 10) || 0;
      if (!isNaN(h) && !isNaN(m)) {
        const dateKeyIST = `${map.year}-${map.month}-${map.day}`;
        const hhmm = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
        const hhmmss = `${hhmm}:${String(s).padStart(2, "0")}`;
        return {
          dateKeyIST,
          todayStr: dateKeyIST,
          minutesOfDay: h * 60 + m,
          hhmm,
          checkedAtIST: `${dateKeyIST} ${hhmmss} IST`,
        };
      }
    }
  } catch {}

  const d = new Date(Date.now() - DEFAULT_IST_OFFSET_MINUTES * 60 * 1000);
  const y = d.getUTCFullYear();
  const mo = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  const h = d.getUTCHours();
  const m = d.getUTCMinutes();
  const s = d.getUTCSeconds();
  const dateKeyIST = `${y}-${mo}-${day}`;
  const hhmm = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  return {
    dateKeyIST,
    todayStr: dateKeyIST,
    minutesOfDay: h * 60 + m,
    hhmm,
    checkedAtIST: `${dateKeyIST} ${hhmm}:${String(s).padStart(2, "0")} IST`,
  };
}

function parseHHMM(timeStr: any): number | null {
  if (!timeStr || typeof timeStr !== "string") return null;
  const cleaned = timeStr.trim();
  const match = cleaned.match(/(\d{1,2}):(\d{2})(?:\s*(am|pm))?/i);
  if (!match) return null;
  let h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  const meridiem = (match[3] || "").toLowerCase();
  if (meridiem === "pm" && h < 12) h += 12;
  if (meridiem === "am" && h === 12) h = 0;
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function sanitizeSlotId(rawId: any): string {
  return String(rawId || "slot")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 64);
}

function buildDeterministicSlotTag(dateKeyIST: string, slotId: string, time24 = ""): string {
  const timeSuffix = time24 ? `-${String(time24).replace(/[^0-9]/g, "").slice(0, 4)}` : "";
  return `apex-slot-${dateKeyIST}-${sanitizeSlotId(slotId)}${timeSuffix}`;
}

// RFC 8030 Web Push Topic header allows max 32 URL-safe base64 chars (A-Za-z0-9_-)
function toWebPushTopic(slotTag: string): string {
  const clean = String(slotTag || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (clean.length > 0 && clean.length <= 32) return clean;
  const digest = crypto.createHash("sha256").update(slotTag).digest("base64url").slice(0, 20);
  return `apex_${digest}`;
}

function pruneOldSentKeys(lastSentKeys: Record<string, any>, todayKeyIST: string): Record<string, number> {
  const pruned: Record<string, number> = {};
  if (!lastSentKeys || typeof lastSentKeys !== "object") return pruned;
  const cutoffMs = Date.now() - 48 * 60 * 60 * 1000;
  for (const [k, v] of Object.entries(lastSentKeys)) {
    const ts = Number(v) || 0;
    if (k.startsWith(`${todayKeyIST}_`) || ts >= cutoffMs) {
      pruned[k] = ts || Date.now();
    }
  }
  return pruned;
}

function normalizeIncomingReminders(body: any, existingRecord: any, todayKeyIST: string) {
  const rawList: any[] = [];
  if (Array.isArray(body?.reminders)) {
    rawList.push(...body.reminders);
  }
  if (Array.isArray(body?.slots)) {
    for (const s of body.slots) {
      if (!s || typeof s !== "object") continue;
      if (!rawList.some((r) => r && String(r.id) === String(s.id))) {
        rawList.push(s);
      }
    }
  }
  if (Array.isArray(body?.tasks)) {
    for (const t of body.tasks) {
      if (!t || typeof t !== "object") continue;
      if (!rawList.some((r) => r && String(r.id) === String(t.id))) {
        rawList.push(t);
      }
    }
  }

  const prevById = new Map<string, any>();
  if (Array.isArray(existingRecord?.reminders)) {
    for (const item of existingRecord.reminders) {
      if (item && item.id) prevById.set(String(item.id), item);
    }
  }

  if (rawList.length === 0 && !Array.isArray(body?.reminders) && !Array.isArray(body?.slots) && !Array.isArray(body?.tasks)) {
    return Array.isArray(existingRecord?.reminders) ? existingRecord.reminders : [];
  }

  return rawList.slice(0, 250).map((rem) => {
    if (!rem || typeof rem !== "object") return rem;
    const slotId = sanitizeSlotId(rem.slotId || rem.id);
    const prev = prevById.get(String(rem.id));
    const timeStr = rem.reminder_time || rem.time24 || "";
    const prevTimeStr = prev?.reminder_time || prev?.time24 || "";
    const sameScheduledTime = Boolean(prev && prevTimeStr === timeStr);
    const preservedNotifiedDate =
      rem.last_notified_date === todayKeyIST
        ? todayKeyIST
        : sameScheduledTime && prev?.last_notified_date === todayKeyIST
        ? todayKeyIST
        : rem.last_notified_date || null;
    const startMinute =
      typeof rem.startMinute === "number" && Number.isFinite(rem.startMinute)
        ? rem.startMinute
        : typeof rem.targetMinutes === "number" && Number.isFinite(rem.targetMinutes)
        ? rem.targetMinutes
        : parseHHMM(timeStr);

    return {
      ...rem,
      id: String(rem.id || slotId),
      slotId,
      reminder_time: timeStr,
      time24: timeStr,
      startMinute,
      tag: buildDeterministicSlotTag(todayKeyIST, slotId, timeStr),
      last_notified_date: preservedNotifiedDate,
    };
  });
}

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.use(express.json({ limit: "15mb" }));

// -------------------------------------------------------------
// 4. API Routes
// -------------------------------------------------------------

app.get(["/api/health", "/healthz"], (_req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

function safeSecretEquals(candidate: string, expected: string): boolean {
  if (!candidate || !expected) return false;
  try {
    const bufA = Buffer.from(candidate, "utf8");
    const bufB = Buffer.from(expected, "utf8");
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  } catch {
    return false;
  }
}

// Verify Authorization: Bearer <CRON_SECRET> or ?secret=<CRON_SECRET> against process.env.CRON_SECRET
function isCronAuthorized(req: express.Request): boolean {
  const expected = process.env.CRON_SECRET ? String(process.env.CRON_SECRET).trim() : "";
  if (!expected) return true;

  const authHeader = typeof req.headers.authorization === "string" ? req.headers.authorization.trim() : "";
  const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader);
  const fromBearer = bearerMatch ? bearerMatch[1].trim() : "";
  const fromQuery = typeof req.query.secret === "string" ? req.query.secret.trim() : "";

  return safeSecretEquals(fromBearer, expected) || safeSecretEquals(fromQuery, expected);
}

// Stateless, External-Cron-Ready trigger endpoint (registered BEFORE any static or SPA fallback middleware)
async function handleTriggerReminders(req: express.Request, res: express.Response) {
  if (!isCronAuthorized(req)) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }
  try {
    res.setHeader("Cache-Control", "no-store");
    const result = await checkAndDispatchDueReminders();
    return res.status(200).json({
      ok: true,
      checkedAtIST: result.checkedAtIST,
      sentCount: result.sentCount,
      success: true,
      dateKeyIST: result.dateKeyIST,
      currentMinuteIST: result.currentMinuteIST,
      skippedCount: result.skippedCount,
      dispatched: result.dispatched,
      activeSubscriptions: result.activeSubscriptions,
    });
  } catch (err: any) {
    console.error("[Apex Surge Server] Trigger reminders error:", err?.message || err);
    return res.status(500).json({ ok: false, error: "Trigger reminders failed" });
  }
}

app.get(["/api/trigger-reminders", "/api/trigger-reminders/"], handleTriggerReminders);
app.post(["/api/trigger-reminders", "/api/trigger-reminders/"], handleTriggerReminders);

// Fast Local Backend File Sync (Fallback & Zero-Lag Persistence when Firestore Quota is Exhausted)
app.post(["/api/user-backup", "/api/local-backup"], (req, res) => {
  try {
    const { email, uid, state, richnessScore = 0, force = false, isReset = false } = req.body || {};

    if (isReset) {
      try {
        if (fs.existsSync(BACKUP_DIR)) {
          const files = fs.readdirSync(BACKUP_DIR);
          for (const f of files) {
            if (f.endsWith(".json")) {
              try {
                fs.unlinkSync(path.join(BACKUP_DIR, f));
              } catch {}
            }
          }
        }
      } catch {}
      return res.json({ success: true, isReset: true, message: "All server backups wiped" });
    }

    if (!state || typeof state !== "object" || Object.keys(state).length === 0) {
      return res.status(400).json({ error: "Missing or empty backup state" });
    }

    const effectiveEmail = email || state.ssc_google_email || "sangeethajihoo2301@gmail.com";
    const emailFile = path.join(BACKUP_DIR, `${sanitizeBackupKey(effectiveEmail)}.json`);
    const masterFile = path.join(BACKUP_DIR, "master_latest.json");

    let existingRichness = 0;
    try {
      if (fs.existsSync(emailFile)) {
        const prev = JSON.parse(fs.readFileSync(emailFile, "utf-8"));
        existingRichness = Number(prev?.richnessScore || 0);
      }
    } catch {}

    if (!force && existingRichness > 50 && Number(richnessScore || 0) < existingRichness * 0.5) {
      return res.json({
        success: true,
        skipped: true,
        reason: "Protected richer existing local server backup",
        existingRichness,
      });
    }

    const payload = {
      email: effectiveEmail,
      uid: uid || "google-sangeethajihoo2301-gmail-com",
      richnessScore: force ? Number(richnessScore || 0) : Math.max(Number(richnessScore || 0), existingRichness),
      updatedAt: Date.now(),
      savedAt: new Date().toISOString(),
      state,
    };

    const serialized = JSON.stringify(payload);
    fs.writeFileSync(emailFile, serialized, "utf-8");
    fs.writeFileSync(masterFile, serialized, "utf-8");
    if (uid) {
      const uidFile = path.join(BACKUP_DIR, `${sanitizeBackupKey(uid)}.json`);
      fs.writeFileSync(uidFile, serialized, "utf-8");
    }

    return res.json({
      success: true,
      email: effectiveEmail,
      richnessScore: payload.richnessScore,
      keyCount: Object.keys(state).length,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Failed to write local backup" });
  }
});

app.delete(["/api/user-backup", "/api/local-backup"], (_req, res) => {
  try {
    if (fs.existsSync(BACKUP_DIR)) {
      const files = fs.readdirSync(BACKUP_DIR);
      for (const f of files) {
        if (f.endsWith(".json")) {
          try {
            fs.unlinkSync(path.join(BACKUP_DIR, f));
          } catch {}
        }
      }
    }
    return res.json({ success: true, message: "Deleted all local server backups" });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Failed to delete local backups" });
  }
});

app.get(["/api/user-backup", "/api/local-backup"], (req, res) => {
  try {
    const email = String(req.query.email || "sangeethajihoo2301@gmail.com");
    const uid = String(req.query.uid || "");

    const candidateFiles = [
      path.join(BACKUP_DIR, `${sanitizeBackupKey(email)}.json`),
      uid ? path.join(BACKUP_DIR, `${sanitizeBackupKey(uid)}.json`) : null,
      path.join(BACKUP_DIR, `${sanitizeBackupKey("sangeethajihoo2301@gmail.com")}.json`),
      path.join(BACKUP_DIR, `${sanitizeBackupKey("jKDfBCYq7xbH8lKq2ppg7LP3Nmv2")}.json`),
      path.join(BACKUP_DIR, "master_latest.json"),
    ].filter(Boolean) as string[];

    let bestBackup: any = null;
    for (const filePath of candidateFiles) {
      try {
        if (fs.existsSync(filePath)) {
          const parsed = JSON.parse(fs.readFileSync(filePath, "utf-8"));
          if (parsed && !parsed.isReset && parsed.state && typeof parsed.state === "object" && Object.keys(parsed.state).length > 0) {
            if (!bestBackup || Number(parsed.richnessScore || 0) > Number(bestBackup.richnessScore || 0)) {
              bestBackup = parsed;
            }
          }
        }
      } catch {}
    }

    if (!bestBackup) {
      return res.json({ success: false, found: false, backup: null });
    }

    return res.json({
      success: true,
      found: true,
      backup: bestBackup,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Failed to read local backup" });
  }
});

// Expose exact server VAPID public key so frontend always subscribes with the matching key
app.get("/api/vapid-public-key", (_req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.json({
    ok: true,
    publicKey: vapidKeys.publicKey,
    fromEnv: vapidFromEnv,
  });
});

// Unified handler for POST /api/push/subscribe & legacy POST /api/push-subscribe
async function handlePushSubscribe(req: express.Request, res: express.Response) {
  try {
    const body = req.body || {};
    const { subscription, deviceId, uid, timezone, timeZone, lastSentKeys } = body;
    if (!isValidPushSubscription(subscription)) {
      return res.status(400).json({ ok: false, error: "Invalid push subscription payload" });
    }

    const id = sanitizeDocId(
      deviceId || Buffer.from(subscription.endpoint).toString("base64").slice(-24)
    );
    const existing = subscriptionsMap.get(id);
    const effTimeZone =
      (typeof timezone === "string" && timezone) ||
      (typeof timeZone === "string" && timeZone) ||
      existing?.timezone ||
      DEFAULT_TIMEZONE;
    const { dateKeyIST } = getISTDateTimeParts(effTimeZone);
    const bearerToken = extractBearerToken(req);

    // Merge any persisted lastSentKeys from Firestore if available
    const cloudDoc = await readPushRecordFromFirestore(uid || existing?.uid || null, id, bearerToken);
    const mergedSentKeys = pruneOldSentKeys(
      {
        ...(cloudDoc?.lastSentKeys || {}),
        ...(existing?.lastSentKeys || {}),
        ...(lastSentKeys && typeof lastSentKeys === "object" ? lastSentKeys : {}),
      },
      dateKeyIST
    );

    const normalizedReminders = normalizeIncomingReminders(body, existing || cloudDoc, dateKeyIST);
    const nowMs = Date.now();

    const record = {
      id,
      uid: uid && uid !== "local-guest-user" ? sanitizeDocId(uid, "") : existing?.uid || null,
      subscription,
      slots: Array.isArray(body.slots)
        ? body.slots.slice(0, 150)
        : normalizedReminders.filter((r: any) => r?.type !== "task"),
      tasks: Array.isArray(body.tasks)
        ? body.tasks.slice(0, 150)
        : normalizedReminders.filter((r: any) => r?.type === "task"),
      reminders: normalizedReminders,
      timezone: effTimeZone,
      timeZone: effTimeZone,
      timezoneOffsetMinutes: DEFAULT_IST_OFFSET_MINUTES,
      lastSentKeys: mergedSentKeys,
      needsResubscribe: false,
      lastPushError: null,
      lastDispatchedAt: existing?.lastDispatchedAt || cloudDoc?.lastDispatchedAt || null,
      updatedAt: nowMs,
    };

    subscriptionsMap.set(id, record);
    saveSubscriptionsToFile();
    const firestoreSynced = await writePushRecordToFirestore(record, bearerToken);

    return res.json({
      ok: true,
      success: true,
      id,
      reminderCount: record.reminders.length,
      firestoreSynced,
      updatedAt: nowMs,
      serverVapidPublicKey: vapidKeys.publicKey,
      message: "Push subscription registered",
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || "Failed to register subscription" });
  }
}

app.post(["/api/push/subscribe", "/api/push-subscribe"], handlePushSubscribe);

// Unified handler for POST /api/push/sync-schedule & legacy POST /api/sync-reminders
async function handleSyncSchedule(req: express.Request, res: express.Response) {
  try {
    const body = req.body || {};
    const { deviceId, uid, subscription, timezone, timeZone, lastSentKeys } = body;
    const rawId =
      deviceId ||
      (subscription?.endpoint
        ? Buffer.from(subscription.endpoint).toString("base64").slice(-24)
        : null);
    if (!rawId) {
      return res.status(400).json({ ok: false, error: "Missing deviceId or subscription" });
    }

    const id = sanitizeDocId(rawId);
    const existing = subscriptionsMap.get(id);
    const effSub = isValidPushSubscription(subscription)
      ? subscription
      : existing?.subscription || null;

    if (!effSub) {
      return res.status(404).json({
        ok: false,
        error: "Subscription not found",
        serverVapidPublicKey: vapidKeys.publicKey,
      });
    }

    const effTimeZone =
      (typeof timezone === "string" && timezone) ||
      (typeof timeZone === "string" && timeZone) ||
      existing?.timezone ||
      DEFAULT_TIMEZONE;
    const { dateKeyIST } = getISTDateTimeParts(effTimeZone);
    const bearerToken = extractBearerToken(req);

    // Merge lastSentKeys from Firestore + local store + client
    const cloudDoc = await readPushRecordFromFirestore(uid || existing?.uid || null, id, bearerToken);
    const mergedSentKeys = pruneOldSentKeys(
      {
        ...(cloudDoc?.lastSentKeys || {}),
        ...(existing?.lastSentKeys || {}),
        ...(lastSentKeys && typeof lastSentKeys === "object" ? lastSentKeys : {}),
      },
      dateKeyIST
    );

    const normalizedReminders = normalizeIncomingReminders(body, existing || cloudDoc, dateKeyIST);
    const nowMs = Date.now();

    const record = {
      ...(existing || {}),
      id,
      uid: uid && uid !== "local-guest-user" ? sanitizeDocId(uid, "") : existing?.uid || null,
      subscription: effSub,
      slots: Array.isArray(body.slots)
        ? body.slots.slice(0, 150)
        : normalizedReminders.filter((r: any) => r?.type !== "task"),
      tasks: Array.isArray(body.tasks)
        ? body.tasks.slice(0, 150)
        : normalizedReminders.filter((r: any) => r?.type === "task"),
      reminders: normalizedReminders,
      timezone: effTimeZone,
      timeZone: effTimeZone,
      timezoneOffsetMinutes: DEFAULT_IST_OFFSET_MINUTES,
      lastSentKeys: mergedSentKeys,
      needsResubscribe: false,
      updatedAt: nowMs,
    };

    subscriptionsMap.set(id, record);
    saveSubscriptionsToFile();
    const firestoreSynced = await writePushRecordToFirestore(record, bearerToken);

    return res.json({
      ok: true,
      success: true,
      id,
      count: record.reminders.length,
      firestoreSynced,
      updatedAt: nowMs,
      serverVapidPublicKey: vapidKeys.publicKey,
      needsResubscribe: Boolean(record.needsResubscribe),
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || "Failed to sync schedule" });
  }
}

app.post(["/api/push/sync-schedule", "/api/sync-reminders"], handleSyncSchedule);

// Append a 10-minute snooze reminder from Service Worker without overwriting existing daily slots
app.post("/api/push/snooze", async (req, res) => {
  try {
    const body = req.body || {};
    const rem = body.reminder;
    if (!rem || typeof rem !== "object" || !rem.targetTimestamp) {
      return res.status(400).json({ ok: false, error: "Invalid snooze reminder payload" });
    }
    const sub = isValidPushSubscription(body.subscription) ? body.subscription : null;
    const rawId = body.deviceId || (sub ? getSubscriptionId(sub) : "");
    const id = rawId ? sanitizeDocId(rawId, "") : "";
    if (!id) {
      return res.status(400).json({ ok: false, error: "Missing deviceId or push subscription" });
    }

    const existing = subscriptionsMap.get(id);
    const effSub = sub || existing?.subscription;
    if (!isValidPushSubscription(effSub)) {
      return res.status(404).json({ ok: false, error: "No active push subscription found for device" });
    }

    const nowMs = Date.now();
    const { dateKeyIST } = getISTDateTimeParts(existing?.timezone || DEFAULT_TIMEZONE);
    const snoozeId = sanitizeSlotId(rem.slotId || rem.id || `snooze_${nowMs}`);
    const normalizedSnooze = {
      id: snoozeId,
      slotId: snoozeId,
      key: snoozeId,
      type: "snooze",
      title: String(rem.title || "⏰ Snoozed Reminder").slice(0, 120),
      body: String(rem.body || "Your 10-minute snooze is up! Time to start.").slice(0, 300),
      reminder_time: String(rem.reminder_time || "").slice(0, 16),
      startMinute: typeof rem.startMinute === "number" ? rem.startMinute : null,
      targetTimestamp: Number(rem.targetTimestamp),
      todayKey: dateKeyIST,
      status: "pending",
      recurringDaily: false,
      last_notified_date: null,
      timeZone: existing?.timezone || DEFAULT_TIMEZONE,
    };

    const existingReminders = Array.isArray(existing?.reminders) ? existing.reminders : [];
    const prunedReminders = existingReminders.filter(
      (r: any) =>
        r &&
        r.id !== snoozeId &&
        !(r.type === "snooze" && Number(r.targetTimestamp || 0) < nowMs - 15 * 60 * 1000)
    );
    prunedReminders.push(normalizedSnooze);

    const record = {
      ...(existing || {}),
      id,
      uid: body.uid || existing?.uid || null,
      subscription: effSub,
      reminders: prunedReminders.slice(-200),
      timezone: existing?.timezone || DEFAULT_TIMEZONE,
      timeZone: existing?.timezone || DEFAULT_TIMEZONE,
      lastSentKeys: existing?.lastSentKeys || {},
      updatedAt: nowMs,
    };

    subscriptionsMap.set(id, record);
    saveSubscriptionsToFile();
    const bearerToken = extractBearerToken(req);
    await writePushRecordToFirestore(record, bearerToken).catch(() => {});

    return res.json({ ok: true, id, snoozeId, targetTimestamp: normalizedSnooze.targetTimestamp });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || "Failed to save snooze" });
  }
});

// Push & Reminder sync diagnostics for Settings UI
app.get(["/api/push/status", "/api/push-status"], (req, res) => {
  try {
    res.setHeader("Cache-Control", "no-store");
    const deviceId = req.query.deviceId ? sanitizeDocId(req.query.deviceId, "") : "";
    const record = deviceId ? subscriptionsMap.get(deviceId) : null;
    const timeZone = record?.timezone || record?.timeZone || DEFAULT_TIMEZONE;
    const { dateKeyIST, minutesOfDay, checkedAtIST } = getISTDateTimeParts(timeZone);
    const reminders = Array.isArray(record?.reminders) ? record.reminders : [];
    const pendingTodayCount = reminders.filter(
      (r: any) => r && r.completedDate !== dateKeyIST && (r.recurringDaily || r.status !== "completed")
    ).length;

    return res.json({
      ok: true,
      success: true,
      activeSubscriptions: subscriptionsMap.size,
      deviceSubscribed: Boolean(record && record.subscription && record.subscription.endpoint),
      needsResubscribe: Boolean(record?.needsResubscribe),
      lastPushError: record?.lastPushError || null,
      lastDispatchedAt: record?.lastDispatchedAt || null,
      vapidPublicKey: vapidKeys.publicKey,
      vapidFromEnv,
      reminderCount: reminders.length,
      pendingTodayCount,
      lastSyncedAt: record?.updatedAt || null,
      timeZone,
      checkedAtIST,
      serverToday: dateKeyIST,
      serverMinutesOfDay: minutesOfDay,
      cronEndpoint: "/api/trigger-reminders",
    });
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || "Failed to read push status" });
  }
});

// Send a real server-side delayed Web Push (default 10s) to verify closed-app / Android Doze delivery
async function handleTestDelayedPush(req: express.Request, res: express.Response) {
  try {
    const body = req.body || {};
    const deviceId = body.deviceId ? sanitizeDocId(body.deviceId, "") : "";
    const record = deviceId ? subscriptionsMap.get(deviceId) : null;
    const subscription = isValidPushSubscription(body.subscription)
      ? body.subscription
      : record?.subscription || null;

    if (!isValidPushSubscription(subscription)) {
      return res.status(400).json({ ok: false, error: "Missing or invalid push subscription" });
    }

    const defaultDelay = req.path.includes("test-delayed") ? 10 : 0;
    const rawDelay = body.delaySeconds !== undefined ? Number(body.delaySeconds) : defaultDelay;
    const delaySeconds = Number.isFinite(rawDelay) ? Math.max(0, Math.min(60, Math.round(rawDelay))) : defaultDelay;

    const testId = `test_${Date.now()}`;
    const { dateKeyIST, checkedAtIST } = getISTDateTimeParts(DEFAULT_TIMEZONE);
    const slotTag = buildDeterministicSlotTag(dateKeyIST, testId);

    const sendPush = async () => {
      const payload = JSON.stringify({
        title: String(body.title || "🔔 Apex Surge: Closed-App Push Verified").slice(0, 120),
        body: String(
          body.body ||
            "Real high-urgency Web Push delivered while the app was closed! Your study reminders are ready."
        ).slice(0, 300),
        tag: slotTag,
        dateKeyIST,
        slotId: testId,
        isTestPush: true,
        sentAt: Date.now(),
        data: {
          url: "/goals",
          tag: slotTag,
          slotId: testId,
          dateKeyIST,
          isTestPush: true,
          timestamp: Date.now(),
        },
      });

      await webPush.sendNotification(subscription, payload, {
        TTL: 3600,
        urgency: "high",
        headers: { Urgency: "high" },
        topic: toWebPushTopic(slotTag),
      });
    };

    if (delaySeconds > 0) {
      setTimeout(() => {
        sendPush().catch((e) => console.warn("[Server] Delayed test push failed:", e?.message || e));
      }, delaySeconds * 1000);
      return res.json({
        ok: true,
        success: true,
        delayed: true,
        delaySeconds,
        tag: slotTag,
        scheduledAtIST: checkedAtIST,
      });
    } else {
      await sendPush();
      return res.json({
        ok: true,
        success: true,
        delayed: false,
        delaySeconds: 0,
        tag: slotTag,
        message: "Test push sent",
      });
    }
  } catch (err: any) {
    return res.status(500).json({ ok: false, error: err?.message || "Push test error" });
  }
}

app.post(["/api/push/test-delayed", "/api/test-push"], handleTestDelayedPush);

// Ensure unknown /api/* routes return JSON 404 instead of falling through to static/SPA middleware
app.use("/api", (_req, res) => {
  res.status(404).json({ ok: false, error: "API route not found" });
});

// -------------------------------------------------------------
// 5. Stateless Strict-Window Reminder Dispatcher (0–2 min window, zero late spam)
// -------------------------------------------------------------
let _dispatchPromise: Promise<any> | null = null;

async function checkAndDispatchDueReminders() {
  if (_dispatchPromise) return _dispatchPromise;

  _dispatchPromise = (async () => {
    // Hydrate from Firestore if service account is configured (survives cold starts / serverless)
    await hydrateSubscriptionsFromFirestoreIfConfigured();

    const nowMs = Date.now();
    const defaultIST = getISTDateTimeParts(DEFAULT_TIMEZONE);
    let sentCount = 0;
    let skippedCount = 0;
    let saveNeeded = false;
    const dirtyRecords = new Set<any>();

    for (const [subId, record] of subscriptionsMap.entries()) {
      if (!record || !record.subscription?.endpoint || !Array.isArray(record.reminders)) continue;

      const tz = record.timezone || record.timeZone || DEFAULT_TIMEZONE;
      const { dateKeyIST, minutesOfDay: currentMinuteIST } = getISTDateTimeParts(tz);

      if (!record.lastSentKeys || typeof record.lastSentKeys !== "object") {
        record.lastSentKeys = {};
      }
      record.lastSentKeys = pruneOldSentKeys(record.lastSentKeys, dateKeyIST);

      const goalSlots = record.reminders.filter((r: any) => r && r.type === "goal");
      const allDailyGoalsDone =
        goalSlots.length > 0 && goalSlots.every((g: any) => g.completedDate === dateKeyIST);

      for (const rem of record.reminders) {
        if (!rem) continue;

        const slotId = sanitizeSlotId(rem.slotId || rem.id);
        const remTimeStr = rem.reminder_time || rem.time24 || "";
        const timePart = remTimeStr ? `_${String(remTimeStr).replace(/[^0-9]/g, "").slice(0, 4)}` : "";
        const sentKey = `${dateKeyIST}_${slotId}${timePart}`;

        // Strict deduplication: never send the same slot+time twice on the same IST date
        if (record.lastSentKeys[sentKey] || rem.last_notified_date === dateKeyIST) {
          skippedCount++;
          continue;
        }
        if (rem.completedDate === dateKeyIST) {
          skippedCount++;
          continue;
        }
        if (!rem.recurringDaily && rem.status === "completed") {
          skippedCount++;
          continue;
        }
        if (
          (rem.id === "daily_goal_morning" || rem.id === "daily_goal_evening_streak") &&
          allDailyGoalsDone
        ) {
          skippedCount++;
          continue;
        }

        let isDue = false;
        let startMinute: number | null =
          typeof rem.startMinute === "number" && Number.isFinite(rem.startMinute)
            ? rem.startMinute
            : typeof rem.targetMinutes === "number" && Number.isFinite(rem.targetMinutes)
            ? rem.targetMinutes
            : parseHHMM(remTimeStr);

        // Reliable 0–12 minute trigger window (absorbs cron jitter / cold starts without late spam)
        const SERVER_DISPATCH_WINDOW_MINUTES = 12;
        if (rem.type === "snooze" || rem.type === "focus_timer") {
          if (rem.targetTimestamp) {
            const diffMs = nowMs - Number(rem.targetTimestamp);
            if (diffMs >= 0 && diffMs <= SERVER_DISPATCH_WINDOW_MINUTES * 60 * 1000) {
              isDue = true;
            }
          }
        } else {
          if (!rem.recurringDaily && rem.dueDate && String(rem.dueDate) > dateKeyIST) {
            skippedCount++;
            continue;
          }
          if (startMinute !== null) {
            const diffMins = currentMinuteIST - startMinute;
            if (diffMins >= 0 && diffMins <= SERVER_DISPATCH_WINDOW_MINUTES) {
              isDue = true;
            }
          }
        }

        if (!isDue) {
          skippedCount++;
          continue;
        }

        const slotTag = buildDeterministicSlotTag(dateKeyIST, slotId, remTimeStr);
        const notifTitle = rem.title || "⏰ Study Reminder";
        const notifBody = rem.body || "Time to start your scheduled study session!";

        const payload = JSON.stringify({
          title: notifTitle,
          body: notifBody,
          tag: slotTag,
          dateKeyIST,
          slotId,
          startMinute,
          sentAt: nowMs,
          data: {
            url: "/goals",
            reminderId: rem.id,
            slotId,
            dateKeyIST,
            tag: slotTag,
            key: rem.key || sentKey,
          },
        });

        // Reserve sentKey BEFORE awaiting network call to prevent duplicate sends
        record.lastSentKeys[sentKey] = nowMs;

        try {
          await webPush.sendNotification(record.subscription, payload, {
            TTL: 3600,
            urgency: "high",
            headers: { Urgency: "high" },
            topic: toWebPushTopic(slotTag),
          });
          rem.last_notified_date = dateKeyIST;
          record.needsResubscribe = false;
          record.lastPushError = null;
          record.lastDispatchedAt = nowMs;
          sentCount++;
          saveNeeded = true;
          dirtyRecords.add(record);
        } catch (pushErr: any) {
          delete record.lastSentKeys[sentKey];
          const code = pushErr?.statusCode;
          record.lastPushError = pushErr?.message || `Push HTTP ${code || "error"}`;
          if (code === 404 || code === 410) {
            subscriptionsMap.delete(subId);
            saveNeeded = true;
            break;
          }
          if (code === 400 || code === 401 || code === 403) {
            record.needsResubscribe = true;
            saveNeeded = true;
            break;
          }
        }
      }
    }

    if (saveNeeded) {
      saveSubscriptionsToFile();
      await Promise.allSettled(
        Array.from(dirtyRecords).map((rec) => writePushRecordToFirestore(rec, null))
      );
    }

    return {
      checkedAtIST: defaultIST.checkedAtIST,
      dateKeyIST: defaultIST.dateKeyIST,
      currentMinuteIST: defaultIST.minutesOfDay,
      sentCount,
      skippedCount,
      dispatched: sentCount,
      activeSubscriptions: subscriptionsMap.size,
    };
  })().finally(() => {
    _dispatchPromise = null;
  });

  return _dispatchPromise;
}

// Lightweight in-process safety ticker while container is awake (30s) — external cron hits /api/trigger-reminders every 1m
setInterval(() => {
  checkAndDispatchDueReminders().catch(() => {});
}, 30_000);

// -------------------------------------------------------------
// 6. Service Worker Header Injection & Vite Setup
// -------------------------------------------------------------

app.use((req, res, next) => {
  if (
    req.path === "/sw.js" ||
    req.path === "/dev-sw.js" ||
    req.path === "/firebase-messaging-sw.js"
  ) {
    res.setHeader("Service-Worker-Allowed", "/");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  } else if (
    req.path === "/manifest.webmanifest" ||
    req.path === "/offline-chunks.json" ||
    req.path === "/index.html" ||
    req.path === "/"
  ) {
    res.setHeader("Cache-Control", "no-cache, must-revalidate");
  }
  next();
});

async function startServer() {
  const distPath = path.resolve(__dirname, "dist");
  const isDevCommand =
    process.env.NODE_ENV === "development" ||
    process.env.npm_lifecycle_event === "dev" ||
    process.execArgv.some((arg) => arg.includes("tsx"));

  const isProdRuntime =
    process.env.NODE_ENV === "production" ||
    (!isDevCommand && fs.existsSync(distPath));

  if (!isProdRuntime) {
    app.get("/offline-chunks.json", (_req, res) => {
      res.setHeader("Cache-Control", "no-store");
      res.json({ generatedAt: new Date().toISOString(), quizBanks: [], optionalChunks: [], chunks: [] });
    });

    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
        host: "0.0.0.0",
        port: PORT,
      },
      appType: "spa",
    });

    app.use(vite.middlewares);
  } else {
    if (fs.existsSync(distPath)) {
      app.use(
        express.static(distPath, {
          setHeaders(res, filePath) {
            if (/[\\/]assets[\\/]/.test(filePath) && /\.[a-f0-9]{8,}\./i.test(filePath)) {
              res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
            } else if (
              filePath.endsWith("sw.js") ||
              filePath.endsWith("firebase-messaging-sw.js") ||
              filePath.endsWith("offline-chunks.json") ||
              filePath.endsWith("manifest.webmanifest") ||
              filePath.endsWith("index.html")
            ) {
              res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
            }
          },
        })
      );
      app.use((req, res) => {
        if (/\.(?:js|jsx|mjs|ts|tsx|css|map|woff2?|ttf|png|jpg|jpeg|svg|webp|ico|json)$/i.test(req.path)) {
          return res.status(404).end();
        }
        res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
        res.sendFile(path.join(distPath, "index.html"));
      });
    } else {
      console.warn("[Apex Surge Server] dist directory not found at", distPath);
      try {
        const { createServer: createViteServer } = await import("vite");
        const vite = await createViteServer({
          server: {
            middlewareMode: true,
            hmr: false,
            ws: false,
            host: "0.0.0.0",
            port: PORT,
          },
          appType: "spa",
        });
        app.use(vite.middlewares);
      } catch {
        app.use((_req, res) => {
          res.status(503).send("App build not found. Run npm run build before starting in production.");
        });
      }
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[Apex Surge Server] Running on http://0.0.0.0:${PORT} (Stateless Web Push & Cron Reminders Active)`);
  });
}

startServer().catch((err) => {
  console.error("[Apex Surge Server] Fatal start error:", err);
  process.exit(1);
});
