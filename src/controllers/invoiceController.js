const Invoice = require("../models/Invoice");
const PriceConfig = require("../models/PriceConfig");
const Room = require("../models/Room");

/**
 * Tính toán tự động và tạo hóa đơn theo tháng
 * POST /api/invoices/auto-generate
 * Yêu cầu: Bearer Token + CHU_TRO
 * Body: {
 *   id_phong, thang_nam (YYYY-MM-DD),
 *   chi_so_dien_cu, chi_so_dien_moi,
 *   chi_so_nuoc_cu, chi_so_nuoc_moi,
 *   han_thanh_toan
 * }
 */
const autoGenerateInvoice = async (req, res) => {
    try {
        const {
            id_phong,
            thang_nam,
            chi_so_dien_cu,
            chi_so_dien_moi,
            chi_so_nuoc_cu,
            chi_so_nuoc_moi,
            han_thanh_toan
        } = req.body;

        // --- Kiểm tra dữ liệu bắt buộc ---
        if (!id_phong || !thang_nam || chi_so_dien_cu === undefined ||
            chi_so_dien_moi === undefined || chi_so_nuoc_cu === undefined ||
            chi_so_nuoc_moi === undefined || !han_thanh_toan) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp đầy đủ: id_phong, thang_nam, chi_so_dien_cu, chi_so_dien_moi, chi_so_nuoc_cu, chi_so_nuoc_moi, han_thanh_toan."
            });
        }

        // --- Kiểm tra chỉ số hợp lệ ---
        const dienCu = parseInt(chi_so_dien_cu);
        const dienMoi = parseInt(chi_so_dien_moi);
        const nuocCu = parseInt(chi_so_nuoc_cu);
        const nuocMoi = parseInt(chi_so_nuoc_moi);

        if (dienMoi < dienCu) {
            return res.status(400).json({
                success: false,
                message: "Chỉ số điện mới không được nhỏ hơn chỉ số điện cũ."
            });
        }
        if (nuocMoi < nuocCu) {
            return res.status(400).json({
                success: false,
                message: "Chỉ số nước mới không được nhỏ hơn chỉ số nước cũ."
            });
        }

        // --- Kiểm tra phòng tồn tại ---
        const room = await Room.findRoomById(id_phong);
        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy phòng."
            });
        }

        // --- Kiểm tra hóa đơn tháng này đã tồn tại chưa ---
        const existing = await Invoice.findByMonthAndRoom(thang_nam, id_phong);
        if (existing) {
            return res.status(409).json({
                success: false,
                message: `Hóa đơn tháng ${thang_nam} cho phòng ${room.so_phong} đã tồn tại (ID: ${existing.id_hoa_don}).`
            });
        }

        // --- Lấy cấu hình giá ---
        const priceMap = await PriceConfig.getAllAsMap();
        const gia_dien = priceMap['gia_dien'] || 4000;
        const gia_nuoc = priceMap['gia_nuoc'] || 5000;
        const gia_phong = priceMap['gia_phong'] || parseFloat(room.gia_thue);

        // --- Tính toán tự động ---
        const so_dien_tieu_thu = dienMoi - dienCu;
        const so_nuoc_tieu_thu = nuocMoi - nuocCu;
        const tien_dien = so_dien_tieu_thu * gia_dien;
        const tien_nuoc = so_nuoc_tieu_thu * gia_nuoc;
        const tien_phong = parseFloat(room.gia_thue); // Dùng giá phòng thực tế
        const tong_tien = tien_phong + tien_dien + tien_nuoc;

        // --- Tạo hóa đơn ---
        const result = await Invoice.create({
            id_phong,
            thang_nam,
            chi_so_dien_cu: dienCu,
            chi_so_dien_moi: dienMoi,
            chi_so_nuoc_cu: nuocCu,
            chi_so_nuoc_moi: nuocMoi,
            tong_tien,
            han_thanh_toan
        });

        return res.status(201).json({
            success: true,
            message: `Đã tạo hóa đơn tự động cho phòng ${room.so_phong} - tháng ${thang_nam}.`,
            data: {
                id_hoa_don: result.insertId,
                id_phong,
                so_phong: room.so_phong,
                thang_nam,
                chi_tiet_tinh_toan: {
                    tien_phong,
                    so_dien_tieu_thu,
                    gia_dien_don_vi: gia_dien,
                    tien_dien,
                    so_nuoc_tieu_thu,
                    gia_nuoc_don_vi: gia_nuoc,
                    tien_nuoc,
                    tong_tien
                },
                han_thanh_toan,
                trang_thai: "DA_TAO"
            }
        });
    } catch (error) {
        console.error("[autoGenerateInvoice] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy danh sách tất cả hóa đơn (Chủ trọ)
 * GET /api/invoices
 * Yêu cầu: Bearer Token + CHU_TRO
 */
const getAllInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.getAll();
        return res.status(200).json({
            success: true,
            count: invoices.length,
            data: invoices
        });
    } catch (error) {
        console.error("[getAllInvoices] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy chi tiết hóa đơn theo ID
 * GET /api/invoices/:id
 * Yêu cầu: Bearer Token
 */
const getInvoiceById = async (req, res) => {
    try {
        const { id } = req.params;
        const invoice = await Invoice.findById(id);

        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy hóa đơn."
            });
        }

        // Lấy cấu hình giá hiện tại
        const PriceConfig = require("../models/PriceConfig");
        const priceMap = await PriceConfig.getAllAsMap();
        
        // Gắn thêm các trường để frontend dễ hiển thị
        invoice.don_gia_dien = parseFloat(priceMap['gia_dien']) || 4000;
        invoice.don_gia_nuoc = parseFloat(priceMap['gia_nuoc']) || 5000;
        invoice.tien_dich_vu_khac = 0; // Chưa có trường này trong DB, gán mặc định 0
        invoice.tien_phong = parseFloat(invoice.gia_thue) || 0; // Giá thuê lấy từ join bảng phong
        
        if (invoice.thang_nam) {
            const date = new Date(invoice.thang_nam);
            invoice.thang = date.getMonth() + 1;
            invoice.nam = date.getFullYear();
        }

        return res.status(200).json({
            success: true,
            data: invoice
        });
    } catch (error) {
        console.error("[getInvoiceById] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy hóa đơn theo ID phòng
 * GET /api/invoices/room/:id_phong
 * Yêu cầu: Bearer Token
 */
const getInvoicesByRoom = async (req, res) => {
    try {
        const { id_phong } = req.params;
        const room = await Room.findRoomById(id_phong);
        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy phòng."
            });
        }

        const invoices = await Invoice.getByRoomId(id_phong);
        return res.status(200).json({
            success: true,
            count: invoices.length,
            data: invoices
        });
    } catch (error) {
        console.error("[getInvoicesByRoom] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy hóa đơn của người dùng hiện tại (Người thuê xem hóa đơn của mình)
 * GET /api/invoices/my
 * Yêu cầu: Bearer Token + NGUOI_THUE
 */
const getMyInvoices = async (req, res) => {
    try {
        const invoices = await Invoice.getByUserId(req.user.id);
        return res.status(200).json({
            success: true,
            count: invoices.length,
            data: invoices
        });
    } catch (error) {
        console.error("[getMyInvoices] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Người thuê nộp biên lai thanh toán (upload ảnh biên lai)
 * PATCH /api/invoices/:id/submit-payment
 * Yêu cầu: Bearer Token + NGUOI_THUE
 * Body: { anh_bien_lai } (URL ảnh)
 */
const submitPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { anh_bien_lai } = req.body;

        if (!anh_bien_lai) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp ảnh biên lai (anh_bien_lai)."
            });
        }

        const invoice = await Invoice.findById(id);
        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy hóa đơn."
            });
        }

        if (invoice.trang_thai === "DA_THANH_TOAN") {
            return res.status(400).json({
                success: false,
                message: "Hóa đơn này đã được thanh toán."
            });
        }

        await Invoice.updatePaymentStatus(id, "CHO_DUYET", anh_bien_lai);

        return res.status(200).json({
            success: true,
            message: "Đã gửi biên lai thanh toán. Vui lòng chờ Chủ trọ xác nhận.",
            data: {
                id_hoa_don: parseInt(id),
                trang_thai: "CHO_DUYET",
                anh_bien_lai
            }
        });
    } catch (error) {
        console.error("[submitPayment] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Chủ trọ xác nhận thanh toán
 * PATCH /api/invoices/:id/approve-payment
 * Yêu cầu: Bearer Token + CHU_TRO
 * Body: { trang_thai: "DA_THANH_TOAN" | "DA_TAO" } (DA_TAO = từ chối / yêu cầu nộp lại)
 */
const approvePayment = async (req, res) => {
    try {
        const { id } = req.params;
        const { trang_thai } = req.body;

        const validStatuses = ["DA_THANH_TOAN", "DA_TAO"];
        if (!trang_thai || !validStatuses.includes(trang_thai)) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái không hợp lệ. Chỉ chấp nhận: DA_THANH_TOAN (xác nhận) hoặc DA_TAO (từ chối biên lai)."
            });
        }

        const invoice = await Invoice.findById(id);
        if (!invoice) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy hóa đơn."
            });
        }

        if (invoice.trang_thai === "DA_THANH_TOAN") {
            return res.status(400).json({
                success: false,
                message: "Hóa đơn đã được thanh toán."
            });
        }

        // Nếu từ chối, xóa ảnh biên lai
        const anh_bien_lai = trang_thai === "DA_THANH_TOAN" ? invoice.anh_bien_lai : null;
        await Invoice.updatePaymentStatus(id, trang_thai, anh_bien_lai);

        const message = trang_thai === "DA_THANH_TOAN"
            ? "Đã xác nhận thanh toán thành công."
            : "Đã từ chối biên lai. Yêu cầu người thuê nộp lại.";

        return res.status(200).json({
            success: true,
            message,
            data: {
                id_hoa_don: parseInt(id),
                trang_thai
            }
        });
    } catch (error) {
        console.error("[approvePayment] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Tìm kiếm hóa đơn nâng cao
 * GET /api/invoices/search
 * Query params: id_phong, trang_thai, thang_nam (YYYY-MM), tu_ngay, den_ngay, so_phong
 * Yêu cầu: Bearer Token + CHU_TRO
 */
const searchInvoices = async (req, res) => {
    try {
        const { id_phong, trang_thai, thang_nam, tu_ngay, den_ngay, so_phong } = req.query;

        const filters = {};
        if (id_phong) filters.id_phong = parseInt(id_phong);
        if (trang_thai) {
            const validStatuses = ["DA_TAO", "CHO_DUYET", "DA_THANH_TOAN"];
            if (!validStatuses.includes(trang_thai)) {
                return res.status(400).json({
                    success: false,
                    message: "trang_thai không hợp lệ. Chỉ chấp nhận: DA_TAO, CHO_DUYET, DA_THANH_TOAN."
                });
            }
            filters.trang_thai = trang_thai;
        }
        if (thang_nam) filters.thang_nam = thang_nam; // YYYY-MM
        if (tu_ngay) filters.tu_ngay = tu_ngay;
        if (den_ngay) filters.den_ngay = den_ngay;
        if (so_phong) filters.so_phong = so_phong;

        const invoices = await Invoice.searchAdvanced(filters);

        return res.status(200).json({
            success: true,
            count: invoices.length,
            data: invoices
        });
    } catch (error) {
        console.error("[searchInvoices] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Webhook SePay xác nhận thanh toán
 * POST /api/invoices/webhook/sepay
 */
const sepayWebhook = async (req, res) => {
    try {
        const { id, transferAmount, content } = req.body;
        
        console.log("SePay Webhook received:", req.body);

        // Tìm mã hóa đơn trong nội dung chuyển khoản (HDxxx)
        const match = content?.match(/HD(\d+)/i);
        if (!match) {
            return res.status(200).json({ success: true, message: "No matching invoice ID in content" });
        }

        const invoiceId = parseInt(match[1], 10);
        const invoice = await Invoice.findById(invoiceId);
        
        if (!invoice) {
            return res.status(200).json({ success: true, message: "Invoice not found" });
        }

        if (invoice.trang_thai === "DA_THANH_TOAN") {
            return res.status(200).json({ success: true, message: "Already paid" });
        }

        // Cập nhật trạng thái hóa đơn thành DA_THANH_TOAN (kèm mã giao dịch SePay nếu cần thiết)
        await Invoice.updatePaymentStatus(invoiceId, "DA_THANH_TOAN", `SEPAY_AUTO_${id}`);

        return res.status(200).json({ success: true });
    } catch (error) {
        console.error("[sepayWebhook] Lỗi:", error);
        // Trả về 200 để webhook của SePay không retry liên tục
        return res.status(200).json({ success: false, message: "Lỗi hệ thống" });
    }
};

module.exports = {
    autoGenerateInvoice,
    getAllInvoices,
    getInvoiceById,
    getInvoicesByRoom,
    getMyInvoices,
    submitPayment,
    approvePayment,
    searchInvoices,
    sepayWebhook
};
