const db = require('../config/db');

async function findByPostId(postId) {
  return db.allAsync(`
    SELECT c.*, u.username, u.avatar_url
    FROM comments c JOIN users u ON u.id = c.user_id
    WHERE c.post_id = ?
    ORDER BY c.created_at ASC
  `, [postId]);
}

async function create({ post_id, userId, content }) {
  const result = await db.runAsync(
    'INSERT INTO comments (post_id, user_id, content) VALUES (?, ?, ?)',
    [post_id, userId, content]
  );
  return db.getAsync(`
    SELECT c.*, u.username, u.avatar_url
    FROM comments c JOIN users u ON u.id = c.user_id
    WHERE c.id = ?
  `, [result.lastID]);
}

async function remove(id, userId) {
  const comment = await db.getAsync('SELECT user_id FROM comments WHERE id = ?', [id]);
  if (!comment) return { error: 'not_found' };
  if (comment.user_id !== userId) return { error: 'forbidden' };
  await db.runAsync('DELETE FROM comments WHERE id = ?', [id]);
  return { success: true };
}

module.exports = { findByPostId, create, remove };
