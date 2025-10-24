import { ActionFunctionArgs, json, LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Form, Link, useLoaderData } from "@remix-run/react";
import { getUser } from "~/lib/auth.server";
import { getUserByUsername } from "~/models/user.server";
import { getActiveLinksByUserId, incrementClickCount } from "~/models/link.server";
import { followUser, getFollowerCount, getFollowingCount, isFollowing, unfollowUser } from "~/models/follow.server";
import { recordClick } from "~/models/analytics.server";

export async function loader({ request, params }: LoaderFunctionArgs) {
  const { username } = params;
  if (!username) throw new Response("Not Found", { status: 404 });

  const profileUser = await getUserByUsername(username);
  if (!profileUser) throw new Response("Not Found", { status: 404 });

  const currentUser = await getUser(request);
  const links = await getActiveLinksByUserId(profileUser.id);
  const followerCount = await getFollowerCount(profileUser.id);
  const followingCount = await getFollowingCount(profileUser.id);

  let isFollowingUser = false;
  if (currentUser) {
    isFollowingUser = await isFollowing(currentUser.id, profileUser.id);
  }

  return json({
    profileUser,
    currentUser,
    links,
    followerCount,
    followingCount,
    isFollowingUser,
  });
}

export async function action({ request, params }: ActionFunctionArgs) {
  const currentUser = await getUser(request);
  if (!currentUser) {
    return redirect("/login");
  }

  const { username } = params;
  if (!username) throw new Response("Not Found", { status: 404 });

  const profileUser = await getUserByUsername(username);
  if (!profileUser) throw new Response("Not Found", { status: 404 });

  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent === "follow") {
    await followUser(currentUser.id, profileUser.id);
    return json({ success: true });
  }

  if (intent === "unfollow") {
    await unfollowUser(currentUser.id, profileUser.id);
    return json({ success: true });
  }

  if (intent === "click") {
    const linkId = formData.get("linkId");
    if (typeof linkId === "string") {
      await incrementClickCount(parseInt(linkId));
      await recordClick({
        linkId: parseInt(linkId),
        userId: currentUser?.id,
        ipAddress: request.headers.get("x-forwarded-for") || undefined,
        userAgent: request.headers.get("user-agent") || undefined,
        referer: request.headers.get("referer") || undefined,
      });
    }
    return json({ success: true });
  }

  return json({ error: "Invalid intent" }, { status: 400 });
}

export default function UserProfile() {
  const { profileUser, currentUser, links, followerCount, followingCount, isFollowingUser } = useLoaderData<typeof loader>();
  const isOwnProfile = currentUser?.id === profileUser.id;

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", minHeight: "100vh", backgroundColor: "#f9fafb" }}>
      <div style={{ maxWidth: "600px", margin: "0 auto", padding: "2rem" }}>
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          {profileUser.avatar_url ? (
            <img
              src={profileUser.avatar_url}
              alt={profileUser.display_name || profileUser.username}
              style={{
                width: "100px",
                height: "100px",
                borderRadius: "50%",
                marginBottom: "1rem",
              }}
            />
          ) : (
            <div
              style={{
                width: "100px",
                height: "100px",
                borderRadius: "50%",
                backgroundColor: "#e5e7eb",
                margin: "0 auto 1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "2rem",
                fontWeight: "bold",
              }}
            >
              {(profileUser.display_name || profileUser.username).charAt(0).toUpperCase()}
            </div>
          )}

          <h1 style={{ fontSize: "1.875rem", fontWeight: "bold", marginBottom: "0.5rem" }}>
            {profileUser.display_name || profileUser.username}
          </h1>
          <div style={{ color: "#6b7280", marginBottom: "1rem" }}>@{profileUser.username}</div>

          {profileUser.bio && (
            <p style={{ color: "#374151", marginBottom: "1rem" }}>{profileUser.bio}</p>
          )}

          <div style={{ display: "flex", gap: "2rem", justifyContent: "center", marginBottom: "1rem" }}>
            <div>
              <span style={{ fontWeight: "bold" }}>{followerCount}</span>{" "}
              <span style={{ color: "#6b7280" }}>followers</span>
            </div>
            <div>
              <span style={{ fontWeight: "bold" }}>{followingCount}</span>{" "}
              <span style={{ color: "#6b7280" }}>following</span>
            </div>
          </div>

          {currentUser && !isOwnProfile && (
            <Form method="post">
              <input type="hidden" name="intent" value={isFollowingUser ? "unfollow" : "follow"} />
              <button
                type="submit"
                style={{
                  padding: "0.5rem 2rem",
                  backgroundColor: isFollowingUser ? "#fff" : "#000",
                  color: isFollowingUser ? "#000" : "#fff",
                  border: isFollowingUser ? "1px solid #000" : "none",
                  borderRadius: "0.5rem",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                {isFollowingUser ? "Unfollow" : "Follow"}
              </button>
            </Form>
          )}

          {isOwnProfile && (
            <Link
              to="/dashboard"
              style={{
                display: "inline-block",
                padding: "0.5rem 2rem",
                backgroundColor: "#000",
                color: "#fff",
                textDecoration: "none",
                borderRadius: "0.5rem",
                fontWeight: "bold",
              }}
            >
              Edit Profile
            </Link>
          )}
        </div>

        {/* Links */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {links.length === 0 ? (
            <div style={{ textAlign: "center", padding: "3rem", color: "#6b7280" }}>
              No links yet
            </div>
          ) : (
            links.map((link) => (
              <a
                key={link.id}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={async (e) => {
                  if (currentUser) {
                    // Record the click
                    fetch(`/${profileUser.username}`, {
                      method: "POST",
                      headers: { "Content-Type": "application/x-www-form-urlencoded" },
                      body: new URLSearchParams({ intent: "click", linkId: link.id.toString() }),
                    });
                  }
                }}
                style={{
                  display: "block",
                  padding: "1.5rem",
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "0.5rem",
                  textDecoration: "none",
                  color: "#000",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow = "0 4px 6px rgba(0, 0, 0, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div style={{ fontWeight: "bold", marginBottom: "0.25rem" }}>{link.title}</div>
                {link.description && (
                  <div style={{ fontSize: "0.875rem", color: "#6b7280" }}>{link.description}</div>
                )}
              </a>
            ))
          )}
        </div>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: "3rem", color: "#6b7280" }}>
          <Link to="/" style={{ color: "#000", textDecoration: "none", fontWeight: "bold" }}>
            Create your own ClarkApp
          </Link>
        </div>
      </div>
    </div>
  );
}
