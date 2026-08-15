import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../config/db.js";

import {
  createOtp,
  sendOtpEmail,
  getOtpCooldown,
} from "../services/otpService.js";


// ======================================================
// CHECK SETUP
// Cek apakah sistem masih membutuhkan admin pertama
// ======================================================

export const checkSetup = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `
      SELECT COUNT(*) AS total
      FROM user
      WHERE status = 'active'
      AND email_verified_at IS NOT NULL
      `
    );

    return res.status(200).json({
      setupRequired: rows[0].total === 0,
    });
  } catch (error) {
    console.error("CHECK SETUP ERROR:", error);

    return res.status(500).json({
      message: "Terjadi kesalahan pada server",
    });
  }
};


// ======================================================
// REGISTER
// Membuat akun administrator pertama
// ======================================================

export const register = async (req, res) => {
  try {
    const {
      nama,
      email,
      password,
      confirmPassword,
    } = req.body;


    // -------------------------
    // Validasi input
    // -------------------------

    if (!nama || !email || !password || !confirmPassword) {
      return res.status(400).json({
        message: "Semua data wajib diisi",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        message: "Konfirmasi password tidak sesuai",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password minimal 8 karakter",
      });
    }


    const normalizedEmail = email
      .trim()
      .toLowerCase();

    const normalizedName = nama.trim();


    // -------------------------
    // Cek apakah admin aktif
    // sudah tersedia
    // -------------------------

    const [activeAdmins] = await db.execute(
      `
      SELECT COUNT(*) AS total
      FROM user
      WHERE status = 'active'
      AND email_verified_at IS NOT NULL
      `
    );

    if (activeAdmins[0].total > 0) {
      return res.status(403).json({
        message: "Administrator sudah terdaftar",
      });
    }


    // -------------------------
    // Cek email
    // -------------------------

    const [existingUsers] = await db.execute(
      `
      SELECT *
      FROM user
      WHERE email = ?
      LIMIT 1
      `,
      [normalizedEmail]
    );


    let idUser;


    // ==================================================
    // EMAIL SUDAH PERNAH REGISTER
    // tapi belum verifikasi
    // ==================================================

    if (existingUsers.length > 0) {
      const existingUser = existingUsers[0];


      if (
        existingUser.status === "active" &&
        existingUser.email_verified_at
      ) {
        return res.status(409).json({
          message: "Email sudah terdaftar",
        });
      }


      // Jangan izinkan register ulang pending
      // untuk bypass cooldown resend OTP
      const remainingSeconds = await getOtpCooldown(
        existingUser.id_user
      );

      if (remainingSeconds > 0) {
        return res.status(429).json({
          message:
            `Kode OTP sudah dikirim. Tunggu ${remainingSeconds} detik sebelum meminta kode baru.`,
          retryAfter: remainingSeconds,
          requiresVerification: true,
          email: normalizedEmail,
        });
      }


      const hashedPassword = await bcrypt.hash(
        password,
        10
      );


      await db.execute(
        `
        UPDATE user
        SET
          nama = ?,
          password = ?,
          status = 'pending',
          email_verified_at = NULL
        WHERE id_user = ?
        `,
        [
          normalizedName,
          hashedPassword,
          existingUser.id_user,
        ]
      );


      idUser = existingUser.id_user;
    }


    // ==================================================
    // USER BARU
    // ==================================================

    else {
      const hashedPassword = await bcrypt.hash(
        password,
        10
      );


      const [result] = await db.execute(
        `
        INSERT INTO user
        (
          nama,
          email,
          password,
          status
        )
        VALUES (?, ?, ?, 'pending')
        `,
        [
          normalizedName,
          normalizedEmail,
          hashedPassword,
        ]
      );


      idUser = result.insertId;
    }


    // -------------------------
    // Generate OTP
    // -------------------------

    const otp = await createOtp(idUser);


    // -------------------------
    // Kirim OTP via email
    // -------------------------

    await sendOtpEmail({
      email: normalizedEmail,
      nama: normalizedName,
      otp,
    });


    return res.status(201).json({
      message:
        "Kode verifikasi telah dikirim ke email",
      email: normalizedEmail,
    });

  } catch (error) {
    console.error("REGISTER ERROR:", error);

    return res.status(500).json({
      message:
        "Gagal membuat akun administrator",
    });
  }
};


// ======================================================
// VERIFY EMAIL
// Verifikasi kode OTP
// ======================================================

export const verifyEmail = async (req, res) => {
  try {
    const {
      email,
      otp,
    } = req.body;


    // -------------------------
    // Validasi input
    // -------------------------

    if (!email || !otp) {
      return res.status(400).json({
        message:
          "Email dan kode OTP wajib diisi",
      });
    }


    const normalizedEmail = email
      .trim()
      .toLowerCase();


    // -------------------------
    // Cari user
    // -------------------------

    const [users] = await db.execute(
      `
      SELECT *
      FROM user
      WHERE email = ?
      LIMIT 1
      `,
      [normalizedEmail]
    );


    if (users.length === 0) {
      return res.status(404).json({
        message: "Akun tidak ditemukan",
      });
    }


    const user = users[0];


    // -------------------------
    // Cek apakah sudah aktif
    // -------------------------

    if (
      user.status === "active" &&
      user.email_verified_at
    ) {
      return res.status(400).json({
        message: "Email sudah diverifikasi",
      });
    }


    // -------------------------
    // Ambil OTP terbaru
    // -------------------------

    const [verifications] = await db.execute(
      `
      SELECT *
      FROM email_verification
      WHERE id_user = ?
      ORDER BY created_at DESC
      LIMIT 1
      `,
      [user.id_user]
    );


    if (verifications.length === 0) {
      return res.status(400).json({
        message:
          "Kode OTP tidak ditemukan. Kirim ulang kode.",
      });
    }


    const verification = verifications[0];


    // -------------------------
    // Batas percobaan
    // -------------------------

    if (verification.attempt_count >= 5) {
      return res.status(429).json({
        message:
          "Terlalu banyak percobaan. Kirim ulang kode OTP.",
      });
    }


    // -------------------------
    // Cek expiry
    // -------------------------

    const now = new Date();
    const expiresAt = new Date(
      verification.expires_at
    );


    if (now > expiresAt) {
      return res.status(400).json({
        message:
          "Kode OTP sudah kedaluwarsa",
      });
    }


    // -------------------------
    // Compare OTP
    // -------------------------

    const validOtp = await bcrypt.compare(
      otp.toString(),
      verification.otp_hash
    );


    // -------------------------
    // OTP salah
    // -------------------------

    if (!validOtp) {
      await db.execute(
        `
        UPDATE email_verification
        SET attempt_count = attempt_count + 1
        WHERE id_verification = ?
        `,
        [verification.id_verification]
      );


      return res.status(400).json({
        message: "Kode OTP tidak valid",
      });
    }


    // -------------------------
    // OTP benar
    // Aktifkan akun
    // -------------------------

    await db.execute(
      `
      UPDATE user
      SET
        email_verified_at = NOW(),
        status = 'active'
      WHERE id_user = ?
      `,
      [user.id_user]
    );


    // OTP tidak diperlukan lagi
    await db.execute(
      `
      DELETE FROM email_verification
      WHERE id_user = ?
      `,
      [user.id_user]
    );


    return res.status(200).json({
      message:
        "Email berhasil diverifikasi",
    });

  } catch (error) {
    console.error(
      "VERIFY EMAIL ERROR:",
      error
    );


    return res.status(500).json({
      message:
        "Terjadi kesalahan pada server",
    });
  }
};


// ======================================================
// RESEND OTP
// Kirim ulang kode OTP
// ======================================================

export const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;


    if (!email) {
      return res.status(400).json({
        message: "Email wajib diisi",
      });
    }


    const normalizedEmail = email
      .trim()
      .toLowerCase();


    // -------------------------
    // Cari user
    // -------------------------

    const [users] = await db.execute(
      `
      SELECT *
      FROM user
      WHERE email = ?
      LIMIT 1
      `,
      [normalizedEmail]
    );


    if (users.length === 0) {
      return res.status(404).json({
        message: "Akun tidak ditemukan",
      });
    }


    const user = users[0];


    // -------------------------
    // Sudah verified
    // -------------------------

    if (
      user.status === "active" &&
      user.email_verified_at
    ) {
      return res.status(400).json({
        message: "Email sudah diverifikasi",
      });
    }


    // -------------------------
    // Cooldown 60 detik
    // -------------------------

    const remainingSeconds =
      await getOtpCooldown(
        user.id_user
      );


    if (remainingSeconds > 0) {
      return res.status(429).json({
        message:
          `Tunggu ${remainingSeconds} detik sebelum mengirim ulang kode OTP`,
        retryAfter: remainingSeconds,
      });
    }


    // -------------------------
    // Buat OTP baru
    // -------------------------

    const otp = await createOtp(
      user.id_user
    );


    // -------------------------
    // Kirim email
    // -------------------------

    await sendOtpEmail({
      email: user.email,
      nama: user.nama,
      otp,
    });


    return res.status(200).json({
      message:
        "Kode OTP baru telah dikirim",
    });

  } catch (error) {
    console.error(
      "RESEND OTP ERROR:",
      error
    );


    return res.status(500).json({
      message:
        "Gagal mengirim ulang kode OTP",
    });
  }
};


// ======================================================
// LOGIN
// ======================================================

export const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;


    // -------------------------
    // Validasi
    // -------------------------

    if (!email || !password) {
      return res.status(400).json({
        message:
          "Email dan password wajib diisi",
      });
    }


    const normalizedEmail = email
      .trim()
      .toLowerCase();


    // -------------------------
    // Cari akun
    // -------------------------

    const [rows] = await db.execute(
      `
      SELECT
        id_user,
        nama,
        email,
        password,
        email_verified_at,
        status
      FROM user
      WHERE email = ?
      LIMIT 1
      `,
      [normalizedEmail]
    );


    if (rows.length === 0) {
      return res.status(401).json({
        message:
          "Email atau password salah",
      });
    }


    const user = rows[0];


    // -------------------------
    // Password
    // -------------------------

    const passwordValid =
      await bcrypt.compare(
        password,
        user.password
      );


    if (!passwordValid) {
      return res.status(401).json({
        message:
          "Email atau password salah",
      });
    }


    // -------------------------
    // Belum verified
    // -------------------------

    if (
      !user.email_verified_at ||
      user.status !== "active"
    ) {
      return res.status(403).json({
        message:
          "Email belum diverifikasi",
        requiresVerification: true,
        email: user.email,
      });
    }


    // -------------------------
    // Generate JWT
    // -------------------------

    const token = jwt.sign(
      {
        id_user: user.id_user,
        email: user.email,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h",
      }
    );


    return res.status(200).json({
      message: "Login berhasil",

      token,

      user: {
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
      },
    });

  } catch (error) {
    console.error("LOGIN ERROR:", error);


    return res.status(500).json({
      message:
        "Terjadi kesalahan pada server",
    });
  }
};