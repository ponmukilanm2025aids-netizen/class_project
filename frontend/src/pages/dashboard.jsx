import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../components/formschema/api";

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();

  const [user, setUser] = useState(location.state || null);
  const [loading, setLoading] = useState(true);
  const [projectStats, setProjectStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    onHold: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [tasksCount, setTasksCount] = useState(0);
  const [myTeam, setMyTeam] = useState(null);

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

  const loadUserDashboard = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [userRes, projectsRes, tasksRes, teamRes] = await Promise.allSettled([
        API.get("/api/users/getuserbyid", config),
        API.get("/api/projects", { ...config, params: { limit: 5 } }),
        API.get("/api/tasks", config),
        API.get("/api/teams/my-team", config),
      ]);

      if (userRes.status === "fulfilled" && userRes.value.data?.data) {
        setUser(userRes.value.data.data);
      }

      if (projectsRes.status === "fulfilled") {
        setProjectStats(
          projectsRes.value.data.stats || {
            total: 0,
            active: 0,
            completed: 0,
            onHold: 0,
          }
        );
        setRecentProjects(projectsRes.value.data.projects || []);
      }

      if (tasksRes.status === "fulfilled") {
        setTasksCount(tasksRes.value.data.tasks?.length || 0);
      }

      if (teamRes.status === "fulfilled") {
        setMyTeam(teamRes.value.data.team || null);
      } else {
        setMyTeam(null);
      }
    } catch (error) {
      console.error("Error loading user dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUserDashboard();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
      {/* Sidebar */}
      <aside className="w-full border-b border-gray-200 bg-white p-5 md:w-64 md:border-b-0 md:border-r">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800">User Panel</h2>
          <p className="text-xs text-gray-500">Project Management System</p>
        </div>

        <nav className="space-y-1.5">
          <Link to="/dashboard" className={navLinkClass("/dashboard")}>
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

          <Link to="/settings" className={navLinkClass("/settings")}>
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
        {loading ? (
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
              <p className="mt-3 text-sm text-gray-500">Loading dashboard...</p>
            </div>
          </div>
        ) : (
          <div>
            {/* Header */}
            <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Welcome{user?.name ? `, ${user.name}` : ""}
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  View your projects, collaborate with your team, and track tasks.
                </p>
              </div>

              <Link
                to="/projects"
                className="w-fit rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
              >
                View Projects →
              </Link>
            </div>

            {/* Stat Cards */}
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border-l-4 border-blue-500 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Total Projects
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-800">
                  {projectStats.total}
                </p>
              </div>

              <div className="rounded-xl border-l-4 border-indigo-600 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Active Projects
                </p>
                <p className="mt-2 text-3xl font-bold text-gray-800">
                  {projectStats.active}
                </p>
              </div>

              <div className="rounded-xl border-l-4 border-green-500 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-gray-500">Total Tasks</p>
                <p className="mt-2 text-3xl font-bold text-gray-800">
                  {tasksCount}
                </p>
              </div>

              <div className="rounded-xl border-l-4 border-purple-500 bg-white p-5 shadow-sm">
                <p className="text-sm font-medium text-gray-500">My Team</p>
                <p className="mt-2 truncate text-lg font-bold text-gray-800">
                  {myTeam ? myTeam.teamName : "Not Joined"}
                </p>
              </div>
            </div>

            {/* Quick Access Module Cards */}
            <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              <Link
                to="/projects"
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">📁</span>
                  <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                    {projectStats.total} Projects
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-gray-800">
                  Projects
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  View all projects, assigned teams, technologies, and deadlines.
                </p>
              </Link>

              <Link
                to="/team"
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">👥</span>
                  <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
                    {myTeam?.members?.length || 0} Members
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-gray-800">Teams</h2>
                <p className="mt-1 text-sm text-gray-500">
                  View your team members and manage team invitations.
                </p>
              </Link>

              <Link
                to="/tasks"
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">✅</span>
                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    {tasksCount} Tasks
                  </span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-gray-800">Tasks</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Check assigned tasks and update task progress.
                </p>
              </Link>
            </div>

            {/* Recent Projects */}
            <div className="rounded-xl bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-800">
                  Recent Projects
                </h2>
                <Link
                  to="/projects"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  View All →
                </Link>
              </div>

              {recentProjects.length === 0 ? (
                <p className="py-6 text-center text-sm text-gray-500">
                  No projects available yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-100 text-xs uppercase text-gray-600">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Project Name</th>
                        <th className="px-4 py-3">Team</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3">Progress</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {recentProjects.map((project) => (
                        <tr key={project._id} className="hover:bg-gray-50">
                          <td className="px-4 py-3 font-medium text-blue-600">
                            {project.projectId}
                          </td>
                          <td className="px-4 py-3 font-medium text-gray-800">
                            {project.name}
                          </td>
                          <td className="px-4 py-3 text-gray-600">
                            {project.assignedTeam?.teamName || "Not Assigned"}
                          </td>
                          <td className="px-4 py-3 text-gray-700">
                            {project.status}
                          </td>
                          <td className="px-4 py-3 text-gray-700">
                            {project.progress || 0}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default Dashboard;
