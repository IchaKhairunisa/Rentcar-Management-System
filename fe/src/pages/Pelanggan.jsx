import {
  useEffect,
  useState,
} from "react";

import {
  Users,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Phone,
} from "lucide-react";

import api from "../services/api";


const initialForm = {
  nama: "",
  no_hp: "",
};


function Pelanggan() {
  const [pelanggan, setPelanggan] =
    useState([]);

  const [search, setSearch] =
    useState("");

  const [form, setForm] =
    useState(initialForm);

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

  const fetchPelanggan = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response =
        await api.get("/pelanggan");

      setPelanggan(response.data);

    } catch (error) {
      console.error(error);

      setMessage(
        "Gagal memuat data pelanggan."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchPelanggan();
  }, []);


  // ========================================
  // CREATE
  // ========================================

  const openCreateModal = () => {
    setEditingId(null);
    setForm(initialForm);
    setMessage("");
    setShowModal(true);
  };


  // ========================================
  // EDIT
  // ========================================

  const openEditModal = (item) => {
    setEditingId(
      item.id_pelanggan
    );

    setForm({
      nama: item.nama || "",
      no_hp: item.no_hp || "",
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
          `/pelanggan/${editingId}`,
          form
        );
      } else {
        await api.post(
          "/pelanggan",
          form
        );
      }

      await fetchPelanggan();

      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Gagal menyimpan pelanggan."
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
        `Hapus pelanggan ${item.nama}?`
      );

    if (!confirmDelete) return;

    try {
      await api.delete(
        `/pelanggan/${item.id_pelanggan}`
      );

      await fetchPelanggan();

    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Gagal menghapus pelanggan."
      );
    }
  };


  // ========================================
  // SEARCH
  // ========================================

  const filteredPelanggan =
    pelanggan.filter((item) => {
      const keyword =
        search.toLowerCase();

      return (
        item.nama
          ?.toLowerCase()
          .includes(keyword) ||

        item.no_hp
          ?.toLowerCase()
          .includes(keyword)
      );
    });


  return (
    <div className="data-page">

      {/* =========================
          HEADER
      ========================= */}
      <div className="page-heading">

        <div>
          <p className="page-eyebrow">
            MASTER DATA
          </p>

          <h1>Data Pelanggan</h1>

          <p>
            Kelola data pelanggan
            Icha Rentcar.
          </p>
        </div>


        <button
          type="button"
          className="page-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={16} />

          Tambah Pelanggan
        </button>

      </div>


      {/* =========================
          TABLE CARD
      ========================= */}
      <section className="data-card">

        <div className="data-toolbar">

          <div className="search-field">
            <Search size={16} />

            <input
              type="text"
              value={search}
              onChange={(e) =>
                setSearch(
                  e.target.value
                )
              }
              placeholder="Cari nama atau nomor telepon..."
            />
          </div>

          <span className="data-count">
            {filteredPelanggan.length}
            {" "}
            pelanggan
          </span>

        </div>


        <div className="table-wrapper">

          <table className="data-table">

            <thead>
              <tr>
                <th>Pelanggan</th>
                <th>Nomor Telepon</th>

                <th className="table-action-header">
                  Aksi
                </th>
              </tr>
            </thead>


            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="3"
                    className="table-empty"
                  >
                    Memuat data...
                  </td>
                </tr>
              ) : filteredPelanggan.length === 0 ? (
                <tr>
                  <td
                    colSpan="3"
                    className="table-empty"
                  >
                    <Users
                      size={27}
                      strokeWidth={1.5}
                    />

                    <strong>
                      Belum ada pelanggan
                    </strong>

                    <span>
                      Tambahkan data
                      pelanggan pertama.
                    </span>
                  </td>
                </tr>
              ) : (
                filteredPelanggan.map(
                  (item) => (
                    <tr
                      key={
                        item.id_pelanggan
                      }
                    >

                      <td>
                        <div className="customer-cell">

                          <div className="customer-avatar">
                            {item.nama
                              ?.charAt(0)
                              .toUpperCase()}
                          </div>

                          <strong>
                            {item.nama}
                          </strong>

                        </div>
                      </td>


                      <td>
                        <div className="phone-cell">

                          <Phone
                            size={14}
                            strokeWidth={1.7}
                          />

                          <span>
                            {item.no_hp}
                          </span>

                        </div>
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
                            <Pencil
                              size={15}
                            />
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
                            <Trash2
                              size={15}
                            />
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


      {/* =========================
          MODAL
      ========================= */}
      {showModal && (
        <div className="modal-overlay">

          <div className="modal-card small-modal">

            <div className="modal-header">

              <div>
                <h2>
                  {editingId
                    ? "Edit Pelanggan"
                    : "Tambah Pelanggan"}
                </h2>

                <p>
                  Lengkapi data pelanggan.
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

                <div className="form-group">
                  <label>
                    Nama Lengkap
                  </label>

                  <input
                    type="text"
                    name="nama"
                    value={form.nama}
                    onChange={handleChange}
                    placeholder="Nama pelanggan"
                    required
                  />
                </div>


                <div className="form-group">
                  <label>
                    Nomor Telepon
                  </label>

                  <input
                    type="tel"
                    name="no_hp"
                    value={form.no_hp}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    required
                  />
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
                      : "Tambah Pelanggan"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default Pelanggan;