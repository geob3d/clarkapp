import { query } from "~/lib/db.server";
import { User } from "~/lib/auth.server";

export async function getUserByUsername(username: string): Promise<User | null> {
  const result = await query<User>(
    `SELECT id, username, email, display_name, bio, avatar_url, is_admin, created_at
     FROM users WHERE username = $1`,
    [username]
  );
  return result.rows[0] || null;
}

export async function getUserById(id: number): Promise<User | null> {
  const result = await query<User>(
    `SELECT id, username, email, display_name, bio, avatar_url, is_admin, created_at
     FROM users WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function updateUserProfile({
  userId,
  displayName,
  bio,
  avatarUrl,
}: {
  userId: number;
  displayName?: string;
  bio?: string;
  avatarUrl?: string;
}) {
  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (displayName !== undefined) {
    updates.push(`display_name = $${paramCount++}`);
    values.push(displayName);
  }
  if (bio !== undefined) {
    updates.push(`bio = $${paramCount++}`);
    values.push(bio);
  }
  if (avatarUrl !== undefined) {
    updates.push(`avatar_url = $${paramCount++}`);
    values.push(avatarUrl);
  }

  updates.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(userId);

  const result = await query<User>(
    `UPDATE users SET ${updates.join(', ')} WHERE id = $${paramCount}
     RETURNING id, username, email, display_name, bio, avatar_url, is_admin, created_at`,
    values
  );

  return result.rows[0];
}

export async function searchUsers(searchTerm: string, limit: number = 20): Promise<User[]> {
  const result = await query<User>(
    `SELECT id, username, email, display_name, bio, avatar_url, is_admin, created_at
     FROM users
     WHERE username ILIKE $1 OR display_name ILIKE $1
     ORDER BY username
     LIMIT $2`,
    [`%${searchTerm}%`, limit]
  );
  return result.rows;
}

export async function getAllUsers(): Promise<User[]> {
  const result = await query<User>(
    `SELECT id, username, email, display_name, bio, avatar_url, is_admin, created_at
     FROM users
     ORDER BY created_at DESC`
  );
  return result.rows;
}

export async function deleteUser(userId: number) {
  await query(`DELETE FROM users WHERE id = $1`, [userId]);
}

export async function toggleAdmin(userId: number) {
  const result = await query<User>(
    `UPDATE users SET is_admin = NOT is_admin
     WHERE id = $1
     RETURNING id, username, email, display_name, bio, avatar_url, is_admin, created_at`,
    [userId]
  );
  return result.rows[0];
}
