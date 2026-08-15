import {
  Bell,
  ChevronDown,
} from "lucide-react";

function Header() {
  let user = null;

  try {
    user = JSON.parse(
      localStorage.getItem("user")
    );
  } catch {
    user = null;
  }

  const getInitials = (name) => {
    if (!name) return "AD";

    return name
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="main-header">
      <div className="header-spacer" />

      <div className="header-actions">
        <button
          type="button"
          className="header-icon-button"
        >
          <Bell size={19} />
        </button>

        <div className="header-divider" />

        <button
          type="button"
          className="header-profile"
        >
          <div className="header-avatar">
            {getInitials(user?.nama)}
          </div>

          <div className="header-profile-info">
            <strong>
              {user?.nama || "Administrator"}
            </strong>
            <span>Administrator</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  );
}

export default Header;