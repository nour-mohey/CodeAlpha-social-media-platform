const db = require('../config/db');

async function toggle(userId, postId) {
  const post = await db.getAsync('SELECT id FROM posts WHERE id = ?', [postId]);
  if (!post) return { error: 'not_found' };

  const existing = await db.getAsync(
    'SELECT 1 AS ok FROM likes WHERE user_id = ? AND post_id = ?',
    [userId, postId]
  );

  if (existing) {
    await db.runAsync(
      'DELETE FROM likes WHERE user_id = ? AND post_id = ?',
      [userId, postId]
    );
    const count = await db.getAsync(
      'SELECT COUNT(*) AS c FROM likes WHERE post_id = ?',
      [postId]
    );
    return { liked: false, likes_count: count.c };
  }

  await db.runAsync(
    'INSERT INTO likes (user_id, post_id) VALUES (?, ?)',
    [userId, postId]
  );
  const count = await db.getAsync(
    'SELECT COUNT(*) AS c FROM likes WHERE post_id = ?',
    [postId]
  );
  return { liked: true, likes_count: count.c };
}

module.exports = { toggle };
