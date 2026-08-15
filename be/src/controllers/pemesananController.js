import db from "../config/db.js";


// ======================================================
// HITUNG JUMLAH HARI
// ======================================================

const hitungJumlahHari = (
  tglPinjam,
  tglKembali
) => {
  const start = new Date(
    `${tglPinjam}T00:00:00`
  );

  const end = new Date(
    `${tglKembali}T00:00:00`
  );

  const diff =
    end.getTime() -
    start.getTime();

  return (
    Math.floor(
      diff / (1000 * 60 * 60 * 24)
    ) + 1
  );
};


// ======================================================
// CEK KONFLIK JADWAL MOBIL
// ======================================================

const cekKonflikMobil = async (
  connection,
  idMobil,
  tglPinjam,
  tglKembali,
  excludePemesanan = null
) => {
  let query = `
    SELECT
      dp.id_detail,
      p.id_pemesanan,
      pl.nama AS pelanggan,
      dp.tgl_pinjam,
      dp.tgl_kembali

    FROM detail_pemesanan dp

    JOIN pemesanan p
      ON dp.id_pemesanan =
         p.id_pemesanan

    JOIN pelanggan pl
      ON p.id_pelanggan =
         pl.id_pelanggan

    WHERE dp.id_mobil = ?

    AND p.status != 'dibatalkan'

    AND (
      dp.tgl_pinjam <= ?
      AND
      dp.tgl_kembali >= ?
    )
  `;

  const params = [
    idMobil,
    tglKembali,
    tglPinjam,
  ];

  if (excludePemesanan) {
    query += `
      AND p.id_pemesanan != ?
    `;

    params.push(excludePemesanan);
  }

  query += `
    LIMIT 1
  `;

  const [rows] =
    await connection.execute(
      query,
      params
    );

  return rows[0] || null;
};


// ======================================================
// GET ALL PEMESANAN
// ======================================================

export const getAllPemesanan =
async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        p.id_pemesanan,
        p.id_user,
        p.id_pelanggan,
        p.tgl_pesan,
        p.status,
        p.catatan,

        pl.nama AS pelanggan,
        pl.no_hp,

        COUNT(
          dp.id_detail
        ) AS jumlah_mobil,

        COALESCE(
          SUM(
            dp.subtotal +
            dp.biaya_overtime
          ),
          0
        ) AS total

      FROM pemesanan p

      JOIN pelanggan pl
        ON p.id_pelanggan =
           pl.id_pelanggan

      LEFT JOIN detail_pemesanan dp
        ON p.id_pemesanan =
           dp.id_pemesanan

      GROUP BY
        p.id_pemesanan,
        p.id_user,
        p.id_pelanggan,
        p.tgl_pesan,
        p.status,
        p.catatan,
        pl.nama,
        pl.no_hp

      ORDER BY
        p.id_pemesanan DESC
    `);

    return res.status(200).json(rows);

  } catch (error) {
    console.error(
      "GET PEMESANAN ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal mengambil data pemesanan",
    });
  }
};


// ======================================================
// GET PEMESANAN BY ID
// ======================================================

export const getPemesananById =
async (req, res) => {
  try {
    const { id } = req.params;

    const [pemesananRows] =
      await db.execute(
        `
        SELECT
          p.*,
          pl.nama AS pelanggan,
          pl.no_hp

        FROM pemesanan p

        JOIN pelanggan pl
          ON p.id_pelanggan =
             pl.id_pelanggan

        WHERE p.id_pemesanan = ?

        LIMIT 1
        `,
        [id]
      );

    if (
      pemesananRows.length === 0
    ) {
      return res.status(404).json({
        message:
          "Pemesanan tidak ditemukan",
      });
    }

    const [details] =
      await db.execute(
        `
        SELECT
          dp.id_detail,
          dp.id_mobil,
          dp.tgl_pinjam,
          dp.tgl_kembali,
          dp.jumlah_hari,
          dp.harga_harian,
          dp.subtotal,
          dp.durasi_overtime,
          dp.biaya_overtime,

          m.plat_nomor,
          m.merek,
          m.tipe

        FROM detail_pemesanan dp

        JOIN mobil m
          ON dp.id_mobil =
             m.id_mobil

        WHERE dp.id_pemesanan = ?

        ORDER BY
          dp.id_detail ASC
        `,
        [id]
      );

    return res.status(200).json({
      ...pemesananRows[0],
      details,
    });

  } catch (error) {
    console.error(
      "GET PEMESANAN DETAIL ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal mengambil detail pemesanan",
    });
  }
};


// ======================================================
// CREATE PEMESANAN
// ======================================================

export const createPemesanan =
async (req, res) => {
  const connection =
    await db.getConnection();

  try {
    await connection.beginTransaction();

    const {
      id_pelanggan,
      tgl_pesan,
      status = "pending",
      catatan,
      details,
    } = req.body;

    const idUser =
      req.user?.id_user;


    // ----------------------------
    // VALIDASI USER
    // ----------------------------

    if (!idUser) {
      await connection.rollback();

      return res.status(401).json({
        message:
          "User tidak terautentikasi",
      });
    }


    // ----------------------------
    // VALIDASI PELANGGAN
    // ----------------------------

    if (!id_pelanggan) {
      await connection.rollback();

      return res.status(400).json({
        message:
          "Pelanggan wajib dipilih",
      });
    }


    const [pelangganRows] =
      await connection.execute(
        `
        SELECT id_pelanggan
        FROM pelanggan
        WHERE id_pelanggan = ?
        LIMIT 1
        `,
        [id_pelanggan]
      );

    if (
      pelangganRows.length === 0
    ) {
      await connection.rollback();

      return res.status(404).json({
        message:
          "Pelanggan tidak ditemukan",
      });
    }


    // ----------------------------
    // VALIDASI DETAIL
    // ----------------------------

    if (
      !Array.isArray(details) ||
      details.length === 0
    ) {
      await connection.rollback();

      return res.status(400).json({
        message:
          "Minimal satu mobil harus dipilih",
      });
    }


    // Cegah mobil yang sama dipilih
    // dua kali dalam satu pemesanan
    const selectedMobilIds =
      details.map(
        (item) =>
          String(item.id_mobil)
      );

    const uniqueMobilIds =
      new Set(selectedMobilIds);

    if (
      uniqueMobilIds.size !==
      selectedMobilIds.length
    ) {
      await connection.rollback();

      return res.status(400).json({
        message:
          "Mobil yang sama tidak boleh dipilih lebih dari satu kali",
      });
    }


    const detailFinal = [];


    // ==================================================
    // VALIDASI SETIAP MOBIL
    // ==================================================

    for (
      const detail of details
    ) {
      const {
        id_mobil,
        tgl_pinjam,
        tgl_kembali,
      } = detail;


      if (
        !id_mobil ||
        !tgl_pinjam ||
        !tgl_kembali
      ) {
        await connection.rollback();

        return res.status(400).json({
          message:
            "Mobil, tanggal pinjam, dan tanggal kembali wajib diisi",
        });
      }


      const jumlahHari =
        hitungJumlahHari(
          tgl_pinjam,
          tgl_kembali
        );


      if (
        !Number.isFinite(jumlahHari) ||
        jumlahHari <= 0
      ) {
        await connection.rollback();

        return res.status(400).json({
          message:
            "Tanggal kembali tidak boleh sebelum tanggal pinjam",
        });
      }


      // --------------------------
      // AMBIL MOBIL DARI DB
      // --------------------------

      const [mobilRows] =
        await connection.execute(
          `
          SELECT
            id_mobil,
            merek,
            tipe,
            plat_nomor,
            harga_harian,
            status

          FROM mobil

          WHERE id_mobil = ?

          LIMIT 1
          `,
          [id_mobil]
        );


      if (
        mobilRows.length === 0
      ) {
        await connection.rollback();

        return res.status(404).json({
          message:
            "Mobil tidak ditemukan",
        });
      }


      const mobil =
        mobilRows[0];


      if (
        mobil.status ===
        "tidak_tersedia"
      ) {
        await connection.rollback();

        return res.status(409).json({
          message:
            `${mobil.merek} ${mobil.tipe} (${mobil.plat_nomor}) sedang tidak tersedia`,
        });
      }


      // --------------------------
      // CEK KONFLIK JADWAL
      // --------------------------

      const konflik =
        await cekKonflikMobil(
          connection,
          id_mobil,
          tgl_pinjam,
          tgl_kembali
        );


      if (konflik) {
        await connection.rollback();

        return res.status(409).json({
          message:
            `${mobil.merek} ${mobil.tipe} (${mobil.plat_nomor}) sudah dipesan pada ${konflik.tgl_pinjam} sampai ${konflik.tgl_kembali}`,

          conflict: {
            id_pemesanan:
              konflik.id_pemesanan,

            pelanggan:
              konflik.pelanggan,

            tgl_pinjam:
              konflik.tgl_pinjam,

            tgl_kembali:
              konflik.tgl_kembali,
          },
        });
      }


      const hargaHarian =
        Number(
          mobil.harga_harian
        );


      const subtotal =
        hargaHarian *
        jumlahHari;


      detailFinal.push({
        id_mobil:
          Number(id_mobil),

        tgl_pinjam,
        tgl_kembali,

        jumlah_hari:
          jumlahHari,

        harga_harian:
          hargaHarian,

        subtotal,
      });
    }


    // ==================================================
    // INSERT PEMESANAN
    // ==================================================

    const tanggalPesan =
      tgl_pesan ||
      new Date()
        .toISOString()
        .slice(0, 10);


    const [result] =
      await connection.execute(
        `
        INSERT INTO pemesanan
        (
          id_user,
          id_pelanggan,
          tgl_pesan,
          status,
          catatan
        )

        VALUES (?, ?, ?, ?, ?)
        `,
        [
          idUser,
          id_pelanggan,
          tanggalPesan,
          status,
          catatan?.trim() ||
            null,
        ]
      );


    const idPemesanan =
      result.insertId;


    // ==================================================
    // INSERT DETAIL PEMESANAN
    // ==================================================

    for (
      const detail of detailFinal
    ) {
      await connection.execute(
        `
        INSERT INTO detail_pemesanan
        (
          id_pemesanan,
          id_mobil,
          tgl_pinjam,
          tgl_kembali,
          jumlah_hari,
          harga_harian,
          subtotal,
          durasi_overtime,
          biaya_overtime
        )

        VALUES
        (?, ?, ?, ?, ?, ?, ?, 0, 0)
        `,
        [
          idPemesanan,
          detail.id_mobil,
          detail.tgl_pinjam,
          detail.tgl_kembali,
          detail.jumlah_hari,
          detail.harga_harian,
          detail.subtotal,
        ]
      );
    }


    await connection.commit();


    return res.status(201).json({
      message:
        "Pemesanan berhasil dibuat",

      id_pemesanan:
        idPemesanan,
    });

  } catch (error) {
    await connection.rollback();

    console.error(
      "CREATE PEMESANAN ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal membuat pemesanan",
    });

  } finally {
    connection.release();
  }
};


// ======================================================
// CANCEL PEMESANAN
// ======================================================

export const cancelPemesanan =
async (req, res) => {
  try {
    const { id } = req.params;

    const [rows] =
      await db.execute(
        `
        SELECT
          id_pemesanan,
          status

        FROM pemesanan

        WHERE id_pemesanan = ?

        LIMIT 1
        `,
        [id]
      );


    if (rows.length === 0) {
      return res.status(404).json({
        message:
          "Pemesanan tidak ditemukan",
      });
    }


    if (
      rows[0].status ===
      "selesai"
    ) {
      return res.status(409).json({
        message:
          "Pemesanan yang sudah selesai tidak dapat dibatalkan",
      });
    }


    if (
      rows[0].status ===
      "dibatalkan"
    ) {
      return res.status(409).json({
        message:
          "Pemesanan sudah dibatalkan",
      });
    }


    await db.execute(
      `
      UPDATE pemesanan

      SET status =
        'dibatalkan'

      WHERE id_pemesanan = ?
      `,
      [id]
    );


    return res.status(200).json({
      message:
        "Pemesanan berhasil dibatalkan",
    });

  } catch (error) {
    console.error(
      "CANCEL PEMESANAN ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal membatalkan pemesanan",
    });
  }
};