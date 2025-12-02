const Profile = require('./profile.model');
const User = require('../users/user.model');
const { Op } = require('sequelize');

module.exports = {

    /* ---------------------------------------------------------
       GET MY PROFILE (any logged-in user)
    --------------------------------------------------------- */
    getMyProfile: async (req, res) => {
        try {
            const userId = req.user.id;

            const profile = await Profile.findOne({
                where: { userId },
                include: [
                    { model: User, as: "user", attributes: ["email", "phone", "role", "status"] }
                ]
            });

            if (!profile) {
                return res.status(404).json({ message: "Profile not found" });
            }

            res.json({ success: true, profile });

        } catch (error) {
            console.error("getMyProfile error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       UPDATE MY PROFILE
       Body example:
       {
         "firstName": "John",
         "lastName": "Doe",
         "gender": "male",
         "dob": "1992-04-01",
         "addressLine1": "123 Street",
         "city": "Delhi"
       }
    --------------------------------------------------------- */
    updateMyProfile: async (req, res) => {
        try {
            const userId = req.user.id;
            const updates = req.body;

            const profile = await Profile.findOne({ where: { userId } });

            if (!profile) {
                return res.status(404).json({ message: "Profile not found" });
            }

            await profile.update(updates);

            res.json({
                success: true,
                message: "Profile updated successfully",
                profile
            });

        } catch (error) {
            console.error("updateMyProfile error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN: GET ALL PROFILES
    --------------------------------------------------------- */
    getAllProfiles: async (req, res) => {
        try {
            const profiles = await Profile.findAll({
                include: [
                    { model: User, as: "user", attributes: ["email", "phone", "role", "status"] }
                ],
                order: [["id", "DESC"]]
            });

            res.json({
                success: true,
                count: profiles.length,
                profiles
            });

        } catch (error) {
            console.error("getAllProfiles:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       ADMIN: GET PROFILE BY USER ID
    --------------------------------------------------------- */
    getProfileByUserId: async (req, res) => {
        try {
            const userId = req.params.userId;

            const profile = await Profile.findOne({
                where: { userId },
                include: [
                    { model: User, as: "user", attributes: ["email", "phone", "role", "status"] }
                ]
            });

            if (!profile) return res.status(404).json({ message: "Profile not found" });

            res.json({ success: true, profile });

        } catch (error) {
            console.error("getProfileByUserId:", error);
            res.status(500).json({ message: "Server error" });
        }
    }

};
