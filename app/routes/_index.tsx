import { json, LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Link, useLoaderData } from "@remix-run/react";
import { getUser } from "~/lib/auth.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUser(request);

  if (user) {
    return redirect(`/${user.username}`);
  }

  return json({ user });
}

export default function Index() {
  const { user } = useLoaderData<typeof loader>();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif", lineHeight: "1.8" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto", padding: "2rem" }}>
        <h1 style={{ fontSize: "3rem", fontWeight: "bold", marginBottom: "1rem" }}>
          ClarkApp
        </h1>
        <p style={{ fontSize: "1.5rem", color: "#666", marginBottom: "2rem" }}>
          Your personal link in bio - Share all your links in one place
        </p>

        <div style={{ display: "flex", gap: "1rem", marginBottom: "3rem" }}>
          <Link
            to="/register"
            style={{
              padding: "1rem 2rem",
              backgroundColor: "#000",
              color: "#fff",
              textDecoration: "none",
              borderRadius: "0.5rem",
              fontWeight: "bold",
            }}
          >
            Get Started
          </Link>
          <Link
            to="/login"
            style={{
              padding: "1rem 2rem",
              backgroundColor: "#fff",
              color: "#000",
              textDecoration: "none",
              borderRadius: "0.5rem",
              fontWeight: "bold",
              border: "2px solid #000",
            }}
          >
            Login
          </Link>
        </div>

        <div style={{ marginTop: "4rem" }}>
          <h2 style={{ fontSize: "2rem", marginBottom: "1rem" }}>Features</h2>
          <ul style={{ fontSize: "1.2rem", lineHeight: "2" }}>
            <li>📱 Beautiful, responsive link pages</li>
            <li>📊 Click tracking and analytics</li>
            <li>👥 Follow other users</li>
            <li>🔒 Secure authentication</li>
            <li>⚡ Fast and reliable</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
