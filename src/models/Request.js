const db = require("../config/db");

/**
 * Tạo yêu cầu đăng ký thuê phòng mới
 */
const create = async (request) => {
    const sql = `
        INSERT INTO yeu_cau_thue_phong
        (
            id_nguoi_thue,
            id_phong,
            ho_ten,
            so_dien_thoai,
            so_cccd,
            nghe_nghiep,
            so_nguoi_o,
            ghi_chu,
            trang_thai
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'CHO_DUYET')
    `;

    const [result] = await db.execute(sql, [
        request.id_nguoi_thue,
        request.id_phong,
        request.ho_ten,
        request.so_dien_thoai,
        request.so_cccd,
        request.nghe_nghiep,
        request.so_nguoi_o,
        request.ghi_chu || null
    ]);

    return result;
};

/**
 * Lấy toàn bộ danh sách yêu cầu (dành cho Chủ trọ)
 */
const getAll = async () => {
    const sql = `
        SELECT
            yc.*,
            p.so_phong,
            p.loai_phong,
            p.gia_thue,
            nd.ho_ten AS ten_nguoi_tao
        FROM yeu_cau_thue_phong yc
        LEFT JOIN phong p ON yc.id_phong = p.id_phong
        LEFT JOIN nguoi_dung nd ON yc.id_nguoi_thue = nd.id_nguoi_dung
        ORDER BY yc.ngay_tao DESC
    `;

    const [rows] = await db.execute(sql);
    return rows;
};

/**
 * Lấy danh sách yêu cầu theo ID người thuê (dành cho Người thuê xem lịch sử)
 */
const getByUserId = async (userId) => {
    const sql = `
        SELECT
            yc.*,
            p.so_phong,
            p.loai_phong,
            p.gia_thue
        FROM yeu_cau_thue_phong yc
        LEFT JOIN phong p ON yc.id_phong = p.id_phong
        WHERE yc.id_nguoi_thue = ?
        ORDER BY yc.ngay_tao DESC
    `;

    const [rows] = await db.execute(sql, [userId]);
    return rows;
};

/**
 * Lấy thông tin yêu cầu theo ID
 */
const findById = async (id) => {
    const sql = `
        SELECT
            yc.*,
            p.so_phong,
            p.loai_phong,
            p.gia_thue,
            p.trang_thai AS trang_thai_phong,
            nd.ho_ten AS ten_nguoi_tao
        FROM yeu_cau_thue_phong yc
        LEFT JOIN phong p ON yc.id_phong = p.id_phong
        LEFT JOIN nguoi_dung nd ON yc.id_nguoi_thue = nd.id_nguoi_dung
        WHERE yc.id_yeucau = ?
    `;

    const [rows] = await db.execute(sql, [id]);
    return rows[0];
};

/**
 * Cập nhật trạng thái yêu cầu (CHAP_NHAN hoặc TU_CHOI)
 */
const updateStatus = async (id, trang_thai, ly_do_tu_choi = null) => {
    const sql = `
        UPDATE yeu_cau_thue_phong
        SET trang_thai = ?,
            ly_do_tu_choi = ?,
            ngay_cap_nhat = NOW()
        WHERE id_yeucau = ?
    `;

    const [result] = await db.execute(sql, [trang_thai, ly_do_tu_choi, id]);
    return result;
};

/**
 * Kiểm tra người dùng đã có yêu cầu đang chờ cho phòng này chưa
 */
const findPendingByUserAndRoom = async (userId, roomId) => {
    const sql = `
        SELECT *
        FROM yeu_cau_thue_phong
        WHERE id_nguoi_thue = ?
          AND id_phong = ?
          AND trang_thai = 'CHO_DUYET'
    `;

    const [rows] = await db.execute(sql, [userId, roomId]);
    return rows[0];
};

/**
 * Lấy danh sách yêu cầu theo số điện thoại (dành cho tính năng tra cứu công khai)
 */
const getByPhone = async (phone) => {
    const sql = `
        SELECT
            yc.*,
            p.so_phong,
            p.loai_phong,
            p.gia_thue
        FROM yeu_cau_thue_phong yc
        LEFT JOIN phong p ON yc.id_phong = p.id_phong
        WHERE yc.so_dien_thoai = ?
        ORDER BY yc.ngay_tao DESC
    `;

    const [rows] = await db.execute(sql, [phone]);
    return rows;
};

/**
 * Tìm kiếm nâng cao yêu cầu thuê phòng
 */
const searchAdvanced = async (filters) => {
    let conditions = [];
    let params = [];

    if (filters.trang_thai) {
        conditions.push("yc.trang_thai = ?");
        params.push(filters.trang_thai);
    }
    if (filters.id_phong) {
        conditions.push("yc.id_phong = ?");
        params.push(filters.id_phong);
    }
    if (filters.so_dien_thoai) {
        conditions.push("yc.so_dien_thoai LIKE ?");
        params.push(`%${filters.so_dien_thoai}%`);
    }
    if (filters.ho_ten) {
        conditions.push("yc.ho_ten LIKE ?");
        params.push(`%${filters.ho_ten}%`);
    }
    if (filters.tu_ngay) {
        conditions.push("yc.ngay_tao >= ?");
        params.push(filters.tu_ngay);
    }
    if (filters.den_ngay) {
        conditions.push("yc.ngay_tao <= ?");
        params.push(filters.den_ngay);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql = `
        SELECT
            yc.*,
            p.so_phong,
            p.loai_phong,
            p.gia_thue,
            nd.ho_ten AS ten_nguoi_tao
        FROM yeu_cau_thue_phong yc
        LEFT JOIN phong p ON yc.id_phong = p.id_phong
        LEFT JOIN nguoi_dung nd ON yc.id_nguoi_thue = nd.id_nguoi_dung
        ${whereClause}
        ORDER BY yc.ngay_tao DESC
    `;

    const [rows] = await db.execute(sql, params);
    return rows;
};

module.exports = {
    create,
    getAll,
    getByUserId,
    getByPhone,
    findById,
    updateStatus,
    findPendingByUserAndRoom,
    searchAdvanced
};