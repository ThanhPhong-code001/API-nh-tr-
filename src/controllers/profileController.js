const Profile = require("../models/Profile");

/**
 * Lấy tất cả hồ sơ (Chủ trọ xem)
 * GET /api/profiles
 * Yêu cầu: Bearer Token + vai trò CHU_TRO
 */
const getAllProfiles = async (req, res) => {
    try {
        const profiles = await Profile.getAll();
        return res.status(200).json({
            success: true,
            count: profiles.length,
            data: profiles
        });
    } catch (error) {
        console.error("[getAllProfiles] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy chi tiết hồ sơ theo ID
 * GET /api/profiles/:id
 * Yêu cầu: Bearer Token
 */
const getProfileById = async (req, res) => {
    try {
        const { id } = req.params;
        const profile = await Profile.findById(id);

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy hồ sơ."
            });
        }

        if (req.user.vai_tro === "NGUOI_THUE" && profile.id_nguoi_dung !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem hồ sơ này."
            });
        }

        return res.status(200).json({
            success: true,
            data: profile
        });
    } catch (error) {
        console.error("[getProfileById] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy hồ sơ của người dùng hiện tại
 * GET /api/profiles/my
 * Yêu cầu: Bearer Token
 */
const getMyProfiles = async (req, res) => {
    try {
        const profiles = await Profile.findByUserId(req.user.id);
        return res.status(200).json({
            success: true,
            count: profiles.length,
            data: profiles
        });
    } catch (error) {
        console.error("[getMyProfiles] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Tạo hồ sơ thuê mới
 * POST /api/profiles
 * Yêu cầu: Bearer Token + CHU_TRO
 * Body: { so_dien_thoai, ho_ten, ngay_sinh, gioi_tinh, so_cccd, id_nguoi_dung, ... }
 */
const createProfile = async (req, res) => {
    try {
        const {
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
        } = req.body;

        // Kiểm tra dữ liệu bắt buộc
        if (!so_dien_thoai || !ho_ten || !ngay_sinh || !gioi_tinh || !so_cccd || !id_nguoi_dung) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng điền đầy đủ thông tin bắt buộc: so_dien_thoai, ho_ten, ngay_sinh, gioi_tinh, so_cccd, id_nguoi_dung."
            });
        }

        const result = await Profile.create({
            so_dien_thoai,
            ho_ten,
            ngay_sinh,
            gioi_tinh,
            so_cccd,
            noi_thuong_tru: noi_thuong_tru || null,
            noi_o_hien_tai: noi_o_hien_tai || null,
            nghe_nghiep: nghe_nghiep || null,
            anh_chan_dung: anh_chan_dung || null,
            anh_cccd_truoc: anh_cccd_truoc || null,
            anh_cccd_sau: anh_cccd_sau || null,
            ngay_bat_dau_hop_dong: ngay_bat_dau_hop_dong || null,
            ngay_ket_thuc_hop_dong: ngay_ket_thuc_hop_dong || null,
            tien_coc: tien_coc || null,
            id_nguoi_dung,
            trang_thai: trang_thai || 'DANG_O'
        });

        return res.status(201).json({
            success: true,
            message: "Tạo hồ sơ thành công.",
            data: { id_ho_so: result.insertId }
        });
    } catch (error) {
        console.error("[createProfile] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

module.exports = { getAllProfiles, getProfileById, getMyProfiles, createProfile };
