const express = require("express");
const router = express.Router();

const {
    getAllPriceConfigs,
    updatePriceConfig,
    createOrUpdatePriceConfig
} = require("../controllers/priceConfigController");

const { verifyToken } = require("../middleware/auth");
const { requireChuTro } = require("../middleware/role");

/**
 * @route   GET /api/price-config
 * @desc    Xem tất cả cấu hình giá (điện, nước, phòng)
 * @access  Private
 */
router.get("/", verifyToken, getAllPriceConfigs);

/**
 * @route   POST /api/price-config
 * @desc    Thêm hoặc ghi đè cấu hình giá
 * @access  Private - CHU_TRO
 */
router.post("/", verifyToken, requireChuTro, createOrUpdatePriceConfig);

/**
 * @route   PATCH /api/price-config/:ten_thong_so
 * @desc    Cập nhật giá trị của một cấu hình cụ thể (gia_dien, gia_nuoc, gia_phong)
 * @access  Private - CHU_TRO
 */
router.patch("/:ten_thong_so", verifyToken, requireChuTro, updatePriceConfig);

module.exports = router;
