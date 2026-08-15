import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import db from "../config/db.js";
import transporter from "../config/mail.js";

export const generateOtp = () => {
  return crypto.randomInt(100000, 1000000).toString();
};

export const getOtpCooldown = async (idUser) => {
  const [rows] = await db.execute(
    `
      SELECT created_at
      FROM email_verification
      WHERE id_user = ?
      ORDER BY created_at DESC
      LIMIT 1
    `,
    [idUser]
  );

  if (rows.length === 0) {
    return 0;
  }

  const createdAt = new Date(rows[0].created_at).getTime();
  const now = Date.now();

  const elapsedSeconds = Math.floor(
    (now - createdAt) / 1000
  );

  const cooldown = 60 - elapsedSeconds;

  return cooldown > 0 ? cooldown : 0;
};

export const createOtp = async (idUser) => {
  const otp = generateOtp();

  const otpHash = await bcrypt.hash(otp, 10);

  const expiresAt = new Date(
    Date.now() + 10 * 60 * 1000
  );

  // Hapus OTP lama user
  await db.execute(
    "DELETE FROM email_verification WHERE id_user = ?",
    [idUser]
  );

  await db.execute(
    `
      INSERT INTO email_verification
      (
        id_user,
        otp_hash,
        expires_at
      )
      VALUES (?, ?, ?)
    `,
    [
      idUser,
      otpHash,
      expiresAt,
    ]
  );

  return otp;
};

export const sendOtpEmail = async ({
  email,
  nama,
  otp,
}) => {
  await transporter.sendMail({
    from: process.env.MAIL_FROM,
    to: email,
    subject: "Kode Verifikasi Icha Rentcar",

    text: `
Halo ${nama},

Kode verifikasi akun Icha Rentcar kamu adalah:

${otp}

Kode ini berlaku selama 10 menit.

Jika kamu tidak meminta kode ini, abaikan email ini.
    `,

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 520px;">
        <h2>Verifikasi Email</h2>

        <p>Halo ${nama},</p>

        <p>
          Gunakan kode berikut untuk mengaktifkan
          akun Icha Rentcar:
        </p>

        <div style="
          font-size: 32px;
          font-weight: bold;
          letter-spacing: 8px;
          margin: 24px 0;
        ">
          ${otp}
        </div>

        <p>
          Kode berlaku selama <strong>10 menit</strong>.
        </p>

        <p>
          Jika kamu tidak meminta kode ini,
          abaikan email ini.
        </p>
      </div>
    `,
  });
};