const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const SALT_ROUNDS = 10;

/**
 * Đăng ký tài khoản mới
 * POST /api/auth/register
 * Body: { so_dien_thoai, mat_khau, ho_ten, vai_tro }
 */
const register = async (req, res) => {
    try {
        const so_dien_thoai = String(req.body.so_dien_thoai || "").trim();
        const mat_khau = String(req.body.mat_khau || "").trim();
        const ho_ten = String(req.body.ho_ten || "").trim();
        const vai_tro = String(req.body.vai_tro || "").trim();

        // --- Kiểm tra dữ liệu đầu vào ---
        if (!req.body.so_dien_thoai || !req.body.mat_khau || !req.body.ho_ten || !req.body.vai_tro) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng điền đầy đủ thông tin: số điện thoại, mật khẩu, họ tên, vai trò."
            });
        }

        // Kiểm tra định dạng số điện thoại Việt Nam
        const phoneRegex = /^(0[3|5|7|8|9])+([0-9]{8})$/;
        if (!phoneRegex.test(so_dien_thoai)) {
            return res.status(400).json({
                success: false,
                message: "Số điện thoại không hợp lệ. Vui lòng nhập số điện thoại Việt Nam."
            });
        }

        // Kiểm tra độ dài mật khẩu
        if (mat_khau.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Mật khẩu phải có ít nhất 6 ký tự."
            });
        }

        // Kiểm tra vai trò hợp lệ
        const validRoles = ["CHU_TRO", "NGUOI_THUE"];
        if (!validRoles.includes(vai_tro)) {
            return res.status(400).json({
                success: false,
                message: "Vai trò không hợp lệ. Chỉ chấp nhận: CHU_TRO hoặc NGUOI_THUE."
            });
        }

        // --- Kiểm tra số điện thoại đã tồn tại chưa ---
        const existingUser = await User.findByPhone(so_dien_thoai);
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Số điện thoại này đã được đăng ký. Vui lòng dùng số khác hoặc đăng nhập."
            });
        }

        // --- Hash mật khẩu ---
        const hashedPassword = await bcrypt.hash(mat_khau, SALT_ROUNDS);

        // --- Tạo tài khoản ---
        const result = await User.create({
            so_dien_thoai,
            mat_khau: hashedPassword,
            ho_ten,
            vai_tro
        });

        // --- Tạo JWT token ---
        const payload = {
            id: result.insertId,
            so_dien_thoai,
            vai_tro,
            ho_ten
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d"
        });

        return res.status(201).json({
success: true,
            message: "Đăng ký tài khoản thành công.",
            data: {
                token,
                user: {
                    id: result.insertId,
                    so_dien_thoai,
                    ho_ten,
                    vai_tro
                }
            }
        });
    } catch (error) {
        console.error("[register] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Đăng nhập
 * POST /api/auth/login
 * Body: { so_dien_thoai, mat_khau }
 */
const login = async (req, res) => {
    try {
        const so_dien_thoai = String(req.body.so_dien_thoai || "").trim();
        const mat_khau = String(req.body.mat_khau || "").trim();

        // --- Kiểm tra dữ liệu đầu vào ---
        if (!so_dien_thoai || !mat_khau) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập số điện thoại và mật khẩu."
            });
        }

        // --- Tìm người dùng ---
        const user = await User.findByPhone(so_dien_thoai);
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Số điện thoại hoặc mật khẩu không đúng."
            });
        }

        // --- So sánh mật khẩu ---
        const isPasswordValid = await bcrypt.compare(mat_khau, user.mat_khau);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Số điện thoại hoặc mật khẩu không đúng."
            });
        }

        // --- Tạo JWT token ---
        const payload = {
            id: user.id_nguoi_dung,
            so_dien_thoai: user.so_dien_thoai,
            vai_tro: user.vai_tro,
            ho_ten: user.ho_ten
        };

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "7d"
        });

        return res.status(200).json({
            success: true,
            message: "Đăng nhập thành công.",
            data: {
                token,
                user: {
                    id: user.id_nguoi_dung,
                    so_dien_thoai: user.so_dien_thoai,
                    ho_ten: user.ho_ten,
                    vai_tro: user.vai_tro
                }
            }
        });
    } catch (error) {
        console.error("[login] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Đăng xuất (phía client xóa token, server trả về xác nhận)
 * POST /api/auth/logout
 * Yêu cầu: Bearer Token
 */
const logout = async (req, res) => {
    try {
// JWT là stateless nên đăng xuất được xử lý phía client bằng cách xóa token
        // Server chỉ xác nhận yêu cầu hợp lệ
        return res.status(200).json({
            success: true,
            message: `Đăng xuất thành công. Chào tạm biệt, ${req.user.ho_ten}!`
        });
    } catch (error) {
        console.error("[logout] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy thông tin người dùng hiện tại
 * GET /api/auth/me
 * Yêu cầu: Bearer Token
 */
const getMe = async (req, res) => {
    try {
        const user = await User.findByPhone(req.user.so_dien_thoai);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy tài khoản."
            });
        }

        return res.status(200).json({
            success: true,
            data: {
                id: user.id_nguoi_dung,
                so_dien_thoai: user.so_dien_thoai,
                ho_ten: user.ho_ten,
                vai_tro: user.vai_tro
            }
        });
    } catch (error) {
        console.error("[getMe] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Cập nhật hồ sơ người dùng
 * PATCH /api/auth/profile
 */
const updateProfile = async (req, res) => {
    try {
        const { ho_ten } = req.body;
        if (!ho_ten || !ho_ten.trim()) {
            return res.status(400).json({ success: false, message: 'Vui lòng cung cấp họ tên.' });
        }
        await User.updateProfile(req.user.id, ho_ten.trim());
        return res.status(200).json({ success: true, message: 'Cập nhật hồ sơ thành công.' });
    } catch (error) {
        return res.status(500).json({ success: false, message: 'Lỗi hệ thống.', error: error.message });
    }
};

module.exports = { register, login, logout, getMe, updateProfile };