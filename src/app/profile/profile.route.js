const express = require('express');
const router = express.Router();

const profileCtrl = require('./profile.controller');
const { protect } = require('../../middlaware/auth.middleware');
const adminOnly = require('../../middlaware/admin.middleware');

// Logged-in user profile
router.get('/me', protect, profileCtrl.getMyProfile);
router.put('/me', protect, profileCtrl.updateMyProfile);

// Admin
router.get('/all', protect, adminOnly, profileCtrl.getAllProfiles);
router.get('/:userId', protect, adminOnly, profileCtrl.getProfileByUserId);

module.exports = router;
