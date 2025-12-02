const express = require('express');
const router = express.Router();

const analytics = require('./admin_analytics.controller');
const { protect } = require('../../middlaware/auth.middleware');
const adminOnly = require('../../middlaware/admin.middleware');

router.get('/users', protect, adminOnly, analytics.getUserStats);
router.get('/bookings', protect, adminOnly, analytics.getBookingStats);
router.get('/consultations', protect, adminOnly, analytics.getConsultationStats);
router.get('/revenue', protect, adminOnly, analytics.getRevenueStats);
router.get('/doctors', protect, adminOnly, analytics.getDoctorStats);

module.exports = router;
