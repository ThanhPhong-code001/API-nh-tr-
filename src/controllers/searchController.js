const db = require("../config/db");
const Room = require("../models/Room");
const Request = require("../models/Request");

/**
 * Tìm kiếm nâng cao phòng trọ
 * GET /api/search/rooms
 * Query params: q, trang_thai, loai_phong, gia_min, gia_max, dien_tich_min, dien_tich_max
 */
const searchRoomsAdvanced = async (req, res) => {
    try {
        const { q, trang_thai, loai_phong, gia_min, gia_max, dien_tich_min, dien_tich_max } = req.query;

        let conditions = [];
        let params = [];

        if (q) {
            conditions.push("(p.so_phong LIKE ? OR p.loai_phong LIKE ? OR p.mo_ta LIKE ?)");
            const kw = `%${q}%`;
            params.push(kw, kw, kw);
        }
        if (trang_thai) {
            const validStatuses = ["TRONG", "DANG_THUE", "BAO_TRI"];
            if (!validStatuses.includes(trang_thai)) {
                return res.status(400).json({
                    success: false,
                    message: "trang_thai không hợp lệ. Chỉ chấp nhận: TRONG, DANG_THUE, BAO_TRI."
                });
            }
            conditions.push("p.trang_thai = ?");
            params.push(trang_thai);
        }
        if (loai_phong) {
            conditions.push("p.loai_phong LIKE ?");
            params.push(`%${loai_phong}%`);
        }
        if (gia_min) {
            conditions.push("p.gia_thue >= ?");
            params.push(Number(gia_min));
        }
        if (gia_max) {
            conditions.push("p.gia_thue <= ?");
            params.push(Number(gia_max));
        }
        if (dien_tich_min) {
            conditions.push("p.dien_tich >= ?");
            params.push(Number(dien_tich_min));
        }
        if (dien_tich_max) {
            conditions.push("p.dien_tich <= ?");
            params.push(Number(dien_tich_max));
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        const sql = `
            SELECT *
            FROM phong p
            ${whereClause}
            ORDER BY p.gia_thue ASC, p.so_phong ASC
        `;

        const [rows] = await db.execute(sql, params);

        return res.status(200).json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error("[searchRoomsAdvanced] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Tìm kiếm nâng cao người thuê (qua bảng ho_so và yeu_cau_thue_phong)
 * GET /api/search/tenants
 * Query params: q (tên/SĐT/CCCD), trang_thai_ho_so, id_phong, nghe_nghiep
 * Yêu cầu: Bearer Token + CHU_TRO
 */
const searchTenantsAdvanced = async (req, res) => {
    try {
        const { q, trang_thai_ho_so, id_phong, nghe_nghiep } = req.query;

        let conditions = [];
        let params = [];

        if (q) {
            conditions.push("(hs.ho_ten LIKE ? OR hs.so_dien_thoai LIKE ? OR hs.so_cccd LIKE ?)");
            const kw = `%${q}%`;
            params.push(kw, kw, kw);
        }
        if (trang_thai_ho_so) {
            const validStatuses = ["DANG_O", "DA_ROI_DI"];
            if (!validStatuses.includes(trang_thai_ho_so)) {
                return res.status(400).json({
                    success: false,
                    message: "trang_thai_ho_so không hợp lệ. Chỉ chấp nhận: DANG_O, DA_ROI_DI."
                });
            }
            conditions.push("hs.trang_thai = ?");
            params.push(trang_thai_ho_so);
        }
        if (nghe_nghiep) {
            conditions.push("hs.nghe_nghiep LIKE ?");
            params.push(`%${nghe_nghiep}%`);
        }

        const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

        let sql = `
            SELECT
                hs.*,
                nd.vai_tro,
                nd.so_dien_thoai AS sdt_tai_khoan
            FROM ho_so hs
            LEFT JOIN nguoi_dung nd ON hs.id_nguoi_dung = nd.id_nguoi_dung
            ${whereClause}
            ORDER BY hs.ngay_tao DESC
        `;

        const [rows] = await db.execute(sql, params);

        return res.status(200).json({
            success: true,
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error("[searchTenantsAdvanced] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Tìm kiếm tổng hợp (phòng + người thuê) theo từ khóa
 * GET /api/search?q=keyword
 * Yêu cầu: Bearer Token + CHU_TRO
 */
const globalSearch = async (req, res) => {
    try {
        const { q } = req.query;

        if (!q || !q.trim()) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp từ khóa tìm kiếm (q)."
            });
        }

        const keyword = `%${q.trim()}%`;

        // Tìm phòng
        const [rooms] = await db.execute(
            `SELECT *, 'phong' AS loai_ket_qua FROM phong
             WHERE so_phong LIKE ? OR loai_phong LIKE ? OR mo_ta LIKE ?
             ORDER BY so_phong ASC LIMIT 10`,
            [keyword, keyword, keyword]
        );

        // Tìm hồ sơ người thuê
        const [tenants] = await db.execute(
            `SELECT hs.*, nd.vai_tro, 'ho_so' AS loai_ket_qua
             FROM ho_so hs
             LEFT JOIN nguoi_dung nd ON hs.id_nguoi_dung = nd.id_nguoi_dung
             WHERE hs.ho_ten LIKE ? OR hs.so_dien_thoai LIKE ? OR hs.so_cccd LIKE ?
             ORDER BY hs.ngay_tao DESC LIMIT 10`,
            [keyword, keyword, keyword]
        );

        // Tìm yêu cầu thuê phòng
        const [requests] = await db.execute(
            `SELECT yc.*, p.so_phong, p.loai_phong, 'yeu_cau' AS loai_ket_qua
             FROM yeu_cau_thue_phong yc
             LEFT JOIN phong p ON yc.id_phong = p.id_phong
             WHERE yc.ho_ten LIKE ? OR yc.so_dien_thoai LIKE ? OR yc.so_cccd LIKE ?
             ORDER BY yc.ngay_tao DESC LIMIT 10`,
            [keyword, keyword, keyword]
        );

        return res.status(200).json({
            success: true,
            tu_khoa: q.trim(),
            data: {
                phong: {
                    count: rooms.length,
                    results: rooms
                },
                nguoi_thue: {
                    count: tenants.length,
                    results: tenants
                },
                yeu_cau_thue_phong: {
                    count: requests.length,
                    results: requests
                }
            }
        });
    } catch (error) {
        console.error("[globalSearch] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

module.exports = {
    searchRoomsAdvanced,
    searchTenantsAdvanced,
    globalSearch
};
