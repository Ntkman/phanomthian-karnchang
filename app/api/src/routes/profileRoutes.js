const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const profileController = require('../controllers/profileController');
const upload = require('../middleware/upload');
router.get('/me', auth, profileController.getMyProfile);
router.put(
  '/me',
  auth,
  upload.single('avatar'), // ⭐ สำคัญมาก
  profileController.updateMyProfile
);
router.patch('/me/password', auth, profileController.changeMyPassword);

module.exports = router;
