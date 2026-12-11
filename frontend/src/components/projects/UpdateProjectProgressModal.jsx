import { useEffect, useState } from "react";

const UpdateProjectProgressModal = ({
  isOpen,
  onClose,
  onSubmit,
  project,
  updating,
}) => {
  const [status, setStatus] = useState("Planning");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen && project) {
      setStatus(project.status || "Planning");
      setProgress(project.progress ?? 0);
      setError("");
    }
  }, [isOpen, project]);

  if (!isOpen || !project) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    const parsedProgress = Number(progress);
    if (isNaN(parsedProgress) || parsedProgress < 0 || parsedProgress > 100) {
      setError("Progress must be between 0 and 100");
      return;
    }

    onSubmit({
      status,
      progress: parsedProgress,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        {/* Header */}
        <div className="mb-5 flex items-center justify-between border-b pb-3">
          <div>
            <h2 className="text-xl font-bold text-gray-800">
              Update Status & Progress
            </h2>
            <p className="text-sm text-gray-500">
              {project.projectId} - {project.name}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-gray-500 hover:text-red-500"
          >
            &times;
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Status */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700">
              Project Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            >
              <option value="Planning">Planning</option>
              <option value="Active">Active</option>
              <option value="Testing">Testing</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          {/* Progress */}
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-sm font-medium text-gray-700">
                Progress (%)
              </label>
              <span className="text-sm font-semibold text-blue-600">
                {progress}%
              </span>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => {
                setProgress(e.target.value);
                setError("");
              }}
              className="mb-2 w-full accent-blue-600"
            />

            <input
              type="number"
              min="0"
              max="100"
              value={progress}
              onChange={(e) => {
                setProgress(e.target.value);
                setError("");
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
            />

            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
          </div>

          {/* Buttons */}
          <div className="flex justify-end gap-3 border-t pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={updating}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={updating}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {updating ? "Saving..." : "Save Update"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateProjectProgressModal;
