const express = require("express");
const router = express.Router();

const {
    createRequest,
    getAllRequests,
    getMyRequests,
    updateRequestStatus,
    getRequestById,
    lookupRequest
} = require("../controllers/requestController");

const { verifyToken } = require("../middleware/auth");
const { requireChuTro, requireNguoiThue } = require("../middleware/role");

/**
 * @route   POST /api/requests
 * @desc    Người thuê gửi yêu cầu đăng ký thuê phòng
 * @access  Private - NGUOI_THUE
 */
router.post("/", verifyToken, requireNguoiThue, createRequest);

/**
 * @route   GET /api/requests/lookup
 * @desc    Tra cứu yêu cầu thuê phòng theo SĐT
 * @access  Public
 */
router.get("/lookup", lookupRequest);

/**
 * @route   GET /api/requests
 * @desc    Chủ trọ xem toàn bộ danh sách yêu cầu
 * @access  Private - CHU_TRO
 */
router.get("/", verifyToken, requireChuTro, getAllRequests);

/**
 * @route   GET /api/requests/my
 * @desc    Người thuê xem lịch sử yêu cầu của mình
 * @access  Private - NGUOI_THUE
 */
router.get("/my", verifyToken, requireNguoiThue, getMyRequests);

/**
 * @route   GET /api/requests/:id
 * @desc    Xem chi tiết một yêu cầu
 * @access  Private - CHU_TRO (mọi yêu cầu) / NGUOI_THUE (yêu cầu của mình)
 */
router.get("/:id", verifyToken, getRequestById);

/**
 * @route   PATCH /api/requests/:id/status
 * @desc    Chủ trọ duyệt hoặc từ chối yêu cầu
 * @access  Private - CHU_TRO
 */
router.patch("/:id/status", verifyToken, requireChuTro, updateRequestStatus);

module.exports = router;