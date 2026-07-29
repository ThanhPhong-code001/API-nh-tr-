const express = require("express");
const router = express.Router();

const { getAllProfiles, getProfileById, getMyProfiles, createProfile } = require("../controllers/profileController");
const { verifyToken } = require("../middleware/auth");
const { requireChuTro } = require("../middleware/role");

/**
 * @route   GET /api/profiles
 * @desc    Chủ trọ xem toàn bộ danh sách hồ sơ
 * @access  Private - CHU_TRO
 */
router.get("/", verifyToken, requireChuTro, getAllProfiles);

/**
 * @route   GET /api/profiles/my
 * @desc    Người dùng xem hồ sơ của chính mình
 * @access  Private
 */
router.get("/my", verifyToken, getMyProfiles);

/**
 * @route   GET /api/profiles/:id
 * @desc    Xem chi tiết hồ sơ theo ID
 * @access  Private - CHU_TRO
 */
router.get("/:id", verifyToken, getProfileById);

/**
 * @route   POST /api/profiles
 * @desc    Tạo hồ sơ thuê mới
 * @access  Private - CHU_TRO
 */
router.post("/", verifyToken, requireChuTro, createProfile);

module.exports = router;
