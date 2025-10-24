import { ActionFunctionArgs, json, LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Form, Link, useActionData, useSearchParams } from "@remix-run/react";
import { createUserSession, getUser, login } from "~/lib/auth.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUser(request);
  if (user) return redirect("/");
  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const username = formData.get("username");
  const password = formData.get("password");
  const redirectTo = formData.get("redirectTo") || "/";

  if (typeof username !== "string" || typeof password !== "string") {
    return json(
      { error: "Invalid form submission" },
      { status: 400 }
    );
  }

  const user = await login({ username, password });

  if (!user) {
    return json(
      { error: "Invalid username or password" },
      { status: 400 }
    );
  }

  return createUserSession(user.id, typeof redirectTo === "string" ? redirectTo : "/");
}

export default function Login() {
  const actionData = useActionData<typeof action>();
  const [searchParams] = useSearchParams();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "400px", margin: "4rem auto", padding: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "2rem" }}>
          Login
        </h1>

        <Form method="post" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            type="hidden"
            name="redirectTo"
            value={searchParams.get("redirectTo") ?? undefined}
          />

          <div>
            <label htmlFor="username" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              Username or Email
            </label>
            <input
              id="username"
              name="username"
              type="text"
              required
              autoComplete="username"
              style={{
                width: "100%",
                padding: "0.75rem",
                border: "1px solid #ccc",
                borderRadius: "0.375rem",
                fontSize: "1rem",
              }}
            />
          </div>

          <div>
            <label htmlFor="password" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              style={{
                width: "100%",
                padding: "0.75rem",
                border: "1px solid #ccc",
                borderRadius: "0.375rem",
                fontSize: "1rem",
              }}
            />
          </div>

          {actionData?.error && (
            <div style={{ padding: "0.75rem", backgroundColor: "#fee", color: "#c00", borderRadius: "0.375rem" }}>
              {actionData.error}
            </div>
          )}

          <button
            type="submit"
            style={{
              padding: "0.75rem",
              backgroundColor: "#000",
              color: "#fff",
              border: "none",
              borderRadius: "0.375rem",
              fontSize: "1rem",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Login
          </button>
        </Form>

        <p style={{ marginTop: "1.5rem", textAlign: "center" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "#000", fontWeight: "bold" }}>
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
