import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../components/formschema/api";

function Admindashboard() {
  const [loading, setLoading] = useState(true);
  const [projectStats, setProjectStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    onHold: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [tasksCount, setTasksCount] = useState(0);
  const [teamsCount, setTeamsCount] = useState(0);
  const [usersCount, setUsersCount] = useState(0);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [projectsRes, teamsRes, tasksRes, usersRes] = await Promise.allSettled([
        API.get("/api/projects", { ...config, params: { limit: 5 } }),
        API.get("/api/projects/teams", config),
        API.get("/api/tasks", config),
        API.get("/api/users/getUsers", config),
      ]);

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

      if (teamsRes.status === "fulfilled") {
        setTeamsCount(teamsRes.value.data.teams?.length || 0);
      }

      if (tasksRes.status === "fulfilled") {
        setTasksCount(tasksRes.value.data.tasks?.length || 0);
      }

      if (usersRes.status === "fulfilled") {
        setUsersCount(usersRes.value.data.data?.length || 0);
      }
    } catch (error) {
      console.error("Error loading admin dashboard:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <p className="mt-3 text-sm text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage projects, assign teams, oversee tasks, and monitor progress.
          </p>
        </div>

        <Link
          to="/projects"
          className="w-fit rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
        >
          Manage Projects →
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border-l-4 border-blue-500 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Projects</p>
          <p className="mt-2 text-3xl font-bold text-gray-800">
            {projectStats.total}
          </p>
        </div>

        <div className="rounded-xl border-l-4 border-indigo-600 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Active Projects</p>
          <p className="mt-2 text-3xl font-bold text-gray-800">
            {projectStats.active}
          </p>
        </div>

        <div className="rounded-xl border-l-4 border-green-500 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">Total Tasks</p>
          <p className="mt-2 text-3xl font-bold text-gray-800">{tasksCount}</p>
        </div>

        <div className="rounded-xl border-l-4 border-purple-500 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-gray-500">
            Teams / Users
          </p>
          <p className="mt-2 text-3xl font-bold text-gray-800">
            {teamsCount} / {usersCount}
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
              Create & Assign
            </span>
          </div>
          <h2 className="mt-4 text-lg font-bold text-gray-800">Projects</h2>
          <p className="mt-1 text-sm text-gray-500">
            Create projects, assign teams, update status, and track deadlines.
          </p>
        </Link>

        <Link
          to="/team"
          className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:border-blue-400 hover:shadow-md"
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl">👥</span>
            <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-semibold text-purple-700">
              {teamsCount} Teams
            </span>
          </div>
          <h2 className="mt-4 text-lg font-bold text-gray-800">Teams</h2>
          <p className="mt-1 text-sm text-gray-500">
            View teams, members, and manage team invitations.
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
            Assign and monitor tasks across team members.
          </p>
        </Link>
      </div>

      {/* Recent Projects */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-800">Recent Projects</h2>
          <Link
            to="/projects"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            View All →
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            No projects created yet.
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
                    <td className="px-4 py-3 text-gray-700">{project.status}</td>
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
  );
}

export default Admindashboard;
