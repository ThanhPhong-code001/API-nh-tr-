const db = require("../config/db");

// Lấy toàn bộ hồ sơ
const getAll = async () => {

    const sql = `
        SELECT hs.*, nd.so_dien_thoai AS sdt_nguoi_dung, nd.vai_tro
        FROM ho_so hs
        LEFT JOIN nguoi_dung nd ON hs.id_nguoi_dung = nd.id_nguoi_dung
        ORDER BY hs.id_ho_so DESC
    `;

    const [rows] = await db.execute(sql);

    return rows;
};

// Lấy hồ sơ theo ID
const findById = async (id) => {

    const sql = `
        SELECT hs.*, nd.so_dien_thoai AS sdt_nguoi_dung, nd.vai_tro
        FROM ho_so hs
        LEFT JOIN nguoi_dung nd ON hs.id_nguoi_dung = nd.id_nguoi_dung
        WHERE hs.id_ho_so = ?
    `;

    const [rows] = await db.execute(sql, [id]);

    return rows[0];
};

// Lấy hồ sơ theo ID người dùng
const findByUserId = async (id_nguoi_dung) => {
    const sql = `
        SELECT *
        FROM ho_so
        WHERE id_nguoi_dung = ?
        ORDER BY id_ho_so DESC
    `;

    const [rows] = await db.execute(sql, [id_nguoi_dung]);

    return rows;
};

// Tạo hồ sơ thuê mới
const create = async (profile) => {

    const sql = `
        INSERT INTO ho_so
        (
            so_dien_thoai,
            ho_ten,
            ngay_sinh,
            gioi_tinh,
            so_cccd,
            noi_thuong_tru,
            noi_o_hien_tai,
            nghe_nghiep,
            anh_chan_dung,
            anh_cccd_truoc,
            anh_cccd_sau,
            ngay_bat_dau_hop_dong,
            ngay_ket_thuc_hop_dong,
            tien_coc,
            id_nguoi_dung,
            trang_thai
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await db.execute(sql, [
        profile.so_dien_thoai,
        profile.ho_ten,
        profile.ngay_sinh,
        profile.gioi_tinh,
        profile.so_cccd,
        profile.noi_thuong_tru,
        profile.noi_o_hien_tai,
        profile.nghe_nghiep,
        profile.anh_chan_dung,
        profile.anh_cccd_truoc,
        profile.anh_cccd_sau,
        profile.ngay_bat_dau_hop_dong,
        profile.ngay_ket_thuc_hop_dong,
        profile.tien_coc,
        profile.id_nguoi_dung,
        profile.trang_thai || 'DANG_O'
    ]);

    return result;
};

// Cập nhật trạng thái hồ sơ
const updateStatus = async (id, trang_thai) => {
    const sql = `UPDATE ho_so SET trang_thai = ? WHERE id_ho_so = ?`;
    const [result] = await db.execute(sql, [trang_thai, id]);
    return result;
};

module.exports = {
    getAll,
    findById,
    findByUserId,
    create,
    updateStatus
};