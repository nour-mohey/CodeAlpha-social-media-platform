const Post = require('../models/Post');
const Like = require('../models/Like');

async function getFeed(req, res) {
  const posts = await Post.findFeed(req.user.id);
  res.json(posts);
}

async function getExplore(req, res) {
  const userId = req.query.me ? parseInt(req.query.me, 10) : 0;
  const posts = await Post.findExplore(userId);
  res.json(posts);
}

async function getPost(req, res) {
  const userId = req.query.me ? parseInt(req.query.me, 10) : 0;
  const post = await Post.findById(parseInt(req.params.id, 10), userId);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json(post);
}

async function createPost(req, res) {
  const { content, image_url } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Content is required' });
  }
  if (content.length > 500) {
    return res.status(400).json({ error: 'Post must be 500 characters or fewer' });
  }

  const post = await Post.create({
    userId: req.user.id,
    content: content.trim(),
    image_url: image_url ?? '',
  });
  res.status(201).json(post);
}

async function updatePost(req, res) {
  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'Content is required' });
  }
  if (content.length > 500) {
    return res.status(400).json({ error: 'Post must be 500 characters or fewer' });
  }

  const result = await Post.update(
    parseInt(req.params.id, 10),
    req.user.id,
    content.trim()
  );
  if (result.error === 'not_found') return res.status(404).json({ error: 'Post not found' });
  if (result.error === 'forbidden') return res.status(403).json({ error: 'Not authorized' });
  res.json(result);
}

async function deletePost(req, res) {
  const result = await Post.remove(parseInt(req.params.id, 10), req.user.id);
  if (result.error === 'not_found') return res.status(404).json({ error: 'Post not found' });
  if (result.error === 'forbidden') return res.status(403).json({ error: 'Not authorized' });
  res.json({ message: 'Post deleted' });
}

async function toggleLike(req, res) {
  const result = await Like.toggle(req.user.id, parseInt(req.params.id, 10));
  if (result.error === 'not_found') return res.status(404).json({ error: 'Post not found' });
  res.json(result);
}

module.exports = {
  getFeed,
  getExplore,
  getPost,
  createPost,
  updatePost,
  deletePost,
  toggleLike,
};
