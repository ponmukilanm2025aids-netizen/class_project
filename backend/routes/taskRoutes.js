const express = require("express");
const router = express.Router();

const {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
  updateTaskStatus,
} = require("../controller/taskController");

const authmiddle = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

// Only admin can create and assign tasks
router.post("/", authmiddle, authorizedrole("admin"), createTask);

// All logged-in users can view tasks
router.get("/", authmiddle, getAllTasks);

// All logged-in users can view single task details
router.get("/:id", authmiddle, getTaskById);

// Only admin can edit or reassign tasks
router.put("/:id", authmiddle, authorizedrole("admin"), updateTask);

// Only admin can delete tasks
router.delete("/:id", authmiddle, authorizedrole("admin"), deleteTask);

// Logged-in users can update task status
router.patch("/:id/status", authmiddle, updateTaskStatus);

module.exports = router;
