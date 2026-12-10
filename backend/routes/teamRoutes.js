
const express = require("express");
const router = express.Router();

const {
  searchUsers,
  sendTeamRequest,
  getTeamRequests,
  acceptTeamRequest,
  rejectTeamRequest,
  getMyTeam,
} = require("../controller/teamContoller");

const authmiddleware = require("../middleware/authmiddleware");

// Search member by email
router.get("/search", authmiddleware, searchUsers);

// Send team invitation
router.post("/request", authmiddleware, sendTeamRequest);

// Get received invitations
router.get("/requests", authmiddleware, getTeamRequests);

// Accept invitation
router.patch("/requests/:id/accept", authmiddleware, acceptTeamRequest);

// Reject invitation
router.patch("/requests/:id/reject", authmiddleware, rejectTeamRequest);

// Get logged-in user's team
router.get("/my-team", authmiddleware, getMyTeam);

module.exports = router;
