import {
  LayoutDashboard,
  Users,
  Car,
  CalendarDays,
  CreditCard,
  Building2,
  FileText,
  LogOut,
} from "lucide-react";

import {
  NavLink,
  useNavigate,
} from "react-router-dom";

function Sidebar() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/");
  };

  const menuItems = [
    {
      label: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      label: "Pelanggan",
      path: "/pelanggan",
      icon: Users,
    },
    {
      label: "Mobil",
      path: "/mobil",
      icon: Car,
    },
    {
      label: "Pemesanan",
      path: "/pemesanan",
      icon: CalendarDays,
    },
    {
      label: "Transaksi",
      path: "/transaksi",
      icon: CreditCard,
    },
    {
      label: "Supplier",
      path: "/supplier",
      icon: Building2,
    },
    {
      label: "Laporan",
      path: "/laporan",
      icon: FileText,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">
          IR
        </div>

        <div>
          <h2>ICHA RENTCAR</h2>
          <span>Management System</span>
        </div>
      </div>

      <div className="sidebar-section">
        <span className="sidebar-section-title">
          MENU UTAMA
        </span>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${
                    isActive ? "active" : ""
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          <span>Keluar</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;