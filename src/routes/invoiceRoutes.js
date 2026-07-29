const express = require("express");
const router = express.Router();

const {
    autoGenerateInvoice,
    getAllInvoices,
    getInvoiceById,
    getInvoicesByRoom,
    getMyInvoices,
    submitPayment,
    approvePayment,
    searchInvoices,
    sepayWebhook
} = require("../controllers/invoiceController");

const { verifyToken } = require("../middleware/auth");
const { requireChuTro, requireNguoiThue } = require("../middleware/role");

/**
 * @route   POST /api/invoices/webhook/sepay
 * @desc    Webhook nhận trạng thái thanh toán từ SePay
 * @access  Public
 */
router.post("/webhook/sepay", sepayWebhook);

/**
 * @route   POST /api/invoices/auto-generate
 * @desc    Chủ trọ tạo hóa đơn tự động tính tiền phòng/điện/nước theo tháng
 * @access  Private - CHU_TRO
 */
router.post("/auto-generate", verifyToken, requireChuTro, autoGenerateInvoice);

/**
 * @route   GET /api/invoices/search
 * @desc    Tìm kiếm hóa đơn nâng cao (theo phòng, tháng, trạng thái...)
 * @access  Private - CHU_TRO
 */
router.get("/search", verifyToken, requireChuTro, searchInvoices);

/**
 * @route   GET /api/invoices/my
 * @desc    Người thuê xem hóa đơn của mình
 * @access  Private - NGUOI_THUE
 */
router.get("/my", verifyToken, requireNguoiThue, getMyInvoices);

/**
 * @route   GET /api/invoices/room/:id_phong
 * @desc    Lấy danh sách hóa đơn theo phòng
 * @access  Private - CHU_TRO
 */
router.get("/room/:id_phong", verifyToken, requireChuTro, getInvoicesByRoom);

/**
 * @route   GET /api/invoices
 * @desc    Chủ trọ xem tất cả hóa đơn
 * @access  Private - CHU_TRO
 */
router.get("/", verifyToken, requireChuTro, getAllInvoices);

/**
 * @route   GET /api/invoices/:id
 * @desc    Xem chi tiết hóa đơn theo ID
 * @access  Private
 */
router.get("/:id", verifyToken, getInvoiceById);

/**
 * @route   PATCH /api/invoices/:id/submit-payment
 * @desc    Người thuê nộp ảnh biên lai thanh toán
 * @access  Private - NGUOI_THUE
 */
router.patch("/:id/submit-payment", verifyToken, requireNguoiThue, submitPayment);

/**
 * @route   PATCH /api/invoices/:id/approve-payment
 * @desc    Chủ trọ xác nhận hoặc từ chối biên lai thanh toán
 * @access  Private - CHU_TRO
 */
router.patch("/:id/approve-payment", verifyToken, requireChuTro, approvePayment);

module.exports = router;
