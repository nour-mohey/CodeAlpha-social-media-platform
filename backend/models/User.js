const db = require('../config/db');

async function findByEmailOrUsername(username, email) {
  return db.getAsync(
    'SELECT id FROM users WHERE username = ? OR email = ?',
    [username, email]
  );
}

async function findByEmail(email) {
  return db.getAsync('SELECT * FROM users WHERE email = ?', [email]);
}

async function findById(id) {
  return db.getAsync(
    'SELECT id, username, email, bio, avatar_url, created_at FROM users WHERE id = ?',
    [id]
  );
}

async function findByUsername(username) {
  return db.getAsync(`
    SELECT u.id, u.username, u.bio, u.avatar_url, u.created_at,
      (SELECT COUNT(*) FROM followers WHERE following_id = u.id) AS followers_count,
      (SELECT COUNT(*) FROM followers WHERE follower_id  = u.id) AS following_count,
      (SELECT COUNT(*) FROM posts   WHERE user_id      = u.id) AS posts_count
    FROM users u
    WHERE u.username = ?
  `, [username]);
}

async function create({ username, email, passwordHash }) {
  const result = await db.runAsync(
    'INSERT INTO users (username, email, password) VALUES (?, ?, ?)',
    [username, email, passwordHash]
  );
  return result.lastID;
}

async function updateProfile(id, { bio, avatar_url }) {
  if (avatar_url !== undefined) {
    await db.runAsync(
      'UPDATE users SET bio = ?, avatar_url = ? WHERE id = ?',
      [bio ?? '', avatar_url, id]
    );
  } else {
    await db.runAsync('UPDATE users SET bio = ? WHERE id = ?', [bio ?? '', id]);
  }
}

async function getFollowers(username) {
  const user = await db.getAsync('SELECT id FROM users WHERE username = ?', [username]);
  if (!user) return null;
  return db.allAsync(`
    SELECT u.id, u.username, u.avatar_url, u.bio
    FROM users u
    JOIN followers f ON u.id = f.follower_id
    WHERE f.following_id = ?
  `, [user.id]);
}

async function getFollowing(username) {
  const user = await db.getAsync('SELECT id FROM users WHERE username = ?', [username]);
  if (!user) return null;
  return db.allAsync(`
    SELECT u.id, u.username, u.avatar_url, u.bio
    FROM users u
    JOIN followers f ON u.id = f.following_id
    WHERE f.follower_id = ?
  `, [user.id]);
}

module.exports = {
  findByEmailOrUsername,
  findByEmail,
  findById,
  findByUsername,
  create,
  updateProfile,
  getFollowers,
  getFollowing,
};
