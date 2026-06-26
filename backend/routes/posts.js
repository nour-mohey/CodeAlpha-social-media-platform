const router = require('express').Router();
const postController = require('../controllers/postController');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');

router.get('/feed', authenticate, asyncHandler(postController.getFeed));
router.get('/explore', asyncHandler(postController.getExplore));
router.post('/', authenticate, asyncHandler(postController.createPost));
router.put('/:id', authenticate, asyncHandler(postController.updatePost));
router.delete('/:id', authenticate, asyncHandler(postController.deletePost));
router.post('/:id/like', authenticate, asyncHandler(postController.toggleLike));
router.get('/:id', asyncHandler(postController.getPost));

module.exports = router;
