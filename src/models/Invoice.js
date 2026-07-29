const db = require("../config/db");

/**
 * Tạo hóa đơn mới
 */
const create = async (invoice) => {
    const sql = `
        INSERT INTO hoa_don
        (
            id_phong,
            thang_nam,
            chi_so_dien_cu,
            chi_so_dien_moi,
            chi_so_nuoc_cu,
            chi_so_nuoc_moi,
            tong_tien,
            han_thanh_toan,
            trang_thai
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'DA_TAO')
    `;

    const [result] = await db.execute(sql, [
        invoice.id_phong,
        invoice.thang_nam,
        invoice.chi_so_dien_cu,
        invoice.chi_so_dien_moi,
        invoice.chi_so_nuoc_cu,
        invoice.chi_so_nuoc_moi,
        invoice.tong_tien,
        invoice.han_thanh_toan
    ]);

    return result;
};

/**
 * Lấy tất cả hóa đơn (Chủ trọ)
 */
const getAll = async () => {
    const sql = `
        SELECT hd.*, p.so_phong, p.loai_phong
        FROM hoa_don hd
        LEFT JOIN phong p ON hd.id_phong = p.id_phong
        ORDER BY hd.thang_nam DESC, hd.id_phong ASC
    `;
    const [rows] = await db.execute(sql);
    return rows;
};

/**
 * Lấy hóa đơn theo ID
 */
const findById = async (id) => {
    const sql = `
        SELECT hd.*, p.so_phong, p.loai_phong, p.gia_thue
        FROM hoa_don hd
        LEFT JOIN phong p ON hd.id_phong = p.id_phong
        WHERE hd.id_hoa_don = ?
    `;
    const [rows] = await db.execute(sql, [id]);
    return rows[0];
};

/**
 * Lấy hóa đơn theo ID phòng
 */
const getByRoomId = async (id_phong) => {
    const sql = `
        SELECT hd.*, p.so_phong, p.loai_phong
        FROM hoa_don hd
        LEFT JOIN phong p ON hd.id_phong = p.id_phong
        WHERE hd.id_phong = ?
        ORDER BY hd.thang_nam DESC
    `;
    const [rows] = await db.execute(sql, [id_phong]);
    return rows;
};

/**
 * Lấy hóa đơn theo ID người dùng (qua ho_so)
 */
const getByUserId = async (id_nguoi_dung) => {
    const sql = `
        SELECT DISTINCT hd.*, p.so_phong, p.loai_phong
        FROM hoa_don hd
        LEFT JOIN phong p ON hd.id_phong = p.id_phong
        LEFT JOIN ho_so hs ON hs.so_dien_thoai = (
            SELECT nd.so_dien_thoai FROM nguoi_dung nd WHERE nd.id_nguoi_dung = ?
        )
        WHERE hd.id_phong IN (
            SELECT DISTINCT yc.id_phong
            FROM yeu_cau_thue_phong yc
            WHERE yc.id_nguoi_thue = ? AND yc.trang_thai = 'CHAP_NHAN'
        )
        ORDER BY hd.thang_nam DESC
    `;
    const [rows] = await db.execute(sql, [id_nguoi_dung, id_nguoi_dung]);
    return rows;
};

/**
 * Lấy hóa đơn theo tháng/năm và ID phòng
 */
const findByMonthAndRoom = async (thang_nam, id_phong) => {
    const sql = `
        SELECT * FROM hoa_don
        WHERE thang_nam = ? AND id_phong = ?
    `;
    const [rows] = await db.execute(sql, [thang_nam, id_phong]);
    return rows[0];
};

/**
 * Cập nhật trạng thái hóa đơn và ảnh biên lai
 */
const updatePaymentStatus = async (id, trang_thai, anh_bien_lai = null) => {
    const sql = `
        UPDATE hoa_don
        SET trang_thai = ?, anh_bien_lai = ?
        WHERE id_hoa_don = ?
    `;
    const [result] = await db.execute(sql, [trang_thai, anh_bien_lai, id]);
    return result;
};

/**
 * Cập nhật QR code URL
 */
const updateQrCode = async (id, qr_code_url) => {
    const sql = `UPDATE hoa_don SET qr_code_url = ? WHERE id_hoa_don = ?`;
    const [result] = await db.execute(sql, [qr_code_url, id]);
    return result;
};

/**
 * Tìm kiếm hóa đơn nâng cao
 */
const searchAdvanced = async (filters) => {
    let conditions = [];
    let params = [];

    if (filters.id_phong) {
        conditions.push("hd.id_phong = ?");
        params.push(filters.id_phong);
    }
    if (filters.trang_thai) {
        conditions.push("hd.trang_thai = ?");
        params.push(filters.trang_thai);
    }
    if (filters.thang_nam) {
        conditions.push("DATE_FORMAT(hd.thang_nam, '%Y-%m') = ?");
        params.push(filters.thang_nam); // format: YYYY-MM
    }
    if (filters.tu_ngay) {
        conditions.push("hd.thang_nam >= ?");
        params.push(filters.tu_ngay);
    }
    if (filters.den_ngay) {
        conditions.push("hd.thang_nam <= ?");
        params.push(filters.den_ngay);
    }
    if (filters.so_phong) {
        conditions.push("p.so_phong LIKE ?");
        params.push(`%${filters.so_phong}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

    const sql = `
        SELECT hd.*, p.so_phong, p.loai_phong, p.gia_thue
        FROM hoa_don hd
        LEFT JOIN phong p ON hd.id_phong = p.id_phong
        ${whereClause}
        ORDER BY hd.thang_nam DESC, hd.id_phong ASC
    `;

    const [rows] = await db.execute(sql, params);
    return rows;
};

module.exports = {
    create,
    getAll,
    findById,
    getByRoomId,
    getByUserId,
    findByMonthAndRoom,
    updatePaymentStatus,
    updateQrCode,
    searchAdvanced
};
