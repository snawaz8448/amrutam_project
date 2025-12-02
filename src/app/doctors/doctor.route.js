const express = require('express');
const router = express.Router();

const doctorCtrl = require('./doctor.cotroller');
const { protect } = require('../../middlaware/auth.middleware');
const doctorOnly = require('../../middlaware/doctor.middleware');
const adminOnly = require('../../middlaware/admin.middleware');

// Doctor own profile
router.get('/me', protect, doctorOnly, doctorCtrl.getMyProfile);
router.put('/me', protect, doctorOnly, doctorCtrl.updateMyProfile);

// Admin doctor management
router.get('/all', protect, adminOnly, doctorCtrl.getAllDoctors);
router.get('/:id', protect, adminOnly, doctorCtrl.getDoctorById);
router.put('/:id', protect, adminOnly, doctorCtrl.updateDoctor);
router.delete('/:id', protect, adminOnly, doctorCtrl.deleteDoctor);

module.exports = router;
