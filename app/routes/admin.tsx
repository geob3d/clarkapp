import { ActionFunctionArgs, json, LoaderFunctionArgs } from "@remix-run/node";
import { Form, Link, useLoaderData } from "@remix-run/react";
import { requireAdmin } from "~/lib/auth.server";
import { getAllUsers, deleteUser, toggleAdmin } from "~/models/user.server";
import { getAllLinks } from "~/models/link.server";

export async function loader({ request }: LoaderFunctionArgs) {
  await requireAdmin(request);
  const users = await getAllUsers();
  const links = await getAllLinks();

  return json({ users, links });
}

export async function action({ request }: ActionFunctionArgs) {
  await requireAdmin(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "delete-user") {
    const userId = formData.get("userId");
    if (typeof userId === "string") {
      await deleteUser(parseInt(userId));
    }
    return json({ success: true });
  }

  if (intent === "toggle-admin") {
    const userId = formData.get("userId");
    if (typeof userId === "string") {
      await toggleAdmin(parseInt(userId));
    }
    return json({ success: true });
  }

  return json({ error: "Invalid intent" }, { status: 400 });
}

export default function Admin() {
  const { users, links } = useLoaderData<typeof loader>();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      {/* Header */}
      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #e5e7eb" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>Admin Panel</h1>
          <Link to="/dashboard" style={{ color: "#000", textDecoration: "none" }}>
            Back to Dashboard
          </Link>
        </div>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{users.length}</div>
            <div style={{ color: "#6b7280" }}>Total Users</div>
          </div>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{links.length}</div>
            <div style={{ color: "#6b7280" }}>Total Links</div>
          </div>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>
              {users.filter(u => u.is_admin).length}
            </div>
            <div style={{ color: "#6b7280" }}>Admins</div>
          </div>
        </div>

        {/* Users Table */}
        <div style={{ backgroundColor: "#fff", borderRadius: "0.5rem", border: "1px solid #e5e7eb", marginBottom: "2rem" }}>
          <div style={{ padding: "1.5rem", borderBottom: "1px solid #e5e7eb" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "bold" }}>Users</h2>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Username</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Email</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Display Name</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Admin</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Created</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <td style={{ padding: "0.75rem" }}>
                      <Link to={`/${user.username}`} style={{ color: "#000", textDecoration: "none", fontWeight: "500" }}>
                        {user.username}
                      </Link>
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.875rem" }}>{user.email}</td>
                    <td style={{ padding: "0.75rem", fontSize: "0.875rem" }}>{user.display_name || "-"}</td>
                    <td style={{ padding: "0.75rem" }}>
                      {user.is_admin && (
                        <span style={{
                          padding: "0.25rem 0.5rem",
                          backgroundColor: "#fef3c7",
                          color: "#92400e",
                          borderRadius: "0.25rem",
                          fontSize: "0.75rem",
                          fontWeight: "500",
                        }}>
                          Admin
                        </span>
                      )}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.875rem" }}>
                      {new Date(user.created_at).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "0.75rem" }}>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Form method="post">
                          <input type="hidden" name="intent" value="toggle-admin" />
                          <input type="hidden" name="userId" value={user.id} />
                          <button
                            type="submit"
                            style={{
                              padding: "0.25rem 0.5rem",
                              fontSize: "0.75rem",
                              backgroundColor: "#3b82f6",
                              color: "#fff",
                              border: "none",
                              borderRadius: "0.25rem",
                              cursor: "pointer",
                            }}
                          >
                            {user.is_admin ? "Remove Admin" : "Make Admin"}
                          </button>
                        </Form>
                        <Form method="post">
                          <input type="hidden" name="intent" value="delete-user" />
                          <input type="hidden" name="userId" value={user.id} />
                          <button
                            type="submit"
                            style={{
                              padding: "0.25rem 0.5rem",
                              fontSize: "0.75rem",
                              backgroundColor: "#ef4444",
                              color: "#fff",
                              border: "none",
                              borderRadius: "0.25rem",
                              cursor: "pointer",
                            }}
                            onClick={(e) => {
                              if (!confirm(`Are you sure you want to delete user ${user.username}?`)) {
                                e.preventDefault();
                              }
                            }}
                          >
                            Delete
                          </button>
                        </Form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Links */}
        <div style={{ backgroundColor: "#fff", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
          <div style={{ padding: "1.5rem", borderBottom: "1px solid #e5e7eb" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "bold" }}>Recent Links</h2>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ backgroundColor: "#f9fafb", borderBottom: "1px solid #e5e7eb" }}>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Title</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>URL</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Clicks</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Active</th>
                  <th style={{ padding: "0.75rem", textAlign: "left", fontSize: "0.875rem", fontWeight: "500" }}>Created</th>
                </tr>
              </thead>
              <tbody>
                {links.slice(0, 20).map((link) => (
                  <tr key={link.id} style={{ borderBottom: "1px solid #e5e7eb" }}>
                    <td style={{ padding: "0.75rem", fontWeight: "500" }}>{link.title}</td>
                    <td style={{ padding: "0.75rem", fontSize: "0.875rem", maxWidth: "300px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {link.url}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.875rem" }}>{link.click_count}</td>
                    <td style={{ padding: "0.75rem" }}>
                      {link.is_active ? (
                        <span style={{ color: "#10b981" }}>✓</span>
                      ) : (
                        <span style={{ color: "#ef4444" }}>✗</span>
                      )}
                    </td>
                    <td style={{ padding: "0.75rem", fontSize: "0.875rem" }}>
                      {new Date(link.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
