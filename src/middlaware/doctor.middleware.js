// Doctor-only access middleware

module.exports = function doctorOnly(req, res, next) {
    try {
        // protect middleware must attach user data
        if (!req.user) {
            return res.status(401).json({
                message: "Unauthorized. Login required."
            });
        }

        if (req.user.role !== 'doctor') {
            return res.status(403).json({
                message: "Access denied. Doctors only."
            });
        }

        next();

    } catch (error) {
        console.error("Doctor middleware error:", error);
        return res.status(500).json({
            message: "Server error in doctor middleware"
        });
    }
};
