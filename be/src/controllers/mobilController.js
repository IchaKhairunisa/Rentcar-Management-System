import db from "../config/db.js";

// ======================================================
// GET ALL MOBIL
// ======================================================
export const getAllMobil = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        m.id_mobil,
        m.id_supplier,
        m.plat_nomor,
        m.merek,
        m.tipe,
        m.harga_harian,
        m.status,
        s.nama AS nama_supplier
      FROM mobil m
      LEFT JOIN supplier s
        ON m.id_supplier = s.id_supplier
      ORDER BY m.id_mobil DESC
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error("GET MOBIL ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil data mobil",
    });
  }
};


// ======================================================
// GET MOBIL BY ID
// ======================================================
export const getMobilById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      `
      SELECT
        m.*,
        s.nama AS nama_supplier
      FROM mobil m
      LEFT JOIN supplier s
        ON m.id_supplier = s.id_supplier
      WHERE m.id_mobil = ?
      LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Mobil tidak ditemukan",
      });
    }

    return res.status(200).json(rows[0]);
  } catch (error) {
    console.error("GET MOBIL BY ID ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil data mobil",
    });
  }
};


// ======================================================
// CREATE MOBIL
// ======================================================
export const createMobil = async (req, res) => {
  try {
    const {
      id_supplier,
      plat_nomor,
      merek,
      tipe,
      harga_harian,
      status,
    } = req.body;

    if (
      !plat_nomor ||
      !merek ||
      !tipe ||
      !harga_harian
    ) {
      return res.status(400).json({
        message: "Data mobil wajib dilengkapi",
      });
    }

    const normalizedPlat = plat_nomor
      .trim()
      .toUpperCase();

    const [existing] = await db.execute(
      `
      SELECT id_mobil
      FROM mobil
      WHERE plat_nomor = ?
      LIMIT 1
      `,
      [normalizedPlat]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Plat nomor sudah terdaftar",
      });
    }

    const [result] = await db.execute(
      `
      INSERT INTO mobil
      (
        id_supplier,
        plat_nomor,
        merek,
        tipe,
        harga_harian,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        id_supplier || null,
        normalizedPlat,
        merek.trim(),
        tipe.trim(),
        Number(harga_harian),
        status || "tersedia",
      ]
    );

    return res.status(201).json({
      message: "Mobil berhasil ditambahkan",
      id_mobil: result.insertId,
    });
  } catch (error) {
    console.error("CREATE MOBIL ERROR:", error);

    return res.status(500).json({
      message: "Gagal menambahkan mobil",
    });
  }
};


// ======================================================
// UPDATE MOBIL
// ======================================================
export const updateMobil = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      id_supplier,
      plat_nomor,
      merek,
      tipe,
      harga_harian,
      status,
    } = req.body;

    if (
      !plat_nomor ||
      !merek ||
      !tipe ||
      !harga_harian ||
      !status
    ) {
      return res.status(400).json({
        message: "Data mobil wajib dilengkapi",
      });
    }

    const normalizedPlat = plat_nomor
      .trim()
      .toUpperCase();

    const [existing] = await db.execute(
      `
      SELECT id_mobil
      FROM mobil
      WHERE plat_nomor = ?
      AND id_mobil != ?
      LIMIT 1
      `,
      [normalizedPlat, id]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Plat nomor sudah digunakan mobil lain",
      });
    }

    const [result] = await db.execute(
      `
      UPDATE mobil
      SET
        id_supplier = ?,
        plat_nomor = ?,
        merek = ?,
        tipe = ?,
        harga_harian = ?,
        status = ?
      WHERE id_mobil = ?
      `,
      [
        id_supplier || null,
        normalizedPlat,
        merek.trim(),
        tipe.trim(),
        Number(harga_harian),
        status,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Mobil tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Mobil berhasil diperbarui",
    });
  } catch (error) {
    console.error("UPDATE MOBIL ERROR:", error);

    return res.status(500).json({
      message: "Gagal memperbarui mobil",
    });
  }
};


// ======================================================
// DELETE MOBIL
// ======================================================
export const deleteMobil = async (req, res) => {
  try {
    const { id } = req.params;

    const [used] = await db.execute(
      `
      SELECT id_detail
      FROM detail_pemesanan
      WHERE id_mobil = ?
      LIMIT 1
      `,
      [id]
    );

    if (used.length > 0) {
      return res.status(409).json({
        message:
          "Mobil tidak dapat dihapus karena memiliki riwayat pemesanan",
      });
    }

    const [result] = await db.execute(
      `
      DELETE FROM mobil
      WHERE id_mobil = ?
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Mobil tidak ditemukan",
      });
    }

    return res.status(200).json({
      message: "Mobil berhasil dihapus",
    });
  } catch (error) {
    console.error("DELETE MOBIL ERROR:", error);

    return res.status(500).json({
      message: "Gagal menghapus mobil",
    });
  }
};