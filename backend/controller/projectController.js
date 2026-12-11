const mongoose = require("mongoose");
const Project = require("../models/Project");
const Team = require("../models/team");

const ALLOWED_PRIORITIES = ["Low", "Medium", "High", "Critical"];
const ALLOWED_STATUSES = [
  "Planning",
  "Active",
  "Testing",
  "Completed",
  "On Hold",
  "Cancelled",
];

// Generate next Project ID like PRJ-001
const generateProjectId = async () => {
  const existingProjects = await Project.find().select("projectId");
  let maxNumber = 0;

  for (const item of existingProjects) {
    if (item.projectId) {
      const parts = item.projectId.split("-");
      const num = parseInt(parts[1], 10);
      if (!isNaN(num) && num > maxNumber) {
        maxNumber = num;
      }
    }
  }

  return `PRJ-${String(maxNumber + 1).padStart(3, "0")}`;
};

// Validate project fields for create and update
const validateProjectInput = async (data, isUpdate = false) => {
  const {
    name,
    client,
    assignedTeam,
    priority,
    status,
    technologies,
    estimatedHours,
    progress,
    startDate,
    deadline,
  } = data;

  if (!isUpdate || name !== undefined) {
    if (!name || !String(name).trim()) {
      return "Project name is required";
    }
  }

  if (!isUpdate || client !== undefined) {
    if (!client || !String(client).trim()) {
      return "Client name is required";
    }
  }

  if (!isUpdate || assignedTeam !== undefined) {
    if (!assignedTeam) {
      return "Assigned team is required";
    }
    if (!mongoose.Types.ObjectId.isValid(assignedTeam)) {
      return "Invalid team ID";
    }
    const teamExists = await Team.findById(assignedTeam);
    if (!teamExists) {
      return "Assigned team not found";
    }
  }

  if (priority !== undefined && !ALLOWED_PRIORITIES.includes(priority)) {
    return "Invalid priority value";
  }

  if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
    return "Invalid status value";
  }

  if (technologies !== undefined) {
    if (!Array.isArray(technologies)) {
      return "Technologies must be an array of strings";
    }
    const hasInvalidTech = technologies.some(
      (tech) => typeof tech !== "string" || !tech.trim()
    );
    if (hasInvalidTech) {
      return "Each technology must be a valid non-empty string";
    }
  }

  if (!isUpdate || estimatedHours !== undefined) {
    if (
      estimatedHours === undefined ||
      estimatedHours === null ||
      estimatedHours === "" ||
      isNaN(Number(estimatedHours)) ||
      Number(estimatedHours) < 1
    ) {
      return "Estimated hours must be a number of at least 1";
    }
  }

  if (progress !== undefined && progress !== "") {
    const parsedProgress = Number(progress);
    if (isNaN(parsedProgress) || parsedProgress < 0 || parsedProgress > 100) {
      return "Progress must be a number between 0 and 100";
    }
  }

  if (!isUpdate || startDate !== undefined) {
    if (!startDate || isNaN(new Date(startDate).getTime())) {
      return "Valid start date is required";
    }
  }

  if (!isUpdate || deadline !== undefined) {
    if (!deadline || isNaN(new Date(deadline).getTime())) {
      return "Valid deadline is required";
    }
  }

  if (startDate && deadline) {
    if (new Date(deadline) < new Date(startDate)) {
      return "Deadline cannot be earlier than start date";
    }
  }

  return null;
};

// ======================================
// 1. CREATE PROJECT
// ======================================
const createProject = async (req, res) => {
  try {
    const {
      name,
      client,
      description,
      assignedTeam,
      priority,
      technologies,
      estimatedHours,
      startDate,
      deadline,
    } = req.body;

    // Validate all input fields (admin does not set status or progress)
    const validationError = await validateProjectInput(
      {
        name,
        client,
        assignedTeam,
        priority,
        technologies,
        estimatedHours,
        startDate,
        deadline,
      },
      false
    );
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Generate automatic Project ID (e.g., PRJ-001)
    const projectId = await generateProjectId();

    const cleanedTechnologies = Array.isArray(technologies)
      ? technologies.map((tech) => tech.trim())
      : [];

    const project = await Project.create({
      projectId,
      name: name.trim(),
      client: client.trim(),
      description: description ? description.trim() : "",
      assignedTeam,
      priority: priority || "Medium",
      status: "Planning",
      technologies: cleanedTechnologies,
      estimatedHours: Number(estimatedHours),
      progress: 0,
      startDate,
      deadline,
      createdBy: req.user.id,
    });

    const populatedProject = await Project.findById(project._id)
      .populate("assignedTeam", "teamName")
      .populate("createdBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Project created successfully",
      project: populatedProject,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to create project",
    });
  }
};

// ======================================
// 2. GET ALL PROJECTS (Search, Filter, Sort, Pagination)
// ======================================
const getAllProjects = async (req, res) => {
  try {
    const {
      search = "",
      status = "",
      priority = "",
      assignedTeam = "",
      page = 1,
      limit = 5,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const query = {};

    // Search by Project Name, Client, or Project ID
    if (search.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedSearch, "i");
      query.$or = [
        { name: regex },
        { client: regex },
        { projectId: regex },
      ];
    }

    // Filter by Status
    if (status && status !== "All") {
      query.status = status;
    }

    // Filter by Priority
    if (priority && priority !== "All") {
      query.priority = priority;
    }

    // Scope projects to the logged-in user's team(s) unless admin
    const baseScope = {};
    let userTeamIds = [];

    if (req.user.role !== "admin") {
      const userTeams = await Team.find({ members: req.user.id }).select("_id");
      userTeamIds = userTeams.map((team) => team._id);
      baseScope.assignedTeam = { $in: userTeamIds };
      query.assignedTeam = { $in: userTeamIds };
    }

    // Filter by Assigned Team
    if (assignedTeam && assignedTeam !== "All") {
      if (!mongoose.Types.ObjectId.isValid(assignedTeam)) {
        return res.status(400).json({
          success: false,
          message: "Invalid team filter ID",
        });
      }

      if (req.user.role === "admin") {
        query.assignedTeam = assignedTeam;
      } else {
        const belongsToTeam = userTeamIds.some(
          (id) => String(id) === String(assignedTeam)
        );
        query.assignedTeam = belongsToTeam ? assignedTeam : { $in: [] };
      }
    }

    // Sorting configuration
    const allowedSortFields = [
      "createdAt",
      "deadline",
      "startDate",
      "name",
      "projectId",
      "client",
      "priority",
      "status",
      "progress",
    ];
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
    const order = sortOrder === "asc" ? 1 : -1;

    // Pagination configuration
    const pageNumber = Math.max(parseInt(page, 10) || 1, 1);
    const limitNumber = Math.max(parseInt(limit, 10) || 5, 1);
    const skip = (pageNumber - 1) * limitNumber;

    const totalProjects = await Project.countDocuments(query);
    const totalPages = Math.ceil(totalProjects / limitNumber);

    const projects = await Project.find(query)
      .populate({
        path: "assignedTeam",
        select: "teamName members",
        populate: {
          path: "members",
          select: "name email",
        },
      })
      .populate("createdBy", "name email")
      .sort({ [sortField]: order })
      .skip(skip)
      .limit(limitNumber);

    // Overall statistics for dashboard cards (scoped to user's team if not admin)
    const [totalCount, activeCount, completedCount, onHoldCount] =
      await Promise.all([
        Project.countDocuments(baseScope),
        Project.countDocuments({ ...baseScope, status: "Active" }),
        Project.countDocuments({ ...baseScope, status: "Completed" }),
        Project.countDocuments({ ...baseScope, status: "On Hold" }),
      ]);

    return res.status(200).json({
      success: true,
      count: projects.length,
      totalProjects,
      totalPages,
      currentPage: pageNumber,
      stats: {
        total: totalCount,
        active: activeCount,
        completed: completedCount,
        onHold: onHoldCount,
      },
      projects,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch projects",
    });
  }
};

// ======================================
// 3. GET SINGLE PROJECT
// ======================================
const getProjectById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id)
      .populate({
        path: "assignedTeam",
        select: "teamName members",
        populate: {
          path: "members",
          select: "name email",
        },
      })
      .populate("createdBy", "name email");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Only admin or members of the assigned team can view this project
    if (req.user.role !== "admin") {
      const teamMembers = project.assignedTeam?.members || [];
      const isTeamMember = teamMembers.some(
        (member) => String(member._id || member) === String(req.user.id)
      );

      if (!isTeamMember) {
        return res.status(403).json({
          success: false,
          message: "You do not have permission to view this project",
        });
      }
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch project",
    });
  }
};

// ======================================
// 4. UPDATE PROJECT
// ======================================
const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const existingProject = await Project.findById(id);

    if (!existingProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    // Merge dates for date range validation on partial updates
    const dataToValidate = {
      ...req.body,
      startDate: req.body.startDate || existingProject.startDate,
      deadline: req.body.deadline || existingProject.deadline,
    };

    const validationError = await validateProjectInput(dataToValidate, true);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    // Build safe update object (prevent overwriting projectId or createdBy)
    const updates = {};

    if (req.body.name !== undefined) updates.name = req.body.name.trim();
    if (req.body.client !== undefined) updates.client = req.body.client.trim();
    if (req.body.description !== undefined) {
      updates.description = req.body.description.trim();
    }
    if (req.body.assignedTeam !== undefined) {
      updates.assignedTeam = req.body.assignedTeam;
    }
    if (req.body.priority !== undefined) updates.priority = req.body.priority;
    if (req.body.technologies !== undefined) {
      updates.technologies = req.body.technologies.map((tech) => tech.trim());
    }
    if (req.body.estimatedHours !== undefined) {
      updates.estimatedHours = Number(req.body.estimatedHours);
    }
    if (req.body.startDate !== undefined) updates.startDate = req.body.startDate;
    if (req.body.deadline !== undefined) updates.deadline = req.body.deadline;

    const updatedProject = await Project.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })
      .populate({
        path: "assignedTeam",
        select: "teamName members",
        populate: {
          path: "members",
          select: "name email",
        },
      })
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Project updated successfully",
      project: updatedProject,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update project",
    });
  }
};

// ======================================
// 5. DELETE PROJECT
// ======================================
const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    const project = await Project.findById(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    await Project.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete project",
    });
  }
};

// ======================================
// 6. UPDATE STATUS & PROGRESS (Assigned Team Only)
// ======================================
const updateProjectProgressStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, progress } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID",
      });
    }

    // Only assigned team members (not admin) can update status and progress
    if (req.user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "Only the assigned team can update project status and progress",
      });
    }

    const project = await Project.findById(id).populate(
      "assignedTeam",
      "teamName members"
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const teamMembers = project.assignedTeam?.members || [];
    const isTeamMember = teamMembers.some(
      (member) => String(member._id || member) === String(req.user.id)
    );

    if (!isTeamMember) {
      return res.status(403).json({
        success: false,
        message:
          "Only members of the assigned team can update status and progress",
      });
    }

    const updates = {};

    if (status !== undefined) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }
      updates.status = status;
    }

    if (progress !== undefined && progress !== "") {
      const parsedProgress = Number(progress);
      if (isNaN(parsedProgress) || parsedProgress < 0 || parsedProgress > 100) {
        return res.status(400).json({
          success: false,
          message: "Progress must be a number between 0 and 100",
        });
      }
      updates.progress = parsedProgress;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide status or progress to update",
      });
    }

    const updatedProject = await Project.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    })
      .populate({
        path: "assignedTeam",
        select: "teamName members",
        populate: {
          path: "members",
          select: "name email",
        },
      })
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Project status and progress updated successfully",
      project: updatedProject,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update project status and progress",
    });
  }
};

// ======================================
// 7. GET TEAMS FOR PROJECT DROPDOWN & FILTER
// ======================================
const getProjectTeams = async (req, res) => {
  try {
    const filter =
      req.user.role === "admin" ? {} : { members: req.user.id };

    const teams = await Team.find(filter)
      .select("teamName members")
      .sort({ teamName: 1 });

    return res.status(200).json({
      success: true,
      teams,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch teams",
    });
  }
};

module.exports = {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  updateProjectProgressStatus,
  getProjectTeams,
};
