const express = require("express");
const router = express.Router();

const {
    searchRoomsAdvanced,
    searchTenantsAdvanced,
    globalSearch
} = require("../controllers/searchController");

const { verifyToken } = require("../middleware/auth");
const { requireChuTro } = require("../middleware/role");

/**
 * @route   GET /api/search
 * @desc    Tìm kiếm tổng hợp (phòng + người thuê + yêu cầu) theo từ khóa
 * @access  Private - CHU_TRO
 * @query   q=keyword
 */
router.get("/", verifyToken, requireChuTro, globalSearch);

/**
 * @route   GET /api/search/rooms
 * @desc    Tìm kiếm phòng nâng cao theo nhiều tiêu chí
 * @access  Private
 * @query   q, trang_thai, loai_phong, gia_min, gia_max, dien_tich_min, dien_tich_max
 */
router.get("/rooms", verifyToken, searchRoomsAdvanced);

/**
 * @route   GET /api/search/tenants
 * @desc    Tìm kiếm người thuê nâng cao (Chủ trọ)
 * @access  Private - CHU_TRO
 * @query   q (tên/SĐT/CCCD), trang_thai_ho_so, nghe_nghiep
 */
router.get("/tenants", verifyToken, requireChuTro, searchTenantsAdvanced);

module.exports = router;
