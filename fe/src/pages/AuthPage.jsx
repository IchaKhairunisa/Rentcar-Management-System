import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

function AuthPage() {
  const navigate = useNavigate();

  const [mode, setMode] = useState("loading");

  const [registerForm, setRegisterForm] = useState({
    nama: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [verificationEmail, setVerificationEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Cooldown resend OTP
  const [resendCooldown, setResendCooldown] = useState(0);

  // =====================================================
  // CEK STATUS ADMIN
  // =====================================================
  useEffect(() => {
    const checkSetup = async () => {
      try {
        const response = await api.get("/auth/setup-status");

        if (response.data.setupRequired) {
          setMode("register");
        } else {
          setMode("login");
        }
      } catch (error) {
        console.error(error);

        setMessage("Gagal terhubung ke server.");
        setMode("error");
      }
    };

    checkSetup();
  }, []);

  // =====================================================
  // COUNTDOWN RESEND OTP
  // =====================================================
  useEffect(() => {
    if (resendCooldown <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setResendCooldown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [resendCooldown]);

  // =====================================================
  // REGISTER
  // =====================================================
  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post(
        "/auth/register",
        registerForm
      );

      setVerificationEmail(response.data.email);

      // Mulai cooldown 60 detik
      setResendCooldown(60);

      setOtp("");
      setMode("verify");

      setMessage(
        "Kode OTP telah dikirim ke email kamu."
      );
    } catch (error) {
      const data = error.response?.data;

      // Kalau akun pending sudah punya OTP
      if (
        data?.requiresVerification &&
        data?.email
      ) {
        setVerificationEmail(data.email);

        if (data.retryAfter) {
          setResendCooldown(data.retryAfter);
        }

        setMode("verify");

        setMessage(
          data.message ||
            "Masukkan kode OTP yang telah dikirim."
        );

        return;
      }

      setMessage(
        data?.message ||
          "Gagal membuat akun."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // VERIFY OTP
  // =====================================================
  const handleVerify = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setMessage(
        "Kode OTP harus terdiri dari 6 digit."
      );
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await api.post("/auth/verify-email", {
        email: verificationEmail,
        otp,
      });

      // Isi email login otomatis
      setLoginForm({
        email: verificationEmail,
        password: "",
      });

      // Bersihkan data OTP
      setOtp("");
      setResendCooldown(0);

      // Pindah mode ke login
      setMode("login");

      setMessage(
        "Email berhasil diverifikasi. Silakan masuk."
      );
    } catch (error) {
      setMessage(
        error.response?.data?.message ||
          "Kode OTP tidak valid."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // RESEND OTP
  // =====================================================
  const handleResendOtp = async () => {
    // Double protection frontend
    if (resendCooldown > 0 || loading) {
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      await api.post("/auth/resend-otp", {
        email: verificationEmail,
      });

      setOtp("");

      // Mulai cooldown lagi
      setResendCooldown(60);

      setMessage(
        "Kode OTP baru telah dikirim."
      );
    } catch (error) {
      const retryAfter =
        error.response?.data?.retryAfter;

      if (retryAfter) {
        setResendCooldown(retryAfter);
      }

      setMessage(
        error.response?.data?.message ||
          "Gagal mengirim ulang OTP."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOGIN
  // =====================================================
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const response = await api.post(
        "/auth/login",
        loginForm
      );

      localStorage.setItem(
        "token",
        response.data.token
      );

      localStorage.setItem(
        "user",
        JSON.stringify(response.data.user)
      );

      navigate("/dashboard");
    } catch (error) {
      const data = error.response?.data;

      // Login akun yang belum verified
      if (data?.requiresVerification) {
        const email =
          data.email || loginForm.email;

        setVerificationEmail(email);
        setOtp("");

        setMode("verify");

        setMessage(
          "Email belum diverifikasi. Masukkan kode OTP."
        );

        return;
      }

      setMessage(
        data?.message ||
          "Login gagal."
      );
    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================
  if (mode === "loading") {
    return (
      <div className="auth-loading">
        Memuat Icha Rentcar...
      </div>
    );
  }

  return (
    <div className="auth-page">

      {/* =====================================
          LEFT SIDE
      ====================================== */}
      <section className="auth-brand-panel">
        <div className="auth-brand-top">
          <div className="brand-mark">
            IR
          </div>

          <div>
            <h2>ICHA RENTCAR</h2>
            <span>
              Rental Management System
            </span>
          </div>
        </div>

        <div className="auth-brand-content">
          <span className="auth-eyebrow">
            SISTEM MANAJEMEN RENTAL MOBIL
          </span>

          <h1>
            Operasional rental
            <br />
            lebih terorganisir.
          </h1>

          <p>
            Kelola kendaraan, pelanggan,
            pemesanan, penjadwalan,
            transaksi, dan laporan
            dalam satu sistem.
          </p>
        </div>

        <p className="auth-brand-footer">
          Icha Rentcar · Magelang
        </p>
      </section>

      {/* =====================================
          RIGHT SIDE
      ====================================== */}
      <section className="auth-form-panel">
        <div className="auth-box">

          {/* =================================
              REGISTER
          ================================== */}
          {mode === "register" && (
            <>
              <span className="auth-form-eyebrow">
                INITIAL SETUP
              </span>

              <h2>
                Buat akun administrator
              </h2>

              <p className="auth-description">
                Buat akun administrator pertama
                untuk mengakses sistem
                Icha Rentcar.
              </p>

              <form onSubmit={handleRegister}>

                <div className="form-group">
                  <label>
                    Nama Lengkap
                  </label>

                  <input
                    type="text"
                    value={registerForm.nama}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        nama: e.target.value,
                      })
                    }
                    placeholder="Masukkan nama lengkap"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>

                  <input
                    type="email"
                    value={registerForm.email}
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        email: e.target.value,
                      })
                    }
                    placeholder="nama@email.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>

                  <input
                    type="password"
                    value={
                      registerForm.password
                    }
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="Minimal 8 karakter"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>
                    Konfirmasi Password
                  </label>

                  <input
                    type="password"
                    value={
                      registerForm.confirmPassword
                    }
                    onChange={(e) =>
                      setRegisterForm({
                        ...registerForm,
                        confirmPassword:
                          e.target.value,
                      })
                    }
                    placeholder="Ulangi password"
                    required
                  />
                </div>

                {message && (
                  <div className="auth-message">
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-primary-button"
                  disabled={loading}
                >
                  {loading
                    ? "Memproses..."
                    : "Buat Akun"}
                </button>

              </form>
            </>
          )}

          {/* =================================
              VERIFY OTP
          ================================== */}
          {mode === "verify" && (
            <>
              <span className="auth-form-eyebrow">
                EMAIL VERIFICATION
              </span>

              <h2>
                Verifikasi email
              </h2>

              <p className="auth-description">
                Kami telah mengirimkan kode
                verifikasi 6 digit ke
              </p>

              <strong
                className="verification-email"
              >
                {verificationEmail}
              </strong>

              <form onSubmit={handleVerify}>

                <div className="otp-wrapper">
                  <input
                    className="otp-input"
                    type="text"
                    inputMode="numeric"
                    maxLength="6"
                    value={otp}
                    onChange={(e) => {
                      const value =
                        e.target.value.replace(
                          /\D/g,
                          ""
                        );

                      setOtp(value);
                    }}
                    placeholder="000000"
                    autoFocus
                    required
                  />
                </div>

                {message && (
                  <div className="auth-message">
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-primary-button"
                  disabled={loading}
                >
                  {loading
                    ? "Memverifikasi..."
                    : "Verifikasi Email"}
                </button>

              </form>

              <button
                type="button"
                className={`resend-button ${
                  resendCooldown > 0
                    ? "disabled"
                    : ""
                }`}
                onClick={handleResendOtp}
                disabled={
                  loading ||
                  resendCooldown > 0
                }
              >
                {resendCooldown > 0 ? (
                  <span>
                    Kirim ulang kode dalam{" "}
                    <strong>
                      {resendCooldown}s
                    </strong>
                  </span>
                ) : (
                  <span>
                    Belum menerima kode?{" "}
                    <strong>
                      Kirim ulang
                    </strong>
                  </span>
                )}
              </button>
            </>
          )}

          {/* =================================
              LOGIN
          ================================== */}
          {mode === "login" && (
            <>
              <span className="auth-form-eyebrow">
                ADMINISTRATOR
              </span>

              <h2>
                Selamat datang
              </h2>

              <p className="auth-description">
                Masuk untuk mengakses sistem
                manajemen Icha Rentcar.
              </p>

              <form onSubmit={handleLogin}>

                <div className="form-group">
                  <label>Email</label>

                  <input
                    type="email"
                    value={loginForm.email}
                    onChange={(e) =>
                      setLoginForm({
                        ...loginForm,
                        email: e.target.value,
                      })
                    }
                    placeholder="nama@email.com"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>

                  <input
                    type="password"
                    value={loginForm.password}
                    onChange={(e) =>
                      setLoginForm({
                        ...loginForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="Masukkan password"
                    required
                  />
                </div>

                {message && (
                  <div className="auth-message">
                    {message}
                  </div>
                )}

                <button
                  type="submit"
                  className="auth-primary-button"
                  disabled={loading}
                >
                  {loading
                    ? "Memproses..."
                    : "Masuk"}
                </button>

              </form>
            </>
          )}

          {/* =================================
              ERROR
          ================================== */}
          {mode === "error" && (
            <>
              <h2>Koneksi gagal</h2>

              <p className="auth-description">
                Tidak dapat terhubung
                ke server. Pastikan backend
                Icha Rentcar sedang berjalan.
              </p>

              {message && (
                <div className="auth-message">
                  {message}
                </div>
              )}
            </>
          )}

        </div>
      </section>
    </div>
  );
}

export default AuthPage;