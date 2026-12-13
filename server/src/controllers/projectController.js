import Project from "../models/Project.js";
import { asyncHandler } from "../utils/async-handler.js";

export const listProjects = asyncHandler(async function listProjects(req, res) {
  const projects = await Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] })
    .populate("owner", "name email")
    .sort({ createdAt: -1 });
  res.json(projects);
});

export const createProject = asyncHandler(async function createProject(req, res) {
  const { name, description } = req.body;
  if (!name?.trim()) return res.status(400).json({ message: "Project name is required" });
  const project = await Project.create({ name, description, owner: req.user._id, members: [req.user._id] });
  res.status(201).json(project);
});

export const updateProject = asyncHandler(async function updateProject(req, res) {
  const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json(project);
});

export const deleteProject = asyncHandler(async function deleteProject(req, res) {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json({ message: "Project deleted" });
});
