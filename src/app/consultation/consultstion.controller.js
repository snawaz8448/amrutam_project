const Consultation = require('./consultstion.model');
const Booking = require('../booking/booking.model');
const Doctor = require('../doctors/doctor.model');
const User = require('../users/user.model');
const TimeSlot = require('../timeslot/time_slot.model');
const { Op } = require('sequelize');

module.exports = {

    /* ---------------------------------------------------------
       1. DOCTOR STARTS CONSULTATION
       (changes status: scheduled → in_progress)
    --------------------------------------------------------- */
    startConsultation: async (req, res) => {
        try {
            const doctorId = req.user.id;
            const consultationId = req.params.id;

            const consultation = await Consultation.findByPk(consultationId);

            if (!consultation) {
                return res.status(404).json({ message: "Consultation not found" });
            }

            if (consultation.doctorId !== doctorId) {
                return res.status(403).json({ message: "Unauthorized" });
            }

            if (consultation.status !== "scheduled") {
                return res.status(400).json({
                    message: "Consultation already started or completed"
                });
            }

            await consultation.update({ status: "in_progress" });

            res.json({
                success: true,
                message: "Consultation started",
                consultation
            });

        } catch (error) {
            console.error("startConsultation:", error);
            res.status(500).json({ message: "Server error" });
        }
    },

    /* ---------------------------------------------------------
       2. DOCTOR COMPLETES CONSULTATION
       (Add notes + mark completed)
    --------------------------------------------------------- */
    completeConsultation: async (req, res) => {
        try {
            const doctorId = req.user.id;
            const consultationId = req.params.id;
            const { notes } = req.body;

            const consultation = await Consultation.findByPk(consultationId);

            if (!consultation) {
                return res.status(404).json({ message: "Consultation not found" });
            }

            if (consultation.doctorId !== doctorId) {
                return res.status(403).json({ message: "Unauthorized" });
            }

            if (consultation.status === "completed") {
                return res.status(400).json({
                    message: "Consultation already completed"
                });
            }

            await consultation.update({
                status: "completed",
                notes: notes || consultation.notes
            });

            res.json({
                success: true,
                message: "Consultation completed",
                consultation
            });

        } catch (error) {
            console.error("completeConsultation:", error);
            res.status(500).json({ message: "Server error" });
        }
    },

    /* ---------------------------------------------------------
       3. GET MY CONSULTATIONS (patient)
    --------------------------------------------------------- */
    getMyConsultations: async (req, res) => {
        try {
            const patientId = req.user.id;

            const consultations = await Consultation.findAll({
                where: { patientId },
                include: [
                    { model: Doctor, as: "doctor" },
                    { model: TimeSlot, as: "slot" }
                ],
                order: [["id", "DESC"]]
            });

            res.json({
                success: true,
                consultations
            });

        } catch (error) {
            console.error("getMyConsultations:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       4. DOCTOR: GET MY CONSULTATIONS
    --------------------------------------------------------- */
    getDoctorConsultations: async (req, res) => {
        try {
            const doctorId = req.user.id;

            const consultations = await Consultation.findAll({
                where: { doctorId },
                include: [
                    { model: User, as: "patient", attributes: ["id", "email", "phone"] },
                    { model: TimeSlot, as: "slot" }
                ],
                order: [["date", "DESC"]]
            });

            res.json({
                success: true,
                consultations
            });

        } catch (error) {
            console.error("getDoctorConsultations:", error);
            res.status(500).json({ message: "Server error" });
        }
    },

    /* ---------------------------------------------------------
       5. GET TODAY’S CONSULTATIONS (doctor)
    --------------------------------------------------------- */
    getTodayConsultations: async (req, res) => {
        try {
            const doctorId = req.user.id;
            const today = new Date().toISOString().slice(0, 10);

            const consultations = await Consultation.findAll({
                where: {
                    doctorId,
                    date: today
                },
                include: [
                    { model: User, as: "patient", attributes: ["id", "email", "phone"] },
                    { model: TimeSlot, as: "slot" }
                ],
                order: [["slotId", "ASC"]]
            });

            res.json({
                success: true,
                today,
                consultations
            });

        } catch (error) {
            console.error("getTodayConsultations:", error);
            res.status(500).json({ message: "Server error" });
        }
    },

    /* ---------------------------------------------------------
       6. ADMIN: GET ALL CONSULTATIONS
    --------------------------------------------------------- */
    getAllConsultations: async (req, res) => {
        try {
            const consultations = await Consultation.findAll({
                include: [
                    { model: User, as: "patient", attributes: ["email", "phone"] },
                    { model: Doctor, as: "doctor" },
                    { model: TimeSlot, as: "slot" }
                ],
                order: [["id", "DESC"]]
            });

            res.json({
                success: true,
                total: consultations.length,
                consultations
            });

        } catch (error) {
            console.error("getAllConsultations:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
