import { ActionFunctionArgs, json, LoaderFunctionArgs, redirect } from "@remix-run/node";
import { Form, Link, useActionData, useSearchParams } from "@remix-run/react";
import { createUserSession, getUser, register } from "~/lib/auth.server";

export async function loader({ request }: LoaderFunctionArgs) {
  const user = await getUser(request);
  if (user) return redirect("/");
  return json({});
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const username = formData.get("username");
  const email = formData.get("email");
  const password = formData.get("password");
  const confirmPassword = formData.get("confirmPassword");
  const redirectTo = formData.get("redirectTo") || "/";

  if (
    typeof username !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string" ||
    typeof confirmPassword !== "string"
  ) {
    return json(
      { error: "Invalid form submission" },
      { status: 400 }
    );
  }

  if (username.length < 3) {
    return json(
      { error: "Username must be at least 3 characters" },
      { status: 400 }
    );
  }

  if (!/^[a-zA-Z0-9_]+$/.test(username)) {
    return json(
      { error: "Username can only contain letters, numbers, and underscores" },
      { status: 400 }
    );
  }

  if (password.length < 6) {
    return json(
      { error: "Password must be at least 6 characters" },
      { status: 400 }
    );
  }

  if (password !== confirmPassword) {
    return json(
      { error: "Passwords do not match" },
      { status: 400 }
    );
  }

  try {
    const user = await register({ username, email, password });
    return createUserSession(user.id, typeof redirectTo === "string" ? redirectTo : "/");
  } catch (error: any) {
    return json(
      { error: error.message || "Failed to create account" },
      { status: 400 }
    );
  }
}

export default function Register() {
  const actionData = useActionData<typeof action>();
  const [searchParams] = useSearchParams();

  return (
    <div style={{ fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "400px", margin: "4rem auto", padding: "2rem" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: "bold", marginBottom: "2rem" }}>
          Create Account
        </h1>

        <Form method="post" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <input
            type="hidden"
            name="redirectTo"
            value={searchParams.get("redirectTo") ?? undefined}
          />

          <div>
            <label htmlFor="username" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              Username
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
            <label htmlFor="email" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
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
              autoComplete="new-password"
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
            <label htmlFor="confirmPassword" style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>
              Confirm Password
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              autoComplete="new-password"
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
            Create Account
          </button>
        </Form>

        <p style={{ marginTop: "1.5rem", textAlign: "center" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#000", fontWeight: "bold" }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
