import { Link } from "react-router-dom";

const ProjectDetailsModal = ({
  isOpen,
  onClose,
  project,
  isAdmin = false,
  onUpdateProgress,
}) => {
  if (!isOpen || !project) return null;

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

  const formatDate = (date) => {
    return date
      ? new Date(date).toLocaleDateString("en-GB")
      : "Not available";
  };

  const progressValue = Math.min(
    Math.max(Number(project.progress) || 0, 0),
    100
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Project Details
            </h2>
            <p className="text-sm font-medium text-blue-600">
              {project.projectId}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-gray-500 transition hover:text-red-500"
          >
            &times;
          </button>
        </div>

        {/* Project Information */}
        <div className="space-y-5">
          {/* Name & Client */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase text-gray-500">
                Project Name
              </p>
              <h3 className="mt-1 text-base font-semibold text-gray-800">
                {project.name}
              </h3>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-gray-500">
                Client
              </p>
              <p className="mt-1 text-base font-medium text-gray-800">
                {project.client}
              </p>
            </div>
          </div>

          {/* Description */}
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Description
            </p>
            <p className="mt-1 rounded-lg bg-gray-50 p-3 text-sm text-gray-700">
              {project.description || "No description provided."}
            </p>
          </div>

          {/* Priority, Status, Assigned Team, Estimated Hours */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium uppercase text-gray-500">
                Priority
              </p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getPriorityColor(
                  project.priority
                )}`}
              >
                {project.priority}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-gray-500">
                Status
              </p>
              <span
                className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(
                  project.status
                )}`}
              >
                {project.status}
              </span>
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-gray-500">
                Assigned Team
              </p>
              <p className="mt-1 font-medium text-gray-800">
                {project.assignedTeam?.teamName || "Not Assigned"}
              </p>
              {project.assignedTeam?.members?.length > 0 && (
                <p className="mt-0.5 text-xs text-gray-500">
                  Members:{" "}
                  {project.assignedTeam.members
                    .map((member) => member.name)
                    .join(", ")}
                </p>
              )}
            </div>

            <div>
              <p className="text-xs font-medium uppercase text-gray-500">
                Estimated Hours
              </p>
              <p className="mt-1 font-medium text-gray-800">
                {project.estimatedHours} hrs
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <p className="text-xs font-medium uppercase text-gray-500">
                Progress
              </p>
              <span className="text-sm font-semibold text-blue-600">
                {progressValue}%
              </span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${progressValue}%` }}
              />
            </div>
          </div>

          {/* Technology Badges */}
          <div>
            <p className="mb-2 text-xs font-medium uppercase text-gray-500">
              Technologies
            </p>
            {project.technologies && project.technologies.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, index) => (
                  <span
                    key={`${tech}-${index}`}
                    className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No technologies specified.</p>
            )}
          </div>

          {/* Dates & Creator */}
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-gray-200 bg-gray-50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs text-gray-500">Start Date</p>
              <p className="font-medium text-gray-800">
                {formatDate(project.startDate)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Deadline</p>
              <p className="font-medium text-gray-800">
                {formatDate(project.deadline)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Created By</p>
              <p className="font-medium text-gray-800">
                {project.createdBy?.name || "Unknown"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">Created At</p>
              <p className="font-medium text-gray-800">
                {formatDate(project.createdAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          {!isAdmin && onUpdateProgress && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onUpdateProgress(project);
              }}
              className="rounded-lg border border-blue-600 px-5 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50"
            >
              Update Status & Progress
            </button>
          )}

          <Link
            to={`/tasks?projectId=${project._id}`}
            onClick={onClose}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            View Project Tasks →
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-800 px-5 py-2 text-sm font-medium text-white hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetailsModal;
