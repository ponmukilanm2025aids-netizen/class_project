const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    projectId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    name: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
    },

    client: {
      type: String,
      required: [true, "Client name is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
    },

    assignedTeam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: [true, "Assigned team is required"],
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: [
        "Planning",
        "Active",
        "Testing",
        "Completed",
        "On Hold",
        "Cancelled",
      ],
      default: "Planning",
    },

    technologies: {
      type: [String],
      default: [],
    },

    estimatedHours: {
      type: Number,
      required: [true, "Estimated hours is required"],
      min: [1, "Estimated hours must be at least 1"],
    },

    progress: {
      type: Number,
      min: [0, "Progress cannot be less than 0"],
      max: [100, "Progress cannot be more than 100"],
      default: 0,
    },

    startDate: {
      type: Date,
      required: [true, "Start date is required"],
    },

    deadline: {
      type: Date,
      required: [true, "Deadline is required"],
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports =
  mongoose.models.Project || mongoose.model("Project", projectSchema);
