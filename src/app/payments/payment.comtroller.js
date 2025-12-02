const sequelize = require('../../database/sql.database');

const Payment = require('./payment.model');
const Booking = require('../booking/booking.model');
const Consultation = require('../consultation/consultstion.model');
const DoctorCharge = require('../doctor_charge/doctor_charge.model');
const User = require('../users/user.model');

module.exports = {

    /* ---------------------------------------------------------
       1. CREATE PAYMENT ORDER (patient)
       Body:
       {
         "bookingId": 12,
         "idempotencyKey": "xyz-123"
       }
    --------------------------------------------------------- */
    createOrder: async (req, res) => {
        const t = await sequelize.transaction();

        try {
            const patientId = req.user.id;
            const { bookingId, idempotencyKey } = req.body;

            if (!bookingId || !idempotencyKey) {
                await t.rollback();
                return res.status(400).json({ message: "Missing required fields" });
            }

            /* ---------------------------------------------------------
               IDEMPOTENCY CHECK
            --------------------------------------------------------- */
            const existing = await Payment.findOne({
                where: { idempotencyKey },
                transaction: t
            });

            if (existing) {
                await t.commit();
                return res.json({
                    success: true,
                    message: "Order already created",
                    payment: existing
                });
            }

            /* ---------------------------------------------------------
               1. Validate booking
            --------------------------------------------------------- */
            const booking = await Booking.findByPk(bookingId, { transaction: t });

            if (!booking) {
                await t.rollback();
                return res.status(404).json({ message: "Booking not found" });
            }

            if (booking.patientId !== patientId) {
                await t.rollback();
                return res.status(403).json({ message: "Unauthorized booking access" });
            }

            /* ---------------------------------------------------------
               2. Fetch doctor charge
            --------------------------------------------------------- */
            const charge = await DoctorCharge.findOne({
                where: { doctorId: booking.doctorId },
                transaction: t
            });

            if (!charge) {
                await t.rollback();
                return res.status(400).json({
                    message: "Doctor has not set consultation charges yet"
                });
            }

            const amount = charge.amount;

            /* ---------------------------------------------------------
               3. Create a payment row (pending)
            --------------------------------------------------------- */
            const payment = await Payment.create({
                bookingId: booking.id,
                consultationId: booking.consultationId,
                patientId,
                doctorId: booking.doctorId,
                amount,
                currency: "INR",
                provider: "razorpay",
                paymentMethod: null,
                status: "pending",
                idempotencyKey
            }, { transaction: t });


            /* ---------------------------------------------------------
               4. (Optional) Create Razorpay order here
               Fake orderId for demo
            --------------------------------------------------------- */
            const providerOrderId = "razorpay_order_" + payment.id;

            await payment.update(
                { providerOrderId },
                { transaction: t }
            );


            await t.commit();

            return res.json({
                success: true,
                message: "Payment order created",
                payment,
                order: {
                    orderId: providerOrderId,
                    amount: amount * 100, // Razorpay takes paise
                    currency: "INR"
                }
            });

        } catch (error) {
            console.error("createOrder error:", error);
            await t.rollback();
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       2. VERIFY PAYMENT (callback from Razorpay/Stripe)
       Body (example):
       {
         "paymentId": "pay_xxxx",
         "orderId": "order_xxxx",
         "signature": "xxxxx"
       }
    --------------------------------------------------------- */
    verifyPayment: async (req, res) => {
        const t = await sequelize.transaction();

        try {
            const { orderId, paymentId, signature } = req.body;

            if (!orderId || !paymentId) {
                await t.rollback();
                return res.status(400).json({ message: "Missing payment parameters" });
            }

            /* ---------------------------------------------------------
               Find payment by providerOrderId
            --------------------------------------------------------- */
            const payment = await Payment.findOne({
                where: { providerOrderId: orderId },
                transaction: t
            });

            if (!payment) {
                await t.rollback();
                return res.status(404).json({ message: "Order not found" });
            }

            /* ---------------------------------------------------------
               ALREADY SUCCESS?
            --------------------------------------------------------- */
            if (payment.status === "succeeded") {
                await t.commit();
                return res.json({
                    success: true,
                    message: "Payment already verified",
                    payment
                });
            }

            /* ---------------------------------------------------------
               SIGNATURE VERIFICATION (placeholder)
               Implement real Razorpay/Stripe logic here
            --------------------------------------------------------- */

            const isValid = true; // for now

            if (!isValid) {
                await payment.update({ status: "failed" }, { transaction: t });
                await t.commit();
                return res.status(400).json({ message: "Invalid payment signature" });
            }

            /* ---------------------------------------------------------
               UPDATE PAYMENT RECORD
            --------------------------------------------------------- */
            await payment.update({
                providerPaymentId: paymentId,
                status: "succeeded"
            }, { transaction: t });

            await t.commit();

            return res.json({
                success: true,
                message: "Payment verified successfully",
                payment
            });

        } catch (error) {
            console.error("verifyPayment:", error);
            await t.rollback();
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       3. GET MY PAYMENTS (patient)
    --------------------------------------------------------- */
    getMyPayments: async (req, res) => {
        try {
            const patientId = req.user.id;

            const payments = await Payment.findAll({
                where: { patientId },
                order: [["id", "DESC"]]
            });

            res.json({ success: true, payments });

        } catch (error) {
            console.error("getMyPayments:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       4. DOCTOR PAYMENTS
    --------------------------------------------------------- */
    getDoctorPayments: async (req, res) => {
        try {
            const doctorId = req.user.id;

            const payments = await Payment.findAll({
                where: { doctorId, status: "succeeded" },
                order: [["id", "DESC"]]
            });

            res.json({ success: true, payments });

        } catch (error) {
            console.error("getDoctorPayments:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       5. ADMIN: ALL PAYMENTS
    --------------------------------------------------------- */
    getAllPayments: async (req, res) => {
        try {
            const payments = await Payment.findAll({
                include: [
                    { model: User, as: "patient", attributes: ["email", "phone"] }
                ],
                order: [["id", "DESC"]]
            });

            res.json({
                success: true,
                total: payments.length,
                payments
            });

        } catch (error) {
            console.error("getAllPayments:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
