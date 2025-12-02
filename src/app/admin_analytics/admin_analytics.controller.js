const { Op, Sequelize } = require('sequelize');

const User = require('../users/user.model');
const Doctor = require('../doctors/doctor.model');
const Booking = require('../booking/booking.model');
const Consultation = require('../consultation/consultstion.model');
const Payment = require('../payments/payment.model');
const DoctorDailySlot = require('../doctor_daily_slot_model/doctor_daily_slot_model.model');

module.exports = {

    /* ---------------------------------------------------------
       1. USER ANALYTICS
    --------------------------------------------------------- */
    getUserStats: async (req, res) => {
        try {
            const totalUsers = await User.count();
            const totalDoctors = await User.count({ where: { role: "doctor" } });
            const totalPatients = await User.count({ where: { role: "patient" } });

            // Last 7 days
            const last7Days = await User.count({
                where: {
                    createdAt: { [Op.gte]: Sequelize.literal("NOW() - INTERVAL 7 DAY") }
                }
            });

            // Last 30 days
            const last30Days = await User.count({
                where: {
                    createdAt: { [Op.gte]: Sequelize.literal("NOW() - INTERVAL 30 DAY") }
                }
            });

            res.json({ 
                success: true,
                data: {
                    totalUsers,
                    totalDoctors,
                    totalPatients,
                    last7Days,
                    last30Days
                }
            });

        } catch (error) {
            console.error("admin→getUserStats:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       2. BOOKING ANALYTICS
    --------------------------------------------------------- */
    getBookingStats: async (req, res) => {
        try {
            const totalBookings = await Booking.count();

            const today = new Date().toISOString().slice(0, 10);
            const todaysBookings = await Booking.count({ where: { date: today } });

            // Weekly trend (last 7 days grouped)
            const weeklyTrend = await Booking.findAll({
                attributes: [
                    "date",
                    [Sequelize.fn("COUNT", Sequelize.col("id")), "count"]
                ],
                where: {
                    date: { [Op.gte]: Sequelize.literal("NOW() - INTERVAL 7 DAY") }
                },
                group: ["date"],
                order: [["date", "ASC"]]
            });

            // Slot utilization = booked slots / total available slots
            const totalDailySlots = await DoctorDailySlot.count();
            const bookedSlots = await DoctorDailySlot.count({ where: { status: "booked" } });
            const slotUtilization = (bookedSlots / totalDailySlots) * 100;

            res.json({
                success: true,
                data: {
                    totalBookings,
                    todaysBookings,
                    weeklyTrend,
                    slotUtilization: slotUtilization.toFixed(2) + "%"
                }
            });

        } catch (error) {
            console.error("admin→getBookingStats:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       3. CONSULTATION ANALYTICS
    --------------------------------------------------------- */
    getConsultationStats: async (req, res) => {
        try {
            const totalConsultations = await Consultation.count();
            const completed = await Consultation.count({ where: { status: "completed" } });
            const cancelled = await Consultation.count({ where: { status: "cancelled" } });

            const doctorPerformance = await Consultation.findAll({
                attributes: [
                    "doctorId",
                    [Sequelize.fn("COUNT", Sequelize.col("id")), "consultationCount"]
                ],
                group: ["doctorId"],
                order: [[Sequelize.literal("consultationCount"), "DESC"]],
                limit: 5
            });

            res.json({
                success: true,
                data: {
                    totalConsultations,
                    completed,
                    cancelled,
                    topDoctors: doctorPerformance
                }
            });

        } catch (error) {
            console.error("admin→getConsultationStats:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       4. REVENUE ANALYTICS
    --------------------------------------------------------- */
    getRevenueStats: async (req, res) => {
        try {
            const totalRevenue = await Payment.sum("amount", {
                where: { status: "succeeded" }
            });

            const last30DaysRevenue = await Payment.sum("amount", {
                where: {
                    status: "succeeded",
                    createdAt: { [Op.gte]: Sequelize.literal("NOW() - INTERVAL 30 DAY") }
                }
            });

            const failedPayments = await Payment.count({ where: { status: "failed" } });
            const succeededPayments = await Payment.count({ where: { status: "succeeded" } });

            const successRate = succeededPayments + failedPayments === 0 
                ? 0 
                : (succeededPayments / (succeededPayments + failedPayments)) * 100;

            res.json({
                success: true,
                data: {
                    totalRevenue,
                    last30DaysRevenue,
                    failedPayments,
                    succeededPayments,
                    successRate: successRate.toFixed(2) + "%"
                }
            });

        } catch (error) {
            console.error("admin→getRevenueStats:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       5. DOCTOR ANALYTICS
    --------------------------------------------------------- */
    getDoctorStats: async (req, res) => {
        try {
            // doctors without availability
            const doctorsWithoutSlots = await Doctor.findAll({
                where: {
                    id: {
                        [Op.notIn]: Sequelize.literal("(SELECT DISTINCT doctorId FROM doctor_daily_slots)")
                    }
                }
            });

            // most booked doctor slots
            const mostBookedSlots = await DoctorDailySlot.findAll({
                attributes: [
                    "slotId",
                    [Sequelize.fn("COUNT", Sequelize.col("id")), "bookedCount"]
                ],
                where: { status: "booked" },
                group: ["slotId"],
                order: [[Sequelize.literal("bookedCount"), "DESC"]],
                limit: 5
            });

            res.json({
                success: true,
                data: {
                    doctorsWithoutSlots,
                    mostBookedSlots
                }
            });

        } catch (error) {
            console.error("admin→getDoctorStats:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
