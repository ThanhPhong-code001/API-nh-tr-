const Request = require("../models/Request");
const Room = require("../models/Room");
const User = require("../models/User");
const bcrypt = require("bcrypt");

/**
 * Người thuê đăng ký thuê phòng
 * POST /api/requests
 * Yêu cầu: Bearer Token + vai trò NGUOI_THUE
 * Body: { id_phong, ho_ten, so_dien_thoai, so_cccd, nghe_nghiep, so_nguoi_o, ghi_chu }
 */
const createRequest = async (req, res) => {
    try {
        const {
            id_phong,
            ho_ten,
            so_dien_thoai,
            so_cccd,
            nghe_nghiep,
            so_nguoi_o,
            ghi_chu
        } = req.body;

        // --- Kiểm tra dữ liệu bắt buộc ---
        if (!id_phong || !ho_ten || !so_dien_thoai || !so_cccd || !nghe_nghiep || !so_nguoi_o) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng điền đầy đủ thông tin bắt buộc: id_phong, ho_ten, so_dien_thoai, so_cccd, nghe_nghiep, so_nguoi_o."
            });
        }

        // Kiểm tra số người ở hợp lệ
        if (isNaN(so_nguoi_o) || parseInt(so_nguoi_o) < 1) {
            return res.status(400).json({
                success: false,
                message: "Số người ở phải là số nguyên dương."
            });
        }

        // Kiểm tra định dạng CCCD (9 hoặc 12 số)
        const cccdRegex = /^(\d{9}|\d{12})$/;
        if (!cccdRegex.test(so_cccd)) {
            return res.status(400).json({
                success: false,
                message: "Số CCCD không hợp lệ. Phải có 9 hoặc 12 chữ số."
            });
        }

        // --- Kiểm tra phòng tồn tại và còn trống ---
        const room = await Room.findRoomById(id_phong);
        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy phòng với ID đã cung cấp."
            });
        }
        if (room.trang_thai !== "TRONG") {
            return res.status(400).json({
                success: false,
                message: `Phòng ${room.so_phong} hiện không còn trống (trạng thái: ${room.trang_thai}).`
            });
        }

        // --- Kiểm tra người dùng đã gửi yêu cầu chờ duyệt cho phòng này chưa ---
        const existingRequest = await Request.findPendingByUserAndRoom(req.user.id, id_phong);
        if (existingRequest) {
            return res.status(409).json({
                success: false,
                message: "Bạn đã có yêu cầu đang chờ duyệt cho phòng này. Vui lòng chờ Chủ trọ xem xét."
            });
        }

        // --- Tạo yêu cầu ---
        const result = await Request.create({
            id_nguoi_thue: req.user.id,
            id_phong: parseInt(id_phong),
            ho_ten,
            so_dien_thoai,
            so_cccd,
            nghe_nghiep,
            so_nguoi_o: parseInt(so_nguoi_o),
            ghi_chu
        });

        return res.status(201).json({
            success: true,
            message: "Gửi yêu cầu đăng ký thuê phòng thành công. Vui lòng chờ Chủ trọ xem xét.",
            data: {
                id_yeucau: result.insertId,
                id_phong,
                so_phong: room.so_phong,
                trang_thai: "CHO_DUYET"
            }
        });
    } catch (error) {
        console.error("[createRequest] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy danh sách tất cả yêu cầu (Chủ trọ xem)
 * GET /api/requests
 * Yêu cầu: Bearer Token + vai trò CHU_TRO
 */
const getAllRequests = async (req, res) => {
    try {
        const requests = await Request.getAll();
        return res.status(200).json({
            success: true,
            count: requests.length,
            data: requests
        });
    } catch (error) {
        console.error("[getAllRequests] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy lịch sử yêu cầu của người dùng hiện tại
 * GET /api/requests/my
 * Yêu cầu: Bearer Token + vai trò NGUOI_THUE
 */
const getMyRequests = async (req, res) => {
    try {
        const requests = await Request.getByUserId(req.user.id);
        return res.status(200).json({
            success: true,
            count: requests.length,
            data: requests
        });
    } catch (error) {
        console.error("[getMyRequests] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Chủ trọ duyệt hoặc từ chối yêu cầu thuê phòng
 * PATCH /api/requests/:id/status
 * Yêu cầu: Bearer Token + vai trò CHU_TRO
 * Body: { trang_thai: "CHAP_NHAN" | "TU_CHOI", ly_do_tu_choi? }
 */
const updateRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { trang_thai, ly_do_tu_choi } = req.body;

        // Kiểm tra trạng thái hợp lệ
        const validStatuses = ["CHAP_NHAN", "TU_CHOI"];
        if (!trang_thai || !validStatuses.includes(trang_thai)) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái không hợp lệ. Chỉ chấp nhận: CHAP_NHAN hoặc TU_CHOI."
            });
        }

        // Nếu từ chối phải có lý do
        if (trang_thai === "TU_CHOI" && !ly_do_tu_choi) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp lý do từ chối (ly_do_tu_choi)."
            });
        }

        // Tìm yêu cầu
        const request = await Request.findById(id);
        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy yêu cầu thuê phòng."
            });
        }

        // Kiểm tra yêu cầu đang ở trạng thái chờ duyệt
        if (request.trang_thai !== "CHO_DUYET") {
            return res.status(400).json({
                success: false,
                message: `Yêu cầu này đã được xử lý với trạng thái: ${request.trang_thai}. Không thể thay đổi.`
            });
        }

        // Cập nhật trạng thái yêu cầu
        await Request.updateStatus(id, trang_thai, ly_do_tu_choi || null);

        // Nếu chấp nhận → cập nhật trạng thái phòng thành DANG_THUE
        if (trang_thai === "CHAP_NHAN") {
            await Room.updateRoomStatus(request.id_phong, "DANG_THUE");

            // Cập nhật mật khẩu thành [so_phong]-[so_dien_thoai]
            const room = await Room.findRoomById(request.id_phong);
            const user = await User.findByPhone(request.so_dien_thoai);
            if (room && user) {
                const newPasswordRaw = `${room.so_phong}-${request.so_dien_thoai}`;
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash(newPasswordRaw, salt);
                await User.updatePassword(user.id_nguoi_dung, hashedPassword);
            }
        }

        const message = trang_thai === "CHAP_NHAN"
            ? `Đã duyệt. Mật khẩu cho khách thuê là: ${request.so_phong || '?'}-${request.so_dien_thoai}`
            : `Đã từ chối yêu cầu thuê phòng ${request.so_phong}.`;

        return res.status(200).json({
            success: true,
            message,
            data: {
                id_yeucau: parseInt(id),
                trang_thai,
                ly_do_tu_choi: ly_do_tu_choi || null
            }
        });
    } catch (error) {
        console.error("[updateRequestStatus] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy chi tiết một yêu cầu theo ID
 * GET /api/requests/:id
 * Yêu cầu: Bearer Token (Chủ trọ xem mọi yêu cầu, Người thuê xem của mình)
 */
const getRequestById = async (req, res) => {
    try {
        const { id } = req.params;
        const request = await Request.findById(id);

        if (!request) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy yêu cầu thuê phòng."
            });
        }

        // Người thuê chỉ xem được yêu cầu của mình
        if (req.user.vai_tro === "NGUOI_THUE" && request.id_nguoi_thue !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem yêu cầu này."
            });
        }

        return res.status(200).json({
            success: true,
            data: request
        });
    } catch (error) {
        console.error("[getRequestById] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Tra cứu trạng thái yêu cầu thuê phòng theo số điện thoại (Public)
 * GET /api/requests/lookup?phone=0901234567
 */
const lookupRequest = async (req, res) => {
    try {
        const { phone } = req.query;
        if (!phone) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp số điện thoại để tra cứu."
            });
        }

        const requests = await Request.getByPhone(phone);

        return res.status(200).json({
            success: true,
            data: requests
        });
    } catch (error) {
        console.error("[lookupRequest] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

module.exports = {
    createRequest,
    getAllRequests,
    getMyRequests,
    updateRequestStatus,
    getRequestById,
    lookupRequest
};