const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');

const User = require('./auth.model');
const profileModel = require('../profile/profile.model');
const doctorModel = require('../doctors/doctor.model');
const ejsmailtemplate= require('../../emailtemplate/email.service')


// Generate JWT Tokens
const generateAccessToken = (user) => {
    return jwt.sign(
        { id: user.id, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
};

const generateRefreshToken = (user) => {
    return jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );
};

module.exports = {

    /* ---------------------------------------------------------
       SIGN-UP
    --------------------------------------------------------- */
    signUP: async (req, res) => {
        try {
            const { email, phone, password, role } = req.body;

            if (!email || !password)
                return res.status(400).json({ message: "Email & password required" });

            const exists = await User.findOne({ where: { email } });
            if (exists)
                return res.status(409).json({ message: "User already exists" });

            const hashedPassword = await bcrypt.hash(password, 12);

            const user = await User.create({
                email,
                phone,
                role,
                password: hashedPassword,
                status: "inactive", // until email verification
            });


            // ➤ Create default PROFILE for every user
            await profileModel.create({
                userId: user.id,
                firstName: "",
                lastName: "",
                dob:'',
                gender:'',
                phone: phone || "",
                addressLine1:'',
                addressLine2:'',
                city:'',
                state:'',
                country:'',
                postalCode:''
            });

            // ➤ If role = doctor → Create doctor model record
            if (role === "doctor") {
                await doctorModel.create({
                    userId: user.id,
                    experience: 0,
                    bio: "",
                    specialties:''
                });
            }

    // ejsmailtemplate.sendEmail({
    //       to: ['abct@gmail.com', user.email],
    //       subject: 'Welcome to Amrutam!',
    //       templateName: 'verify-email',
    //       templateData: {
    //         appName: 'Amrutam.com',
    //         verificationUrl: `${process.env.FRONTEND_API_URL}/verify?token=${user.reset_token}`,
    //         supportEmail: 'support@Amrutam.com'
    //       },
    //     });


            res.status(201).json({
                message: "Signup successful , please verify your mail -",
                userId: user.id
            });

        } catch (error) {
            console.error("Signup error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       SIGN-IN
    --------------------------------------------------------- */
    signin: async (req, res) => {
        try {
            const { email, password } = req.body;

            if (!email || !password)
                return res.status(400).json({ message: "Email & password required" });

            const user = await User.findOne({ where: { email } });
            if (!user)
                return res.status(404).json({ message: "User not found" });

            const isMatch = await bcrypt.compare(password, user.password);
            if (!isMatch)
                return res.status(403).json({ message: "Invalid credentials" });

            if (user.status === "suspended")
                return res.status(403).json({ message: "Account suspended" });

            const accessToken = generateAccessToken(user);
            const refreshToken = generateRefreshToken(user);

            res.json({
                message: "Login successful",
                accessToken,
                refreshToken,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    status: user.status
                }
            });

        } catch (error) {
            console.error("Signin error:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       REFRESH TOKEN
    --------------------------------------------------------- */
    refreshToken: async (req, res) => {
        try {
            const { refreshToken } = req.body;

            if (!refreshToken)
                return res.status(400).json({ message: "Refresh token required" });

            const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

            const user = await User.findByPk(decoded.id);
            if (!user)
                return res.status(404).json({ message: "User not found" });

            const accessToken = generateAccessToken(user);

            res.json({
                accessToken,
                refreshToken
            });

        } catch (error) {
            console.error("Refresh token error:", error);
            res.status(403).json({ message: "Invalid or expired refresh token" });
        }
    },


    /* ---------------------------------------------------------
       UPDATE USER (protected)
    --------------------------------------------------------- */
    updateUser: async (req, res) => {
        try {
            const userId = req.user.id;
            const updates = req.body;

            const user = await User.findByPk(userId);
            if (!user) return res.status(404).json({ message: "User not found" });

            await user.update(updates);

            res.json({
                message: "User updated successfully",
                user
            });

        } catch (error) {
            console.error("Update user:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       CHANGE PASSWORD
    --------------------------------------------------------- */
    changePassword: async (req, res) => {
        try {
            const { oldPassword, newPassword } = req.body;

            const user = await User.findByPk(req.user.id);
            if (!user)
                return res.status(404).json({ message: "User not found" });

            const isMatch = await bcrypt.compare(oldPassword, user.password);
            if (!isMatch)
                return res.status(403).json({ message: "Incorrect password" });

            user.password = await bcrypt.hash(newPassword, 12);
            await user.save();

            res.json({ message: "Password changed successfully" });

        } catch (error) {
            console.error("Change password:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       FORGOT PASSWORD (simple version)
    --------------------------------------------------------- */
    forgotPassword: async (req, res) => {
        try {
            const { email } = req.body;

            const user = await User.findOne({ where: { email } });
            if (!user)
                return res.status(404).json({ message: "User not found" });

            const token = Math.floor(100000 + Math.random() * 900000).toString();

            user.resetOTP = token;
            user.resetOTPExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
            await user.save();

            res.json({
                message: "Reset OTP generated",
                otp: token
            });

        } catch (error) {
            console.error("Forgot password:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       RESET PASSWORD (using OTP)
    --------------------------------------------------------- */
    resetPassword: async (req, res) => {
        try {
            const { email, otp, newPassword } = req.body;

            const user = await User.findOne({
                where: {
                    email,
                    resetOTP: otp,
                    resetOTPExpire: { [Op.gt]: Date.now() }
                }
            });

            if (!user)
                return res.status(400).json({ message: "Invalid or expired OTP" });

            user.password = await bcrypt.hash(newPassword, 12);
            user.resetOTP = null;
            user.resetOTPExpire = null;
            await user.save();

            res.json({ message: "Password reset successful" });

        } catch (error) {
            console.error("Reset password:", error);
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       LOGOUT
    --------------------------------------------------------- */
    logout: async (req, res) => {
        try {
            res.json({ message: "Logged out successfully" });
        } catch (error) {
            res.status(500).json({ message: "Server error" });
        }
    },


    /* ---------------------------------------------------------
       VERIFY EMAIL (optional)
    --------------------------------------------------------- */
    verifyEmail: async (req, res) => {
        return res.json({ message: "Email verified successfully" });
    }

};
