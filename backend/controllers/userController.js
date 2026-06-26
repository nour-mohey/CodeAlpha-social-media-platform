const User = require('../models/User');
const Post = require('../models/Post');
const Follower = require('../models/Follower');

async function getProfile(req, res) {
  const user = await User.findByUsername(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
}

async function getUserPosts(req, res) {
  const user = await User.findByUsername(req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const posts = await Post.findByUserId(user.id);
  res.json(posts);
}

async function updateProfile(req, res) {
  const { bio } = req.body;
  if (bio !== undefined && bio.length > 200) {
    return res.status(400).json({ error: 'Bio must be 200 characters or fewer' });
  }
  await User.updateProfile(req.user.id, { bio });
  const user = await User.findById(req.user.id);
  res.json({ message: 'Profile updated', user });
}

async function uploadAvatar(req, res) {
  if (!req.file) {
    return res.status(400).json({ error: 'No image file provided' });
  }
  const avatar_url = `/uploads/${req.file.filename}`;
  const user = await User.findById(req.user.id);
  await User.updateProfile(req.user.id, { bio: user.bio, avatar_url });
  res.json({ message: 'Avatar uploaded', avatar_url });
}

async function toggleFollow(req, res) {
  const targetId = parseInt(req.params.id, 10);
  if (targetId === req.user.id) {
    return res.status(400).json({ error: "You can't follow yourself" });
  }
  const target = await User.findById(targetId);
  if (!target) return res.status(404).json({ error: 'User not found' });

  const result = await Follower.toggle(req.user.id, targetId);
  res.json(result);
}

async function getFollowStatus(req, res) {
  const isFollowing = await Follower.getStatus(req.user.id, parseInt(req.params.id, 10));
  res.json({ isFollowing });
}

async function getFollowers(req, res) {
  const followers = await User.getFollowers(req.params.username);
  if (followers === null) return res.status(404).json({ error: 'User not found' });
  res.json(followers);
}

async function getFollowing(req, res) {
  const following = await User.getFollowing(req.params.username);
  if (following === null) return res.status(404).json({ error: 'User not found' });
  res.json(following);
}

module.exports = {
  getProfile,
  getUserPosts,
  updateProfile,
  uploadAvatar,
  toggleFollow,
  getFollowStatus,
  getFollowers,
  getFollowing,
};
