const { Sequelize } = require('sequelize');
const sequelize = require('../../database/sql.database');

const Booking = require('./booking.model');
const DoctorDailySlot = require('../doctor_daily_slot_model/doctor_daily_slot_model.model');
const TimeSlot = require('../timeslot/time_slot.model');
const Consultation = require('../consultation/consultstion.model');
const DoctorCharge = require('../doctor_charge/doctor_charge.model');
const Doctor = require('../doctors/doctor.model');

module.exports = {

    /* ---------------------------------------------------------
       1. CREATE BOOKING (patient)
       Body:
       {
         "doctorId": 5,
         "date": "2025-02-10",
         "slotId": 3,
         "idempotencyKey": "xxx-123"
       }
    --------------------------------------------------------- */
    createBooking: async (req, res) => {
        const t = await sequelize.transaction();

        try {
            const patientId = req.user.id;
            const { doctorId, date, slotId, idempotencyKey } = req.body;

            if (!doctorId || !date || !slotId || !idempotencyKey) {
                return res.status(400).json({ message: "Missing required fields" });
            }

            /* ---------------------------------------------------------
               IDEMPOTENCY CHECK
            --------------------------------------------------------- */
            const existing = await Booking.findOne({
                where: { idempotencyKey },
                transaction: t
            });

            if (existing) {
                await t.commit();
                return res.json({
                    success: true,
                    message: "Booking already created",
                    booking: existing
                });
            }

            /* ---------------------------------------------------------
               1) Lock the doctor daily slot
               doctor_daily_slot must be unique for doctor+date+slotId
            --------------------------------------------------------- */
            const dailySlot = await DoctorDailySlot.findOne({
                where: {
                    doctorId,
                    date,
                    slotId
                },
                lock: t.LOCK.UPDATE,       // row-level lock
                transaction: t
            });

            if (!dailySlot) {
                await t.rollback();
                return res.status(404).json({
                    message: "Doctor has not set availability for this day."
                });
            }

            if (dailySlot.status !== "available") {
                await t.rollback();
                return res.status(409).json({
                    message: "Slot already booked or unavailable.",
                    currentStatus: dailySlot.status
                });
            }

            /* ---------------------------------------------------------
               2) Lock slot → set to booked
            --------------------------------------------------------- */
            await dailySlot.update({
                status: "booked"
            }, { transaction: t });

            /* ---------------------------------------------------------
               3) Create booking
            --------------------------------------------------------- */
            const booking = await Booking.create({
                patientId,
                doctorId,
                date,
                slotId,
                dailySlotId: dailySlot.id,
                idempotencyKey,
                status: "pending"
            }, { transaction: t });

            /* ---------------------------------------------------------
               4) Create empty consultation record (optional)
            --------------------------------------------------------- */
            const consultation = await Consultation.create({
                bookingId: booking.id,
                doctorId,
                patientId,
                date,
                slotId,
                status: "scheduled"
            }, { transaction: t });

            // attach consultationId to booking
            await booking.update({
                consultationId: consultation.id
            }, { transaction: t });

            await t.commit();

            return res.json({
                success: true,
                message: "Booking created successfully",
                booking
            });

        } catch (error) {
            console.error("createBooking ERROR:", error);
            await t.rollback();
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       2. GET MY BOOKINGS (patient)
    --------------------------------------------------------- */
    getMyBookings: async (req, res) => {
        try {
            const patientId = req.user.id;

            const bookings = await Booking.findAll({
                where: { patientId },
                include: [
                    { model: Doctor, as: "doctor" },
                    { model: TimeSlot, as: "slot" },
                    { model: Consultation, as: "consultation" },
                ],
                order: [["id", "DESC"]]
            });

            res.json({
                success: true,
                bookings
            });

        } catch (error) {
            console.error("getMyBookings:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       3. CANCEL BOOKING (patient or doctor)
    --------------------------------------------------------- */
    cancelBooking: async (req, res) => {
        const t = await sequelize.transaction();

        try {
            const bookingId = req.params.id;
            const userId = req.user.id;

            const booking = await Booking.findByPk(bookingId, {
                transaction: t
            });

            if (!booking) {
                await t.rollback();
                return res.status(404).json({ message: "Booking not found" });
            }

            // Only patient who booked, or doctor, or admin
            if (
                userId !== booking.patientId &&
                userId !== booking.doctorId &&
                req.user.role !== "admin"
            ) {
                await t.rollback();
                return res.status(403).json({ message: "Not authorized to cancel this booking" });
            }

            // Mark booking cancelled
            await booking.update({ status: "cancelled" }, { transaction: t });

            // Release daily slot
            await DoctorDailySlot.update(
                { status: "available" },
                { where: { id: booking.dailySlotId }, transaction: t }
            );

            await t.commit();

            res.json({
                success: true,
                message: "Booking cancelled"
            });

        } catch (error) {
            console.error("cancelBooking error:", error);
            await t.rollback();
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       4. GET DOCTOR BOOKINGS (doctor)
    --------------------------------------------------------- */
    getDoctorBookings: async (req, res) => {
        try {
            const doctorId = req.user.id;

            const bookings = await Booking.findAll({
                where: { doctorId },
                include: [
                    { model: TimeSlot, as: "slot" },
                    { model: Consultation, as: "consultation" },
                ],
                order: [["date", "DESC"]]
            });

            res.json({
                success: true,
                bookings
            });

        } catch (error) {
            console.error("getDoctorBookings error:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
