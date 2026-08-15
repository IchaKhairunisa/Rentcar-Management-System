import db from "../config/db.js";


// ======================================================
// GET ALL PELANGGAN
// ======================================================

export const getAllPelanggan = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        id_pelanggan,
        nama,
        no_hp
      FROM pelanggan
      ORDER BY id_pelanggan DESC
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error("GET PELANGGAN ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil data pelanggan",
    });
  }
};


// ======================================================
// GET PELANGGAN BY ID
// ======================================================

export const getPelangganById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      `
      SELECT
        id_pelanggan,
        nama,
        no_hp
      FROM pelanggan
      WHERE id_pelanggan = ?
      LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Pelanggan tidak ditemukan",
      });
    }

    return res.status(200).json(rows[0]);

  } catch (error) {
    console.error(
      "GET PELANGGAN BY ID ERROR:",
      error
    );

    return res.status(500).json({
      message: "Gagal mengambil data pelanggan",
    });
  }
};


// ======================================================
// CREATE PELANGGAN
// ======================================================

export const createPelanggan = async (req, res) => {
  try {
    const {
      nama,
      no_hp,
    } = req.body;

    if (!nama || !no_hp) {
      return res.status(400).json({
        message:
          "Nama dan nomor telepon wajib diisi",
      });
    }

    const normalizedName = nama.trim();
    const normalizedPhone = no_hp.trim();

    const [existing] = await db.execute(
      `
      SELECT id_pelanggan
      FROM pelanggan
      WHERE no_hp = ?
      LIMIT 1
      `,
      [normalizedPhone]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message:
          "Nomor telepon sudah terdaftar",
      });
    }

    const [result] = await db.execute(
      `
      INSERT INTO pelanggan
      (
        nama,
        no_hp
      )
      VALUES (?, ?)
      `,
      [
        normalizedName,
        normalizedPhone,
      ]
    );

    return res.status(201).json({
      message:
        "Pelanggan berhasil ditambahkan",
      id_pelanggan: result.insertId,
    });

  } catch (error) {
    console.error(
      "CREATE PELANGGAN ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal menambahkan pelanggan",
    });
  }
};


// ======================================================
// UPDATE PELANGGAN
// ======================================================

export const updatePelanggan = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      nama,
      no_hp,
    } = req.body;

    if (!nama || !no_hp) {
      return res.status(400).json({
        message:
          "Nama dan nomor telepon wajib diisi",
      });
    }

    const normalizedName = nama.trim();
    const normalizedPhone = no_hp.trim();

    const [existing] = await db.execute(
      `
      SELECT id_pelanggan
      FROM pelanggan
      WHERE no_hp = ?
      AND id_pelanggan != ?
      LIMIT 1
      `,
      [
        normalizedPhone,
        id,
      ]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message:
          "Nomor telepon sudah digunakan pelanggan lain",
      });
    }

    const [result] = await db.execute(
      `
      UPDATE pelanggan
      SET
        nama = ?,
        no_hp = ?
      WHERE id_pelanggan = ?
      `,
      [
        normalizedName,
        normalizedPhone,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message:
          "Pelanggan tidak ditemukan",
      });
    }

    return res.status(200).json({
      message:
        "Data pelanggan berhasil diperbarui",
    });

  } catch (error) {
    console.error(
      "UPDATE PELANGGAN ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal memperbarui pelanggan",
    });
  }
};


// ======================================================
// DELETE PELANGGAN
// ======================================================

export const deletePelanggan = async (req, res) => {
  try {
    const { id } = req.params;

    // Jangan hapus pelanggan yang sudah punya riwayat pemesanan
    const [used] = await db.execute(
      `
      SELECT id_pemesanan
      FROM pemesanan
      WHERE id_pelanggan = ?
      LIMIT 1
      `,
      [id]
    );

    if (used.length > 0) {
      return res.status(409).json({
        message:
          "Pelanggan tidak dapat dihapus karena memiliki riwayat pemesanan",
      });
    }

    const [result] = await db.execute(
      `
      DELETE FROM pelanggan
      WHERE id_pelanggan = ?
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message:
          "Pelanggan tidak ditemukan",
      });
    }

    return res.status(200).json({
      message:
        "Pelanggan berhasil dihapus",
    });

  } catch (error) {
    console.error(
      "DELETE PELANGGAN ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal menghapus pelanggan",
    });
  }
};