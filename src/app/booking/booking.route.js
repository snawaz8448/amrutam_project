const express = require('express');
const router = express.Router();

const bookingCtrl = require('./booking.controller');
const { protect } = require('../../middlaware/auth.middleware');
const doctorOnly = require('../../middlaware/doctor.middleware');

// Patient
router.post('/create', protect, bookingCtrl.createBooking);
router.get('/my', protect, bookingCtrl.getMyBookings);
router.post('/cancel/:id', protect, bookingCtrl.cancelBooking);

// Doctor
router.get('/doctor', protect, doctorOnly, bookingCtrl.getDoctorBookings);

module.exports = router;
