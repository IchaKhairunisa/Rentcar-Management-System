import db from "../config/db.js";


// ======================================================
// GET ALL SUPPLIER
// ======================================================

export const getAllSupplier = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        id_supplier,
        nama,
        no_hp,
        alamat
      FROM supplier
      ORDER BY id_supplier DESC
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error("GET SUPPLIER ERROR:", error);

    return res.status(500).json({
      message: "Gagal mengambil data supplier",
    });
  }
};


// ======================================================
// GET SUPPLIER BY ID
// ======================================================

export const getSupplierById = async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] = await db.execute(
      `
      SELECT
        id_supplier,
        nama,
        no_hp,
        alamat
      FROM supplier
      WHERE id_supplier = ?
      LIMIT 1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Supplier tidak ditemukan",
      });
    }

    return res.status(200).json(rows[0]);

  } catch (error) {
    console.error(
      "GET SUPPLIER BY ID ERROR:",
      error
    );

    return res.status(500).json({
      message: "Gagal mengambil data supplier",
    });
  }
};


// ======================================================
// CREATE SUPPLIER
// ======================================================

export const createSupplier = async (req, res) => {
  try {
    const {
      nama,
      no_hp,
      alamat,
    } = req.body;

    if (!nama || !no_hp) {
      return res.status(400).json({
        message:
          "Nama dan nomor telepon supplier wajib diisi",
      });
    }

    const normalizedName = nama.trim();
    const normalizedPhone = no_hp.trim();
    const normalizedAddress =
      alamat?.trim() || null;

    const [existing] = await db.execute(
      `
      SELECT id_supplier
      FROM supplier
      WHERE no_hp = ?
      LIMIT 1
      `,
      [normalizedPhone]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message:
          "Nomor telepon supplier sudah terdaftar",
      });
    }

    const [result] = await db.execute(
      `
      INSERT INTO supplier
      (
        nama,
        no_hp,
        alamat
      )
      VALUES (?, ?, ?)
      `,
      [
        normalizedName,
        normalizedPhone,
        normalizedAddress,
      ]
    );

    return res.status(201).json({
      message:
        "Supplier berhasil ditambahkan",
      id_supplier: result.insertId,
    });

  } catch (error) {
    console.error(
      "CREATE SUPPLIER ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal menambahkan supplier",
    });
  }
};


// ======================================================
// UPDATE SUPPLIER
// ======================================================

export const updateSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      nama,
      no_hp,
      alamat,
    } = req.body;

    if (!nama || !no_hp) {
      return res.status(400).json({
        message:
          "Nama dan nomor telepon supplier wajib diisi",
      });
    }

    const normalizedName = nama.trim();
    const normalizedPhone = no_hp.trim();
    const normalizedAddress =
      alamat?.trim() || null;

    const [existing] = await db.execute(
      `
      SELECT id_supplier
      FROM supplier
      WHERE no_hp = ?
      AND id_supplier != ?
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
          "Nomor telepon sudah digunakan supplier lain",
      });
    }

    const [result] = await db.execute(
      `
      UPDATE supplier
      SET
        nama = ?,
        no_hp = ?,
        alamat = ?
      WHERE id_supplier = ?
      `,
      [
        normalizedName,
        normalizedPhone,
        normalizedAddress,
        id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message:
          "Supplier tidak ditemukan",
      });
    }

    return res.status(200).json({
      message:
        "Data supplier berhasil diperbarui",
    });

  } catch (error) {
    console.error(
      "UPDATE SUPPLIER ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal memperbarui supplier",
    });
  }
};


// ======================================================
// DELETE SUPPLIER
// ======================================================

export const deleteSupplier = async (req, res) => {
  try {
    const { id } = req.params;

    // Jangan hapus supplier yang masih dipakai mobil
    const [used] = await db.execute(
      `
      SELECT id_mobil
      FROM mobil
      WHERE id_supplier = ?
      LIMIT 1
      `,
      [id]
    );

    if (used.length > 0) {
      return res.status(409).json({
        message:
          "Supplier tidak dapat dihapus karena masih digunakan oleh data mobil",
      });
    }

    const [result] = await db.execute(
      `
      DELETE FROM supplier
      WHERE id_supplier = ?
      `,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message:
          "Supplier tidak ditemukan",
      });
    }

    return res.status(200).json({
      message:
        "Supplier berhasil dihapus",
    });

  } catch (error) {
    console.error(
      "DELETE SUPPLIER ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal menghapus supplier",
    });
  }
};