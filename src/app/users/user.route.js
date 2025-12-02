const express = require('express');
const router = express.Router();

const userController = require('./user.controller');
const { protect } = require('../../middlaware/auth.middleware')

const adminOnly = require('../../middlaware/admin.middleware');

// Admin only operations
router.get('/getallusers', protect, adminOnly, userController.getAllUsers);
router.get('/getalldoctors', protect, adminOnly, userController.getAllDoctors);

// Public/Protected
router.get('/getuser/:id', protect, adminOnly ,userController.getAllUser);

// Admin operations
router.post('/deleteuser/:id', protect, adminOnly, userController.deleteUser);


module.exports = router;
