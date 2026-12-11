import { useEffect, useState } from "react";

const AddTaskModal = ({
  isOpen,
  onClose,
  onSubmit,
  projects = [],
  selectedProjectId = "",
  employees = [],
}) => {
  const [formData, setFormData] = useState({
    project: selectedProjectId || "",
    title: "",
    description: "",
    assignedTo: "",
    priority: "Medium",
    dueDate: "",
  });

  // Sync default project when modal opens
  useEffect(() => {
    if (isOpen) {
      setFormData({
        project: selectedProjectId || "",
        title: "",
        description: "",
        assignedTo: "",
        priority: "Medium",
        dueDate: "",
      });
    }
  }, [isOpen, selectedProjectId]);

  if (!isOpen) return null;

  const selectedProject = projects.find((item) => item._id === formData.project);
  const projectTeamMembers = selectedProject?.assignedTeam?.members || [];
  const assignableUsers =
    projectTeamMembers.length > 0 ? projectTeamMembers : employees;

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Reset assignedTo if project changes so user picks from the project's team
    if (name === "project") {
      setFormData((prev) => ({
        ...prev,
        project: value,
        assignedTo: "",
      }));
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">
            Create New Project Task
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-red-500"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Project Selection */}
          <div>
            <label className="mb-1 block text-sm font-medium">Project</label>
            <select
              name="project"
              value={formData.project}
              onChange={handleChange}
              required
              className="w-full rounded-lg border px-4 py-2"
            >
              <option value="">Select Project</option>
              {projects.map((project) => (
                <option key={project._id} value={project._id}>
                  {project.projectId} - {project.name}
                </option>
              ))}
            </select>
            {selectedProject?.assignedTeam?.teamName && (
              <p className="mt-1 text-xs text-blue-600">
                Assigned Team: {selectedProject.assignedTeam.teamName}
              </p>
            )}
          </div>

          {/* Task Title */}
          <div>
            <label className="mb-1 block text-sm font-medium">Task Title</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Build REST API for Authentication"
              required
              className="w-full rounded-lg border px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter technical task details or requirements"
              rows="3"
              className="w-full rounded-lg border px-4 py-2 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Assign Developer / Member */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Assign Developer / Member
            </label>
            <select
              name="assignedTo"
              value={formData.assignedTo}
              onChange={handleChange}
              required
              className="w-full rounded-lg border px-4 py-2"
            >
              <option value="">Select Team Member</option>

              {assignableUsers.map((employee) => (
                <option key={employee._id} value={employee._id}>
                  {employee.name} ({employee.email})
                </option>
              ))}
            </select>
            {selectedProject && projectTeamMembers.length > 0 && (
              <p className="mt-1 text-xs text-gray-500">
                Showing members from {selectedProject.assignedTeam.teamName}.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-lg border px-4 py-2"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
                className="w-full rounded-lg border px-3 py-2"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border px-5 py-2 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddTaskModal;
