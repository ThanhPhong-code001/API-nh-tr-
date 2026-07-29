/**
 * Middleware phân quyền theo vai trò
 * Sử dụng sau middleware verifyToken
 */

/**
 * Chỉ cho phép Chủ trọ (CHU_TRO) truy cập
 */
const requireChuTro = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Chưa xác thực người dùng."
        });
    }

    if (req.user.vai_tro !== "CHU_TRO") {
        return res.status(403).json({
            success: false,
            message: "Bạn không có quyền thực hiện thao tác này. Chỉ Chủ trọ mới được phép."
        });
    }

    next();
};

/**
 * Chỉ cho phép Người thuê phòng (NGUOI_THUE) truy cập
 */
const requireNguoiThue = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Chưa xác thực người dùng."
        });
    }

    if (req.user.vai_tro !== "NGUOI_THUE") {
        return res.status(403).json({
            success: false,
            message: "Bạn không có quyền thực hiện thao tác này. Chỉ Người thuê phòng mới được phép."
        });
    }

    next();
};

/**
 * Cho phép cả hai vai trò truy cập (dùng khi cần xác thực nhưng không giới hạn vai trò)
 */
const requireAnyRole = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({
            success: false,
            message: "Chưa xác thực người dùng."
        });
    }

    const validRoles = ["CHU_TRO", "NGUOI_THUE"];
    if (!validRoles.includes(req.user.vai_tro)) {
        return res.status(403).json({
            success: false,
            message: "Vai trò không hợp lệ."
        });
    }

    next();
};

module.exports = { requireChuTro, requireNguoiThue, requireAnyRole };
