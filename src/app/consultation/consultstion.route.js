const express = require('express');
const router = express.Router();

const consultationCtrl = require('./consultstion.controller');
const { protect } = require('../../middlaware/auth.middleware');
const doctorOnly = require('../../middlaware/doctor.middleware');
const adminOnly = require('../../middlaware/admin.middleware');

// Doctor actions
router.put('/start/:id', protect, doctorOnly, consultationCtrl.startConsultation);
router.put('/complete/:id', protect, doctorOnly, consultationCtrl.completeConsultation);
router.get('/doctor', protect, doctorOnly, consultationCtrl.getDoctorConsultations);
router.get('/doctor/today', protect, doctorOnly, consultationCtrl.getTodayConsultations);

// Patient
router.get('/my', protect, consultationCtrl.getMyConsultations);

// Admin
router.get('/all', protect, adminOnly, consultationCtrl.getAllConsultations);

module.exports = router;
