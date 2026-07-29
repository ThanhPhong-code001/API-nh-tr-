const jwt = require("jsonwebtoken");

/**
 * Middleware xác thực JWT
 * Kiểm tra Bearer token trong header Authorization
 */
const verifyToken = (req, res, next) => {
    const authHeader = req.headers["authorization"];

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            success: false,
            message: "Không có token xác thực. Vui lòng đăng nhập."
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, so_dien_thoai, vai_tro, ho_ten }
        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token đã hết hạn. Vui lòng đăng nhập lại."
            });
        }
        return res.status(401).json({
            success: false,
            message: "Token không hợp lệ."
        });
    }
};

module.exports = { verifyToken };
