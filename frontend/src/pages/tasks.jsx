import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import API from "../components/formschema/api";

import TaskStats from "../components/tasks/TaskStats";
import TaskFilters from "../components/tasks/TasksFilters";
import TaskTable from "../components/tasks/TaskTable";
import AddTaskModal from "../components/tasks/AddTaskModal";
import EditTaskModal from "../components/tasks/EditTaskModal";
import TaskDetailsModal from "../components/tasks/taskDetailsModal";

const Tasks = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialProjectId = searchParams.get("projectId") || "All";

  // States
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [employees, setEmployees] = useState([]);

  const [loading, setLoading] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // Filter states
  const [search, setSearch] = useState("");
  const [projectFilter, setProjectFilter] = useState(initialProjectId);
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");
  const [selectedTask, setSelectedTask] = useState(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [tasksPerPage] = useState(5);
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);

  // Get token and user role
  const token = localStorage.getItem("token");

  const getUserRole = () => {
    try {
      if (!token) return "user";
      const decoded = jwtDecode(token);
      return decoded?.role || "user";
    } catch {
      return "user";
    }
  };

  const isAdmin = getUserRole() === "admin";

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // Keep URL query param in sync when project filter changes
  const handleProjectFilterChange = (newProjectId) => {
    setProjectFilter(newProjectId);
    setCurrentPage(1);

    if (newProjectId === "All") {
      searchParams.delete("projectId");
      setSearchParams(searchParams);
    } else {
      setSearchParams({ projectId: newProjectId });
    }
  };

  const handleEditClick = (task) => {
    if (!isAdmin) return;
    setSelectedTask(task);
    setIsEditModalOpen(true);
  };

  const handleViewClick = (task) => {
    setSelectedTask(task);
    setIsDetailsModalOpen(true);
  };

  // Fetch all projects for project filter & assignment dropdown
  const fetchProjects = async () => {
    try {
      const response = await API.get("/api/projects", {
        ...config,
        params: { limit: 100 },
      });
      setProjects(response.data.projects || []);
    } catch (error) {
      console.error("Error fetching projects:", error);
    }
  };

  // Fetch tasks (filtered on backend when a specific project is selected)
  const fetchTasks = async () => {
    try {
      setLoading(true);

      const response = await API.get("/api/tasks", {
        ...config,
        params: projectFilter !== "All" ? { project: projectFilter } : {},
      });

      setTasks(response.data.tasks || []);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      alert(error.response?.data?.message || "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  };

  // Fetch employees (admin only, for assigning tasks)
  const fetchEmployees = async () => {
    if (!isAdmin) return;

    try {
      const response = await API.get("/api/users/getUsers", config);
      setEmployees(response.data.data || []);
    } catch (error) {
      console.error("Error fetching employees:", error);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await API.patch(
        `/api/tasks/${taskId}/status`,
        { status: newStatus },
        config
      );

      alert("Task status updated successfully!");

      fetchTasks();
    } catch (error) {
      console.error("Error updating status:", error);

      alert(error.response?.data?.message || "Failed to update task status");
    }
  };

  // Create task (admin only)
  const handleCreateTask = async (formData) => {
    if (!isAdmin) return;

    try {
      await API.post("/api/tasks", formData, config);

      alert("Task created successfully!");

      setIsAddModalOpen(false);

      fetchTasks();
    } catch (error) {
      console.error("Error creating task:", error);

      alert(error.response?.data?.message || "Failed to create task");
    }
  };

  const handleUpdateTask = async (formData) => {
    if (!isAdmin || !selectedTask) return;

    try {
      await API.put(`/api/tasks/${selectedTask._id}`, formData, config);

      alert("Task updated successfully!");

      setIsEditModalOpen(false);
      setSelectedTask(null);

      fetchTasks();
    } catch (error) {
      console.error("Error updating task:", error);

      alert(error.response?.data?.message || "Failed to update task");
    }
  };

  // Delete task (admin only)
  const handleDeleteTask = async (id) => {
    if (!isAdmin) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmDelete) return;

    try {
      await API.delete(`/api/tasks/${id}`, config);

      alert("Task deleted successfully!");

      fetchTasks();
    } catch (error) {
      console.error("Error deleting task:", error);

      alert(error.response?.data?.message || "Failed to delete task");
    }
  };

  // Load projects & employees once on mount
  useEffect(() => {
    fetchProjects();
    if (isAdmin) {
      fetchEmployees();
    }
  }, []);

  // Re-fetch tasks whenever selected project changes
  useEffect(() => {
    fetchTasks();
  }, [projectFilter]);

  const activeProject = projects.find((item) => item._id === projectFilter);

  // Search and filter tasks
  const filteredTasks = tasks.filter((task) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      task.title?.toLowerCase().includes(searchText) ||
      task.taskId?.toLowerCase().includes(searchText) ||
      task.assignedTo?.name?.toLowerCase().includes(searchText) ||
      task.project?.name?.toLowerCase().includes(searchText) ||
      task.project?.projectId?.toLowerCase().includes(searchText);

    const matchesStatus = status === "All" || task.status === status;

    const matchesPriority = priority === "All" || task.priority === priority;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const sortedTasks = [...filteredTasks].sort((a, b) => {
    let valueA = a[sortBy];
    let valueB = b[sortBy];

    if (sortBy === "dueDate" || sortBy === "createdAt") {
      valueA = new Date(valueA).getTime();
      valueB = new Date(valueB).getTime();
    } else {
      valueA = String(valueA || "").toLowerCase();
      valueB = String(valueB || "").toLowerCase();
    }

    if (valueA < valueB) {
      return sortOrder === "asc" ? -1 : 1;
    }

    if (valueA > valueB) {
      return sortOrder === "asc" ? 1 : -1;
    }

    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedTasks.length / tasksPerPage);

  const startIndex = (currentPage - 1) * tasksPerPage;

  const paginatedTasks = sortedTasks.slice(
    startIndex,
    startIndex + tasksPerPage
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Page Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <Link
            to={isAdmin ? "/adminlayout/admindashboard" : "/dashboard"}
            className="mb-2 inline-block text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Dashboard
          </Link>

          <h1 className="text-2xl font-bold text-gray-800">Task Management</h1>

          <p className="mt-1 text-sm text-gray-500">
            {isAdmin
              ? "Create, assign, and track project-based IT tasks across teams."
              : "View project tasks and update your task progress status."}
          </p>
        </div>

        <Link
          to="/projects"
          className="w-fit rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
        >
          View Projects
        </Link>
      </div>

      {/* Selected Project Banner */}
      {activeProject && (
        <div className="mb-6 flex flex-col justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase text-blue-600">
              Project Tasks — {activeProject.projectId}
            </p>
            <h2 className="text-lg font-bold text-gray-800">
              {activeProject.name}
            </h2>
            <p className="text-sm text-gray-600">
              Client: {activeProject.client} | Team:{" "}
              {activeProject.assignedTeam?.teamName || "Not Assigned"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => handleProjectFilterChange("All")}
            className="w-fit rounded-lg border border-blue-300 bg-white px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
          >
            Show All Projects
          </button>
        </div>
      )}

      {/* Task Statistics */}
      <TaskStats tasks={tasks} />

      {/* Search and Filters */}
      <div className="mt-6">
        <TaskFilters
          search={search}
          setSearch={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          projectFilter={projectFilter}
          setProjectFilter={handleProjectFilterChange}
          projects={projects}
          status={status}
          setStatus={(val) => {
            setStatus(val);
            setCurrentPage(1);
          }}
          priority={priority}
          setPriority={(val) => {
            setPriority(val);
            setCurrentPage(1);
          }}
          openModal={() => setIsAddModalOpen(true)}
          isAdmin={isAdmin}
        />
      </div>

      {/* Sorting Controls */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <label className="mr-2 font-medium">Sort By:</label>

          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setCurrentPage(1);
            }}
            className="rounded-lg border p-2"
          >
            <option value="createdAt">Created Date</option>
            <option value="dueDate">Due Date</option>
            <option value="title">Task Title</option>
            <option value="priority">Priority</option>
          </select>
        </div>

        <button
          onClick={() => {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
            setCurrentPage(1);
          }}
          className="rounded-lg border px-4 py-2 hover:bg-gray-100"
        >
          {sortOrder === "asc" ? "Ascending ↑" : "Descending ↓"}
        </button>
      </div>

      {/* Task Table */}
      <div className="mt-6 rounded-xl bg-white p-5 shadow-sm">
        {loading ? (
          <p className="py-10 text-center text-gray-500">Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <p className="py-10 text-center text-gray-500">No tasks found.</p>
        ) : (
          <TaskTable
            tasks={paginatedTasks}
            onEdit={handleEditClick}
            onDelete={handleDeleteTask}
            onStatusChange={handleStatusChange}
            onView={handleViewClick}
            isAdmin={isAdmin}
          />
        )}
      </div>

      {/* Pagination */}
      <div className="mt-6 flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Showing {sortedTasks.length === 0 ? 0 : startIndex + 1}
          {" - "}
          {Math.min(startIndex + tasksPerPage, sortedTasks.length)}
          {" of "}
          {sortedTasks.length} tasks
        </p>

        <div className="flex gap-2">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((prev) => prev - 1)}
            className="rounded-lg border px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          <span className="rounded-lg bg-blue-600 px-4 py-2 text-white">
            {currentPage} / {Math.max(totalPages, 1)}
          </span>

          <button
            disabled={currentPage >= totalPages || totalPages === 0}
            onClick={() => setCurrentPage((prev) => prev + 1)}
            className="rounded-lg border px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Add Task Modal (Admin only) */}
      {isAdmin && (
        <AddTaskModal
          isOpen={isAddModalOpen}
          onClose={() => setIsAddModalOpen(false)}
          onSubmit={handleCreateTask}
          projects={projects}
          selectedProjectId={projectFilter !== "All" ? projectFilter : ""}
          employees={employees}
        />
      )}

      {/* Edit Task Modal (Admin only) */}
      {isAdmin && (
        <EditTaskModal
          isOpen={isEditModalOpen}
          onClose={() => {
            setIsEditModalOpen(false);
            setSelectedTask(null);
          }}
          onSubmit={handleUpdateTask}
          task={selectedTask}
          projects={projects}
          employees={employees}
        />
      )}

      {/* View Task Details Modal */}
      <TaskDetailsModal
        isOpen={isDetailsModalOpen}
        onClose={() => {
          setIsDetailsModalOpen(false);
          setSelectedTask(null);
        }}
        task={selectedTask}
      />
    </div>
  );
};

export default Tasks;
