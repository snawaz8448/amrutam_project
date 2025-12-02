const DoctorCharge = require('./doctor_charge.model');
const Doctor = require('../doctors/doctor.model');


module.exports = {

    /* ---------------------------------------------------------
       GET DOCTOR CHARGE (doctor or admin)
       doctorId from req.user for doctors
       doctorId from params for admin
    --------------------------------------------------------- */
    getMyCharge: async (req, res) => {
        try {
            const doctorId = req.user.id; // doctorOnly middleware ensures role=doctor

            const charge = await DoctorCharge.findOne({ where: { doctorId } });

            if (!charge) {
                return res.json({
                    success: true,
                    message: "No charge set yet",
                    charge: null
                });
            }

            res.json({
                success: true,
                charge
            });

        } catch (error) {
            console.error("getMyCharge error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN GET CHARGE FOR ANY DOCTOR
    --------------------------------------------------------- */
    getDoctorChargeByAdmin: async (req, res) => {
        try {
            const doctorId = req.params.doctorId;

            const doctor = await Doctor.findByPk(doctorId);
            if (!doctor) {
                return res.status(404).json({ message: "Doctor not found" });
            }

            const charge = await DoctorCharge.findOne({ where: { doctorId } });

            res.json({
                success: true,
                doctorId,
                charge: charge || null
            });

        } catch (error) {
            console.error("getDoctorChargeByAdmin:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       SET OR UPDATE DOCTOR CHARGE  (doctor only)
       Body:
       {
         "amount": 500,
         "currency": "INR",
         "chargeType": "consultation"
       }
    --------------------------------------------------------- */
    setMyCharge: async (req, res) => {
        try {
            const doctorId = req.user.id; // doctorOnly middleware ensures doctor

            const { amount, currency, chargeType } = req.body;

            if (!amount) {
                return res.status(400).json({ message: "Amount is required" });
            }

            // Check if this doctor already has a charge record
            let charge = await DoctorCharge.findOne({ where: { doctorId } });

            if (!charge) {
                // Create new charge
                charge = await DoctorCharge.create({
                    doctorId,
                    amount,
                    currency: currency || 'INR',
                    chargeType: chargeType || 'consultation',
                });
            } else {
                // Update existing
                await charge.update({
                    amount,
                    currency: currency || charge.currency,
                    chargeType: chargeType || charge.chargeType,
                });
            }

            res.json({
                success: true,
                message: "Doctor charge updated successfully",
                charge
            });

        } catch (error) {
            console.error("setMyCharge error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN: GET ALL DOCTORS CHARGES
    --------------------------------------------------------- */
    getAllCharges: async (req, res) => {
        try {
            const charges = await DoctorCharge.findAll({
                include: [
                    {
                        model: Doctor,
                        as: "doctor",
                        attributes: ['id', 'specialization']
                    }
                ]
            });

            res.json({
                success: true,
                count: charges.length,
                charges
            });

        } catch (error) {
            console.error("getAllCharges error:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
