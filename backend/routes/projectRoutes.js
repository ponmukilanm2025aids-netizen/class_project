const express = require("express");
const router = express.Router();

const {
  createProject,
  getAllProjects,
  getProjectById,
  updateProject,
  deleteProject,
  updateProjectProgressStatus,
  getProjectTeams,
} = require("../controller/projectController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

// Get all teams for dropdown and filter (keep before "/:id")
router.get("/teams", authmiddleware, getProjectTeams);

// Only admin can create and assign a project
router.post("/", authmiddleware, authorizedrole("admin"), createProject);

// All logged-in users (admin & user) can view projects (scoped in controller)
router.get("/", authmiddleware, getAllProjects);

// All logged-in users (admin & user) can view single project details (scoped in controller)
router.get("/:id", authmiddleware, getProjectById);

// Only assigned team members can update project status and progress
router.patch("/:id/progress", authmiddleware, updateProjectProgressStatus);

// Only admin can edit or reassign project details
router.patch("/:id", authmiddleware, authorizedrole("admin"), updateProject);

// Only admin can delete a project
router.delete("/:id", authmiddleware, authorizedrole("admin"), deleteProject);

module.exports = router;
