import { query } from "~/lib/db.server";

export interface LinkClick {
  id: number;
  link_id: number;
  user_id: number | null;
  ip_address: string | null;
  user_agent: string | null;
  referer: string | null;
  clicked_at: Date;
}

export interface ClickStats {
  link_id: number;
  title: string;
  url: string;
  total_clicks: number;
  unique_ips: number;
}

export async function recordClick({
  linkId,
  userId,
  ipAddress,
  userAgent,
  referer,
}: {
  linkId: number;
  userId?: number;
  ipAddress?: string;
  userAgent?: string;
  referer?: string;
}) {
  const result = await query<LinkClick>(
    `INSERT INTO link_clicks (link_id, user_id, ip_address, user_agent, referer)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [linkId, userId || null, ipAddress || null, userAgent || null, referer || null]
  );
  return result.rows[0];
}

export async function getLinkClickStats(userId: number): Promise<ClickStats[]> {
  const result = await query<ClickStats>(
    `SELECT
       l.id as link_id,
       l.title,
       l.url,
       COUNT(lc.id)::int as total_clicks,
       COUNT(DISTINCT lc.ip_address)::int as unique_ips
     FROM links l
     LEFT JOIN link_clicks lc ON l.id = lc.link_id
     WHERE l.user_id = $1
     GROUP BY l.id, l.title, l.url
     ORDER BY total_clicks DESC`,
    [userId]
  );
  return result.rows;
}

export async function getRecentClicks(linkId: number, limit: number = 50): Promise<LinkClick[]> {
  const result = await query<LinkClick>(
    `SELECT * FROM link_clicks
     WHERE link_id = $1
     ORDER BY clicked_at DESC
     LIMIT $2`,
    [linkId, limit]
  );
  return result.rows;
}

export async function getTotalClicksForUser(userId: number): Promise<number> {
  const result = await query<{ total: string }>(
    `SELECT COUNT(lc.id) as total
     FROM link_clicks lc
     INNER JOIN links l ON lc.link_id = l.id
     WHERE l.user_id = $1`,
    [userId]
  );
  return parseInt(result.rows[0].total);
}

export async function getClicksByDateRange(
  userId: number,
  startDate: Date,
  endDate: Date
): Promise<Array<{ date: string; clicks: number }>> {
  const result = await query<{ date: string; clicks: string }>(
    `SELECT
       DATE(lc.clicked_at) as date,
       COUNT(lc.id) as clicks
     FROM link_clicks lc
     INNER JOIN links l ON lc.link_id = l.id
     WHERE l.user_id = $1
       AND lc.clicked_at >= $2
       AND lc.clicked_at <= $3
     GROUP BY DATE(lc.clicked_at)
     ORDER BY date DESC`,
    [userId, startDate, endDate]
  );

  return result.rows.map(row => ({
    date: row.date,
    clicks: parseInt(row.clicks)
  }));
}
