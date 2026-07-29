const PriceConfig = require("../models/PriceConfig");

/**
 * Lấy toàn bộ cấu hình giá
 * GET /api/price-config
 * Yêu cầu: Bearer Token
 */
const getAllPriceConfigs = async (req, res) => {
    try {
        const configs = await PriceConfig.getAll();
        return res.status(200).json({
            success: true,
            count: configs.length,
            data: configs
        });
    } catch (error) {
        console.error("[getAllPriceConfigs] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Cập nhật giá trị cấu hình theo tên thông số
 * PATCH /api/price-config/:ten_thong_so
 * Yêu cầu: Bearer Token + CHU_TRO
 * Body: { gia_tri }
 */
const updatePriceConfig = async (req, res) => {
    try {
        const { ten_thong_so } = req.params;
        const { gia_tri } = req.body;

        if (gia_tri === undefined || gia_tri === null || isNaN(Number(gia_tri))) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp gia_tri hợp lệ (số)."
            });
        }

        if (Number(gia_tri) < 0) {
            return res.status(400).json({
                success: false,
                message: "Giá trị không được âm."
            });
        }

        const existing = await PriceConfig.findByKey(ten_thong_so);
        if (!existing) {
            return res.status(404).json({
                success: false,
                message: `Không tìm thấy cấu hình: ${ten_thong_so}`
            });
        }

        await PriceConfig.update(ten_thong_so, Number(gia_tri));

        return res.status(200).json({
            success: true,
            message: `Đã cập nhật ${ten_thong_so} thành ${Number(gia_tri)}.`,
            data: {
                ten_thong_so,
                gia_tri: Number(gia_tri)
            }
        });
    } catch (error) {
        console.error("[updatePriceConfig] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Thêm hoặc ghi đè cấu hình giá
 * POST /api/price-config
 * Yêu cầu: Bearer Token + CHU_TRO
 * Body: { ten_thong_so, gia_tri }
 */
const createOrUpdatePriceConfig = async (req, res) => {
    try {
        const { ten_thong_so, gia_tri } = req.body;

        if (!ten_thong_so || !ten_thong_so.trim()) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp ten_thong_so."
            });
        }

        if (gia_tri === undefined || gia_tri === null || isNaN(Number(gia_tri))) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp gia_tri hợp lệ (số)."
            });
        }

        if (Number(gia_tri) < 0) {
            return res.status(400).json({
                success: false,
                message: "Giá trị không được âm."
            });
        }

        await PriceConfig.create(ten_thong_so.trim(), Number(gia_tri));

        return res.status(200).json({
            success: true,
            message: `Đã lưu cấu hình ${ten_thong_so}.`,
            data: {
                ten_thong_so: ten_thong_so.trim(),
                gia_tri: Number(gia_tri)
            }
        });
    } catch (error) {
        console.error("[createOrUpdatePriceConfig] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

module.exports = {
    getAllPriceConfigs,
    updatePriceConfig,
    createOrUpdatePriceConfig
};
