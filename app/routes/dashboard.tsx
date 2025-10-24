import { ActionFunctionArgs, json, LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Form, Link, useLoaderData, useNavigation } from "@remix-run/react";
import { requireUser } from "~/lib/auth.server";
import { createLink, deleteLink, getLinksByUserId, updateLink } from "~/models/link.server";
import { getFollowerCount, getFollowingCount } from "~/models/follow.server";
import { getTotalClicksForUser } from "~/models/analytics.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await requireUser(request);
  const links = await getLinksByUserId(user.id);
  const followerCount = await getFollowerCount(user.id);
  const followingCount = await getFollowingCount(user.id);
  const totalClicks = await getTotalClicksForUser(user.id);

  return json({ user, links, followerCount, followingCount, totalClicks });
}

export async function action({ request }: ActionFunctionArgs) {
  const user = await requireUser(request);
  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "create") {
    const title = formData.get("title");
    const url = formData.get("url");
    const description = formData.get("description");

    if (typeof title !== "string" || typeof url !== "string") {
      return json({ error: "Invalid form data" }, { status: 400 });
    }

    await createLink({
      userId: user.id,
      title,
      url,
      description: typeof description === "string" ? description : undefined,
    });

    return json({ success: true });
  }

  if (intent === "delete") {
    const linkId = formData.get("linkId");
    if (typeof linkId !== "string") {
      return json({ error: "Invalid link ID" }, { status: 400 });
    }

    await deleteLink(parseInt(linkId));
    return json({ success: true });
  }

  if (intent === "toggle") {
    const linkId = formData.get("linkId");
    const isActive = formData.get("isActive") === "true";

    if (typeof linkId !== "string") {
      return json({ error: "Invalid link ID" }, { status: 400 });
    }

    await updateLink({ id: parseInt(linkId), isActive: !isActive });
    return json({ success: true });
  }

  if (intent === "update-profile") {
    return redirect("/dashboard/profile");
  }

  return json({ error: "Invalid intent" }, { status: 400 });
}

export default function Dashboard() {
  const { user, links, followerCount, followingCount, totalClicks } = useLoaderData<typeof loader>();
  const navigation = useNavigation();
  const isAdding = navigation.formData?.get("intent") === "create";

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      {/* Header */}
      <div style={{ backgroundColor: "#fff", borderBottom: "1px solid #e5e7eb" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1rem 2rem", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h1 style={{ fontSize: "1.5rem", fontWeight: "bold" }}>ClarkApp</h1>
          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <Link to={`/${user.username}`} style={{ color: "#000", textDecoration: "none" }}>View Profile</Link>
            <Link to="/dashboard/analytics" style={{ color: "#000", textDecoration: "none" }}>Analytics</Link>
            {user.is_admin && (
              <Link to="/admin" style={{ color: "#000", textDecoration: "none", fontWeight: "bold" }}>Admin</Link>
            )}
            <Form method="post" action="/logout">
              <button
                type="submit"
                style={{
                  padding: "0.5rem 1rem",
                  backgroundColor: "#000",
                  color: "#fff",
                  border: "none",
                  borderRadius: "0.375rem",
                  cursor: "pointer",
                }}
              >
                Logout
              </button>
            </Form>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "2rem" }}>
        {/* Stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{links.length}</div>
            <div style={{ color: "#6b7280" }}>Total Links</div>
          </div>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{totalClicks}</div>
            <div style={{ color: "#6b7280" }}>Total Clicks</div>
          </div>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{followerCount}</div>
            <div style={{ color: "#6b7280" }}>Followers</div>
          </div>
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <div style={{ fontSize: "2rem", fontWeight: "bold" }}>{followingCount}</div>
            <div style={{ color: "#6b7280" }}>Following</div>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
          {/* Add Link Form */}
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "bold", marginBottom: "1rem" }}>Add New Link</h2>
            <Form method="post" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <input type="hidden" name="intent" value="create" />
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "500" }}>
                  Title
                </label>
                <input
                  name="title"
                  type="text"
                  required
                  style={{
                    width: "100%",
                    padding: "0.5rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "0.375rem",
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "500" }}>
                  URL
                </label>
                <input
                  name="url"
                  type="url"
                  required
                  style={{
                    width: "100%",
                    padding: "0.5rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "0.375rem",
                  }}
                />
              </div>
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "500" }}>
                  Description (optional)
                </label>
                <textarea
                  name="description"
                  rows={2}
                  style={{
                    width: "100%",
                    padding: "0.5rem",
                    border: "1px solid #d1d5db",
                    borderRadius: "0.375rem",
                  }}
                />
              </div>
              <button
                type="submit"
                disabled={isAdding}
                style={{
                  padding: "0.75rem",
                  backgroundColor: "#000",
                  color: "#fff",
                  border: "none",
                  borderRadius: "0.375rem",
                  cursor: isAdding ? "not-allowed" : "pointer",
                  opacity: isAdding ? 0.5 : 1,
                }}
              >
                {isAdding ? "Adding..." : "Add Link"}
              </button>
            </Form>
          </div>

          {/* Links List */}
          <div style={{ backgroundColor: "#fff", padding: "1.5rem", borderRadius: "0.5rem", border: "1px solid #e5e7eb" }}>
            <h2 style={{ fontSize: "1.25rem", fontWeight: "bold", marginBottom: "1rem" }}>Your Links</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {links.length === 0 ? (
                <p style={{ color: "#6b7280" }}>No links yet. Add your first link!</p>
              ) : (
                links.map((link) => (
                  <div
                    key={link.id}
                    style={{
                      padding: "1rem",
                      border: "1px solid #e5e7eb",
                      borderRadius: "0.375rem",
                      opacity: link.is_active ? 1 : 0.5,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start" }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: "bold" }}>{link.title}</div>
                        <div style={{ fontSize: "0.875rem", color: "#6b7280", wordBreak: "break-all" }}>
                          {link.url}
                        </div>
                        {link.description && (
                          <div style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: "0.25rem" }}>
                            {link.description}
                          </div>
                        )}
                        <div style={{ fontSize: "0.875rem", color: "#6b7280", marginTop: "0.5rem" }}>
                          {link.click_count} clicks
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <Form method="post">
                          <input type="hidden" name="intent" value="toggle" />
                          <input type="hidden" name="linkId" value={link.id} />
                          <input type="hidden" name="isActive" value={link.is_active.toString()} />
                          <button
                            type="submit"
                            style={{
                              padding: "0.25rem 0.5rem",
                              fontSize: "0.75rem",
                              backgroundColor: link.is_active ? "#fbbf24" : "#10b981",
                              color: "#fff",
                              border: "none",
                              borderRadius: "0.25rem",
                              cursor: "pointer",
                            }}
                          >
                            {link.is_active ? "Hide" : "Show"}
                          </button>
                        </Form>
                        <Form method="post">
                          <input type="hidden" name="intent" value="delete" />
                          <input type="hidden" name="linkId" value={link.id} />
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
                          >
                            Delete
                          </button>
                        </Form>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
