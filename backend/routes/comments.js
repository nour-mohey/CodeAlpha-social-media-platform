const router = require('express').Router();
const commentController = require('../controllers/commentController');
const { authenticate } = require('../middleware/auth');
const { asyncHandler } = require('../utils/errors');

router.get('/post/:postId', asyncHandler(commentController.getComments));
router.post('/', authenticate, asyncHandler(commentController.addComment));
router.delete('/:id', authenticate, asyncHandler(commentController.deleteComment));

module.exports = router;
