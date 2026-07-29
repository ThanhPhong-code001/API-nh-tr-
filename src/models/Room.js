const db = require("../config/db");

/**
 * Lấy danh sách tất cả phòng (có hỗ trợ filter theo trạng_thái)
 */
const getAllRooms = async (status = null) => {
    let sql = `SELECT * FROM phong`;
    const params = [];

    if (status) {
        sql += ` WHERE trang_thai = ?`;
        params.push(status);
    }

    sql += ` ORDER BY id_phong ASC`;

    const [rows] = await db.execute(sql, params);
    return rows;
};

/**
 * Lấy thông tin phòng theo ID
 */
const findRoomById = async (id) => {
    const sql = `
        SELECT *
        FROM phong
        WHERE id_phong = ?
    `;

    const [rows] = await db.execute(sql, [id]);

    return rows[0];
};

/**
 * Lấy danh sách phòng còn trống
 */
const getAvailableRooms = async () => {
    const sql = `
        SELECT *
        FROM phong
        WHERE trang_thai = 'TRONG'
        ORDER BY gia_thue ASC
    `;

    const [rows] = await db.execute(sql);

    return rows;
};

/**
 * Tìm kiếm phòng
 * Theo số phòng hoặc loại phòng
 */
const searchRoom = async (keyword) => {
    const sql = `
        SELECT *
        FROM phong
        WHERE so_phong LIKE ?
           OR loai_phong LIKE ?
    `;

    const searchKey = `%${keyword}%`;

    const [rows] = await db.execute(sql, [
        searchKey,
        searchKey
    ]);

    return rows;
};

/**
 * Cập nhật trạng thái phòng
 */
const updateRoomStatus = async (id, status) => {
    const sql = `
        UPDATE phong
        SET trang_thai = ?
        WHERE id_phong = ?
    `;

    const [result] = await db.execute(sql, [
        status,
        id
    ]);

    return result;
};

/**
 * Tạo phòng mới
 */
const create = async (data) => {
    const sql = `
        INSERT INTO phong (so_phong, loai_phong, dien_tich, gia_thue, trang_thai, mo_ta)
        VALUES (?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.execute(sql, [
        data.so_phong,
        data.loai_phong,
        data.dien_tich || null,
        data.gia_thue,
        data.trang_thai || 'TRONG',
        data.mo_ta || null
    ]);
    return result;
};

/**
 * Cập nhật thông tin phòng
 */
const update = async (id, data) => {
    const fields = [];
    const params = [];

    if (data.so_phong !== undefined) { fields.push('so_phong = ?'); params.push(data.so_phong); }
    if (data.loai_phong !== undefined) { fields.push('loai_phong = ?'); params.push(data.loai_phong); }
    if (data.dien_tich !== undefined) { fields.push('dien_tich = ?'); params.push(data.dien_tich); }
    if (data.gia_thue !== undefined) { fields.push('gia_thue = ?'); params.push(data.gia_thue); }
    if (data.trang_thai !== undefined) { fields.push('trang_thai = ?'); params.push(data.trang_thai); }
    if (data.mo_ta !== undefined) { fields.push('mo_ta = ?'); params.push(data.mo_ta); }

    if (fields.length === 0) return null;

    params.push(id);
    const sql = `UPDATE phong SET ${fields.join(', ')} WHERE id_phong = ?`;
    const [result] = await db.execute(sql, params);
    return result;
};

/**
 * Xóa phòng (chỉ khi không có dữ liệu liên kết)
 */
const deleteRoom = async (id) => {
    const sql = `DELETE FROM phong WHERE id_phong = ?`;
    const [result] = await db.execute(sql, [id]);
    return result;
};

module.exports = {
    getAllRooms,
    findRoomById,
    getAvailableRooms,
    searchRoom,
    updateRoomStatus,
    create,
    update,
    deleteRoom
};