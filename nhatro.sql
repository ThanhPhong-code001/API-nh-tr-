-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th7 16, 2026 lúc 06:34 AM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `nhatro`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `cau_hinh_gia`
--

CREATE TABLE `cau_hinh_gia` (
  `ten_thong_so` varchar(50) NOT NULL,
  `gia_tri` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `cau_hinh_gia`
--

INSERT INTO `cau_hinh_gia` (`ten_thong_so`, `gia_tri`) VALUES
('gia_dien', 4000.00),
('gia_nuoc', 5000.00),
('gia_phong', 1000000.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `hoa_don`
--

CREATE TABLE `hoa_don` (
  `id_hoa_don` int(11) NOT NULL,
  `id_phong` int(11) NOT NULL,
  `thang_nam` date NOT NULL,
  `chi_so_dien_cu` int(11) DEFAULT 0,
  `chi_so_dien_moi` int(11) DEFAULT 0,
  `chi_so_nuoc_cu` int(11) DEFAULT 0,
  `chi_so_nuoc_moi` int(11) DEFAULT 0,
  `tong_tien` decimal(12,2) NOT NULL,
  `qr_code_url` varchar(255) DEFAULT NULL,
  `han_thanh_toan` date NOT NULL,
  `anh_bien_lai` varchar(255) DEFAULT NULL,
  `trang_thai` enum('DA_TAO','CHO_DUYET','DA_THANH_TOAN') NOT NULL DEFAULT 'DA_TAO',
  `ngay_tao` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `ho_so`
--

CREATE TABLE `ho_so` (
  `id_ho_so` int(11) NOT NULL,
  `so_dien_thoai` varchar(15) NOT NULL,
  `ho_ten` varchar(100) NOT NULL,
  `ngay_sinh` date NOT NULL,
  `gioi_tinh` enum('NAM','NU','KHAC') NOT NULL,
  `so_cccd` varchar(12) NOT NULL,
  `noi_thuong_tru` text DEFAULT NULL,
  `noi_o_hien_tai` text DEFAULT NULL,
  `nghe_nghiep` varchar(100) DEFAULT NULL,
  `anh_chan_dung` text DEFAULT NULL,
  `anh_cccd_truoc` text DEFAULT NULL,
  `anh_cccd_sau` text DEFAULT NULL,
  `ngay_bat_dau_hop_dong` date DEFAULT NULL,
  `ngay_ket_thuc_hop_dong` date DEFAULT NULL,
  `tien_coc` decimal(12,2) DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT current_timestamp(),
  `id_nguoi_dung` int(11) NOT NULL,
  `trang_thai` enum('DANG_O','DA_ROI_DI') DEFAULT 'DANG_O'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `nguoi_dung`
--

CREATE TABLE `nguoi_dung` (
  `id_nguoi_dung` int(11) NOT NULL,
  `so_dien_thoai` varchar(15) NOT NULL,
  `mat_khau` varchar(255) NOT NULL,
  `ho_ten` varchar(100) NOT NULL,
  `vai_tro` enum('CHU_TRO','NGUOI_THUE') NOT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `nguoi_dung`
--

INSERT INTO `nguoi_dung` (`id_nguoi_dung`, `so_dien_thoai`, `mat_khau`, `ho_ten`, `vai_tro`, `ngay_tao`) VALUES
(1, '0901111111', '$2b$10$/qvtWqIrVj.6UrNHC6Zd6uzkJ0MQXjqv9lto4FRJ1graqkrWHhwWa', 'Nguyen Van Chu Tro', 'CHU_TRO', '2026-07-08 00:14:21'),
(2, '0902222222', '$2b$10$Ow.8vB3zZxOPSSQlARo/YObCZncKI00UakDOB1C.Mpkw1jP8kuiWq', 'Tran Thi Nguoi Thue', 'NGUOI_THUE', '2026-07-08 00:14:26');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `phong`
--

CREATE TABLE `phong` (
  `id_phong` int(11) NOT NULL,
  `so_phong` varchar(20) NOT NULL,
  `loai_phong` varchar(50) NOT NULL,
  `dien_tich` decimal(6,2) DEFAULT NULL,
  `gia_thue` decimal(12,2) NOT NULL,
  `trang_thai` enum('TRONG','DANG_THUE','BAO_TRI') NOT NULL DEFAULT 'TRONG',
  `so_nguoi_o_hien_tai` int(11) DEFAULT 0,
  `mo_ta` text DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT current_timestamp(),
  `anh_nvs` varchar(255) DEFAULT NULL,
  `anh_phong` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `phong`
--

INSERT INTO `phong` (`id_phong`, `so_phong`, `loai_phong`, `dien_tich`, `gia_thue`, `trang_thai`, `so_nguoi_o_hien_tai`, `mo_ta`, `ngay_tao`, `anh_nvs`, `anh_phong`) VALUES
(1, 'P101', 'Phòng đơn', 20.00, 2500000.00, 'TRONG', 0, 'Phòng đơn thoáng mát, có ban công', '2026-07-08 00:09:16', NULL, NULL),
(2, 'P102', 'Phòng đôi', 30.00, 3500000.00, 'TRONG', 0, 'Phòng đôi rộng rãi, có cửa sổ', '2026-07-08 00:09:16', NULL, NULL),
(3, 'P103', 'Phòng studio', 40.00, 4500000.00, 'DANG_THUE', 0, 'Phòng studio đầy đủ tiện nghi', '2026-07-08 00:09:16', NULL, NULL),
(4, 'P201', 'Phòng đơn', 20.00, 2500000.00, 'TRONG', 0, 'Phòng đơn tầng 2, yên tĩnh', '2026-07-08 00:09:16', NULL, NULL),
(5, 'P202', 'Phòng đôi', 35.00, 4000000.00, 'TRONG', 0, 'Phòng đôi cao cấp, có điều hòa', '2026-07-08 00:09:16', NULL, NULL);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `yeu_cau_thue_phong`
--

CREATE TABLE `yeu_cau_thue_phong` (
  `id_yeucau` int(11) NOT NULL,
  `id_nguoi_thue` int(11) NOT NULL,
  `id_phong` int(11) NOT NULL,
  `ho_ten` varchar(100) NOT NULL,
  `so_dien_thoai` varchar(15) NOT NULL,
  `so_cccd` varchar(12) NOT NULL,
  `nghe_nghiep` varchar(100) NOT NULL,
  `so_nguoi_o` int(11) NOT NULL DEFAULT 1,
  `ghi_chu` text DEFAULT NULL,
  `trang_thai` enum('CHO_DUYET','CHAP_NHAN','TU_CHOI') NOT NULL DEFAULT 'CHO_DUYET',
  `ly_do_tu_choi` text DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT current_timestamp(),
  `ngay_cap_nhat` datetime DEFAULT NULL ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `cau_hinh_gia`
--
ALTER TABLE `cau_hinh_gia`
  ADD PRIMARY KEY (`ten_thong_so`);

--
-- Chỉ mục cho bảng `hoa_don`
--
ALTER TABLE `hoa_don`
  ADD PRIMARY KEY (`id_hoa_don`),
  ADD KEY `fk_hoa_don_phong` (`id_phong`);

--
-- Chỉ mục cho bảng `ho_so`
--
ALTER TABLE `ho_so`
  ADD PRIMARY KEY (`id_ho_so`),
  ADD KEY `fk_ho_so_nguoi_dung` (`id_nguoi_dung`);

--
-- Chỉ mục cho bảng `nguoi_dung`
--
ALTER TABLE `nguoi_dung`
  ADD PRIMARY KEY (`id_nguoi_dung`),
  ADD UNIQUE KEY `so_dien_thoai` (`so_dien_thoai`);

--
-- Chỉ mục cho bảng `phong`
--
ALTER TABLE `phong`
  ADD PRIMARY KEY (`id_phong`);

--
-- Chỉ mục cho bảng `yeu_cau_thue_phong`
--
ALTER TABLE `yeu_cau_thue_phong`
  ADD PRIMARY KEY (`id_yeucau`),
  ADD KEY `id_nguoi_thue` (`id_nguoi_thue`),
  ADD KEY `id_phong` (`id_phong`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `hoa_don`
--
ALTER TABLE `hoa_don`
  MODIFY `id_hoa_don` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `ho_so`
--
ALTER TABLE `ho_so`
  MODIFY `id_ho_so` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT cho bảng `nguoi_dung`
--
ALTER TABLE `nguoi_dung`
  MODIFY `id_nguoi_dung` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `phong`
--
ALTER TABLE `phong`
  MODIFY `id_phong` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `yeu_cau_thue_phong`
--
ALTER TABLE `yeu_cau_thue_phong`
  MODIFY `id_yeucau` int(11) NOT NULL AUTO_INCREMENT;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `hoa_don`
--
ALTER TABLE `hoa_don`
  ADD CONSTRAINT `fk_hoa_don_phong` FOREIGN KEY (`id_phong`) REFERENCES `phong` (`id_phong`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `ho_so`
--
ALTER TABLE `ho_so`
  ADD CONSTRAINT `fk_ho_so_nguoi_dung` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `nguoi_dung` (`id_nguoi_dung`);

--
-- Các ràng buộc cho bảng `yeu_cau_thue_phong`
--
ALTER TABLE `yeu_cau_thue_phong`
  ADD CONSTRAINT `yeu_cau_thue_phong_ibfk_1` FOREIGN KEY (`id_nguoi_thue`) REFERENCES `nguoi_dung` (`id_nguoi_dung`),
  ADD CONSTRAINT `yeu_cau_thue_phong_ibfk_2` FOREIGN KEY (`id_phong`) REFERENCES `phong` (`id_phong`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
