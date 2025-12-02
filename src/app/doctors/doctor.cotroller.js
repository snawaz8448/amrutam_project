const Doctor = require('./doctor.model');
const User = require('../users/user.model');
const Profile = require('../profile/profile.model');
const { Op } = require('sequelize');

module.exports = {

    //  DOCTOR: GET MY PROFILE
    getMyProfile: async (req, res) => {
        try {
            const doctorId = req.user.id; // doctorOnly ensures doctor role

            const doctor = await Doctor.findOne({
                where: { userId: doctorId },
                include: [
                    { model: User, as: 'user', attributes: ['email', 'phone', 'role', 'status'] },
                    { model: Profile, as: 'profile' }
                ]
            });

            if (!doctor) {
                return res.status(404).json({ message: "Doctor profile not found" });
            }

            res.json({ success: true, doctor });

        } catch (error) {
            console.error("getMyProfile error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    //    DOCTOR: UPDATE MY PROFILE
      
    updateMyProfile: async (req, res) => {
        try {
            const doctorId = req.user.id;
            const updates = req.body;

            const doctor = await Doctor.findOne({ where: { userId: doctorId } });
            if (!doctor) return res.status(404).json({ message: "Doctor profile not found" });

            await doctor.update(updates);

            res.json({
                success: true,
                message: "Profile updated",
                doctor
            });

        } catch (error) {
            console.error("updateMyProfile:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN: GET ALL DOCTORS
    --------------------------------------------------------- */
    getAllDoctors: async (req, res) => {
        try {
            const doctors = await Doctor.findAll({
                include: [
                    { model: User, as: 'user', attributes: ['email', 'phone', 'role', 'status'] },
                    { model: Profile, as: 'profile' }
                ],
                order: [['id', 'DESC']]
            });

            res.json({
                success: true,
                count: doctors.length,
                doctors
            });

        } catch (error) {
            console.error("getAllDoctors:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN: GET DOCTOR BY ID
    --------------------------------------------------------- */
    getDoctorById: async (req, res) => {
        try {
            const id = req.params.id;

            const doctor = await Doctor.findByPk(id, {
                include: [
                    { model: User, as: 'user', attributes: ['email', 'phone', 'role', 'status'] },
                    { model: Profile, as: 'profile' }
                ]
            });

            if (!doctor) return res.status(404).json({ message: "Doctor not found" });

            res.json({ success: true, doctor });

        } catch (error) {
            console.error("getDoctorById:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN: UPDATE A DOCTOR
    --------------------------------------------------------- */
    updateDoctor: async (req, res) => {
        try {
            const id = req.params.id;
            const updates = req.body;

            const doctor = await Doctor.findByPk(id);
            if (!doctor) return res.status(404).json({ message: "Doctor not found" });

            await doctor.update(updates);

            res.json({
                success: true,
                message: "Doctor updated successfully",
                doctor
            });

        } catch (error) {
            console.error("updateDoctor error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN: DELETE DOCTOR
    --------------------------------------------------------- */
    deleteDoctor: async (req, res) => {
        try {
            const id = req.params.id;

            const doctor = await Doctor.findByPk(id);
            if (!doctor) return res.status(404).json({ message: "Doctor not found" });

            await doctor.destroy();

            res.json({
                success: true,
                message: "Doctor deleted successfully"
            });

        } catch (error) {
            console.error("deleteDoctor:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
