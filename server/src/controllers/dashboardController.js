import Task from "../models/Task.js";

import Project from "../models/Project.js"; //fix made
import { asyncHandler } from "../utils/async-handler.js";

export const getDashboard = asyncHandler(async function getDashboard(req, res) {
  // const tasks = await Task.find({ createdBy: req.user._id });
  const projects = await Project.find({
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  }).select("_id"); //fix made

  const tasks = await Task.find({
    project: { $in: projects.map((p) => p._id) },
  });


  

  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === "done").length;
  const inProgress = tasks.filter(
    (task) => task.status === "in-progress",
  ).length;

  res.json({
    total,
    completed,
    inProgress,
    pending: total - completed,
    completionRate: total ? Math.round((completed / total) * 100) : 0,
  });
});
