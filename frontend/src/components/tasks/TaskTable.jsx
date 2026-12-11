
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";

const TaskTable = ({
  tasks,
  onEdit,
  onDelete,
  onStatusChange,
  onView,
  isAdmin = false,
}) => {
  // Priority badge colors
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

  // Status badge colors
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

  return (
    <div className="bg-white shadow rounded-xl overflow-x-auto">

      <table className="min-w-full">

        {/* Table Header */}
        <thead className="bg-gray-100">

          <tr>
            <th className="px-5 py-3 text-left">Task ID</th>
            <th className="px-5 py-3 text-left">Project</th>
            <th className="px-5 py-3 text-left">Title</th>
            <th className="px-5 py-3 text-left">Assigned To</th>
            <th className="px-5 py-3 text-left">Priority</th>
            <th className="px-5 py-3 text-left">Status</th>
            <th className="px-5 py-3 text-left">Due Date</th>
            <th className="px-5 py-3 text-center">Actions</th>
          </tr>

        </thead>

        {/* Table Body */}
        <tbody>

          {tasks.length === 0 ? (

            <tr>
              <td
                colSpan="8"
                className="text-center py-6 text-gray-500"
              >
                No Tasks Found
              </td>
            </tr>

          ) : (

            tasks.map((task) => (

              <tr
                key={task._id}
                className="border-t hover:bg-gray-50"
              >

                {/* Task ID */}
                <td className="px-5 py-4">
                  {task.taskId}
                </td>

                {/* Project */}
                <td className="px-5 py-4 text-sm text-gray-700">
                  {task.project ? (
                    <span>
                      <span className="font-medium text-blue-600">
                        {task.project.projectId}
                      </span>{" "}
                      - {task.project.name}
                    </span>
                  ) : (
                    <span className="text-gray-400">No Project</span>
                  )}
                </td>

                {/* Title */}
                <td className="px-5 py-4 font-medium">
                  {task.title}
                </td>

                {/* Assigned Employee */}
                <td className="px-5 py-4">
                  {task.assignedTo?.name || "Not Assigned"}
                </td>

                {/* Priority */}
                <td className="px-5 py-4">

                  <span
                    className={`px-3 py-1 rounded-full text-sm ${getPriorityColor(
                      task.priority
                    )}`}
                  >
                    {task.priority}
                  </span>

                </td>

                {/* Editable Status */}
                <td className="px-5 py-4">

                  <select
                    value={task.status}
                    onChange={(e) =>
                      onStatusChange(task._id, e.target.value)
                    }
                    className={`rounded-full px-3 py-2 text-sm font-medium border-0 outline-none cursor-pointer ${getStatusColor(
                      task.status
                    )}`}
                  >

                    <option value="Pending">
                      Pending
                    </option>

                    <option value="In Progress">
                      In Progress
                    </option>

                    <option value="Completed">
                      Completed
                    </option>

                    <option value="Cancelled">
                      Cancelled
                    </option>

                  </select>

                </td>

                {/* Due Date */}
                <td className="px-5 py-4">
                  {task.dueDate
                    ? new Date(task.dueDate).toLocaleDateString("en-GB")
                    : "No Date"}
                </td>

                {/* Actions */}
                <td className="px-5 py-4">

                  <div className="flex justify-center gap-3">
                    <button
                     onClick={() => onView(task)}
                         className="text-blue-600 hover:text-blue-800"
                   title="View Task"
                        >
                         <FaEye />
                               </button>

                    {isAdmin && (
                      <>
                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => onEdit(task)}
                          className="text-blue-600 hover:text-blue-800"
                          title="Edit Task"
                        >
                          <FaEdit size={18} />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => onDelete(task._id)}
                          className="text-red-600 hover:text-red-800"
                          title="Delete Task"
                        >
                          <FaTrash size={18} />
                        </button>
                      </>
                    )}

                  </div>

                </td>

              </tr>

            ))

          )}

        </tbody>

      </table>

    </div>
  );
};

export default TaskTable;
