const express = require('express');
const router = express.Router();

const chargeController = require('./doctor_charge.controller');
const { protect } = require('../../middlaware/auth.middleware');
const doctorOnly = require('../../middlaware/doctor.middleware');
const adminOnly = require('../../middlaware/admin.middleware');

// Doctor self charge
router.get('/my', protect, doctorOnly, chargeController.getMyCharge);
router.post('/my', protect, doctorOnly, chargeController.setMyCharge);

// Admin get charge for any doctor
router.get('/doctor/:doctorId', protect, adminOnly, chargeController.getDoctorChargeByAdmin);

// Admin get all doctor charges
router.get('/all', protect, adminOnly, chargeController.getAllCharges);

module.exports = router;
