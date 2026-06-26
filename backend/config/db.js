require('dotenv').config();
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

const dbName = process.env.DB_NAME || 'social_media';
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4',
  multipleStatements: true,
};

const dataDir = path.join(__dirname, '..', 'data');
const dataFile = path.join(dataDir, 'app-data.json');

function createDefaultStore() {
  return {
    users: [],
    posts: [],
    comments: [],
    followers: [],
    likes: [],
  };
}

function loadStore() {
  if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(dataFile, JSON.stringify(createDefaultStore(), null, 2));
  }
  return JSON.parse(fs.readFileSync(dataFile, 'utf8'));
}

function saveStore(store) {
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(dataFile, JSON.stringify(store, null, 2));
}

function getUserById(store, id) {
  return store.users.find((user) => user.id === id) || null;
}

function getPostById(store, id) {
  return store.posts.find((post) => post.id === id) || null;
}

function getCommentById(store, id) {
  return store.comments.find((comment) => comment.id === id) || null;
}

function buildPostSummary(store, post, currentUserId = 0) {
  const user = getUserById(store, post.user_id);
  const likesCount = store.likes.filter((like) => like.post_id === post.id).length;
  const commentsCount = store.comments.filter((comment) => comment.post_id === post.id).length;
  return {
    ...post,
    username: user?.username || '',
    avatar_url: user?.avatar_url || '',
    likes_count: likesCount,
    comments_count: commentsCount,
    liked_by_me: Boolean(currentUserId && store.likes.some((like) => like.post_id === post.id && like.user_id === currentUserId)),
  };
}

function buildCommentSummary(store, comment) {
  const user = getUserById(store, comment.user_id);
  return {
    ...comment,
    username: user?.username || '',
    avatar_url: user?.avatar_url || '',
  };
}

async function initializeDatabase() {
  try {
    const initConnection = await mysql.createConnection({
      ...dbConfig,
      database: 'mysql',
    });

    try {
      await initConnection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
    } finally {
      await initConnection.end();
    }

    const schemaPath = path.join(__dirname, '..', '..', 'database', 'social_media.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8')
        .replace(/CREATE DATABASE IF NOT EXISTS[\s\S]*?;\s*/i, '')
        .replace(/USE\s+social_media;\s*/i, '');

      const connection = await mysql.createConnection({
        ...dbConfig,
        database: dbName,
      });

      try {
        await connection.query(schemaSql);
      } finally {
        await connection.end();
      }
    }

    return {
      kind: 'mysql',
      pool: mysql.createPool({
        ...dbConfig,
        database: dbName,
      }),
    };
  } catch (err) {
    console.warn(`MySQL unavailable, using local JSON data store: ${err.message}`);
    return {
      kind: 'json',
      store: loadStore(),
    };
  }
}

const dbAdapterPromise = initializeDatabase();

async function getAdapter() {
  return dbAdapterPromise;
}

async function ensureReady() {
  return dbAdapterPromise;
}

async function getAsync(sql, params = []) {
  const adapter = await getAdapter();
  if (adapter.kind === 'mysql') {
    const [rows] = await adapter.pool.execute(sql, params);
    return rows[0] ?? null;
  }

  const store = adapter.store;
  if (sql.includes('SELECT id FROM users WHERE username = ? OR email = ?')) {
    return store.users.find((user) => user.username === params[0] || user.email === params[1]) || null;
  }
  if (sql.includes('SELECT * FROM users WHERE email = ?')) {
    return store.users.find((user) => user.email === params[0]) || null;
  }
  if (sql.includes('SELECT id, username, email, bio, avatar_url, created_at FROM users WHERE id = ?')) {
    const user = getUserById(store, params[0]);
    return user ? { id: user.id, username: user.username, email: user.email, bio: user.bio, avatar_url: user.avatar_url, created_at: user.created_at } : null;
  }
  if (sql.includes('SELECT u.id, u.username, u.bio, u.avatar_url, u.created_at') && sql.includes('WHERE u.username = ?')) {
    const user = store.users.find((entry) => entry.username === params[0]);
    if (!user) return null;
    return {
      id: user.id,
      username: user.username,
      bio: user.bio,
      avatar_url: user.avatar_url,
      created_at: user.created_at,
      followers_count: store.followers.filter((entry) => entry.following_id === user.id).length,
      following_count: store.followers.filter((entry) => entry.follower_id === user.id).length,
      posts_count: store.posts.filter((entry) => entry.user_id === user.id).length,
    };
  }
  if (sql.includes('SELECT u.id, u.username, u.avatar_url, u.bio') && sql.includes('JOIN followers f ON u.id = f.follower_id')) {
    const user = store.users.find((entry) => entry.id === params[0]);
    if (!user) return null;
    const followerIds = new Set(store.followers.filter((entry) => entry.following_id === params[0]).map((entry) => entry.follower_id));
    return store.users.filter((entry) => followerIds.has(entry.id)).map((entry) => ({ id: entry.id, username: entry.username, avatar_url: entry.avatar_url, bio: entry.bio }));
  }
  if (sql.includes('SELECT u.id, u.username, u.avatar_url, u.bio') && sql.includes('JOIN followers f ON u.id = f.following_id')) {
    const user = store.users.find((entry) => entry.id === params[0]);
    if (!user) return null;
    const followingIds = new Set(store.followers.filter((entry) => entry.follower_id === params[0]).map((entry) => entry.following_id));
    return store.users.filter((entry) => followingIds.has(entry.id)).map((entry) => ({ id: entry.id, username: entry.username, avatar_url: entry.avatar_url, bio: entry.bio }));
  }
  if (sql.includes('SELECT 1 AS ok FROM followers WHERE follower_id = ? AND following_id = ?')) {
    return store.followers.some((entry) => entry.follower_id === params[0] && entry.following_id === params[1]) ? { ok: 1 } : null;
  }
  if (sql.includes('SELECT 1 AS ok FROM likes WHERE user_id = ? AND post_id = ?')) {
    return store.likes.some((entry) => entry.user_id === params[0] && entry.post_id === params[1]) ? { ok: 1 } : null;
  }
  if (sql.includes('SELECT id FROM posts WHERE id = ?')) {
    return getPostById(store, params[0]) || null;
  }
  if (sql.includes('SELECT user_id FROM posts WHERE id = ?')) {
    const post = getPostById(store, params[0]);
    return post ? { user_id: post.user_id } : null;
  }
  if (sql.includes('SELECT COUNT(*) AS c FROM likes WHERE post_id = ?')) {
    return { c: store.likes.filter((entry) => entry.post_id === params[0]).length };
  }
  if (sql.includes('SELECT c.*, u.username, u.avatar_url') && sql.includes('WHERE c.post_id = ?')) {
    return store.comments.filter((comment) => comment.post_id === params[0]).map((comment) => buildCommentSummary(store, comment));
  }
  if (sql.includes('SELECT c.*, u.username, u.avatar_url') && sql.includes('WHERE c.id = ?')) {
    const comment = getCommentById(store, params[0]);
    return comment ? buildCommentSummary(store, comment) : null;
  }
  if (sql.includes('FROM posts p JOIN users u ON u.id = p.user_id') && sql.includes('WHERE p.id = ?')) {
    const post = getPostById(store, params[1]);
    return post ? buildPostSummary(store, post, params[0]) : null;
  }
  if (sql.includes('WHERE p.user_id = ?') && sql.includes('ORDER BY p.created_at DESC')) {
    const posts = store.posts.filter((entry) => entry.user_id === params[0]).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return posts.slice(0, 50).map((post) => buildPostSummary(store, post));
  }
  if (sql.includes('WHERE p.user_id = ?') && sql.includes('OR p.user_id IN')) {
    const userId = params[0];
    const followedIds = new Set(store.followers.filter((entry) => entry.follower_id === userId).map((entry) => entry.following_id));
    const posts = store.posts.filter((entry) => entry.user_id === userId || followedIds.has(entry.user_id)).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return posts.slice(0, 100).map((post) => buildPostSummary(store, post, userId));
  }
  if (sql.includes('ORDER BY p.created_at DESC') && sql.includes('LIMIT 50')) {
    return store.posts.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 50).map((post) => buildPostSummary(store, post, params[0] || 0));
  }
  return null;
}

async function allAsync(sql, params = []) {
  const adapter = await getAdapter();
  if (adapter.kind === 'mysql') {
    const [rows] = await adapter.pool.execute(sql, params);
    return rows;
  }

  const store = adapter.store;
  if (sql.includes('SELECT c.*, u.username, u.avatar_url') && sql.includes('WHERE c.post_id = ?')) {
    return store.comments.filter((comment) => comment.post_id === params[0]).map((comment) => buildCommentSummary(store, comment));
  }
  if (sql.includes('SELECT p.*, u.username, u.avatar_url') && sql.includes('WHERE p.user_id = ?')) {
    const posts = store.posts.filter((entry) => entry.user_id === params[0]).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return posts.slice(0, 50).map((post) => buildPostSummary(store, post));
  }
  if (sql.includes('FROM posts p JOIN users u ON u.id = p.user_id') && sql.includes('WHERE p.user_id = ?') && sql.includes('ORDER BY p.created_at DESC')) {
    const posts = store.posts.filter((entry) => entry.user_id === params[0]).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    return posts.slice(0, 50).map((post) => buildPostSummary(store, post));
  }
  if (sql.includes('FROM posts p JOIN users u ON u.id = p.user_id') && sql.includes('ORDER BY p.created_at DESC')) {
    return store.posts.slice().sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 50).map((post) => buildPostSummary(store, post, params[0] || 0));
  }
  return [];
}

async function runAsync(sql, params = []) {
  const adapter = await getAdapter();
  if (adapter.kind === 'mysql') {
    const [result] = await adapter.pool.execute(sql, params);
    return {
      lastID: result.insertId,
      changes: result.affectedRows,
    };
  }

  const store = adapter.store;
  if (sql.startsWith('INSERT INTO users')) {
    const [username, email, password] = params;
    const user = {
      id: store.users.length ? Math.max(...store.users.map((entry) => entry.id)) + 1 : 1,
      username,
      email,
      password,
      bio: '',
      avatar_url: '',
      created_at: new Date().toISOString(),
    };
    store.users.push(user);
    saveStore(store);
    return { lastID: user.id, changes: 1 };
  }
  if (sql.startsWith('UPDATE users SET bio = ?, avatar_url = ? WHERE id = ?')) {
    const user = getUserById(store, params[2]);
    if (user) {
      user.bio = params[0] ?? '';
      user.avatar_url = params[1] ?? '';
      saveStore(store);
    }
    return { lastID: params[2], changes: 1 };
  }
  if (sql.startsWith('UPDATE users SET bio = ? WHERE id = ?')) {
    const user = getUserById(store, params[1]);
    if (user) {
      user.bio = params[0] ?? '';
      saveStore(store);
    }
    return { lastID: params[1], changes: 1 };
  }
  if (sql.startsWith('INSERT INTO posts')) {
    const [userId, content, image_url] = params;
    const post = {
      id: store.posts.length ? Math.max(...store.posts.map((entry) => entry.id)) + 1 : 1,
      user_id: userId,
      content,
      image_url: image_url || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    store.posts.push(post);
    saveStore(store);
    return { lastID: post.id, changes: 1 };
  }
  if (sql.startsWith('UPDATE posts SET content = ? WHERE id = ?')) {
    const post = getPostById(store, params[1]);
    if (post) {
      post.content = params[0];
      post.updated_at = new Date().toISOString();
      saveStore(store);
    }
    return { lastID: params[1], changes: 1 };
  }
  if (sql.startsWith('DELETE FROM posts WHERE id = ?')) {
    store.posts = store.posts.filter((post) => post.id !== params[0]);
    store.comments = store.comments.filter((comment) => comment.post_id !== params[0]);
    store.likes = store.likes.filter((like) => like.post_id !== params[0]);
    saveStore(store);
    return { lastID: params[0], changes: 1 };
  }
  if (sql.startsWith('INSERT INTO comments')) {
    const [postId, userId, content] = params;
    const comment = {
      id: store.comments.length ? Math.max(...store.comments.map((entry) => entry.id)) + 1 : 1,
      post_id: postId,
      user_id: userId,
      content,
      created_at: new Date().toISOString(),
    };
    store.comments.push(comment);
    saveStore(store);
    return { lastID: comment.id, changes: 1 };
  }
  if (sql.startsWith('DELETE FROM comments WHERE id = ?')) {
    store.comments = store.comments.filter((comment) => comment.id !== params[0]);
    saveStore(store);
    return { lastID: params[0], changes: 1 };
  }
  if (sql.startsWith('INSERT INTO followers')) {
    store.followers.push({ follower_id: params[0], following_id: params[1], created_at: new Date().toISOString() });
    saveStore(store);
    return { lastID: params[0], changes: 1 };
  }
  if (sql.startsWith('DELETE FROM followers WHERE follower_id = ? AND following_id = ?')) {
    store.followers = store.followers.filter((entry) => !(entry.follower_id === params[0] && entry.following_id === params[1]));
    saveStore(store);
    return { lastID: params[0], changes: 1 };
  }
  if (sql.startsWith('INSERT INTO likes')) {
    store.likes.push({ user_id: params[0], post_id: params[1], created_at: new Date().toISOString() });
    saveStore(store);
    return { lastID: params[0], changes: 1 };
  }
  if (sql.startsWith('DELETE FROM likes WHERE user_id = ? AND post_id = ?')) {
    store.likes = store.likes.filter((entry) => !(entry.user_id === params[0] && entry.post_id === params[1]));
    saveStore(store);
    return { lastID: params[0], changes: 1 };
  }
  return { lastID: 0, changes: 0 };
}

module.exports = { pool: dbAdapterPromise, getAsync, allAsync, runAsync };
