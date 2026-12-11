import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

function Admin() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const navLinkClass = (path) => {
    const isActive = location.pathname === path;
    return `flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition ${
      isActive
        ? "bg-blue-600 text-white shadow-sm"
        : "text-gray-700 hover:bg-blue-50 hover:text-blue-600"
    }`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
      {/* Sidebar */}
      <aside className="w-full border-b border-gray-200 bg-white p-5 md:w-64 md:border-b-0 md:border-r">
        <div className="mb-6 flex items-center justify-between md:block">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Admin Panel</h2>
            <p className="text-xs text-gray-500">Project Management System</p>
          </div>
        </div>

        <nav className="space-y-1.5">
          <Link
            to="/adminlayout/admindashboard"
            className={navLinkClass("/adminlayout/admindashboard")}
          >
            <span>📊</span>
            <span>Dashboard</span>
          </Link>

          <Link to="/projects" className={navLinkClass("/projects")}>
            <span>📁</span>
            <span>Projects</span>
          </Link>

          <Link to="/team" className={navLinkClass("/team")}>
            <span>👥</span>
            <span>Teams</span>
          </Link>

          <Link to="/tasks" className={navLinkClass("/tasks")}>
            <span>✅</span>
            <span>Tasks</span>
          </Link>

          <Link
            to="/adminlayout/userDetails"
            className={navLinkClass("/adminlayout/userDetails")}
          >
            <span>🧑‍💼</span>
            <span>User Details</span>
          </Link>

          <Link
            to="/adminlayout/settings"
            className={navLinkClass("/adminlayout/settings")}
          >
            <span>⚙️</span>
            <span>Settings</span>
          </Link>
        </nav>

        <div className="mt-8 border-t border-gray-200 pt-4">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <span>🚪</span>
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  );
}

export default Admin;
