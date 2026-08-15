import {
  useEffect,
  useState,
} from "react";

import {
  Building2,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Phone,
  MapPin,
} from "lucide-react";

import api from "../services/api";


const initialForm = {
  nama: "",
  no_hp: "",
  alamat: "",
};


function Supplier() {
  const [supplier, setSupplier] =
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

  const fetchSupplier = async () => {
    try {
      setLoading(true);
      setMessage("");

      const response =
        await api.get("/supplier");

      setSupplier(response.data);

    } catch (error) {
      console.error(error);

      setMessage(
        "Gagal memuat data supplier."
      );
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchSupplier();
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
      item.id_supplier
    );

    setForm({
      nama: item.nama || "",
      no_hp: item.no_hp || "",
      alamat: item.alamat || "",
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
          `/supplier/${editingId}`,
          form
        );
      } else {
        await api.post(
          "/supplier",
          form
        );
      }

      await fetchSupplier();

      setShowModal(false);
      setEditingId(null);
      setForm(initialForm);

    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Gagal menyimpan supplier."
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
        `Hapus supplier ${item.nama}?`
      );

    if (!confirmDelete) return;

    try {
      await api.delete(
        `/supplier/${item.id_supplier}`
      );

      await fetchSupplier();

    } catch (error) {
      alert(
        error.response?.data?.message ||
          "Gagal menghapus supplier."
      );
    }
  };


  // ========================================
  // FILTER
  // ========================================

  const filteredSupplier =
    supplier.filter((item) => {
      const keyword =
        search.toLowerCase();

      return (
        item.nama
          ?.toLowerCase()
          .includes(keyword) ||

        item.no_hp
          ?.toLowerCase()
          .includes(keyword) ||

        item.alamat
          ?.toLowerCase()
          .includes(keyword)
      );
    });


  return (
    <div className="data-page">

      {/* HEADER */}
      <div className="page-heading">

        <div>
          <p className="page-eyebrow">
            MASTER DATA
          </p>

          <h1>Data Supplier</h1>

          <p>
            Kelola penyedia kendaraan eksternal
            Icha Rentcar.
          </p>
        </div>


        <button
          type="button"
          className="page-primary-button"
          onClick={openCreateModal}
        >
          <Plus size={16} />
          Tambah Supplier
        </button>

      </div>


      {/* TABLE */}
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
              placeholder="Cari nama, nomor telepon, atau alamat..."
            />
          </div>

          <span className="data-count">
            {filteredSupplier.length}
            {" "}
            supplier
          </span>

        </div>


        <div className="table-wrapper">

          <table className="data-table">

            <thead>
              <tr>
                <th>Supplier</th>
                <th>Nomor Telepon</th>
                <th>Alamat</th>

                <th className="table-action-header">
                  Aksi
                </th>
              </tr>
            </thead>


            <tbody>

              {loading ? (
                <tr>
                  <td
                    colSpan="4"
                    className="table-empty"
                  >
                    Memuat data...
                  </td>
                </tr>
              ) : filteredSupplier.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="table-empty"
                  >
                    <Building2
                      size={27}
                      strokeWidth={1.5}
                    />

                    <strong>
                      Belum ada supplier
                    </strong>

                    <span>
                      Tambahkan supplier
                      kendaraan eksternal.
                    </span>
                  </td>
                </tr>
              ) : (
                filteredSupplier.map(
                  (item) => (
                    <tr
                      key={
                        item.id_supplier
                      }
                    >

                      <td>
                        <div className="supplier-cell">

                          <div className="supplier-icon">
                            <Building2
                              size={16}
                            />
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
                        <div className="address-cell">
                          <MapPin
                            size={14}
                            strokeWidth={1.7}
                          />

                          <span>
                            {item.alamat || "-"}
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


      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay">

          <div className="modal-card small-modal">

            <div className="modal-header">

              <div>
                <h2>
                  {editingId
                    ? "Edit Supplier"
                    : "Tambah Supplier"}
                </h2>

                <p>
                  Lengkapi data supplier.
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
                    Nama Supplier
                  </label>

                  <input
                    type="text"
                    name="nama"
                    value={form.nama}
                    onChange={handleChange}
                    placeholder="Nama supplier"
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


                <div className="form-group">
                  <label>
                    Alamat
                  </label>

                  <textarea
                    name="alamat"
                    value={form.alamat}
                    onChange={handleChange}
                    placeholder="Alamat supplier"
                    rows="4"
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
                      : "Tambah Supplier"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default Supplier;