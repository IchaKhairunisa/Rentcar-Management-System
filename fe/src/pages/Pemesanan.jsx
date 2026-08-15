import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  CalendarDays,
  Plus,
  Search,
  X,
  Car,
  Trash2,
} from "lucide-react";

import api from "../services/api";


const emptyDetail = {
  id_mobil: "",
  tgl_pinjam: "",
  tgl_kembali: "",
};


const initialForm = {
  id_pelanggan: "",
  tgl_pesan:
    new Date()
      .toISOString()
      .slice(0, 10),

  status: "pending",
  catatan: "",

  details: [
    { ...emptyDetail },
  ],
};


function Pemesanan() {

  const [pemesanan, setPemesanan] =
    useState([]);

  const [pelanggan, setPelanggan] =
    useState([]);

  const [mobil, setMobil] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [form, setForm] =
    useState(initialForm);

  const [showModal, setShowModal] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");


  // =====================================
  // FETCH
  // =====================================

  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        pemesananRes,
        pelangganRes,
        mobilRes,
      ] = await Promise.all([
        api.get("/pemesanan"),
        api.get("/pelanggan"),
        api.get("/mobil"),
      ]);

      setPemesanan(
        pemesananRes.data
      );

      setPelanggan(
        pelangganRes.data
      );

      setMobil(
        mobilRes.data
      );

    } catch (error) {
      console.error(error);

      setMessage(
        "Gagal memuat data pemesanan."
      );

    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchData();
  }, []);


  // =====================================
  // DETAIL FORM
  // =====================================

  const updateDetail = (
    index,
    name,
    value
  ) => {
    setForm((prev) => {
      const details = [
        ...prev.details
      ];

      details[index] = {
        ...details[index],
        [name]: value,
      };

      return {
        ...prev,
        details,
      };
    });
  };


  const addDetail = () => {
    setForm((prev) => ({
      ...prev,

      details: [
        ...prev.details,
        { ...emptyDetail },
      ],
    }));
  };


  const removeDetail = (
    index
  ) => {
    setForm((prev) => ({
      ...prev,

      details:
        prev.details.filter(
          (_, i) =>
            i !== index
        ),
    }));
  };


  // =====================================
  // OPEN / CLOSE
  // =====================================

  const openCreate = () => {
    setForm({
      ...initialForm,

      details: [
        { ...emptyDetail },
      ],
    });

    setMessage("");
    setShowModal(true);
  };


  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setMessage("");
  };


  // =====================================
  // SUBMIT
  // =====================================

  const handleSubmit =
  async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      await api.post(
        "/pemesanan",
        form
      );

      setShowModal(false);

      await fetchData();

    } catch (error) {
      setMessage(
        error.response
          ?.data
          ?.message ||
        "Gagal membuat pemesanan."
      );

    } finally {
      setSaving(false);
    }
  };


  // =====================================
  // CANCEL
  // =====================================

  const handleCancel =
  async (item) => {
    const yes =
      window.confirm(
        `Batalkan pemesanan #${item.id_pemesanan}?`
      );

    if (!yes) return;


    try {
      await api.patch(
        `/pemesanan/${item.id_pemesanan}/cancel`
      );

      await fetchData();

    } catch (error) {
      alert(
        error.response
          ?.data
          ?.message ||
        "Gagal membatalkan pemesanan."
      );
    }
  };


  // =====================================
  // SEARCH
  // =====================================

  const filtered =
    useMemo(() => {

      const keyword =
        search
          .trim()
          .toLowerCase();


      if (!keyword) {
        return pemesanan;
      }


      return pemesanan.filter(
        (item) =>
          item.pelanggan
            ?.toLowerCase()
            .includes(keyword) ||

          item.no_hp
            ?.toLowerCase()
            .includes(keyword) ||

          String(
            item.id_pemesanan
          ).includes(keyword)
      );

    }, [
      search,
      pemesanan,
    ]);


  const formatRupiah =
  (value) => {
    return new Intl
      .NumberFormat(
        "id-ID",
        {
          style: "currency",
          currency: "IDR",
          minimumFractionDigits: 0,
        }
      )
      .format(value || 0);
  };


  return (
    <div className="data-page">

      <div className="page-heading">

        <div>
          <p className="page-eyebrow">
            RENTAL
          </p>

          <h1>
            Pemesanan
          </h1>

          <p>
            Kelola jadwal pemesanan
            kendaraan Icha Rentcar.
          </p>
        </div>


        <button
          className="page-primary-button"
          onClick={openCreate}
        >
          <Plus size={16} />

          Buat Pemesanan
        </button>

      </div>


      <section className="data-card">

        <div className="data-toolbar">

          <div className="search-field">
            <Search size={16} />

            <input
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Cari pelanggan atau ID pemesanan..."
            />
          </div>

          <span className="data-count">
            {filtered.length}
            {" "}
            pemesanan
          </span>

        </div>


        <div className="table-wrapper">

          <table className="data-table">

            <thead>
              <tr>
                <th>ID</th>
                <th>Pelanggan</th>
                <th>Tanggal Pesan</th>
                <th>Mobil</th>
                <th>Total</th>
                <th>Status</th>
                <th className="table-action-header">
                  Aksi
                </th>
              </tr>
            </thead>


            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="7"
                    className="table-empty"
                  >
                    Memuat data...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="table-empty"
                  >
                    <CalendarDays
                      size={27}
                      strokeWidth={1.5}
                    />

                    <strong>
                      Belum ada pemesanan
                    </strong>

                    <span>
                      Buat pemesanan
                      kendaraan pertama.
                    </span>
                  </td>
                </tr>
              ) : (

                filtered.map(
                  (item) => (

                    <tr
                      key={
                        item.id_pemesanan
                      }
                    >

                      <td>
                        <strong>
                          #{item.id_pemesanan}
                        </strong>
                      </td>


                      <td>
                        <div className="booking-customer">

                          <strong>
                            {item.pelanggan}
                          </strong>

                          <span>
                            {item.no_hp}
                          </span>

                        </div>
                      </td>


                      <td>
                        {String(
                          item.tgl_pesan
                        ).slice(0, 10)}
                      </td>


                      <td>
                        {item.jumlah_mobil}
                      </td>


                      <td>
                        {formatRupiah(
                          item.total
                        )}
                      </td>


                      <td>
                        <span
                          className={`
                            booking-status
                            ${item.status}
                          `}
                        >
                          {item.status}
                        </span>
                      </td>


                      <td>
                        <div className="table-actions">

                          {item.status !==
                            "dibatalkan" &&
                           item.status !==
                            "selesai" && (

                            <button
                              className="table-action delete"
                              title="Batalkan"
                              onClick={() =>
                                handleCancel(
                                  item
                                )
                              }
                            >
                              <X size={15} />
                            </button>

                          )}

                        </div>
                      </td>

                    </tr>
                  )
                )
              )}

            </tbody>

          </table>

        </div>

      </section>


      {/* ==============================
          CREATE MODAL
      ============================== */}

      {showModal && (

        <div className="modal-overlay">

          <div className="modal-card booking-modal">

            <div className="modal-header">

              <div>
                <h2>
                  Buat Pemesanan
                </h2>

                <p>
                  Pilih pelanggan,
                  kendaraan, dan jadwal sewa.
                </p>
              </div>


              <button
                className="modal-close"
                onClick={closeModal}
              >
                <X size={19} />
              </button>

            </div>


            <form
              onSubmit={
                handleSubmit
              }
            >

              <div className="modal-body">

                <div className="form-grid">

                  <div className="form-group">
                    <label>
                      Pelanggan
                    </label>

                    <select
                      value={
                        form.id_pelanggan
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,

                          id_pelanggan:
                            e.target.value,
                        })
                      }
                      required
                    >
                      <option value="">
                        Pilih pelanggan
                      </option>

                      {pelanggan.map(
                        (item) => (

                          <option
                            key={
                              item.id_pelanggan
                            }
                            value={
                              item.id_pelanggan
                            }
                          >
                            {item.nama}
                            {" — "}
                            {item.no_hp}
                          </option>

                        )
                      )}

                    </select>
                  </div>


                  <div className="form-group">
                    <label>
                      Tanggal Pesan
                    </label>

                    <input
                      type="date"
                      value={
                        form.tgl_pesan
                      }
                      onChange={(e) =>
                        setForm({
                          ...form,

                          tgl_pesan:
                            e.target.value,
                        })
                      }
                      required
                    />
                  </div>

                </div>


                <div className="form-group">
                  <label>
                    Catatan
                  </label>

                  <textarea
                    value={
                      form.catatan
                    }
                    onChange={(e) =>
                      setForm({
                        ...form,

                        catatan:
                          e.target.value,
                      })
                    }
                    rows="3"
                    placeholder="Catatan pemesanan (opsional)"
                  />
                </div>


                <div className="booking-detail-header">

                  <div>
                    <strong>
                      Kendaraan
                    </strong>

                    <span>
                      Pilih satu atau beberapa
                      kendaraan.
                    </span>
                  </div>


                  <button
                    type="button"
                    className="secondary-button"
                    onClick={addDetail}
                  >
                    <Plus size={14} />
                    Tambah Kendaraan
                  </button>

                </div>


                <div className="booking-detail-list">

                  {form.details.map(
                    (
                      detail,
                      index
                    ) => (

                    <div
                      className="booking-detail-card"
                      key={index}
                    >

                      <div className="booking-detail-number">
                        {index + 1}
                      </div>


                      <div className="booking-detail-fields">

                        <div className="form-group">
                          <label>
                            Mobil
                          </label>

                          <select
                            value={
                              detail.id_mobil
                            }
                            onChange={(e) =>
                              updateDetail(
                                index,
                                "id_mobil",
                                e.target.value
                              )
                            }
                            required
                          >

                            <option value="">
                              Pilih mobil
                            </option>

                            {mobil.map(
                              (item) => (

                                <option
                                  key={
                                    item.id_mobil
                                  }
                                  value={
                                    item.id_mobil
                                  }
                                  disabled={
                                    item.status ===
                                    "tidak_tersedia"
                                  }
                                >
                                  {item.merek}
                                  {" "}
                                  {item.tipe}
                                  {" — "}
                                  {item.plat_nomor}
                                </option>

                              )
                            )}

                          </select>
                        </div>


                        <div className="form-group">
                          <label>
                            Mulai Sewa
                          </label>

                          <input
                            type="date"
                            value={
                              detail.tgl_pinjam
                            }
                            onChange={(e) =>
                              updateDetail(
                                index,
                                "tgl_pinjam",
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>


                        <div className="form-group">
                          <label>
                            Selesai Sewa
                          </label>

                          <input
                            type="date"
                            min={
                              detail.tgl_pinjam ||
                              undefined
                            }
                            value={
                              detail.tgl_kembali
                            }
                            onChange={(e) =>
                              updateDetail(
                                index,
                                "tgl_kembali",
                                e.target.value
                              )
                            }
                            required
                          />
                        </div>

                      </div>


                      {form.details.length > 1 && (

                        <button
                          type="button"
                          className="remove-detail-button"
                          onClick={() =>
                            removeDetail(
                              index
                            )
                          }
                        >
                          <Trash2
                            size={15}
                          />
                        </button>

                      )}

                    </div>

                  ))}

                </div>


                {message && (
                  <div className="form-error-message">
                    {message}
                  </div>
                )}

              </div>


              <div className="modal-footer">

                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Batal
                </button>


                <button
                  type="submit"
                  className="page-primary-button"
                  disabled={saving}
                >
                  {saving
                    ? "Menyimpan..."
                    : "Simpan Pemesanan"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default Pemesanan;