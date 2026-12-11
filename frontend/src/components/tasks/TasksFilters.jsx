const TaskFilters = ({
  search,
  setSearch,
  projectFilter,
  setProjectFilter,
  projects = [],
  status,
  setStatus,
  priority,
  setPriority,
  openModal,
  isAdmin = false,
}) => {
  return (
    <div className="mb-6 rounded-xl bg-white p-5 shadow-md">
      <div
        className={`grid grid-cols-1 gap-4 ${
          isAdmin ? "md:grid-cols-5" : "md:grid-cols-4"
        }`}
      >
        {/* Search */}
        <input
          type="text"
          placeholder="Search Task or Project..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="rounded-lg border px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Project Filter */}
        <select
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="All">All Projects</option>
          {projects.map((project) => (
            <option key={project._id} value={project._id}>
              {project.projectId} - {project.name}
            </option>
          ))}
        </select>

        {/* Status */}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="All">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>

        {/* Priority */}
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="rounded-lg border px-4 py-2"
        >
          <option value="All">All Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>

        {/* Add Task Button (Admin Only) */}
        {isAdmin && (
          <button
            type="button"
            onClick={openModal}
            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
          >
            + Add Task
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskFilters;
