import { FaEdit, FaEye, FaTasks, FaTrash } from "react-icons/fa";
import { Link } from "react-router-dom";

const ProjectTable = ({
  projects,
  onView,
  onEdit,
  onDelete,
  onUpdateProgress,
  isAdmin = false,
}) => {
  // Priority badge styling
  const getPriorityColor = (priority) => {
    switch (priority) {
      case "Low":
        return "bg-green-100 text-green-700";
      case "Medium":
        return "bg-yellow-100 text-yellow-700";
      case "High":
        return "bg-orange-100 text-orange-700";
      case "Critical":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Status badge styling
  const getStatusColor = (status) => {
    switch (status) {
      case "Planning":
        return "bg-purple-100 text-purple-700";
      case "Active":
        return "bg-blue-100 text-blue-700";
      case "Testing":
        return "bg-indigo-100 text-indigo-700";
      case "Completed":
        return "bg-green-100 text-green-700";
      case "On Hold":
        return "bg-yellow-100 text-yellow-700";
      case "Cancelled":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  // Format date consistently
  const formatDate = (date) => {
    if (!date) return "No Date";
    return new Date(date).toLocaleDateString("en-GB");
  };

  return (
    <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
      <table className="min-w-full text-left text-sm">
        {/* Table Header */}
        <thead className="bg-gray-100 text-xs uppercase text-gray-600">
          <tr>
            <th className="px-5 py-3.5 font-semibold">Project ID</th>
            <th className="px-5 py-3.5 font-semibold">Project Name</th>
            <th className="px-5 py-3.5 font-semibold">Client</th>
            <th className="px-5 py-3.5 font-semibold">Assigned Team</th>
            <th className="px-5 py-3.5 font-semibold">Priority</th>
            <th className="px-5 py-3.5 font-semibold">Status</th>
            <th className="px-5 py-3.5 font-semibold">Progress</th>
            <th className="px-5 py-3.5 font-semibold">Deadline</th>
            <th className="px-5 py-3.5 text-center font-semibold">Actions</th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="divide-y divide-gray-200">
          {projects.map((project) => {
            const progressValue = Math.min(
              Math.max(Number(project.progress) || 0, 0),
              100
            );

            return (
              <tr
                key={project._id}
                className="transition hover:bg-gray-50"
              >
                {/* Project ID */}
                <td className="whitespace-nowrap px-5 py-4 font-medium text-blue-600">
                  {project.projectId}
                </td>

                {/* Project Name */}
                <td className="px-5 py-4 font-medium text-gray-800">
                  {project.name}
                </td>

                {/* Client */}
                <td className="px-5 py-4 text-gray-600">
                  {project.client}
                </td>

                {/* Assigned Team */}
                <td className="px-5 py-4 text-gray-700">
                  {project.assignedTeam?.teamName || "Not Assigned"}
                </td>

                {/* Priority */}
                <td className="whitespace-nowrap px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${getPriorityColor(
                      project.priority
                    )}`}
                  >
                    {project.priority}
                  </span>
                </td>

                {/* Status */}
                <td className="whitespace-nowrap px-5 py-4">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusColor(
                      project.status
                    )}`}
                  >
                    {project.status}
                  </span>
                </td>

                {/* Progress */}
                <td className="px-5 py-4">
                  <div className="flex min-w-[110px] items-center gap-2">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full rounded-full bg-blue-600 transition-all"
                        style={{ width: `${progressValue}%` }}
                      />
                    </div>
                    <span className="text-xs font-medium text-gray-600">
                      {progressValue}%
                    </span>
                  </div>
                </td>

                {/* Deadline */}
                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                  {formatDate(project.deadline)}
                </td>

                {/* Actions */}
                <td className="whitespace-nowrap px-5 py-4">
                  <div className="flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => onView(project)}
                      className="text-gray-600 transition hover:text-blue-600"
                      title="View Project"
                    >
                      <FaEye size={17} />
                    </button>

                    <Link
                      to={`/tasks?projectId=${project._id}`}
                      className="text-indigo-600 transition hover:text-indigo-800"
                      title="View Project Tasks"
                    >
                      <FaTasks size={16} />
                    </Link>

                    {isAdmin ? (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(project)}
                          className="text-blue-600 transition hover:text-blue-800"
                          title="Edit Project"
                        >
                          <FaEdit size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(project)}
                          className="text-red-600 transition hover:text-red-800"
                          title="Delete Project"
                        >
                          <FaTrash size={16} />
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onUpdateProgress(project)}
                        className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 transition hover:bg-blue-100"
                        title="Update Status & Progress"
                      >
                        Update
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default ProjectTable;
