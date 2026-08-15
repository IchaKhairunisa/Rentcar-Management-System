import {
  Car,
  CalendarDays,
  CircleDollarSign,
  Users,
  ArrowUpRight,
} from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import api from "../services/api";

function Dashboard() {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  const [summary, setSummary] = useState({
    totalMobil: 0,
    mobilTersedia: 0,
    totalPelanggan: 0,
    pemesananAktif: 0,
    pendapatanBulanIni: 0,

    statusArmada: {
      tersedia: 0,
      disewa: 0,
      tidak_tersedia: 0,
    },
  });

  const [recentBookings, setRecentBookings] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");


  // ========================================
  // FETCH DASHBOARD
  // ========================================

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const [
          summaryResponse,
          bookingsResponse,
        ] = await Promise.all([
          api.get(
            "/dashboard/summary"
          ),

          api.get(
            "/dashboard/recent-bookings"
          ),
        ]);

        setSummary(
          summaryResponse.data
        );

        setRecentBookings(
          bookingsResponse.data
        );
      } catch (error) {
        console.error(error);

        setError(
          "Gagal memuat data dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);


  // ========================================
  // FORMAT RUPIAH
  // ========================================

  const formatRupiah = (value) => {
    return new Intl.NumberFormat(
      "id-ID",
      {
        style: "currency",
        currency: "IDR",
        minimumFractionDigits: 0,
      }
    ).format(value || 0);
  };


  // ========================================
  // FORMAT DATE
  // ========================================

  const formatDate = (value) => {
    if (!value) return "-";

    return new Intl.DateTimeFormat(
      "id-ID",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    ).format(new Date(value));
  };


  return (
    <div className="dashboard-page">

      {/* =========================
          HEADING
      ========================= */}
      <div className="page-heading">
        <div>
          <p className="page-eyebrow">
            OVERVIEW
          </p>

          <h1>Dashboard</h1>

          <p>
            Selamat datang kembali,{" "}
            <strong>
              {user?.nama ||
                "Administrator"}
            </strong>
            .
          </p>
        </div>

        <div className="dashboard-date">
          Hari ini
        </div>
      </div>


      {/* ERROR */}
      {error && (
        <div className="dashboard-error">
          {error}
        </div>
      )}


      {/* =========================
          STAT CARDS
      ========================= */}
      <section className="stat-grid">

        <article className="stat-card">
          <div className="stat-card-top">

            <div className="stat-icon">
              <Car size={20} />
            </div>

            <ArrowUpRight
              className="stat-arrow"
              size={17}
            />

          </div>

          <div className="stat-card-content">
            <span>Total Mobil</span>

            <strong>
              {loading
                ? "..."
                : summary.totalMobil}
            </strong>

            <small>
              {
                summary.mobilTersedia
              }{" "}
              kendaraan tersedia
            </small>
          </div>
        </article>


        <article className="stat-card">

          <div className="stat-card-top">
            <div className="stat-icon">
              <CalendarDays
                size={20}
              />
            </div>

            <ArrowUpRight
              className="stat-arrow"
              size={17}
            />
          </div>

          <div className="stat-card-content">
            <span>
              Pemesanan Aktif
            </span>

            <strong>
              {loading
                ? "..."
                : summary.pemesananAktif}
            </strong>

            <small>
              Sedang berlangsung
            </small>
          </div>

        </article>


        <article className="stat-card">

          <div className="stat-card-top">
            <div className="stat-icon">
              <CircleDollarSign
                size={20}
              />
            </div>

            <ArrowUpRight
              className="stat-arrow"
              size={17}
            />
          </div>

          <div className="stat-card-content">
            <span>
              Pendapatan
            </span>

            <strong className="money-value">
              {loading
                ? "..."
                : formatRupiah(
                    summary
                      .pendapatanBulanIni
                  )}
            </strong>

            <small>
              Bulan ini
            </small>
          </div>

        </article>


        <article className="stat-card">

          <div className="stat-card-top">
            <div className="stat-icon">
              <Users size={20} />
            </div>

            <ArrowUpRight
              className="stat-arrow"
              size={17}
            />
          </div>

          <div className="stat-card-content">
            <span>
              Total Pelanggan
            </span>

            <strong>
              {loading
                ? "..."
                : summary
                    .totalPelanggan}
            </strong>

            <small>
              Pelanggan terdaftar
            </small>
          </div>

        </article>

      </section>


      {/* =========================
          BOTTOM GRID
      ========================= */}
      <section className="dashboard-grid">

        {/* PEMESANAN */}
        <article
          className="
            dashboard-panel
            dashboard-orders
          "
        >

          <div className="panel-header">
            <div>
              <h2>
                Pemesanan Terbaru
              </h2>

              <p>
                Aktivitas pemesanan terbaru
                Icha Rentcar.
              </p>
            </div>

            <button type="button">
              Lihat semua
            </button>
          </div>


          {loading ? (
            <div className="empty-state">
              Memuat data...
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="empty-state">

              <CalendarDays
                size={28}
                strokeWidth={1.5}
              />

              <strong>
                Belum ada pemesanan
              </strong>

              <span>
                Pemesanan terbaru akan
                ditampilkan di sini.
              </span>

            </div>
          ) : (
            <div className="recent-bookings">

              {recentBookings.map(
                (booking) => (
                  <div
                    className="
                      recent-booking-row
                    "
                    key={
                      booking.id_pemesanan
                    }
                  >

                    <div>
                      <strong>
                        {booking.pelanggan}
                      </strong>

                      <span>
                        {
                          booking.jumlah_mobil
                        }{" "}
                        mobil ·{" "}
                        {formatDate(
                          booking.tgl_pesan
                        )}
                      </span>
                    </div>

                    <span
                      className={`
                        booking-status
                        ${booking.status}
                      `}
                    >
                      {booking.status}
                    </span>

                  </div>
                )
              )}

            </div>
          )}

        </article>


        {/* STATUS ARMADA */}
        <article className="dashboard-panel">

          <div className="panel-header">
            <div>
              <h2>
                Status Armada
              </h2>

              <p>
                Kondisi kendaraan
                saat ini.
              </p>
            </div>
          </div>


          <div className="fleet-status">

            <div className="fleet-row">
              <span>
                <i
                  className="
                    status-dot
                    available
                  "
                />

                Tersedia
              </span>

              <strong>
                {
                  summary
                    .statusArmada
                    ?.tersedia || 0
                }
              </strong>
            </div>


            <div className="fleet-row">
              <span>
                <i
                  className="
                    status-dot
                    rented
                  "
                />

                Disewa
              </span>

              <strong>
                {
                  summary
                    .statusArmada
                    ?.disewa || 0
                }
              </strong>
            </div>


            <div className="fleet-row">
              <span>
                <i
                  className="
                    status-dot
                    maintenance
                  "
                />

                Tidak tersedia
              </span>

              <strong>
                {
                  summary
                    .statusArmada
                    ?.tidak_tersedia ||
                  0
                }
              </strong>
            </div>

          </div>

        </article>

      </section>

    </div>
  );
}

export default Dashboard;
