const DoctorDailySlot = require('./doctor_daily_slot_model.model');
const TimeSlot = require('../timeslot/time_slot.model');
const Doctor = require('../doctors/doctor.model');
const { Op } = require('sequelize');

module.exports = {

    /* ---------------------------------------------------------
       DOCTOR SETS AVAILABILITY FOR A DATE
       Body:
       {
           "date": "2025-01-30",
           "availableSlots": [1, 4, 6]   // TimeSlot IDs
       }
    --------------------------------------------------------- */
    setAvailability: async (req, res) => {
        try {
            const doctorId = req.user.id;         // doctorOnly middleware ensures role
            const { date, availableSlots } = req.body;

            if (!date || !Array.isArray(availableSlots)) {
                return res.status(400).json({
                    message: "date & availableSlots[] are required"
                });
            }

            // Get ALL global slots
            const allSlots = await TimeSlot.findAll({ order: [['id', 'ASC']] });

            // Get existing entries for that doctor + that date
            const existingRecords = await DoctorDailySlot.findAll({
                where: { doctorId, date }
            });

            // Convert to map: slotId → record
            const existingMap = {};
            existingRecords.forEach(rec => {
                existingMap[rec.slotId] = rec;
            });

            // Loop through ALL global master slots
            for (const slot of allSlots) {

                const isAvailable = availableSlots.includes(slot.id);

                if (existingMap[slot.id]) {
                    // Update existing row
                    await existingMap[slot.id].update({
                        status: isAvailable ? 'available' : 'unavailable'
                    });
                } else {
                    // Create a new row for this date + doctor + slot
                    await DoctorDailySlot.create({
                        doctorId,
                        date,
                        slotId: slot.id,
                        status: isAvailable ? 'available' : 'unavailable'
                    });
                }
            }

            return res.json({
                success: true,
                message: "Availability updated successfully"
            });

        } catch (error) {
            console.error("setAvailability ERROR:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       GET DOCTOR SLOTS FOR A SPECIFIC DATE (doctor view)
    --------------------------------------------------------- */
    getDoctorSlotsForDate: async (req, res) => {
        try {
            const doctorId = req.params.doctorId;
            const date = req.params.date;

            if (!doctorId || !date) {
                return res.status(400).json({ message: "doctorId & date required" });
            }

            // Check doctor exists
            const doctorExists = await Doctor.findByPk(doctorId);
            if (!doctorExists) {
                return res.status(404).json({
                    message: "Doctor not found"
                });
            }

            // Get master slots
            const slots = await TimeSlot.findAll({ order: [['id', 'ASC']] });

            // Get doctor-specific slots for this date
            const doctorSlots = await DoctorDailySlot.findAll({
                where: { doctorId, date }
            });

            const map = {};
            doctorSlots.forEach(rec => {
                map[rec.slotId] = rec.status;
            });

            // Final result combining global + doctor status
            const result = slots.map(s => ({
                slotId: s.id,
                startTime: s.startTime,
                endTime: s.endTime,
                status: map[s.id] || 'unavailable'  // default if not set
            }));

            return res.json({
                success: true,
                doctorId,
                date,
                slots: result
            });

        } catch (error) {
            console.error("getDoctorSlotsForDate ERROR:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       PATIENT VIEW – Public access
       List available slots for a doctor on a date
    --------------------------------------------------------- */
    getPatientViewSlots: async (req, res) => {
        try {
            const { doctorId, date } = req.params;

            if (!doctorId || !date) {
                return res.status(400).json({ message: "doctorId & date required" });
            }

            const masterSlots = await TimeSlot.findAll({ order: [['id', 'ASC']] });

            const bookedSlots = await DoctorDailySlot.findAll({
                where: { doctorId, date },
            });

            const map = {};
            bookedSlots.forEach(item => {
                map[item.slotId] = item.status;
            });

            const formatted = masterSlots.map(slot => ({
                slotId: slot.id,
                startTime: slot.startTime,
                endTime: slot.endTime,
                status: map[slot.id] || 'unavailable'
            }));

            res.json({
                success: true,
                doctorId,
                date,
                slots: formatted
            });

        } catch (error) {
            console.error("getPatientViewSlots ERROR:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
