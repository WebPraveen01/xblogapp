
const User = require("../models/User");

const roleMiddleware = (requiredRole) => {
    return async (req, res, next) => {
        try {
            const user = await User.findById(req.user.id).select("role");

            if (!user) {
                return res.status(404).json({
                    message: "User not found"
                });
            }

            if (user.role !== requiredRole) {
                return res.status(403).json({
                    message: "Access forbidden. Insufficient permissions."
                });
            }

            next();

        } catch (error) {
            return res.status(500).json({
                message: "Server error"
            });
        }
    };
};

module.exports = roleMiddleware;
