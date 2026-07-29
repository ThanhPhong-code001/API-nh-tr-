const express = require("express");
const router = express.Router();

const { getAllRooms, getAvailableRooms, searchRooms, getRoomById, createRoom, updateRoom, deleteRoom } = require("../controllers/roomController");
const { verifyToken } = require("../middleware/auth");
const { requireChuTro } = require("../middleware/role");

/** GET /api/rooms/available - Public */
router.get("/available", getAvailableRooms);

/** GET /api/rooms/search - Private */
router.get("/search", verifyToken, searchRooms);

/** GET /api/rooms - Public */
router.get("/", getAllRooms);

/** GET /api/rooms/:id - Public */
router.get("/:id", getRoomById);

/** POST /api/rooms - CHU_TRO only */
router.post("/", verifyToken, requireChuTro, createRoom);

/** PUT /api/rooms/:id - CHU_TRO only */
router.put("/:id", verifyToken, requireChuTro, updateRoom);

/** DELETE /api/rooms/:id - CHU_TRO only */
router.delete("/:id", verifyToken, requireChuTro, deleteRoom);

module.exports = router;