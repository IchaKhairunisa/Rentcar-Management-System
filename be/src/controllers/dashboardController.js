import db from "../config/db.js";

// ======================================================
// DASHBOARD SUMMARY
// ======================================================

export const getDashboardSummary = async (req, res) => {
  try {
    // Total mobil
    const [mobilRows] = await db.execute(`
      SELECT COUNT(*) AS total
      FROM mobil
    `);

    // Mobil tersedia
    const [tersediaRows] = await db.execute(`
      SELECT COUNT(*) AS total
      FROM mobil
      WHERE status = 'tersedia'
    `);

    // Total pelanggan
    const [pelangganRows] = await db.execute(`
      SELECT COUNT(*) AS total
      FROM pelanggan
    `);

    // Pemesanan aktif
    const [pemesananRows] = await db.execute(`
      SELECT COUNT(*) AS total
      FROM pemesanan
      WHERE status = 'aktif'
    `);

    // Pendapatan bulan ini
    const [pendapatanRows] = await db.execute(`
      SELECT
        COALESCE(SUM(jumlah), 0) AS total
      FROM transaksi
      WHERE YEAR(tgl_transaksi) = YEAR(CURDATE())
      AND MONTH(tgl_transaksi) = MONTH(CURDATE())
    `);

    // Jumlah status armada
    const [statusMobilRows] = await db.execute(`
      SELECT
        status,
        COUNT(*) AS total
      FROM mobil
      GROUP BY status
    `);

    const statusArmada = {
      tersedia: 0,
      disewa: 0,
      tidak_tersedia: 0,
    };

    statusMobilRows.forEach((item) => {
      statusArmada[item.status] = Number(item.total);
    });

    return res.status(200).json({
      totalMobil: Number(mobilRows[0].total),
      mobilTersedia: Number(tersediaRows[0].total),
      totalPelanggan: Number(pelangganRows[0].total),
      pemesananAktif: Number(pemesananRows[0].total),
      pendapatanBulanIni: Number(
        pendapatanRows[0].total
      ),
      statusArmada,
    });
  } catch (error) {
    console.error(
      "DASHBOARD SUMMARY ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal mengambil ringkasan dashboard",
    });
  }
};


// ======================================================
// PEMESANAN TERBARU
// ======================================================

export const getRecentBookings = async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT
        p.id_pemesanan,
        p.tgl_pesan,
        p.status,
        pl.nama AS pelanggan,
        COUNT(dp.id_detail) AS jumlah_mobil
      FROM pemesanan p

      JOIN pelanggan pl
        ON p.id_pelanggan = pl.id_pelanggan

      LEFT JOIN detail_pemesanan dp
        ON p.id_pemesanan = dp.id_pemesanan

      GROUP BY
        p.id_pemesanan,
        p.tgl_pesan,
        p.status,
        pl.nama

      ORDER BY
        p.id_pemesanan DESC

      LIMIT 5
    `);

    return res.status(200).json(rows);
  } catch (error) {
    console.error(
      "RECENT BOOKINGS ERROR:",
      error
    );

    return res.status(500).json({
      message:
        "Gagal mengambil pemesanan terbaru",
    });
  }
};