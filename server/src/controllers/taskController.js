import Task from "../models/Task.js";
import Comment from "../models/Comment.js";
import Project from "../models/Project.js";
import { asyncHandler } from "../utils/async-handler.js";

export const listTasks = asyncHandler(async function listTasks(req, res) {
  const projects = await Project.find({
    $or: [{ owner: req.user._id }, { members: req.user._id }],
  }).select("_id");
  const projectIds = projects.map((p) => p._id);

  const filter = { project: { $in: projectIds } };
  if (req.query.project) {
    if (!projectIds.some((id) => id.toString() === req.query.project)) {
      return res.json([]);
    }
    filter.project = req.query.project;
  }
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.title = { $regex: req.query.search, $options: "i" };

  const tasks = await Task.find(filter)
    .populate("assignee", "name email")
    .populate("createdBy", "name email")
    .populate("project", "name")
    .sort({ createdAt: -1 });
  res.json(tasks);
});

export const createTask = asyncHandler(async function createTask(req, res) {
  const { title, description, project, assignee, priority, dueDate, status } = req.body;
  if (!title || !project) return res.status(400).json({ message: "Title and project are required" });
  const existingProject = await Project.findById(project).select("owner members");
  const isOwner = existingProject?.owner?.toString() === req.user._id.toString();
  const isMember = existingProject?.members?.some((m) => m.toString() === req.user._id.toString());
  if (!existingProject || (!isOwner && !isMember)) {
    return res.status(404).json({ message: "Project not found" });
  }
  if (status !== undefined && !["todo", "in-progress", "done"].includes(status)) {
    return res.status(400).json({ message: "Invalid status" });
  }
  const task = await Task.create({
    title,
    description,
    project,
    assignee,
    priority,
    dueDate,
    ...(status !== undefined && { status }),
    createdBy: req.user._id,
  });
  res.status(201).json(task);
});

export const updateTask = asyncHandler(async function updateTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const project = await Project.findById(task.project).select("owner");
  const isAdmin = req.user.role === "admin";
  const isCreator = task.createdBy?.toString() === req.user._id.toString();
  const isProjectOwner = project?.owner?.toString() === req.user._id.toString();

  if (!isAdmin && !isCreator && !isProjectOwner) {
    return res.status(403).json({ message: "You can only edit tasks you created" });
  }

  const allowedFields = ["title", "description", "status", "priority", "assignee", "dueDate"];
  const updates = {};
  for (const field of allowedFields) {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  }

  const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  res.json(updatedTask);
});

export const deleteTask = asyncHandler(async function deleteTask(req, res) {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: "Task not found" });

  const project = await Project.findById(task.project).select("owner");
  const isAdmin = req.user.role === "admin";
  const isCreator = task.createdBy?.toString() === req.user._id.toString();
  const isProjectOwner = project?.owner?.toString() === req.user._id.toString();

  if (!isAdmin && !isCreator && !isProjectOwner) {
    return res.status(403).json({ message: "You can only delete tasks you created" });
  }

  await task.deleteOne();
  await Comment.deleteMany({ task: task._id });
  res.json({ message: "Task deleted" });
});

export const addComment = asyncHandler(async function addComment(req, res) {
  const { body } = req.body;
  if (!body?.trim()) return res.status(400).json({ message: "Comment cannot be empty" });
  const comment = await Comment.create({ task: req.params.id, author: req.user._id, body });
  res.status(201).json(comment);
});

export const getComments = asyncHandler(async function getComments(req, res) {
  const comments = await Comment.find({ task: req.params.id })
    .populate("author", "name")
    .sort({ createdAt: 1 });
  res.json(comments);
});
