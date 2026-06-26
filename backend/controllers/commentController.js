const Comment = require('../models/Comment');
const db = require('../config/db');

async function getComments(req, res) {
  const comments = await Comment.findByPostId(parseInt(req.params.postId, 10));
  res.json(comments);
}

async function addComment(req, res) {
  const { post_id, content } = req.body;

  if (!post_id || !content || !content.trim()) {
    return res.status(400).json({ error: 'post_id and content are required' });
  }
  if (content.length > 300) {
    return res.status(400).json({ error: 'Comment must be 300 characters or fewer' });
  }

  const post = await db.getAsync('SELECT id FROM posts WHERE id = ?', [post_id]);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  const comment = await Comment.create({
    post_id,
    userId: req.user.id,
    content: content.trim(),
  });
  res.status(201).json(comment);
}

async function deleteComment(req, res) {
  const result = await Comment.remove(parseInt(req.params.id, 10), req.user.id);
  if (result.error === 'not_found') return res.status(404).json({ error: 'Comment not found' });
  if (result.error === 'forbidden') return res.status(403).json({ error: 'Not authorized' });
  res.json({ message: 'Comment deleted' });
}

module.exports = { getComments, addComment, deleteComment };
