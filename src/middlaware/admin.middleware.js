// Admin-only access middleware

module.exports = function adminOnly(req, res, next) {
    try {
        // protect middleware must set req.user
        if (!req.user) {
            return res.status(401).json({ 
                message: "Unauthorized. Login required." 
            });
        }

        if (req.user.role !== 'admin') {
            return res.status(403).json({
                message: "Access denied. Admins only."
            });
        }

        next();

    } catch (error) {
        console.error("Admin middleware error:", error);
        return res.status(500).json({
            message: "Server error in admin middleware"
        });
    }
};
