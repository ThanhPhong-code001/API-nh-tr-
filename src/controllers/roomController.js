const Room = require("../models/Room");

/**
 * Lấy danh sách tất cả phòng
 * GET /api/rooms
 * Yêu cầu: Bearer Token
 */
const getAllRooms = async (req, res) => {
    try {
        const { trang_thai } = req.query;
        const rooms = await Room.getAllRooms(trang_thai || null);
        return res.status(200).json({
            success: true,
            count: rooms.length,
            data: rooms
        });
    } catch (error) {
        console.error("[getAllRooms] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy danh sách phòng còn trống
 * GET /api/rooms/available
 * Yêu cầu: Bearer Token
 */
const getAvailableRooms = async (req, res) => {
    try {
        const rooms = await Room.getAvailableRooms();
        return res.status(200).json({
            success: true,
            count: rooms.length,
            data: rooms
        });
    } catch (error) {
        console.error("[getAvailableRooms] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Tìm kiếm phòng theo từ khóa
 * GET /api/rooms/search?q=keyword
 * Yêu cầu: Bearer Token
 */
const searchRooms = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q || q.trim() === "") {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp từ khóa tìm kiếm (query param: q)."
            });
        }

        const rooms = await Room.searchRoom(q.trim());
        return res.status(200).json({
            success: true,
            count: rooms.length,
            data: rooms
        });
    } catch (error) {
        console.error("[searchRooms] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Lấy thông tin phòng theo ID
 * GET /api/rooms/:id
 * Yêu cầu: Bearer Token
 */
const getRoomById = async (req, res) => {
    try {
        const { id } = req.params;
        const room = await Room.findRoomById(id);

        if (!room) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy phòng."
            });
        }

        return res.status(200).json({
            success: true,
            data: room
        });
    } catch (error) {
        console.error("[getRoomById] Lỗi:", error);
        return res.status(500).json({
            success: false,
            message: "Lỗi hệ thống. Vui lòng thử lại sau."
        });
    }
};

/**
 * Tạo phòng mới
 * POST /api/rooms
 * Access: CHU_TRO
 */
const createRoom = async (req, res) => {
    try {
        const { so_phong, loai_phong, dien_tich, gia_thue, trang_thai, mo_ta } = req.body;

        if (!so_phong || !loai_phong || !gia_thue) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng cung cấp: so_phong, loai_phong, gia_thue."
            });
        }

        const result = await Room.create({ so_phong, loai_phong, dien_tich, gia_thue, trang_thai, mo_ta });

        return res.status(201).json({
            success: true,
            message: "Tạo phòng thành công.",
            data: { id_phong: result.insertId, so_phong }
        });
    } catch (error) {
        console.error("[createRoom] Lỗi:", error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ success: false, message: "Số phòng đã tồn tại." });
        }
        return res.status(500).json({ success: false, message: "Lỗi hệ thống." });
    }
};

/**
 * Cập nhật thông tin phòng
 * PUT /api/rooms/:id
 * Access: CHU_TRO
 */
const updateRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const room = await Room.findRoomById(id);
        if (!room) {
            return res.status(404).json({ success: false, message: "Không tìm thấy phòng." });
        }

        await Room.update(id, req.body);
        const updated = await Room.findRoomById(id);

        return res.status(200).json({
            success: true,
            message: "Cập nhật phòng thành công.",
            data: updated
        });
    } catch (error) {
        console.error("[updateRoom] Lỗi:", error);
        return res.status(500).json({ success: false, message: "Lỗi hệ thống." });
    }
};

/**
 * Xóa phòng
 * DELETE /api/rooms/:id
 * Access: CHU_TRO
 */
const deleteRoom = async (req, res) => {
    try {
        const { id } = req.params;
        const room = await Room.findRoomById(id);
        if (!room) {
            return res.status(404).json({ success: false, message: "Không tìm thấy phòng." });
        }

        await Room.deleteRoom(id);

        return res.status(200).json({
            success: true,
            message: `Đã xóa phòng ${room.so_phong}.`
        });
    } catch (error) {
        console.error("[deleteRoom] Lỗi:", error);
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                success: false,
                message: "Không thể xóa phòng này vì đang có dữ liệu liên kết (hóa đơn, hợp đồng)."
            });
        }
        return res.status(500).json({ success: false, message: "Lỗi hệ thống." });
    }
};

module.exports = { getAllRooms, getAvailableRooms, searchRooms, getRoomById, createRoom, updateRoom, deleteRoom };
