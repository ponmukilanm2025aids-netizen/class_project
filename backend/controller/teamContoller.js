
const User = require("../models/user");
const Team = require("../models/team");
const TeamRequest = require("../models/TeamRequest");

// ======================================
// 1. SEARCH USER BY EMAIL
// ======================================

const searchUsers = async (req, res) => {
  try {
    const { email } = req.query;

    if (!email || !email.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter an email address",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("name email profilePhoto");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "No member found with this email",
      });
    }

    if (user._id.toString() === req.user.id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot add yourself",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Member found successfully",
      user,
    });

  } catch (error) {
    console.log("Search user error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ======================================
// 2. SEND TEAM REQUEST
// ======================================

const sendTeamRequest = async (req, res) => {
  try {
    const { receiverId } = req.body;
    const senderId = req.user.id;

    if (!receiverId) {
      return res.status(400).json({
        success: false,
        message: "Receiver ID is required",
      });
    }

    if (senderId.toString() === receiverId.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot invite yourself",
      });
    }

    const receiver = await User.findById(receiverId);

    if (!receiver) {
      return res.status(404).json({
        success: false,
        message: "Member not found",
      });
    }

    // Check whether receiver already belongs to a team
    const receiverTeam = await Team.findOne({
      members: receiverId,
    });

    if (receiverTeam) {
      return res.status(400).json({
        success: false,
        message: "This member already belongs to a team",
      });
    }

    // Find sender's existing team
    let team = await Team.findOne({
      members: senderId,
    });

    // Create a team automatically if sender has no team
    if (!team) {
      const sender = await User.findById(senderId);

      team = await Team.create({
        teamName: `${sender.name}'s Team`,
        members: [senderId],
        createdBy: senderId,
      });
    }

    // Prevent duplicate pending requests
    const existingRequest = await TeamRequest.findOne({
      sender: senderId,
      receiver: receiverId,
      team: team._id,
      status: "Pending",
    });

    if (existingRequest) {
      return res.status(400).json({
        success: false,
        message: "You have already sent a request",
      });
    }

    const request = await TeamRequest.create({
      sender: senderId,
      receiver: receiverId,
      team: team._id,
    });

    return res.status(201).json({
      success: true,
      message: "Team request sent successfully",
      request,
    });

  } catch (error) {
    console.log("Send team request error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ======================================
// 3. GET RECEIVED TEAM REQUESTS
// ======================================

const getTeamRequests = async (req, res) => {
  try {
    const requests = await TeamRequest.find({
      receiver: req.user.id,
      status: "Pending",
    })
      .populate("sender", "name email profilePhoto")
      .populate("team", "teamName");

    return res.status(200).json({
      success: true,
      requests,
    });

  } catch (error) {
    console.log("Get team requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ======================================
// 4. ACCEPT TEAM REQUEST
// ======================================

const acceptTeamRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await TeamRequest.findOne({
      _id: id,
      receiver: req.user.id,
      status: "Pending",
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found",
      });
    }

    // Check whether receiver already belongs to a team
    const existingTeam = await Team.findOne({
      members: req.user.id,
    });

    if (existingTeam) {
      return res.status(400).json({
        success: false,
        message: "You already belong to a team",
      });
    }

    const team = await Team.findById(request.team);

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team not found",
      });
    }

    // Add receiver to the team
    await Team.findByIdAndUpdate(team._id, {
      $addToSet: {
        members: req.user.id,
      },
    });

    // Update request status
    request.status = "Accepted";
    await request.save();

    return res.status(200).json({
      success: true,
      message: "Team request accepted successfully",
    });

  } catch (error) {
    console.log("Accept team request error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ======================================
// 5. REJECT TEAM REQUEST
// ======================================

const rejectTeamRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const request = await TeamRequest.findOne({
      _id: id,
      receiver: req.user.id,
      status: "Pending",
    });

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Pending request not found",
      });
    }

    request.status = "Rejected";

    await request.save();

    return res.status(200).json({
      success: true,
      message: "Team request rejected successfully",
    });

  } catch (error) {
    console.log("Reject team request error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


// ======================================
// 6. GET MY TEAM
// ======================================

const getMyTeam = async (req, res) => {
  try {
    const team = await Team.findOne({
      members: req.user.id,
    })
      .populate("members", "name email profilePhoto")
      .populate("createdBy", "name email");

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "You are not part of any team",
      });
    }

    return res.status(200).json({
      success: true,
      team,
    });

  } catch (error) {
    console.log("Get my team error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};


module.exports = {
  searchUsers,
  sendTeamRequest,
  getTeamRequests,
  acceptTeamRequest,
  rejectTeamRequest,
  getMyTeam,
};
