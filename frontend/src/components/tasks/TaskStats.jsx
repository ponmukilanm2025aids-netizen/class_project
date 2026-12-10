const TaskStats = ({ tasks }) => {
  const total = tasks.length;

  const pending = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const inProgress = tasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">

      <div className="bg-white shadow rounded-xl p-5 border-l-4 border-blue-500">
        <h3 className="text-gray-500 text-sm">Total Tasks</h3>
        <p className="text-3xl font-bold mt-2">{total}</p>
      </div>

      <div className="bg-white shadow rounded-xl p-5 border-l-4 border-yellow-500">
        <h3 className="text-gray-500 text-sm">Pending</h3>
        <p className="text-3xl font-bold mt-2">{pending}</p>
      </div>

      <div className="bg-white shadow rounded-xl p-5 border-l-4 border-blue-600">
        <h3 className="text-gray-500 text-sm">In Progress</h3>
        <p className="text-3xl font-bold mt-2">{inProgress}</p>
      </div>

      <div className="bg-white shadow rounded-xl p-5 border-l-4 border-green-500">
        <h3 className="text-gray-500 text-sm">Completed</h3>
        <p className="text-3xl font-bold mt-2">{completed}</p>
      </div>

    </div>
  );
};

export default TaskStats;
