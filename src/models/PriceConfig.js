const db = require("../config/db");

/**
 * Lấy tất cả cấu hình giá
 */
const getAll = async () => {
    const sql = `SELECT * FROM cau_hinh_gia ORDER BY ten_thong_so ASC`;
    const [rows] = await db.execute(sql);
    return rows;
};

/**
 * Lấy cấu hình giá theo tên thông số
 */
const findByKey = async (ten_thong_so) => {
    const sql = `SELECT * FROM cau_hinh_gia WHERE ten_thong_so = ?`;
    const [rows] = await db.execute(sql, [ten_thong_so]);
    return rows[0];
};

/**
 * Lấy tất cả giá thành map key-value
 */
const getAllAsMap = async () => {
    const rows = await getAll();
    const map = {};
    rows.forEach(r => {
        map[r.ten_thong_so] = parseFloat(r.gia_tri);
    });
    return map;
};

/**
 * Cập nhật giá trị cấu hình
 */
const update = async (ten_thong_so, gia_tri) => {
    const sql = `UPDATE cau_hinh_gia SET gia_tri = ? WHERE ten_thong_so = ?`;
    const [result] = await db.execute(sql, [gia_tri, ten_thong_so]);
    return result;
};

/**
 * Thêm cấu hình giá mới
 */
const create = async (ten_thong_so, gia_tri) => {
    const sql = `INSERT INTO cau_hinh_gia (ten_thong_so, gia_tri) VALUES (?, ?)
                 ON DUPLICATE KEY UPDATE gia_tri = VALUES(gia_tri)`;
    const [result] = await db.execute(sql, [ten_thong_so, gia_tri]);
    return result;
};

module.exports = {
    getAll,
    findByKey,
    getAllAsMap,
    update,
    create
};
