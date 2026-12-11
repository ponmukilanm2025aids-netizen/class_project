
const TaskDetailsModal = ({ isOpen, onClose, task }) => {
  if (!isOpen || !task) return null;

  const getStatusColor = (status) => {
    switch (status) {
      case "Pending":
        return "bg-yellow-100 text-yellow-700";
      case "In Progress":
        return "bg-blue-100 text-blue-700";
      case "Completed":
        return "bg-green-100 text-green-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Low":
        return "bg-green-100 text-green-700";
      case "Medium":
        return "bg-yellow-100 text-yellow-700";
      case "High":
        return "bg-orange-100 text-orange-700";
      case "Urgent":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString("en-GB")
      : "Not available";
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

      <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-xl bg-white p-6 shadow-xl">

        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Task Details
            </h2>
            <p className="text-sm text-gray-500">
              {task.taskId}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-red-500"
          >
            &times;
          </button>
        </div>

        {/* Task Information */}
        <div className="space-y-5">

          <div>
            <p className="text-sm text-gray-500">Project</p>
            <p className="font-medium text-blue-600">
              {task.project
                ? `${task.project.projectId} - ${task.project.name}`
                : "No project linked"}
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Task Title</p>
            <h3 className="font-semibold text-gray-800">
              {task.title}
            </h3>
          </div>

          <div>
            <p className="text-sm text-gray-500">Description</p>
            <p className="text-gray-700">
              {task.description || "No description provided"}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">

            <div>
              <p className="text-sm text-gray-500">Assigned To</p>
              <p className="font-medium">
                {task.assignedTo?.name || "Not assigned"}
              </p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Priority</p>
              <span className={`inline-block rounded-full px-3 py-1 text-sm ${getPriorityColor(task.priority)}`}>
                {task.priority}
              </span>
            </div>

            <div>
              <p className="text-sm text-gray-500">Status</p>
              <span className={`inline-block rounded-full px-3 py-1 text-sm ${getStatusColor(task.status)}`}>
                {task.status}
              </span>
            </div>

            <div>
              <p className="text-sm text-gray-500">Due Date</p>
              <p className="font-medium">{formatDate(task.dueDate)}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Created At</p>
              <p className="font-medium">{formatDate(task.createdAt)}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Completed At</p>
              <p className="font-medium">{formatDate(task.completedAt)}</p>
            </div>

          </div>

        </div>

        {/* Footer */}
        <div className="mt-7 flex justify-end">
          <button
            onClick={onClose}
            className="rounded-lg bg-gray-800 px-5 py-2 text-white hover:bg-gray-700"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default TaskDetailsModal;
