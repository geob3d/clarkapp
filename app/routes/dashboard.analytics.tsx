import { json, LoaderFunctionArgs } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { requireUser } from "~/lib/auth.server";
import { getLinkClickStats, getClicksByDateRange } from "~/models/analytics.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireUser(request);

  // Get stats for last 30 days
  const endDate = new Date();
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 30);

  const clickStats = await getLinkClickStats(user.id);
  const dailyClicks = await getClicksByDateRange(user.id, startDate, endDate);

  return json({ user, clickStats, dailyClicks });
}

export default function Analytics() {
  const { user, clickStats, dailyClicks } = useLoaderData<typeof loader>();

  const totalClicks = clickStats.reduce((sum, stat) => sum + stat.total_clicks, 0);
  const totalUniqueVisitors = clickStats.reduce((sum, stat) => sum + stat.unique_ips, 0);

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      {/* Header */}
      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #e5e7eb" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>Analytics</h1>
          <Link to="/dashboard" style={{ color: "#000", textDecoration: "none" }}>
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
        {/* Summary Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{totalClicks}</div>
            <div style={{ color: "#6b7280" }}>Total Clicks</div>
          </div>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{totalUniqueVisitors}</div>
            <div style={{ color: "#6b7280" }}>Unique Visitors</div>
          </div>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{clickStats.length}</div>
            <div style={{ color: "#6b7280" }}>Links Tracked</div>
          </div>
        </div>

        {/* Daily Clicks Chart (Simple) */}
        <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb", marginBottom: "2rem" }}>
          <h2 style={{ fontSize: "1.25rem", fontWeight: "bold", marginBottom: "1rem" }}>Last 30 Days</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            {dailyClicks.length === 0 ? (
              <p style={{ color: "#6b7280" }}>No click data available</p>
            ) : (
              dailyClicks.map((day) => (
                <div key={day.date} style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{ width: "100px", fontSize: "0.875rem", color: "#6b7280" }}>
                    {new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </div>
                  <div style={{ flex: 1, backgroundColor: "#e5e7eb", height: "24px", borderRadius: "0.25rem", position: "relative" }}>
                    <div
                      style={{
                        backgroundColor: "#3b82f6",
                        height: "100%",
                        borderRadius: "0.25rem",
                        width: `${Math.min((day.clicks / Math.max(...dailyClicks.map(d => d.clicks))) * 100, 100)}%`,
                        display: "flex",
                        alignItems: "center",
                        paddingLeft: "0.5rem",
                        color: "#fff",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                      }}
                    >
                      {day.clicks > 0 && day.clicks}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Link Performance */}
        <div style={{ backgroundColor: "#fff", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
          <div style={{ padding: "1.5rem", borderBottom: "1px solid #e5e7eb" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "bold" }}>Link Performance</h2>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Title</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>URL</th>
                  <th style={{ padding: "0.75rem", textAlign: "right", fontSize: "0.875rem", fontWeight: "500" }}>Total Clicks</th>
                  <th style={{ padding: "0.75rem", textAlign: "right", fontSize: "0.875rem", fontWeight: "500" }}>Unique IPs</th>
                </tr>
              </thead>
              <tbody>
                {clickStats.length === 0 ? (
                  <tr>
                    <td colSpan={4} style={{ padding: "2rem", textAlign: "center", color: "#6b7280" }}>
                      No link data available
                    </td>
                  </tr>
                ) : (
                  clickStats.map((stat) => (
                    <tr key={stat.link_id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                      <td style={{ padding: "0.75rem", fontWeight: "500" }}>{stat.title}</td>
                      <td style={{ padding: "0.75rem", fontSize: "0.875rem", maxWidth: "300px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {stat.url}
                      </td>
                      <td style={{ padding: "0.75rem", textAlign: "right", fontSize: "0.875rem" }}>{stat.total_clicks}</td>
                      <td style={{ padding: "0.75rem", textAlign: "right", fontSize: "0.875rem" }}>{stat.unique_ips}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
