const router = require('express').Router();
const userController = require('../controllers/userController');
const { authenticate } = require('../middleware/auth');
const { upload } = require('../utils/upload');
const { asyncHandler } = require('../utils/errors');

router.get('/:username/posts', asyncHandler(userController.getUserPosts));
router.get('/:username/followers', asyncHandler(userController.getFollowers));
router.get('/:username/following', asyncHandler(userController.getFollowing));
router.get('/:id/follow-status', authenticate, asyncHandler(userController.getFollowStatus));
router.put('/me/profile', authenticate, asyncHandler(userController.updateProfile));
router.post('/me/avatar', authenticate, upload.single('avatar'), asyncHandler(userController.uploadAvatar));
router.post('/:id/follow', authenticate, asyncHandler(userController.toggleFollow));
router.get('/:username', asyncHandler(userController.getProfile));

module.exports = router;
