import type { IncomingMessage, ServerResponse } from "node:http";
import { createClient } from "@supabase/supabase-js";
import webpush from "web-push";

interface PushSubscriptionRow {
  workspace_id: string;
  endpoint: string;
  p256dh: string;
  auth: string;
  timezone: string;
}

interface HabitRow {
  id: string;
  name: string;
  target: number;
  unit: string;
  schedule_type?: string | null;
  scheduled_date?: string | null;
  start_date?: string | null;
}

interface HabitLogRow {
  habit_id: string;
  date: string;
  value: number;
}

interface SettingsRow {
  workspace_id: string;
  user_name: string;
  reminder_enabled: boolean;
  reminder_time: string;
}

function getLocalDateTime(now: Date, rawTimeZone: string): { isoDate: string; hhmm: string } {
  const tz = rawTimeZone || "UTC";
  try {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).formatToParts(now);

    const get = (type: string) => parts.find((p) => p.type === type)?.value || "00";
    const year = get("year");
    const month = get("month");
    const day = get("day");
    const rawHour = get("hour");
    const hour = rawHour === "24" ? "00" : rawHour;
    const minute = get("minute");

    return {
      isoDate: `${year}-${month}-${day}`,
      hhmm: `${hour}:${minute}`,
    };
  } catch {
    return getLocalDateTime(now, "UTC");
  }
}

function isHabitActiveOnLocalDate(habit: HabitRow, isoDate: string): boolean {
  const sType = habit.schedule_type || "daily";
  if (sType === "today" || sType === "schedule") {
    const targetDate = habit.scheduled_date || habit.start_date;
    return targetDate === isoDate;
  }
  if (!habit.start_date) return true;
  return isoDate >= habit.start_date;
}

function parseMetaReminders(userNameJson?: string | null): Record<string, string> {
  if (!userNameJson) return {};
  try {
    const parsed = JSON.parse(userNameJson) as { reminders?: Record<string, unknown> };
    const raw = parsed?.reminders;
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
    const valid: Record<string, string> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (typeof v === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(v)) {
        valid[k] = v;
      }
    }
    return valid;
  } catch {
    return {};
  }
}

function sendJson(res: ServerResponse, statusCode: number, payload: Record<string, unknown>) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  const cronSecret = (process.env.CRON_SECRET || "").trim();
  if (cronSecret) {
    const authHeader = req.headers.authorization || "";
    const reqUrl = new URL(req.url || "/", "http://localhost");
    const querySecret = reqUrl.searchParams.get("secret") || "";
    if (authHeader !== `Bearer ${cronSecret}` && querySecret !== cronSecret) {
      return sendJson(res, 401, { error: "Unauthorized" });
    }
  }

  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  const vapidPublicKey = (process.env.VAPID_PUBLIC_KEY || process.env.VITE_VAPID_PUBLIC_KEY || "").trim();
  const vapidPrivateKey = (process.env.VAPID_PRIVATE_KEY || "").trim();
  const vapidSubject = (process.env.VAPID_SUBJECT || "mailto:admin@kinetic-habit.app").trim();

  if (!supabaseUrl || !serviceRoleKey || !vapidPublicKey || !vapidPrivateKey) {
    return sendJson(res, 500, {
      error: "Missing SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, VAPID_PUBLIC_KEY, or VAPID_PRIVATE_KEY",
    });
  }

  webpush.setVapidDetails(vapidSubject, vapidPublicKey, vapidPrivateKey);

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: subsData, error: subsError } = await supabase
    .from("push_subscriptions")
    .select("workspace_id, endpoint, p256dh, auth, timezone");

  if (subsError) {
    return sendJson(res, 500, { error: subsError.message });
  }

  const subscriptions = (subsData as PushSubscriptionRow[]) || [];
  if (subscriptions.length === 0) {
    return sendJson(res, 200, { ok: true, sent: 0, reason: "no_subscriptions" });
  }

  const byWorkspace = new Map<string, PushSubscriptionRow[]>();
  for (const sub of subscriptions) {
    const list = byWorkspace.get(sub.workspace_id) || [];
    list.push(sub);
    byWorkspace.set(sub.workspace_id, list);
  }

  const now = new Date();
  let totalSent = 0;

  const claimDispatch = async (dedupeKey: string): Promise<boolean> => {
    const { error } = await supabase
      .from("push_dispatch_log")
      .insert({ dedupe_key: dedupeKey });
    return !error;
  };

  const pushToSubs = async (
    targetSubs: PushSubscriptionRow[],
    payload: { title: string; body: string; tag: string; url: string }
  ) => {
    const jsonPayload = JSON.stringify(payload);
    await Promise.all(
      targetSubs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            jsonPayload,
            { TTL: 120 }
          );
          totalSent += 1;
        } catch (err: unknown) {
          const status = (err as { statusCode?: number })?.statusCode;
          if (status === 404 || status === 410) {
            await supabase
              .from("push_subscriptions")
              .delete()
              .eq("endpoint", sub.endpoint);
          }
        }
      })
    );
  };

  for (const [workspaceId, wsSubs] of byWorkspace.entries()) {
    const [{ data: settingsRows }, { data: habitsData }] = await Promise.all([
      supabase
        .from("workspace_settings")
        .select("workspace_id, user_name, reminder_enabled, reminder_time")
        .in("workspace_id", [workspaceId, `${workspaceId}__meta`]),
      supabase
        .from("habits")
        .select("id, name, target, unit, schedule_type, scheduled_date, start_date")
        .eq("workspace_id", workspaceId),
    ]);

    const settingsList = (settingsRows as SettingsRow[]) || [];
    const mainSettings = settingsList.find((r) => r.workspace_id === workspaceId);
    const metaSettings = settingsList.find((r) => r.workspace_id === `${workspaceId}__meta`);
    const habitReminders = parseMetaReminders(metaSettings?.user_name);
    const habits = (habitsData as HabitRow[]) || [];

    if (habits.length === 0) continue;

    // Group workspace devices by local (isoDate, hhmm)
    const timeBuckets = new Map<
      string,
      { isoDate: string; hhmm: string; subs: PushSubscriptionRow[] }
    >();
    for (const sub of wsSubs) {
      const local = getLocalDateTime(now, sub.timezone);
      const bucketKey = `${local.isoDate}|${local.hhmm}`;
      const existing = timeBuckets.get(bucketKey) || {
        isoDate: local.isoDate,
        hhmm: local.hhmm,
        subs: [],
      };
      existing.subs.push(sub);
      timeBuckets.set(bucketKey, existing);
    }

    const uniqueDates = Array.from(new Set(Array.from(timeBuckets.values()).map((b) => b.isoDate)));
    const habitIds = habits.map((h) => h.id);
    const { data: logsData } = await supabase
      .from("habit_logs")
      .select("habit_id, date, value")
      .in("habit_id", habitIds)
      .in("date", uniqueDates);

    const logs = (logsData as HabitLogRow[]) || [];
    const logValueMap = new Map<string, number>();
    for (const log of logs) {
      logValueMap.set(`${log.habit_id}|${log.date}`, Number(log.value || 0));
    }

    for (const bucket of timeBuckets.values()) {
      const { isoDate, hhmm, subs } = bucket;
      const activeToday = habits.filter((h) => isHabitActiveOnLocalDate(h, isoDate));

      // 1. Per-habit exact-minute reminders
      for (const h of activeToday) {
        if (habitReminders[h.id] !== hhmm) continue;
        const doneVal = logValueMap.get(`${h.id}|${isoDate}`) || 0;
        const target = Math.max(1, Number(h.target || 1));
        if (doneVal >= target) continue;

        const dedupeKey = `${workspaceId}::habit::${h.id}::${isoDate}::${hhmm}`;
        if (await claimDispatch(dedupeKey)) {
          await pushToSubs(subs, {
            title: `Habit Reminder: ${h.name}`,
            body: `Time for "${h.name}" (${target} ${h.unit || "session"})`,
            tag: `kinetic-habit-${h.id}-${isoDate}-${hhmm}`,
            url: "/",
          });
        }
      }

      // 2. Global daily reminder
      if (mainSettings?.reminder_enabled && mainSettings.reminder_time === hhmm) {
        const uncompleted = activeToday.filter((h) => {
          const doneVal = logValueMap.get(`${h.id}|${isoDate}`) || 0;
          return doneVal < Math.max(1, Number(h.target || 1));
        }).length;

        if (uncompleted > 0) {
          const dedupeKey = `${workspaceId}::daily::${isoDate}::${hhmm}`;
          if (await claimDispatch(dedupeKey)) {
            await pushToSubs(subs, {
              title: "KINETIC Daily Reminder",
              body: `You have ${uncompleted} habit${uncompleted > 1 ? "s" : ""} remaining today.`,
              tag: `kinetic-daily-${isoDate}-${hhmm}`,
              url: "/",
            });
          }
        }
      }
    }
  }

  return sendJson(res, 200, { ok: true, sent: totalSent });
}
