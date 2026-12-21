import { prisma } from "@/lib/db";

// Instagram API with Instagram Login. Needs a Business or Creator account.
const GRAPH = "https://graph.instagram.com/v23.0";

class IgError extends Error {
  code?: number;
  constructor(message: string, code?: number) {
    super(message);
    this.code = code;
  }
}

async function ig<T>(path: string, token: string, params: Record<string, string> = {}): Promise<T> {
  const qs = new URLSearchParams({ ...params, access_token: token });
  const res = await fetch(`${GRAPH}/${path}?${qs.toString()}`, { cache: "no-store" });
  const json = (await res.json().catch(() => ({}))) as { error?: { message?: string; code?: number } } & T;
  if (!res.ok || json.error) throw new IgError(json.error?.message ?? `HTTP ${res.status}`, json.error?.code);
  return json as T;
}

const dayStart = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
const unix = (d: Date) => String(Math.floor(d.getTime() / 1000));

type SyncResult = { username?: string | null; media: number; metrics: number; error?: string };

export async function syncConnection(connectionId: string): Promise<SyncResult> {
  const conn = await prisma.instagramConnection.findUnique({ where: { id: connectionId } });
  if (!conn?.accessToken) return { media: 0, metrics: 0, error: "Not connected" };

  let token = conn.accessToken;
  let metrics = 0;
  let mediaCount = 0;

  try {
    // Refresh the 60-day token when it is within 10 days of expiring
    if (conn.expiresAt && conn.expiresAt.getTime() - Date.now() < 10 * 86400_000) {
      try {
        const r = await fetch(
          `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${token}`
        );
        const j = (await r.json()) as { access_token?: string; expires_in?: number };
        if (j.access_token) {
          token = j.access_token;
          await prisma.instagramConnection.update({
            where: { id: conn.id },
            data: { accessToken: token, expiresAt: new Date(Date.now() + (j.expires_in ?? 5184000) * 1000) },
          });
        }
      } catch {
        /* keep the existing token */
      }
    }

    const today = dayStart(new Date());
    const save = async (date: Date, metric: string, value: number) => {
      if (!Number.isFinite(value)) return;
      await prisma.accountInsightDaily.upsert({
        where: { smsClientId_date_metric: { smsClientId: conn.smsClientId, date, metric } },
        create: { smsClientId: conn.smsClientId, date, metric, value },
        update: { value },
      });
      metrics++;
    };

    // Profile snapshot: followers today, and the change since the last snapshot
    const me = await ig<{ username?: string; followers_count?: number }>("me", token, {
      fields: "user_id,username,followers_count,media_count",
    });
    if (typeof me.followers_count === "number") {
      const prev = await prisma.accountInsightDaily.findFirst({
        where: { smsClientId: conn.smsClientId, metric: "followers", date: { lt: today } },
        orderBy: { date: "desc" },
      });
      await save(today, "followers", me.followers_count);
      if (prev) await save(today, "followers_gained", me.followers_count - prev.value);
    }

    // Daily reach for the last 30 days
    try {
      const since = new Date(today.getTime() - 29 * 86400_000);
      const r = await ig<{ data: { name: string; values: { value: number; end_time: string }[] }[] }>("me/insights", token, {
        metric: "reach",
        period: "day",
        since: unix(since),
        until: unix(new Date(today.getTime() + 86400_000)),
      });
      for (const v of r.data?.[0]?.values ?? []) await save(dayStart(new Date(v.end_time)), "reach", v.value);
    } catch (e) {
      if (e instanceof IgError && e.code === 190) throw e;
    }

    // Yesterday's totals for the other account metrics
    const yStart = new Date(today.getTime() - 86400_000);
    for (const [apiName, ourName] of [
      ["views", "impressions"],
      ["profile_views", "profile_visits"],
      ["website_clicks", "website_clicks"],
    ] as const) {
      try {
        const r = await ig<{ data: { total_value?: { value: number } }[] }>("me/insights", token, {
          metric: apiName,
          metric_type: "total_value",
          period: "day",
          since: unix(yStart),
          until: unix(today),
        });
        const v = r.data?.[0]?.total_value?.value;
        if (typeof v === "number") await save(yStart, ourName, v);
      } catch (e) {
        if (e instanceof IgError && e.code === 190) throw e;
      }
    }

    // Recent posts and their insights
    const media = await ig<{
      data: { id: string; media_type?: string; timestamp?: string; permalink?: string; thumbnail_url?: string; media_url?: string; caption?: string }[];
    }>("me/media", token, { fields: "id,media_type,timestamp,permalink,thumbnail_url,media_url,caption", limit: "25" });

    for (const m of media.data ?? []) {
      const row = await prisma.instagramMedia.upsert({
        where: { igMediaId: m.id },
        create: {
          connectionId: conn.id,
          igMediaId: m.id,
          mediaType: m.media_type ?? null,
          timestamp: m.timestamp ? new Date(m.timestamp) : null,
          permalink: m.permalink ?? null,
          thumbnailUrl: m.thumbnail_url ?? m.media_url ?? null,
          caption: m.caption ?? null,
        },
        update: {
          mediaType: m.media_type ?? null,
          permalink: m.permalink ?? null,
          thumbnailUrl: m.thumbnail_url ?? m.media_url ?? null,
          caption: m.caption ?? null,
        },
      });
      mediaCount++;
      for (const metric of ["reach", "likes", "comments", "shares", "saved", "views", "total_interactions"]) {
        try {
          const r = await ig<{ data: { values?: { value: number }[]; total_value?: { value: number } }[] }>(`${m.id}/insights`, token, { metric });
          const v = r.data?.[0]?.values?.[0]?.value ?? r.data?.[0]?.total_value?.value;
          if (typeof v === "number") {
            await prisma.mediaInsight.upsert({
              where: { mediaId_metric: { mediaId: row.id, metric } },
              create: { mediaId: row.id, metric, value: v },
              update: { value: v, fetchedAt: new Date() },
            });
            metrics++;
          }
        } catch (e) {
          if (e instanceof IgError && e.code === 190) throw e;
          /* metric not available for this media type: skip */
        }
      }
    }

    await prisma.instagramConnection.update({
      where: { id: conn.id },
      data: { lastSyncAt: new Date(), connected: true, igUsername: me.username ?? conn.igUsername },
    });
    return { username: me.username, media: mediaCount, metrics };
  } catch (e) {
    const err = e instanceof IgError ? e : new IgError(String(e));
    // 190 = token invalid or expired: mark disconnected so the client sees "reconnect"
    if (err.code === 190) {
      await prisma.instagramConnection.update({ where: { id: conn.id }, data: { connected: false } });
    }
    return { media: mediaCount, metrics, error: err.message };
  }
}

export async function syncAllConnections() {
  const conns = await prisma.instagramConnection.findMany({ where: { connected: true, accessToken: { not: null } }, select: { id: true } });
  const out: SyncResult[] = [];
  for (const c of conns) out.push(await syncConnection(c.id));
  return out;
}
