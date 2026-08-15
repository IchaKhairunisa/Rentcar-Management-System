import {
  useEffect,
  useState,
} from "react";

import {
  Car,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import api from "../services/api";

const initialForm = {
  id_supplier: "",
  plat_nomor: "",
  merek: "",
  tipe: "",
  harga_harian: "",
  status: "tersedia",
};

function Mobil() {
  const [mobil, setMobil] = useState([]);
  const [supplier, setSupplier] = useState([]);

  const [search, setSearch] = useState("");

  const [form, setForm] = useState(initialForm);

  const [editingId, setEditingId] =
    useState(null);

  const [showModal, setShowModal] =
    useState(false);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");

  // ========================================
  // FETCH
  // ========================================
  const fetchData = async () => {
    try {
      setLoading(true);

      const [
        mobilResponse,
        supplierResponse,
      ] = await Promise.all([
        api.get("/mobil"),
        api.get("/supplier"),
      ]);

      setMobil(mobilResponse.data);
      setSupplier(supplierResponse.data);
    } catch (error) {
      console.error(error);

      setMessage(
        "Gagal memuat data mobil."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // ========================================
  // CREATE MODAL
  // ========================================
  const openCreateModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setShowModal(true);
  };

  // ========================================
  // EDIT MODAL
  // ========================================
  const openEditModal = (item) => {
    setEditingId(item.id_mobil);

    setForm({
      id_supplier:
        item.id_supplier || "",

      plat_nomor:
        item.plat_nomor || "",

      merek:
        item.merek || "",

      tipe:
        item.tipe || "",

      harga_harian:
        item.harga_harian || "",

      status:
        item.status || "tersedia",
    });

    setMessage("");
    setShowModal(true);
  };

  // ========================================
  // CLOSE
  // ========================================
  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
  };

  // ========================================
  // INPUT
  // ========================================
  const handleChange = (e) => {
    const {
      name,
      value,
    } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ========================================
  // SAVE
  // ========================================
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setMessage("");

      if (editingId) {
        await api.put(
          `/mobil/${editingId}`,
          form
        );
      } else {
        await api.post(
          "/mobil",
          form
        );
      }

      await fetchData();

      closeModal();
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Gagal menyimpan data mobil."
      );
    } finally {
      setSaving(false);
    }
  };

  // ========================================
  // DELETE
  // ========================================
  const handleDelete = async (item) => {
    const confirmDelete =
      window.confirm(
        `Hapus ${item.merek} ${item.tipe} (${item.plat_nomor})?`
      );

    if (!confirmDelete) return;

    try {
      await api.delete(
        `/mobil/${item.id_mobil}`
      );

      fetchData();
    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Gagal menghapus mobil."
      );
    }
  };

  // ========================================
  // FILTER
  // ========================================
  const filteredMobil =
    mobil.filter((item) => {
      const keyword =
        search.toLowerCase();

      return (
        item.plat_nomor
          ?.toLowerCase()
          .includes(keyword) ||

        item.merek
          ?.toLowerCase()
          .includes(keyword) ||

        item.tipe
          ?.toLowerCase()
          .includes(keyword)
      );
    });

  // ========================================
  // RUPIAH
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

  return (
    <div className="data-page">

      {/* HEADER */}
      <div className="page-heading">

        <div>
          <p className="page-eyebrow">
            MASTER DATA
          </p>

          <h1>Data Mobil</h1>

          <p>
            Kelola kendaraan yang
            tersedia di Icha Rentcar.
          </p>
        </div>

        <button
          type="button"
          className="page-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={16} />

          Tambah Mobil
        </button>

      </div>


      {/* TABLE CARD */}
      <section className="data-card">

        <div className="data-toolbar">

          <div className="search-field">
            <Search size={16} />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Cari plat, merek, atau tipe..."
            />
          </div>

          <span className="data-count">
            {filteredMobil.length} mobil
          </span>

        </div>


        <div className="table-wrapper">

          <table className="data-table">

            <thead>
              <tr>
                <th>Mobil</th>
                <th>Plat Nomor</th>
                <th>Sumber</th>
                <th>Harga / Hari</th>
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
                    colSpan="6"
                    className="table-empty"
                  >
                    Memuat data...
                  </td>
                </tr>
              ) : filteredMobil.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="table-empty"
                  >
                    <Car
                      size={27}
                      strokeWidth={1.5}
                    />

                    <strong>
                      Belum ada mobil
                    </strong>

                    <span>
                      Tambahkan data
                      kendaraan pertama.
                    </span>
                  </td>
                </tr>
              ) : (
                filteredMobil.map(
                  (item) => (
                    <tr key={item.id_mobil}>

                      <td>
                        <div className="vehicle-cell">
                          <div className="vehicle-icon">
                            <Car size={17} />
                          </div>

                          <div>
                            <strong>
                              {item.merek}
                            </strong>

                            <span>
                              {item.tipe}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="plate-number">
                          {item.plat_nomor}
                        </span>
                      </td>

                      <td>
                        {item.nama_supplier
                          ? item.nama_supplier
                          : "Internal"}
                      </td>

                      <td>
                        {formatRupiah(
                          item.harga_harian
                        )}
                      </td>

                      <td>
                        <span
                          className={`
                            status-badge
                            ${item.status}
                          `}
                        >
                          {item.status ===
                          "tidak_tersedia"
                            ? "Tidak tersedia"
                            : item.status}
                        </span>
                      </td>

                      <td>
                        <div className="table-actions">

                          <button
                            type="button"
                            className="table-action edit"
                            title="Edit"
                            onClick={() =>
                              openEditModal(
                                item
                              )
                            }
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            type="button"
                            className="table-action delete"
                            title="Hapus"
                            onClick={() =>
                              handleDelete(
                                item
                              )
                            }
                          >
                            <Trash2 size={15} />
                          </button>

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


      {/* =====================================
          MODAL
      ====================================== */}
      {showModal && (
        <div className="modal-overlay">

          <div className="modal-card">

            <div className="modal-header">

              <div>
                <h2>
                  {editingId
                    ? "Edit Mobil"
                    : "Tambah Mobil"}
                </h2>

                <p>
                  Lengkapi data kendaraan.
                </p>
              </div>

              <button
                type="button"
                className="modal-close"
                onClick={closeModal}
              >
                <X size={19} />
              </button>

            </div>


            <form onSubmit={handleSubmit}>

              <div className="modal-body">

                <div className="form-grid">

                  <div className="form-group">
                    <label>
                      Plat Nomor
                    </label>

                    <input
                      type="text"
                      name="plat_nomor"
                      value={form.plat_nomor}
                      onChange={handleChange}
                      placeholder="AA 1234 XX"
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>
                      Merek
                    </label>

                    <input
                      type="text"
                      name="merek"
                      value={form.merek}
                      onChange={handleChange}
                      placeholder="Toyota"
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>
                      Tipe
                    </label>

                    <input
                      type="text"
                      name="tipe"
                      value={form.tipe}
                      onChange={handleChange}
                      placeholder="Avanza"
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>
                      Harga Harian
                    </label>

                    <input
                      type="number"
                      name="harga_harian"
                      value={
                        form.harga_harian
                      }
                      onChange={handleChange}
                      placeholder="350000"
                      min="0"
                      required
                    />
                  </div>


                  <div className="form-group">
                    <label>
                      Sumber Kendaraan
                    </label>

                    <select
                      name="id_supplier"
                      value={
                        form.id_supplier
                      }
                      onChange={handleChange}
                    >
                      <option value="">
                        Internal Icha Rentcar
                      </option>

                      {supplier.map(
                        (item) => (
                          <option
                            key={
                              item.id_supplier
                            }
                            value={
                              item.id_supplier
                            }
                          >
                            {item.nama}
                          </option>
                        )
                      )}
                    </select>
                  </div>


                  <div className="form-group">
                    <label>
                      Status
                    </label>

                    <select
                      name="status"
                      value={form.status}
                      onChange={handleChange}
                    >
                      <option value="tersedia">
                        Tersedia
                      </option>

                      <option value="disewa">
                        Disewa
                      </option>

                      <option value="tidak_tersedia">
                        Tidak tersedia
                      </option>
                    </select>
                  </div>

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
                    : editingId
                      ? "Simpan Perubahan"
                      : "Tambah Mobil"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default Mobil;