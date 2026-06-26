const db = require('../config/db');

async function getStatus(followerId, followingId) {
  const row = await db.getAsync(
    'SELECT 1 AS ok FROM followers WHERE follower_id = ? AND following_id = ?',
    [followerId, followingId]
  );
  return !!row;
}

async function toggle(followerId, followingId) {
  const existing = await db.getAsync(
    'SELECT 1 AS ok FROM followers WHERE follower_id = ? AND following_id = ?',
    [followerId, followingId]
  );
  if (existing) {
    await db.runAsync(
      'DELETE FROM followers WHERE follower_id = ? AND following_id = ?',
      [followerId, followingId]
    );
    return { following: false };
  }
  await db.runAsync(
    'INSERT INTO followers (follower_id, following_id) VALUES (?, ?)',
    [followerId, followingId]
  );
  return { following: true };
}

module.exports = { getStatus, toggle };
