function Dashboard() {
  const user = JSON.parse(
    localStorage.getItem("user")
  );

  return (
    <div style={{ padding: "40px" }}>
      <h1>Dashboard</h1>

      <p>
        Selamat datang, {user?.nama}.
      </p>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");

          window.location.href = "/";
        }}
      >
        Logout
      </button>
    </div>
  );
}

export default Dashboard;