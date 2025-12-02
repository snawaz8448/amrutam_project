const express = require('express');
const router = express.Router();

const paymentCtrl = require('./payment.comtroller');
const { protect } = require('../../middlaware/auth.middleware');
const doctorOnly = require('../../middlaware/doctor.middleware');
const adminOnly = require('../../middlaware/admin.middleware');

// PATIENT
router.post('/create-order', protect, paymentCtrl.createOrder);
router.post('/verify', protect, paymentCtrl.verifyPayment);
router.get('/my', protect, paymentCtrl.getMyPayments);

// DOCTOR
router.get('/doctor', protect, doctorOnly, paymentCtrl.getDoctorPayments);

// ADMIN
router.get('/all', protect, adminOnly, paymentCtrl.getAllPayments);

module.exports = router;
