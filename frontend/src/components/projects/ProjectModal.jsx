import { useEffect, useState } from "react";

const TECHNOLOGY_OPTIONS = [
  "React",
  "Node.js",
  "Express.js",
  "MongoDB",
  "Tailwind CSS",
  "Next.js",
  "TypeScript",
  "Python",
  "PostgreSQL",
  "Docker",
  "AWS",
  "Firebase",
];

const ProjectModal = ({
  isOpen,
  onClose,
  onSubmit,
  project,
  teams,
  submitting,
}) => {
  const isEditMode = Boolean(project);

  const [formData, setFormData] = useState({
    name: "",
    client: "",
    description: "",
    assignedTeam: "",
    priority: "Medium",
    technologies: [],
    estimatedHours: "",
    startDate: "",
    deadline: "",
  });

  const [customTech, setCustomTech] = useState("");
  const [errors, setErrors] = useState({});

  // Populate form when editing or reset when creating
  useEffect(() => {
    if (isOpen) {
      if (project) {
        setFormData({
          name: project.name || "",
          client: project.client || "",
          description: project.description || "",
          assignedTeam:
            project.assignedTeam?._id || project.assignedTeam || "",
          priority: project.priority || "Medium",
          technologies: Array.isArray(project.technologies)
            ? project.technologies
            : [],
          estimatedHours: project.estimatedHours ?? "",
          startDate: project.startDate
            ? new Date(project.startDate).toISOString().split("T")[0]
            : "",
          deadline: project.deadline
            ? new Date(project.deadline).toISOString().split("T")[0]
            : "",
        });
      } else {
        setFormData({
          name: "",
          client: "",
          description: "",
          assignedTeam: "",
          priority: "Medium",
          technologies: [],
          estimatedHours: "",
          startDate: "",
          deadline: "",
        });
      }
      setCustomTech("");
      setErrors({});
    }
  }, [isOpen, project]);

  if (!isOpen) return null;

  // Handle text, select, and number inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  // Toggle technology selection
  const handleToggleTech = (tech) => {
    setFormData((prev) => {
      const exists = prev.technologies.includes(tech);
      const updatedTechnologies = exists
        ? prev.technologies.filter((item) => item !== tech)
        : [...prev.technologies, tech];

      return {
        ...prev,
        technologies: updatedTechnologies,
      };
    });
  };

  // Add custom technology tag
  const handleAddCustomTech = () => {
    const trimmed = customTech.trim();
    if (!trimmed) return;

    if (!formData.technologies.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        technologies: [...prev.technologies, trimmed],
      }));
    }

    setCustomTech("");
  };

  // Validate required fields before submitting
  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Project name is required";
    }

    if (!formData.client.trim()) {
      newErrors.client = "Client name is required";
    }

    if (!formData.assignedTeam) {
      newErrors.assignedTeam = "Please select an assigned team";
    }

    if (
      formData.estimatedHours === "" ||
      isNaN(Number(formData.estimatedHours)) ||
      Number(formData.estimatedHours) < 1
    ) {
      newErrors.estimatedHours = "Estimated hours must be at least 1";
    }

    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    }

    if (!formData.deadline) {
      newErrors.deadline = "Deadline is required";
    }

    if (
      formData.startDate &&
      formData.deadline &&
      new Date(formData.deadline) < new Date(formData.startDate)
    ) {
      newErrors.deadline = "Deadline cannot be earlier than start date";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    onSubmit({
      ...formData,
      name: formData.name.trim(),
      client: formData.client.trim(),
      description: formData.description.trim(),
      estimatedHours: Number(formData.estimatedHours),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="text-xl font-bold text-gray-800 sm:text-2xl">
              {isEditMode ? "Edit Project" : "Create New Project"}
            </h2>
            {isEditMode && project?.projectId && (
              <p className="text-sm text-gray-500">{project.projectId}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-gray-500 transition hover:text-red-500"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Project Name & Client */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Project Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter project name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {errors.name && (
                <p className="mt-1 text-xs text-red-600">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Client <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="client"
                value={formData.client}
                onChange={handleChange}
                placeholder="Enter client name"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
              {errors.client && (
                <p className="mt-1 text-xs text-red-600">{errors.client}</p>
              )}
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Enter project description"
              rows="3"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          {/* Assigned Team & Priority */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Assigned Team <span className="text-red-500">*</span>
              </label>
              <select
                name="assignedTeam"
                value={formData.assignedTeam}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="">Select Team</option>
                {teams.map((team) => (
                  <option key={team._id} value={team._id}>
                    {team.teamName}
                  </option>
                ))}
              </select>
              {errors.assignedTeam && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.assignedTeam}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Priority
              </label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Technologies Multi Select */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Technologies (Multi Select)
            </label>

            <div className="flex flex-wrap gap-2 rounded-lg border border-gray-200 bg-gray-50 p-3">
              {TECHNOLOGY_OPTIONS.map((tech) => {
                const isSelected = formData.technologies.includes(tech);
                return (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => handleToggleTech(tech)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      isSelected
                        ? "bg-blue-600 text-white"
                        : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {isSelected ? `✓ ${tech}` : tech}
                  </button>
                );
              })}
            </div>

            {/* Custom Technology Input */}
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={customTech}
                onChange={(e) => setCustomTech(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomTech();
                  }
                }}
                placeholder="Add other technology..."
                className="w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleAddCustomTech}
                className="shrink-0 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Add
              </button>
            </div>

            {/* Selected Technologies Preview */}
            {formData.technologies.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {formData.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700"
                  >
                    {tech}
                    <button
                      type="button"
                      onClick={() => handleToggleTech(tech)}
                      className="text-blue-500 hover:text-red-600"
                    >
                      &times;
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Estimated Hours & Dates */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Estimated Hours <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                name="estimatedHours"
                min="1"
                value={formData.estimatedHours}
                onChange={handleChange}
                placeholder="e.g. 120"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              {errors.estimatedHours && (
                <p className="mt-1 text-xs text-red-600">
                  {errors.estimatedHours}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Start Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="startDate"
                value={formData.startDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              {errors.startDate && (
                <p className="mt-1 text-xs text-red-600">{errors.startDate}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700">
                Deadline <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
              />
              {errors.deadline && (
                <p className="mt-1 text-xs text-red-600">{errors.deadline}</p>
              )}
            </div>
          </div>

          {/* Info note about team status/progress */}
          <p className="rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700">
            Status starts as <strong>Planning</strong> (0% progress) and will be
            updated by the assigned team.
          </p>

          {/* Modal Footer Buttons */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? isEditMode
                  ? "Updating..."
                  : "Creating..."
                : isEditMode
                ? "Update Project"
                : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectModal;
