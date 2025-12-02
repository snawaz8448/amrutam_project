const jwt = require('jsonwebtoken');
const User = require('../app/users/user.model');

module.exports.protect = async (req, res, next) => {
    try {
        let token;

        // PRIORITY 1 → Authorization Header
        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
            token = req.headers.authorization.split(" ")[1];
        }

        // PRIORITY 2 → Cookies
        if (!token && req.cookies?.accessToken) {
            token = req.cookies.accessToken;
        }

        // PRIORITY 3 → Query Params (optional)
        if (!token && req.query?.token) {
            token = req.query.token;
        }

        if (!token) {
            return res.status(401).json({
                message: "Unauthorized. Token missing.",
            });
        }

        // Verify JWT
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Find valid user
        const user = await User.findByPk(decoded.id);
        if (!user) {
            return res.status(401).json({
                message: "User no longer exists."
            });
        }

        // Attach user to request
        req.user = {
            id: user.id,
            email: user.email,
            role: user.role,
            status: user.status
        };

        next();

    } catch (error) {
        console.error("AUTH MIDDLEWARE ERROR:", error.message);

        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }
};
