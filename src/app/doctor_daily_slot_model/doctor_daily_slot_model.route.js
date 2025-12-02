const express = require('express');
const router = express.Router();

const slotController = require('./doctor_daily_slot_model.controller');

const { protect } = require('../../middlaware/auth.middleware');
const doctorOnly = require('../../middlaware/doctor.middleware');

// Doctor sets availability
router.post('/set-availability', protect, doctorOnly, slotController.setAvailability);

// Doctor sees slots for a day
router.get('/doctor/:doctorId/:date', protect, doctorOnly, slotController.getDoctorSlotsForDate);

// Patient views slots (public)
router.get('/patient/:doctorId/:date', slotController.getPatientViewSlots);

module.exports = router;
