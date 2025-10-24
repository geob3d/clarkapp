import { query } from "~/lib/db.server";

export interface Link {
  id: number;
  user_id: number;
  title: string;
  url: string;
  description: string | null;
  position: number;
  is_active: boolean;
  click_count: number;
  created_at: Date;
  updated_at: Date;
}

export async function createLink({
  userId,
  title,
  url,
  description,
}: {
  userId: number;
  title: string;
  url: string;
  description?: string;
}) {
  // Get the next position
  const posResult = await query<{ max_pos: number }>(
    `SELECT COALESCE(MAX(position), -1) + 1 as max_pos FROM links WHERE user_id = $1`,
    [userId]
  );
  const position = posResult.rows[0].max_pos;

  const result = await query<Link>(
    `INSERT INTO links (user_id, title, url, description, position)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [userId, title, url, description || null, position]
  );

  return result.rows[0];
}

export async function getLinksByUserId(userId: number): Promise<Link[]> {
  const result = await query<Link>(
    `SELECT * FROM links WHERE user_id = $1 ORDER BY position ASC`,
    [userId]
  );
  return result.rows;
}

export async function getActiveLinksByUserId(userId: number): Promise<Link[]> {
  const result = await query<Link>(
    `SELECT * FROM links WHERE user_id = $1 AND is_active = true ORDER BY position ASC`,
    [userId]
  );
  return result.rows;
}

export async function getLinkById(id: number): Promise<Link | null> {
  const result = await query<Link>(
    `SELECT * FROM links WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

export async function updateLink({
  id,
  title,
  url,
  description,
  isActive,
}: {
  id: number;
  title?: string;
  url?: string;
  description?: string;
  isActive?: boolean;
}) {
  const updates: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (title !== undefined) {
    updates.push(`title = $${paramCount++}`);
    values.push(title);
  }
  if (url !== undefined) {
    updates.push(`url = $${paramCount++}`);
    values.push(url);
  }
  if (description !== undefined) {
    updates.push(`description = $${paramCount++}`);
    values.push(description);
  }
  if (isActive !== undefined) {
    updates.push(`is_active = $${paramCount++}`);
    values.push(isActive);
  }

  updates.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const result = await query<Link>(
    `UPDATE links SET ${updates.join(', ')} WHERE id = $${paramCount} RETURNING *`,
    values
  );

  return result.rows[0] || null;
}

export async function deleteLink(id: number) {
  await query(`DELETE FROM links WHERE id = $1`, [id]);
}

export async function updateLinkPosition(id: number, newPosition: number, userId: number) {
  const client = await query(`SELECT 1`); // Get connection

  try {
    await query(`BEGIN`);

    // Get current position
    const currentResult = await query<{ position: number }>(
      `SELECT position FROM links WHERE id = $1 AND user_id = $2`,
      [id, userId]
    );

    if (currentResult.rows.length === 0) {
      throw new Error('Link not found');
    }

    const currentPosition = currentResult.rows[0].position;

    if (currentPosition < newPosition) {
      // Moving down: shift links up
      await query(
        `UPDATE links SET position = position - 1
         WHERE user_id = $1 AND position > $2 AND position <= $3`,
        [userId, currentPosition, newPosition]
      );
    } else if (currentPosition > newPosition) {
      // Moving up: shift links down
      await query(
        `UPDATE links SET position = position + 1
         WHERE user_id = $1 AND position >= $2 AND position < $3`,
        [userId, newPosition, currentPosition]
      );
    }

    // Update the link's position
    await query(
      `UPDATE links SET position = $1 WHERE id = $2`,
      [newPosition, id]
    );

    await query(`COMMIT`);
  } catch (error) {
    await query(`ROLLBACK`);
    throw error;
  }
}

export async function incrementClickCount(linkId: number) {
  await query(
    `UPDATE links SET click_count = click_count + 1 WHERE id = $1`,
    [linkId]
  );
}

export async function getAllLinks(): Promise<Link[]> {
  const result = await query<Link>(
    `SELECT * FROM links ORDER BY created_at DESC`
  );
  return result.rows;
}
