const TaskFilters = ({
  search,
  setSearch,
  status,
  setStatus,
  priority,
  setPriority,
  department,
  setDepartment,
  openModal,
}) => {
  return (
    <div className="bg-white shadow-md rounded-xl p-5 mb-6">

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

        {/* Search */}

        <input
          type="text"
          placeholder="Search Task..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        {/* Status */}

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>

        {/* Priority */}

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Priority</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Urgent">Urgent</option>
        </select>

        {/* Department */}

        <select
          value={department}
          onChange={(e) => setDepartment(e.target.value)}
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Departments</option>
          <option value="Housekeeping">Housekeeping</option>
          <option value="Reception">Reception</option>
          <option value="Maintenance">Maintenance</option>
          <option value="Security">Security</option>
          <option value="Laundry">Laundry</option>
          <option value="Kitchen">Kitchen</option>
        </select>

        {/* Button */}

        <button
          onClick={openModal}
          className="bg-blue-600 text-white rounded-lg px-4 py-2 hover:bg-blue-700"
        >
          + Add Task
        </button>

      </div>

    </div>
  );
};

export default TaskFilters;
