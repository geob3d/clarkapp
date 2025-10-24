import { createCookieSessionStorage, redirect } from "@remix-run/node";
import bcrypt from "bcryptjs";
import { query } from "./db.server";

export interface User {
  id: number;
  username: string;
  email: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_admin: boolean;
  created_at: Date;
}

type SessionData = {
  userId: number;
};

type SessionFlashData = {
  error: string;
};

const sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  throw new Error("SESSION_SECRET must be set");
}

const storage = createCookieSessionStorage<SessionData, SessionFlashData>({
  cookie: {
    name: "clarkapp_session",
    secure: process.env.NODE_ENV === "production",
    secrets: [sessionSecret],
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30, // 30 days
    httpOnly: true,
  },
});

export async function createUserSession(userId: number, redirectTo: string) {
  const session = await storage.getSession();
  session.set("userId", userId);
  return redirect(redirectTo, {
    headers: {
      "Set-Cookie": await storage.commitSession(session),
    },
  });
}

export async function getUserSession(request: Request) {
  return storage.getSession(request.headers.get("Cookie"));
}

export async function getUserId(request: Request): Promise<number | null> {
  const session = await getUserSession(request);
  const userId = session.get("userId");
  if (!userId || typeof userId !== "number") return null;
  return userId;
}

export async function requireUserId(
  request: Request,
  redirectTo: string = new URL(request.url).pathname
): Promise<number> {
  const session = await getUserSession(request);
  const userId = session.get("userId");
  if (!userId || typeof userId !== "number") {
    const searchParams = new URLSearchParams([["redirectTo", redirectTo]]);
    throw redirect(`/login?${searchParams}`);
  }
  return userId;
}

export async function getUser(request: Request): Promise<User | null> {
  const userId = await getUserId(request);
  if (userId === null) return null;

  try {
    const result = await query<User>(
      `SELECT id, username, email, display_name, bio, avatar_url, is_admin, created_at
       FROM users WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) return null;
    return result.rows[0];
  } catch {
    throw logout(request);
  }
}

export async function requireUser(request: Request): Promise<User> {
  const userId = await requireUserId(request);

  const result = await query<User>(
    `SELECT id, username, email, display_name, bio, avatar_url, is_admin, created_at
     FROM users WHERE id = $1`,
    [userId]
  );

  if (result.rows.length === 0) {
    throw logout(request);
  }

  return result.rows[0];
}

export async function requireAdmin(request: Request): Promise<User> {
  const user = await requireUser(request);
  if (!user.is_admin) {
    throw redirect("/");
  }
  return user;
}

export async function logout(request: Request) {
  const session = await getUserSession(request);
  return redirect("/login", {
    headers: {
      "Set-Cookie": await storage.destroySession(session),
    },
  });
}

export async function register({
  username,
  email,
  password,
}: {
  username: string;
  email: string;
  password: string;
}) {
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const result = await query<User>(
      `INSERT INTO users (username, email, password_hash, display_name)
       VALUES ($1, $2, $3, $4)
       RETURNING id, username, email, display_name, bio, avatar_url, is_admin, created_at`,
      [username, email, passwordHash, username]
    );

    return result.rows[0];
  } catch (error: any) {
    if (error.code === '23505') { // Unique violation
      if (error.constraint === 'users_username_key') {
        throw new Error('Username already exists');
      }
      if (error.constraint === 'users_email_key') {
        throw new Error('Email already exists');
      }
    }
    throw error;
  }
}

export async function login({
  username,
  password,
}: {
  username: string;
  password: string;
}) {
  const result = await query<User & { password_hash: string }>(
    `SELECT * FROM users WHERE username = $1 OR email = $1`,
    [username]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];
  const isCorrectPassword = await bcrypt.compare(password, user.password_hash);

  if (!isCorrectPassword) {
    return null;
  }

  // Return user without password_hash
  const { password_hash, ...userWithoutPassword } = user;
  return userWithoutPassword as User;
}
