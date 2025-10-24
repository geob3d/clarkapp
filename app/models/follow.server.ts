import { query } from "~/lib/db.server";
import { User } from "~/lib/auth.server";

export interface Follow {
  id: number;
  follower_id: number;
  following_id: number;
  created_at: Date;
}

export async function followUser(followerId: number, followingId: number) {
  if (followerId === followingId) {
    throw new Error("Cannot follow yourself");
  }

  try {
    const result = await query<Follow>(
      `INSERT INTO follows (follower_id, following_id)
       VALUES ($1, $2)
       RETURNING *`,
      [followerId, followingId]
    );
    return result.rows[0];
  } catch (error: any) {
    if (error.code === '23505') { // Unique violation
      throw new Error('Already following this user');
    }
    throw error;
  }
}

export async function unfollowUser(followerId: number, followingId: number) {
  await query(
    `DELETE FROM follows WHERE follower_id = $1 AND following_id = $2`,
    [followerId, followingId]
  );
}

export async function isFollowing(followerId: number, followingId: number): Promise<boolean> {
  const result = await query<Follow>(
    `SELECT * FROM follows WHERE follower_id = $1 AND following_id = $2`,
    [followerId, followingId]
  );
  return result.rows.length > 0;
}

export async function getFollowerCount(userId: number): Promise<number> {
  const result = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM follows WHERE following_id = $1`,
    [userId]
  );
  return parseInt(result.rows[0].count);
}

export async function getFollowingCount(userId: number): Promise<number> {
  const result = await query<{ count: string }>(
    `SELECT COUNT(*) as count FROM follows WHERE follower_id = $1`,
    [userId]
  );
  return parseInt(result.rows[0].count);
}

export async function getFollowers(userId: number): Promise<User[]> {
  const result = await query<User>(
    `SELECT u.id, u.username, u.email, u.display_name, u.bio, u.avatar_url, u.is_admin, u.created_at
     FROM users u
     INNER JOIN follows f ON u.id = f.follower_id
     WHERE f.following_id = $1
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return result.rows;
}

export async function getFollowing(userId: number): Promise<User[]> {
  const result = await query<User>(
    `SELECT u.id, u.username, u.email, u.display_name, u.bio, u.avatar_url, u.is_admin, u.created_at
     FROM users u
     INNER JOIN follows f ON u.id = f.following_id
     WHERE f.follower_id = $1
     ORDER BY f.created_at DESC`,
    [userId]
  );
  return result.rows;
}
