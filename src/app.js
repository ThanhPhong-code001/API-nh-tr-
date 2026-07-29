const express = require("express");
const cors = require("cors");

// Sprint 1 Routes
const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const profileRoutes = require("./routes/profileRoutes");
const requestRoutes = require("./routes/requestRoutes");

// Sprint 2 Routes
const invoiceRoutes = require("./routes/invoiceRoutes");
const priceConfigRoutes = require("./routes/priceConfigRoutes");
const searchRoutes = require("./routes/searchRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "API Quản lý Nhà trọ đang hoạt động.",
        version: "2.0.0",
        endpoints: {
            // Sprint 1
            auth: "/api/auth",
            rooms: "/api/rooms",
            profiles: "/api/profiles",
            requests: "/api/requests",
            // Sprint 2
            invoices: "/api/invoices",
            priceConfig: "/api/price-config",
            search: "/api/search"
        }
    });
});

// Sprint 1 Routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/profiles", profileRoutes);
app.use("/api/requests", requestRoutes);

// Sprint 2 Routes
app.use("/api/invoices", invoiceRoutes);
app.use("/api/price-config", priceConfigRoutes);
app.use("/api/search", searchRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Không tìm thấy endpoint: ${req.method} ${req.originalUrl}`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("[Global Error]", err.stack);
    res.status(500).json({
        success: false,
        message: "Lỗi hệ thống không xác định."
    });
});

module.exports = app;