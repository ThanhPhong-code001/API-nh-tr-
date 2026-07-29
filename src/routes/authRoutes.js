const express = require("express");
const router = express.Router();

const { register, login, logout, getMe, updateProfile } = require("../controllers/authController");
const { verifyToken } = require("../middleware/auth");

/**
 * @route   POST /api/auth/register
 * @desc    Đăng ký tài khoản mới (Chủ trọ hoặc Người thuê)
 * @access  Public
 */
router.post("/register", register);

/**
 * @route   POST /api/auth/login
 * @desc    Đăng nhập - trả về JWT token
 * @access  Public
 */
router.post("/login", login);

/**
 * @route   POST /api/auth/logout
 * @desc    Đăng xuất (cần token hợp lệ)
 * @access  Private
 */
router.post("/logout", verifyToken, logout);

/**
 * @route   GET /api/auth/me
 * @desc    Lấy thông tin tài khoản hiện tại
 * @access  Private
 */
router.get("/me", verifyToken, getMe);

/**
 * @route   PATCH /api/auth/profile
 * @desc    Cập nhật hồ sơ người dùng
 * @access  Private
 */
router.patch("/profile", verifyToken, updateProfile);

module.exports = router;