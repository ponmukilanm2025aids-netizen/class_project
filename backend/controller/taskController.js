const mongoose = require("mongoose");
const Task = require("../models/task");
const Project = require("../models/Project");
const Team = require("../models/team");

// Generate next Task ID like TASK-0001
const generateTaskId = async () => {
  const existingTasks = await Task.find().select("taskId");
  let maxNumber = 0;

  for (const item of existingTasks) {
    if (item.taskId) {
      const parts = item.taskId.split("-");
      const num = parseInt(parts[1], 10);
      if (!isNaN(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  }

  return `TASK-${String(maxNumber + 1).padStart(4, "0")}`;
};

// Create Task (linked to a Project)
const createTask = async (req, res) => {
  try {
    const {
      project,
      title,
      description,
      assignedTo,
      priority,
      dueDate,
    } = req.body;

    if (!project || !mongoose.Types.ObjectId.isValid(project)) {
      return res.status(400).json({
        success: false,
        message: "Valid project is required",
      });
    }

    const projectExists = await Project.findById(project);
    if (!projectExists) {
      return res.status(404).json({
        success: false,
        message: "Selected project not found",
      });
    }

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required",
      });
    }

    if (!assignedTo || !mongoose.Types.ObjectId.isValid(assignedTo)) {
      return res.status(400).json({
        success: false,
        message: "Valid assigned user is required",
      });
    }

    if (!dueDate) {
      return res.status(400).json({
        success: false,
        message: "Due date is required",
      });
    }

    const taskId = await generateTaskId();

    const task = await Task.create({
      taskId,
      project,
      title: title.trim(),
      description: description ? description.trim() : "",
      assignedTo,
      priority: priority || "Medium",
      dueDate,
      createdBy: req.user.id,
    });

    const populatedTask = await Task.findById(task._id)
      .populate("project", "projectId name client assignedTeam")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name");

    res.status(201).json({
      success: true,
      message: "Task created successfully",
      task: populatedTask,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get All Tasks (optionally filtered by project; non-admin sees only their team's project tasks)
const getAllTasks = async (req, res) => {
  try {
    const { project } = req.query;
    const query = {};

    if (project && project !== "All") {
      if (!mongoose.Types.ObjectId.isValid(project)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project filter ID",
        });
      }
      query.project = project;
    }

    if (req.user.role !== "admin") {
      const userTeams = await Team.find({ members: req.user.id }).select("_id");
      const userTeamIds = userTeams.map((team) => team._id);

      const allowedProjects = await Project.find({
        assignedTeam: { $in: userTeamIds },
      }).select("_id");
      const allowedProjectIds = allowedProjects.map((item) => item._id);

      if (project && project !== "All") {
        const isAllowedProject = allowedProjectIds.some(
          (id) => String(id) === String(project)
        );
        if (!isAllowedProject) {
          return res.status(200).json({
            success: true,
            count: 0,
            tasks: [],
          });
        }
      } else {
        query.project = { $in: allowedProjectIds };
      }
    }

    const tasks = await Task.find(query)
      .populate("project", "projectId name client assignedTeam")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get Single Task
const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("project", "projectId name client assignedTeam")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (req.user.role !== "admin") {
      const userTeams = await Team.find({ members: req.user.id }).select("_id");
      const userTeamIds = userTeams.map((team) => team._id);
      const belongsToUsersTeamProject =
        task.project &&
        (await Project.exists({
          _id: task.project._id || task.project,
          assignedTeam: { $in: userTeamIds },
        }));

      if (!belongsToUsersTeamProject) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to view this task",
        });
      }
    }

    res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Task
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (req.body.project !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(req.body.project)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID",
        });
      }
      const projectExists = await Project.findById(req.body.project);
      if (!projectExists) {
        return res.status(404).json({
          success: false,
          message: "Selected project not found",
        });
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("project", "projectId name client assignedTeam")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name");

    res.status(200).json({
      success: true,
      message: "Task updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Delete Task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Update Task Status
const updateTaskStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const allowedStatuses = ["Pending", "In Progress", "Completed", "Cancelled"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found",
      });
    }

    if (req.user.role !== "admin") {
      const userTeams = await Team.find({ members: req.user.id }).select("_id");
      const userTeamIds = userTeams.map((team) => team._id);
      const belongsToUsersTeamProject =
        task.project &&
        (await Project.exists({
          _id: task.project,
          assignedTeam: { $in: userTeamIds },
        }));

      if (!belongsToUsersTeamProject) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to update this task",
        });
      }
    }

    const completedAt = status === "Completed" ? new Date() : null;

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      { status, completedAt },
      { new: true }
    )
      .populate("project", "projectId name client assignedTeam")
      .populate("assignedTo", "name email")
      .populate("createdBy", "name");

    res.status(200).json({
      success: true,
      message: "Task status updated successfully",
      task: updatedTask,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
};
