const express = require('express');
const router = express.Router();

const authController = require('./auth.controller');
const { protect } = require('../../middlaware/auth.middleware')


/* ---------------------------------------------------------
   AUTH ROUTES
--------------------------------------------------------- */

router.post('/signup', authController.signUP);
router.post('/signin', authController.signin);
router.put('/update', protect, authController.updateUser);
router.put('/changepassword', protect, authController.changePassword);
router.get('/logout', protect, authController.logout);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgotpassword', authController.forgotPassword);
router.post('/resetpassword', authController.resetPassword);
router.get('/verifyemail', authController.verifyEmail);


module.exports = router;
