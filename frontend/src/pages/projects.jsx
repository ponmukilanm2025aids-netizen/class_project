import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import API from "../components/formschema/api";

import ProjectStats from "../components/projects/ProjectStats";
import ProjectTable from "../components/projects/ProjectTable";
import ProjectModal from "../components/projects/ProjectModal";
import ProjectDetailsModal from "../components/projects/ProjectDetailsModal";
import DeleteProjectModal from "../components/projects/DeleteProjectModal";
import UpdateProjectProgressModal from "../components/projects/UpdateProjectProgressModal";

const Projects = () => {
  // Project data & dropdown teams
  const [projects, setProjects] = useState([]);
  const [teams, setTeams] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    completed: 0,
    onHold: 0,
  });

  // Loading & action states
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Search, filter, sort, and pagination states
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [assignedTeam, setAssignedTeam] = useState("All");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProjects, setTotalProjects] = useState(0);
  const projectsPerPage = 5;

  // Modal states
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [updatingProgress, setUpdatingProgress] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  // Toast state (success / error)
  const [toast, setToast] = useState(null);

  // Check logged-in user role from JWT token
  const getUserRole = () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return "user";
      const decoded = jwtDecode(token);
      return decoded?.role || "user";
    } catch {
      return "user";
    }
  };

  const isAdmin = getUserRole() === "admin";

  // Auth header helper
  const getAuthConfig = () => {
    const token = localStorage.getItem("token");
    return {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
  };

  // Show success or error toast
  const showToast = (type, message) => {
    setToast({ type, message });
  };

  // Automatically dismiss toast after 3.5 seconds
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => clearTimeout(timer);
  }, [toast]);

  // Fetch all teams for dropdown and filter
  const fetchTeams = async () => {
    try {
      const response = await API.get("/api/projects/teams", getAuthConfig());
      setTeams(response.data.teams || []);
    } catch (error) {
      console.error("Error fetching teams:", error);
      showToast(
        "error",
        error.response?.data?.message || "Failed to load teams"
      );
    }
  };

  // Fetch projects with search, filters, sorting, and pagination
  const fetchProjects = async () => {
    try {
      setLoading(true);

      const response = await API.get("/api/projects", {
        ...getAuthConfig(),
        params: {
          search,
          status,
          priority,
          assignedTeam,
          sortBy,
          sortOrder,
          page: currentPage,
          limit: projectsPerPage,
        },
      });

      setProjects(response.data.projects || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalProjects(response.data.totalProjects || 0);
      setStats(
        response.data.stats || {
          total: 0,
          active: 0,
          completed: 0,
          onHold: 0,
        }
      );
    } catch (error) {
      console.error("Error fetching projects:", error);
      showToast(
        "error",
        error.response?.data?.message || "Failed to fetch projects"
      );
    } finally {
      setLoading(false);
    }
  };

  // Load teams once on mount
  useEffect(() => {
    fetchTeams();
  }, []);

  // Re-fetch projects whenever filters, search, sorting, or page changes
  useEffect(() => {
    fetchProjects();
  }, [search, status, priority, assignedTeam, sortBy, sortOrder, currentPage]);

  // Open Create Project modal
  const handleCreateClick = () => {
    setSelectedProject(null);
    setIsProjectModalOpen(true);
  };

  // Open Edit Project modal
  const handleEditClick = (project) => {
    setSelectedProject(project);
    setIsProjectModalOpen(true);
  };

  // Fetch single project details and open View modal
  const handleViewClick = async (project) => {
    try {
      const response = await API.get(
        `/api/projects/${project._id}`,
        getAuthConfig()
      );
      setSelectedProject(response.data.project || project);
      setIsDetailsModalOpen(true);
    } catch (error) {
      console.error("Error fetching project details:", error);
      showToast(
        "error",
        error.response?.data?.message || "Failed to load project details"
      );
    }
  };

  // Open Delete confirmation modal
  const handleDeleteClick = (project) => {
    setSelectedProject(project);
    setIsDeleteModalOpen(true);
  };

  // Open Update Status & Progress modal (Assigned team only)
  const handleProgressClick = (project) => {
    setSelectedProject(project);
    setIsProgressModalOpen(true);
  };

  // Update Status & Progress (Assigned team only)
  const handleUpdateProgress = async (progressData) => {
    if (!selectedProject) return;

    try {
      setUpdatingProgress(true);

      const response = await API.patch(
        `/api/projects/${selectedProject._id}/progress`,
        progressData,
        getAuthConfig()
      );

      showToast(
        "success",
        response.data.message || "Project status and progress updated!"
      );

      setIsProgressModalOpen(false);
      setSelectedProject(null);
      fetchProjects();
    } catch (error) {
      console.error("Error updating project progress:", error);
      showToast(
        "error",
        error.response?.data?.message ||
          "Failed to update project status and progress"
      );
    } finally {
      setUpdatingProgress(false);
    }
  };

  // Create or Update project
  const handleSaveProject = async (formData) => {
    try {
      setSubmitting(true);

      if (selectedProject) {
        const response = await API.patch(
          `/api/projects/${selectedProject._id}`,
          formData,
          getAuthConfig()
        );
        showToast(
          "success",
          response.data.message || "Project updated successfully!"
        );
      } else {
        const response = await API.post(
          "/api/projects",
          formData,
          getAuthConfig()
        );
        showToast(
          "success",
          response.data.message || "Project created successfully!"
        );
      }

      setIsProjectModalOpen(false);
      setSelectedProject(null);
      fetchProjects();
    } catch (error) {
      console.error("Error saving project:", error);
      showToast(
        "error",
        error.response?.data?.message || "Failed to save project"
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Confirm and Delete project
  const handleConfirmDelete = async () => {
    if (!selectedProject) return;

    try {
      setDeleting(true);

      const response = await API.delete(
        `/api/projects/${selectedProject._id}`,
        getAuthConfig()
      );

      showToast(
        "success",
        response.data.message || "Project deleted successfully!"
      );

      setIsDeleteModalOpen(false);
      setSelectedProject(null);

      // Move back one page if the last item on the current page was deleted
      if (projects.length === 1 && currentPage > 1) {
        setCurrentPage((prev) => prev - 1);
      } else {
        fetchProjects();
      }
    } catch (error) {
      console.error("Error deleting project:", error);
      showToast(
        "error",
        error.response?.data?.message || "Failed to delete project"
      );
    } finally {
      setDeleting(false);
    }
  };

  // Reset all search and filter controls
  const handleResetFilters = () => {
    setSearch("");
    setStatus("All");
    setPriority("All");
    setAssignedTeam("All");
    setSortBy("createdAt");
    setSortOrder("desc");
    setCurrentPage(1);
  };

  const startIndex = (currentPage - 1) * projectsPerPage;

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed right-5 top-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg ${
            toast.type === "success"
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            className="text-lg leading-none opacity-70 hover:opacity-100"
          >
            &times;
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to={isAdmin ? "/adminlayout/admindashboard" : "/dashboard"}
            className="mb-2 inline-block text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold text-gray-800">
            Project Management
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {isAdmin
              ? "Create, assign, monitor, and track all team projects."
              : "View assigned projects, team details, and project progress."}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={handleCreateClick}
            className="w-fit rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Create Project
          </button>
        )}
      </div>

      {/* Dashboard Stat Cards */}
      <ProjectStats stats={stats} />

      {/* Search & Filter Bar */}
      <div className="mb-5 rounded-xl bg-white p-5 shadow-sm">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {/* Search Input */}
          <input
            type="text"
            placeholder="Search by Name, Client, or ID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          {/* Status Filter */}
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Status</option>
            <option value="Planning">Planning</option>
            <option value="Active">Active</option>
            <option value="Testing">Testing</option>
            <option value="Completed">Completed</option>
            <option value="On Hold">On Hold</option>
            <option value="Cancelled">Cancelled</option>
          </select>

          {/* Priority Filter */}
          <select
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Priority</option>
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
            <option value="Critical">Critical</option>
          </select>

          {/* Assigned Team Filter */}
          <select
            value={assignedTeam}
            onChange={(e) => {
              setAssignedTeam(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="All">All Teams</option>
            {teams.map((team) => (
              <option key={team._id} value={team._id}>
                {team.teamName}
              </option>
            ))}
          </select>

          {/* Reset Filters Button */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
          >
            Reset Filters
          </button>
        </div>
      </div>

      {/* Sorting Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-700">
            Sort By:
          </label>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
          >
            <option value="createdAt">Created Date</option>
            <option value="deadline">Deadline</option>
            <option value="startDate">Start Date</option>
            <option value="name">Project Name</option>
            <option value="projectId">Project ID</option>
            <option value="client">Client</option>
            <option value="priority">Priority</option>
            <option value="status">Status</option>
            <option value="progress">Progress</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
            setCurrentPage(1);
          }}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
        >
          {sortOrder === "asc" ? "Ascending ↑" : "Descending ↓"}
        </button>
      </div>

      {/* Project Table / Loading / Empty State */}
      <div className="rounded-xl bg-white p-5 shadow-sm">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-14">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
            <p className="mt-3 text-sm text-gray-500">Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-lg border border-dashed border-gray-300 py-14 text-center">
            <p className="text-base font-semibold text-gray-700">
              No projects found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {isAdmin
                ? "Try adjusting your search or filters, or create a new project."
                : "No projects are assigned to your team yet, or none match your filters."}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={handleCreateClick}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                + Create Project
              </button>
            )}
          </div>
        ) : (
          <ProjectTable
            projects={projects}
            onView={handleViewClick}
            onEdit={handleEditClick}
            onDelete={handleDeleteClick}
            onUpdateProgress={handleProgressClick}
            isAdmin={isAdmin}
          />
        )}
      </div>

      {/* Pagination */}
      <div className="mt-6 flex flex-col items-center justify-between gap-4 sm:flex-row">
        <p className="text-sm text-gray-600">
          Showing {totalProjects === 0 ? 0 : startIndex + 1} -{" "}
          {Math.min(startIndex + projects.length, totalProjects)} of{" "}
          {totalProjects} projects
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">
            {currentPage} / {Math.max(totalPages, 1)}
          </span>

          <button
            type="button"
            disabled={currentPage >= totalPages || totalPages === 0}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Create / Edit Project Modal (Admin only) */}
      {isAdmin && (
        <ProjectModal
          isOpen={isProjectModalOpen}
          onClose={() => {
            setIsProjectModalOpen(false);
            setSelectedProject(null);
          }}
          onSubmit={handleSaveProject}
          project={selectedProject}
          teams={teams}
          submitting={submitting}
        />
      )}

      {/* View Project Details Modal */}
      <ProjectDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedProject(null);
        }}
        project={selectedProject}
        isAdmin={isAdmin}
        onUpdateProgress={handleProgressClick}
      />

      {/* Team-Only Update Status & Progress Modal */}
      {!isAdmin && (
        <UpdateProjectProgressModal
          isOpen={isProgressModalOpen}
          onClose={() => {
            setIsProgressModalOpen(false);
            setSelectedProject(null);
          }}
          onSubmit={handleUpdateProgress}
          project={selectedProject}
          updating={updatingProgress}
        />
      )}

      {/* Delete Project Confirmation Modal (Admin only) */}
      {isAdmin && (
        <DeleteProjectModal
          isOpen={isDeleteModalOpen}
          onClose={() => {
            setIsDeleteModalOpen(false);
            setSelectedProject(null);
          }}
          onConfirm={handleConfirmDelete}
          project={selectedProject}
          deleting={deleting}
        />
      )}
    </div>
  );
};

export default Projects;
