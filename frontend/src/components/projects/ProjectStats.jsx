const ProjectStats = ({ stats }) => {
  return (
    <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {/* Total Projects */}
      <div className="rounded-xl border-l-4 border-blue-500 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500">Total Projects</h3>
        <p className="mt-2 text-3xl font-bold text-gray-800">
          {stats?.total || 0}
        </p>
      </div>

      {/* Active Projects */}
      <div className="rounded-xl border-l-4 border-indigo-600 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500">Active Projects</h3>
        <p className="mt-2 text-3xl font-bold text-gray-800">
          {stats?.active || 0}
        </p>
      </div>

      {/* Completed Projects */}
      <div className="rounded-xl border-l-4 border-green-500 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500">
          Completed Projects
        </h3>
        <p className="mt-2 text-3xl font-bold text-gray-800">
          {stats?.completed || 0}
        </p>
      </div>

      {/* On Hold Projects */}
      <div className="rounded-xl border-l-4 border-yellow-500 bg-white p-5 shadow-sm">
        <h3 className="text-sm font-medium text-gray-500">On Hold Projects</h3>
        <p className="mt-2 text-3xl font-bold text-gray-800">
          {stats?.onHold || 0}
        </p>
      </div>
    </div>
  );
};

export default ProjectStats;
