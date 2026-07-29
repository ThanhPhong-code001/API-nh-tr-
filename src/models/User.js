const db = require("../config/db");

// Tìm người dùng theo số điện thoại
const findByPhone = async (so_dien_thoai) => {
    const sql = `
        SELECT *
        FROM nguoi_dung
        WHERE so_dien_thoai = ?
    `;

    const [rows] = await db.execute(sql, [so_dien_thoai]);

    return rows[0];
};

// Lấy tất cả người dùng
const getAll = async () => {
    const sql = `
        SELECT *
        FROM nguoi_dung
    `;

    const [rows] = await db.execute(sql);

    return rows;
};

// Tìm người dùng theo ID
const findById = async (id) => {
    const sql = `
        SELECT *
        FROM nguoi_dung
        WHERE id_nguoi_dung = ?
    `;

    const [rows] = await db.execute(sql, [id]);

    return rows[0];
};

// Thêm tài khoản mới
const create = async (user) => {

    const sql = `
        INSERT INTO nguoi_dung
        (
            so_dien_thoai,
            mat_khau,
            vai_tro,
            ho_ten
        )
        VALUES (?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
        user.so_dien_thoai,
        user.mat_khau,
        user.vai_tro,
        user.ho_ten
    ]);

    return result;
};

// Cập nhật mật khẩu
const updatePassword = async (id_nguoi_dung, new_password) => {
    const sql = `UPDATE nguoi_dung SET mat_khau = ? WHERE id_nguoi_dung = ?`;
    const [result] = await db.execute(sql, [new_password, id_nguoi_dung]);
    return result;
};

// Cập nhật hồ sơ
const updateProfile = async (id_nguoi_dung, ho_ten) => {
    const sql = `UPDATE nguoi_dung SET ho_ten = ? WHERE id_nguoi_dung = ?`;
    const [result] = await db.execute(sql, [ho_ten, id_nguoi_dung]);
    return result;
};

module.exports = {
    findByPhone,
    findById,
    getAll,
    create,
    updatePassword,
    updateProfile
};