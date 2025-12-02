const User = require('./user.model');
const Profile = require('../profile/profile.model');
const Doctor = require('../doctors/doctor.model');
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');

module.exports = {

    getAllUsers: async (req, res) => {
        try {
            const users = await User.findAll({
                include: [
                    { model: Profile, as: 'profile' },
                    { model: Doctor, as: 'doctor' }
                ],
                order: [['id', 'DESC']]
            });

            res.json({
                success: true,
                count: users.length,
                users
            });

        } catch (error) {
            console.error("getAllUsers error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },

    getAllUser: async (req, res) => {
        try {
            const id = req.params.id;

            const user = await User.findByPk(id, {
                include: [
                    { model: Profile, as: 'profile' },
                    { model: Doctor, as: 'doctor' }
                ]
            });

            if (!user)
                return res.status(404).json({ message: "User not found" });

            res.json({ success: true, user });

        } catch (error) {
            console.error("get user:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
   GET ALL DOCTORS
--------------------------------------------------------- */
getAllDoctors: async (req, res) => {
    try {
        const doctors = await User.findAll({
            where: { role: 'doctor' },
            include: [
                { model: Profile, as: 'profile' },
                { model: Doctor, as: 'doctor' }
            ],
            order: [['id', 'DESC']]
        });

        res.json({
            success: true,
            count: doctors.length,
            doctors
        });

    } catch (error) {
        console.error("getAllDoctors error:", error);
        res.status(500).json({ message: "Server error" });
    }
},


    /* ---------------------------------------------------------
       DELETE USER
    --------------------------------------------------------- */
    deleteUser: async (req, res) => {
        try {
            const id = req.params.id;

            const user = await User.findByPk(id);
            if (!user)
                return res.status(404).json({ message: "User not found" });

            await user.destroy();

            res.json({
                success: true,
                message: "User deleted successfully"
            });

        } catch (error) {
            console.error("deleteUser error:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
