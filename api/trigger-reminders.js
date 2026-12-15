import crypto from "crypto";
import fs from "fs";
import path from "path";
import * as webPush from "web-push";

const DEFAULT_TIMEZONE = "Asia/Kolkata";
const DEFAULT_IST_OFFSET_MINUTES = -330;

function loadFirebaseConfig() {
  try {
    const cfgPath = path.resolve(process.cwd(), "firebase-applet-config.json");
    if (fs.existsSync(cfgPath)) {
      return JSON.parse(fs.readFileSync(cfgPath, "utf-8"));
    }
  } catch {}
  return {};
}

function getISTDateTimeParts(timeZone = DEFAULT_TIMEZONE) {
  try {
    const fmt = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZone || DEFAULT_TIMEZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = fmt.formatToParts(new Date());
    const map = {};
    for (const p of parts) map[p.type] = p.value;
    let h = parseInt(map.hour, 10);
    if (h === 24) h = 0;
    const m = parseInt(map.minute, 10);
    const s = parseInt(map.second || "0", 10) || 0;
    const dateKeyIST = `${map.year}-${map.month}-${map.day}`;
    const hhmm = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    return {
      dateKeyIST,
      currentMinuteIST: h * 60 + m,
      checkedAtIST: `${dateKeyIST} ${hhmm}:${String(s).padStart(2, "0")} IST`,
    };
  } catch {
    const d = new Date(Date.now() - DEFAULT_IST_OFFSET_MINUTES * 60 * 1000);
    const dateKeyIST = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
    const h = d.getUTCHours();
    const m = d.getUTCMinutes();
    const s = d.getUTCSeconds();
    return {
      dateKeyIST,
      currentMinuteIST: h * 60 + m,
      checkedAtIST: `${dateKeyIST} ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")} IST`,
    };
  }
}

function parseHHMMToMinutes(hhmm) {
  if (!hhmm || typeof hhmm !== "string") return null;
  const parts = hhmm.trim().split(":");
  if (parts.length < 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function sanitizeSlotId(rawId) {
  return String(rawId || "slot")
    .trim()
    .replace(/[^a-zA-Z0-9_-]/g, "_")
    .slice(0, 64);
}

function buildDeterministicSlotTag(dateKeyIST, slotId) {
  return `apex-slot-${dateKeyIST}-${sanitizeSlotId(slotId)}`;
}

function toWebPushTopic(slotTag) {
  const clean = String(slotTag || "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (clean.length > 0 && clean.length <= 32) return clean;
  const digest = crypto.createHash("sha256").update(slotTag).digest("base64url").slice(0, 20);
  return `apex_${digest}`;
}

function toFirestoreValue(val) {
  if (val === null || val === undefined) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    if (!Number.isFinite(val)) return { nullValue: null };
    return Number.isInteger(val) ? { integerValue: String(val) } : { doubleValue: val };
  }
  if (typeof val === "string") return { stringValue: val };
  if (Array.isArray(val)) {
    return { arrayValue: { values: val.map((item) => toFirestoreValue(item)) } };
  }
  if (typeof val === "object") {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined) fields[k] = toFirestoreValue(v);
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

function fromFirestoreValue(val) {
  if (!val || typeof val !== "object") return null;
  if ("nullValue" in val) return null;
  if ("booleanValue" in val) return Boolean(val.booleanValue);
  if ("integerValue" in val) return Number(val.integerValue);
  if ("doubleValue" in val) return Number(val.doubleValue);
  if ("stringValue" in val) return String(val.stringValue);
  if ("timestampValue" in val) return String(val.timestampValue);
  if ("arrayValue" in val) {
    return Array.isArray(val.arrayValue?.values)
      ? val.arrayValue.values.map(fromFirestoreValue)
      : [];
  }
  if ("mapValue" in val) {
    const out = {};
    for (const [k, v] of Object.entries(val.mapValue?.fields || {})) {
      out[k] = fromFirestoreValue(v);
    }
    return out;
  }
  return null;
}

function fromFirestoreDoc(docObj) {
  if (!docObj || !docObj.fields) return null;
  const out = {};
  for (const [k, v] of Object.entries(docObj.fields)) {
    out[k] = fromFirestoreValue(v);
  }
  return out;
}

async function getServiceAccountToken() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const sa = JSON.parse(raw);
    if (!sa?.client_email || !sa?.private_key) return null;
    const nowSec = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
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
    const res = await fetch(sa.token_uri || "https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        assertion: `${unsigned}.${signature}`,
      }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.access_token || null;
  } catch {
    return null;
  }
}

function safeSecretEquals(candidate, expected) {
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

function isCronAuthorized(req) {
  const expected = process.env.CRON_SECRET ? String(process.env.CRON_SECRET).trim() : "";
  if (!expected) return true;
  const authHeader = typeof req.headers?.authorization === "string" ? req.headers.authorization.trim() : "";
  const bearerMatch = /^Bearer\s+(.+)$/i.exec(authHeader);
  const fromBearer = bearerMatch ? bearerMatch[1].trim() : "";
  const fromQuery = typeof req.query?.secret === "string" ? req.query.secret.trim() : "";
  return safeSecretEquals(fromBearer, expected) || safeSecretEquals(fromQuery, expected);
}

export default async function handler(req, res) {
  if (req.method !== "GET" && req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  if (!isCronAuthorized(req)) {
    return res.status(401).json({ ok: false, error: "Unauthorized" });
  }

  const ist = getISTDateTimeParts(DEFAULT_TIMEZONE);
  const vapidPublicKey = String(process.env.VAPID_PUBLIC_KEY || "").trim();
  const vapidPrivateKey = String(process.env.VAPID_PRIVATE_KEY || "").trim();

  if (!vapidPublicKey || !vapidPrivateKey) {
    return res.status(500).json({
      ok: false,
      checkedAtIST: ist.checkedAtIST,
      sentCount: 0,
      skippedCount: 0,
      error: "VAPID_PUBLIC_KEY and VAPID_PRIVATE_KEY environment variables are required",
    });
  }

  webPush.setVapidDetails("mailto:support@apexsurge.app", vapidPublicKey, vapidPrivateKey);

  try {
    const fbCfg = loadFirebaseConfig();
    const projectId = process.env.FIREBASE_PROJECT_ID || fbCfg.projectId;
    const databaseId = process.env.FIRESTORE_DATABASE_ID || fbCfg.firestoreDatabaseId || "(default)";
    const accessToken = await getServiceAccountToken();

    if (!projectId || !accessToken) {
      return res.status(200).json({
        ok: true,
        checkedAtIST: ist.checkedAtIST,
        sentCount: 0,
        skippedCount: 0,
        note: "No Firestore service account configured in serverless environment",
      });
    }

    const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      projectId
    )}/databases/${encodeURIComponent(databaseId)}/documents`;

    const listRes = await fetch(`${baseUrl}/push_schedules?pageSize=200`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!listRes.ok) {
      throw new Error(`Firestore list failed with HTTP ${listRes.status}`);
    }
    const listJson = await listRes.json();
    const docs = Array.isArray(listJson?.documents) ? listJson.documents : [];

    let sentCount = 0;
    let skippedCount = 0;
    const nowMs = Date.now();

    for (const rawDoc of docs) {
      const record = fromFirestoreDoc(rawDoc);
      if (!record || !record.subscription?.endpoint) continue;

      const tz = record.timezone || record.timeZone || DEFAULT_TIMEZONE;
      const { dateKeyIST, currentMinuteIST } = getISTDateTimeParts(tz);
      const reminders = Array.isArray(record.reminders) ? record.reminders : [];
      const lastSentKeys =
        record.lastSentKeys && typeof record.lastSentKeys === "object"
          ? { ...record.lastSentKeys }
          : {};

      const goalSlots = reminders.filter((r) => r && r.type === "goal");
      const allDailyGoalsDone =
        goalSlots.length > 0 && goalSlots.every((g) => g.completedDate === dateKeyIST);

      let docDirty = false;

      for (const rem of reminders) {
        if (!rem) continue;
        const slotId = sanitizeSlotId(rem.slotId || rem.id);
        const sentKey = `${dateKeyIST}_${slotId}`;

        if (lastSentKeys[sentKey] || rem.last_notified_date === dateKeyIST || rem.completedDate === dateKeyIST) {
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

        const startMinute =
          typeof rem.startMinute === "number"
            ? rem.startMinute
            : parseHHMMToMinutes(rem.reminder_time || rem.time24);

        let isDue = false;
        if (rem.type === "snooze" || rem.type === "focus_timer") {
          if (rem.targetTimestamp) {
            const diffMs = nowMs - Number(rem.targetTimestamp);
            if (diffMs >= 0 && diffMs <= 5 * 60 * 1000) isDue = true;
          }
        } else if (startMinute !== null) {
          if (!rem.recurringDaily && rem.dueDate && rem.dueDate !== dateKeyIST) {
            skippedCount++;
            continue;
          }
          const diffMins = currentMinuteIST - startMinute;
          if (diffMins >= 0 && diffMins <= 5) isDue = true;
        }

        if (!isDue) {
          skippedCount++;
          continue;
        }

        const slotTag = buildDeterministicSlotTag(dateKeyIST, slotId);
        const payload = JSON.stringify({
          title: rem.title || "⏰ Study Reminder",
          body: rem.body || "Time to start your scheduled study session!",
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

        try {
          await webPush.sendNotification(record.subscription, payload, {
            TTL: 3600,
            urgency: "high",
            headers: { Urgency: "high" },
            topic: toWebPushTopic(slotTag),
          });
          lastSentKeys[sentKey] = nowMs;
          rem.last_notified_date = dateKeyIST;
          sentCount++;
          docDirty = true;
        } catch (err) {
          const code = err?.statusCode;
          if (code === 404 || code === 410) {
            await fetch(`https://firestore.googleapis.com/v1/${rawDoc.name}`, {
              method: "DELETE",
              headers: { Authorization: `Bearer ${accessToken}` },
            }).catch(() => {});
            docDirty = false;
            break;
          }
        }
      }

      if (docDirty && rawDoc.name) {
        const updatedRecord = {
          ...record,
          reminders,
          lastSentKeys,
          lastDispatchedAt: nowMs,
          updatedAt: nowMs,
        };
        await fetch(`https://firestore.googleapis.com/v1/${rawDoc.name}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            fields: toFirestoreValue(updatedRecord).mapValue.fields,
          }),
        }).catch(() => {});
      }
    }

    return res.status(200).json({
      ok: true,
      checkedAtIST: ist.checkedAtIST,
      sentCount,
      skippedCount,
    });
  } catch (error) {
    return res.status(500).json({
      ok: false,
      checkedAtIST: ist.checkedAtIST,
      error: error?.message || "Trigger reminders error",
    });
  }
}
