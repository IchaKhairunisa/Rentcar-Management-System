CREATE DATABASE IF NOT EXISTS icha_rentcar
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE icha_rentcar;

-- =========================
-- USER
-- =========================
CREATE TABLE user (
    id_user INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    email_verified_at DATETIME NULL,
    status ENUM('pending', 'active', 'inactive')
        NOT NULL DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP
);

-- =========================
-- EMAIL VERIF
-- =========================
CREATE TABLE email_verification (
    id_verification INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT NOT NULL,
    otp_hash VARCHAR(255) NOT NULL,
    expires_at DATETIME NOT NULL,
    attempt_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_verification_user
        FOREIGN KEY (id_user)
        REFERENCES user(id_user)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- =========================
-- PELANGGAN
-- =========================
CREATE TABLE pelanggan (
    id_pelanggan INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    no_hp VARCHAR(20) NOT NULL
);

-- =========================
-- SUPPLIER
-- =========================
CREATE TABLE supplier (
    id_supplier INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    no_hp VARCHAR(20) NOT NULL,
    alamat TEXT
);

-- =========================
-- MOBIL
-- =========================
CREATE TABLE mobil (
    id_mobil INT AUTO_INCREMENT PRIMARY KEY,
    id_supplier INT NULL,
    plat_nomor VARCHAR(20) NOT NULL UNIQUE,
    merek VARCHAR(50) NOT NULL,
    tipe VARCHAR(50) NOT NULL,
    harga_harian DECIMAL(12,2) NOT NULL,
    status ENUM(
        'tersedia',
        'disewa',
        'tidak_tersedia'
    ) NOT NULL DEFAULT 'tersedia',

    CONSTRAINT fk_mobil_supplier
        FOREIGN KEY (id_supplier)
        REFERENCES supplier(id_supplier)
        ON UPDATE CASCADE
        ON DELETE SET NULL
);

-- =========================
-- PEMESANAN
-- =========================
CREATE TABLE pemesanan (
    id_pemesanan INT AUTO_INCREMENT PRIMARY KEY,
    id_user INT NOT NULL,
    id_pelanggan INT NOT NULL,
    tgl_pesan DATE NOT NULL,
    status ENUM(
        'pending',
        'aktif',
        'selesai',
        'dibatalkan'
    ) NOT NULL DEFAULT 'pending',
    catatan TEXT,

    CONSTRAINT fk_pemesanan_user
        FOREIGN KEY (id_user)
        REFERENCES user(id_user)
        ON UPDATE CASCADE,

    CONSTRAINT fk_pemesanan_pelanggan
        FOREIGN KEY (id_pelanggan)
        REFERENCES pelanggan(id_pelanggan)
        ON UPDATE CASCADE
);

-- =========================
-- DETAIL PEMESANAN
-- =========================
CREATE TABLE detail_pemesanan (
    id_detail INT AUTO_INCREMENT PRIMARY KEY,
    id_pemesanan INT NOT NULL,
    id_mobil INT NOT NULL,
    tgl_pinjam DATE NOT NULL,
    tgl_kembali DATE NOT NULL,
    jumlah_hari INT NOT NULL,
    harga_harian DECIMAL(12,2) NOT NULL,
    subtotal DECIMAL(12,2) NOT NULL,
    durasi_overtime INT NOT NULL DEFAULT 0,
    biaya_overtime DECIMAL(12,2) NOT NULL DEFAULT 0,

    CONSTRAINT fk_detail_pemesanan
        FOREIGN KEY (id_pemesanan)
        REFERENCES pemesanan(id_pemesanan)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_detail_mobil
        FOREIGN KEY (id_mobil)
        REFERENCES mobil(id_mobil)
        ON UPDATE CASCADE
);

-- =========================
-- TRANSAKSI
-- =========================
CREATE TABLE transaksi (
    id_transaksi INT AUTO_INCREMENT PRIMARY KEY,
    id_detail INT NOT NULL,
    tgl_transaksi DATE NOT NULL,
    jumlah DECIMAL(12,2) NOT NULL,
    metode VARCHAR(20) NOT NULL,
    keterangan VARCHAR(255),

    CONSTRAINT fk_transaksi_detail
        FOREIGN KEY (id_detail)
        REFERENCES detail_pemesanan(id_detail)
        ON UPDATE CASCADE
        ON DELETE CASCADE
);