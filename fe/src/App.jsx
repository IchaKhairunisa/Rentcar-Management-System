import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import AuthPage from "./pages/AuthPage";
import Dashboard from "./pages/Dashboard";
import Mobil from "./pages/Mobil";
import Pelanggan from "./pages/Pelanggan";
import Supplier from "./pages/Supplier";
import Pemesanan from "./pages/Pemesanan";

import ProtectedRoute from "./components/ProtectedRoute";
import AppLayout from "./components/layout/AppLayout";

function App() {
  const token = localStorage.getItem("token");

  return (
    <Routes>

      {/* =========================
          AUTH
      ========================= */}
      <Route
        path="/"
        element={
          token ? (
            <Navigate
              to="/dashboard"
              replace
            />
          ) : (
            <AuthPage />
          )
        }
      />

      {/* =========================
          PROTECTED AREA
      ========================= */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/mobil"
          element={<Mobil />}
        />

        <Route
          path="/pelanggan"
          element={<Pelanggan />}
        />

        <Route
          path="/supplier"
          element={<Supplier />}
        />

        <Route
          path="/pemesanan"
          element={<Pemesanan />}
        />

      </Route>

      {/* =========================
          FALLBACK
      ========================= */}
      <Route
        path="*"
        element={
          <Navigate
            to={
              token
                ? "/dashboard"
                : "/"
            }
            replace
          />
        }
      />

    </Routes>
  );
}

export default App;