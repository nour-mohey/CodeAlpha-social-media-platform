const db = require('../config/db');

async function findFeed(userId) {
  return db.allAsync(`
    SELECT p.*, u.username, u.avatar_url,
      (SELECT COUNT(*) FROM likes    WHERE post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments_count,
      EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) AS liked_by_me
    FROM posts p JOIN users u ON u.id = p.user_id
    WHERE p.user_id = ?
       OR p.user_id IN (SELECT following_id FROM followers WHERE follower_id = ?)
    ORDER BY p.created_at DESC
    LIMIT 100
  `, [userId, userId, userId]);
}

async function findExplore(userId = 0) {
  return db.allAsync(`
    SELECT p.*, u.username, u.avatar_url,
      (SELECT COUNT(*) FROM likes    WHERE post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments_count,
      EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) AS liked_by_me
    FROM posts p JOIN users u ON u.id = p.user_id
    ORDER BY p.created_at DESC
    LIMIT 50
  `, [userId]);
}

async function findById(id, userId = 0) {
  return db.getAsync(`
    SELECT p.*, u.username, u.avatar_url,
      (SELECT COUNT(*) FROM likes    WHERE post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments_count,
      EXISTS(SELECT 1 FROM likes WHERE post_id = p.id AND user_id = ?) AS liked_by_me
    FROM posts p JOIN users u ON u.id = p.user_id
    WHERE p.id = ?
  `, [userId, id]);
}

async function findByUserId(userId) {
  return db.allAsync(`
    SELECT p.*, u.username, u.avatar_url,
      (SELECT COUNT(*) FROM likes    WHERE post_id = p.id) AS likes_count,
      (SELECT COUNT(*) FROM comments WHERE post_id = p.id) AS comments_count
    FROM posts p JOIN users u ON u.id = p.user_id
    WHERE p.user_id = ?
    ORDER BY p.created_at DESC
    LIMIT 50
  `, [userId]);
}

async function create({ userId, content, image_url = '' }) {
  const result = await db.runAsync(
    'INSERT INTO posts (user_id, content, image_url) VALUES (?, ?, ?)',
    [userId, content, image_url]
  );
  return findById(result.lastID, userId);
}

async function update(id, userId, content) {
  const post = await db.getAsync('SELECT user_id FROM posts WHERE id = ?', [id]);
  if (!post) return { error: 'not_found' };
  if (post.user_id !== userId) return { error: 'forbidden' };
  await db.runAsync(
    'UPDATE posts SET content = ? WHERE id = ?',
    [content, id]
  );
  return findById(id, userId);
}

async function remove(id, userId) {
  const post = await db.getAsync('SELECT user_id FROM posts WHERE id = ?', [id]);
  if (!post) return { error: 'not_found' };
  if (post.user_id !== userId) return { error: 'forbidden' };
  await db.runAsync('DELETE FROM posts WHERE id = ?', [id]);
  return { success: true };
}

module.exports = {
  findFeed,
  findExplore,
  findById,
  findByUserId,
  create,
  update,
  remove,
};
