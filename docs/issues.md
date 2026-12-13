in app.jsx   import React from react 

another bug is when i loged in as an admin and when i refresh my page it automatically got logout and need to sign in again 

*Fix - issue 2 (2026-12-13):* `App` initialized `user` state to `null` without restoring it from `localStorage` on mount. Changed `Login`, `App` state initializer, and `logout` to persist and restore `taskflow_user` in `client/src/App.jsx:16` and `client/src/App.jsx:208`. Status: fixed on branch fix/issue-2-persist-auth-on-refresh.

one bug is when we check completed task and pending one it is only counting those task that i had created not the previous one is there 




another bug is when i am login as a member still i am able to check all the task that is created by someone else    importing import Project from "../models/Project.js"; 

**Fix - issue 8 (2026-12-13):** `listTasks` built its filter only from query parameters without scoping tasks to projects the logged-in user owns or belongs to. Changed `listTasks` to query `Project.find({ $or: [{ owner: req.user._id }, { members: req.user._id }] })` and restrict `filter.project` to those IDs (returning `[]` if an unauthorized `req.query.project` is requested) in `server/src/controllers/taskController.js:5-19`. Status: fixed on branch fix/issue-8-scope-tasks-to-user-projects.
First query (Project.find(...)):

Finds all projects where the current user (req.user._id) is either the owner or listed in members ($or).
.select("_id") tells MongoDB to return only the _id field of each matching project (not the full project document).

Second query (Task.find(...)):

projects.map((p) => p._id) extracts an array of those project IDs.
Task.find({ project: { $in: ... } }) finds all tasks whose project field matches any ID in that array.





as a member also i can delete the task created by other person 

**Fix - issue 9 (2026-12-13):** `deleteTask` deleted tasks by ID without checking whether the requester was an admin, the task creator, or the project owner. Changed `deleteTask` to load the task and its project owner first and return `403` unless the user is an admin, `task.createdBy`, or `project.owner` in `server/src/controllers/taskController.js:42-57`. Status: fixed on branch fix/issue-9-task-delete-permissions.

one more issue is there when i login as a member and added task the so the in progress is still showing 0 not getting updated same goes for admin too 

**Fix - issue 23 (2026-12-13):** `createTask` never accepted or passed `status` and the dashboard UI had no action to move a `todo` task to `in-progress`. Changed `createTask` to validate and pass optional `status` in `server/src/controllers/taskController.js:29-46` and added a `Start` button for `todo` tasks in `client/src/App.jsx:85-92` and `client/src/App.jsx:183-190`. Status: fixed on branch fix/issue-23-in-progress-status.

as a member i can create a task in a project that i am not a member of

**Fix - issue 24 (2026-12-13):** `createTask` created tasks for any project ID without verifying that the user owns or belongs to the project. Changed `createTask` to look up the project's `owner` and `members` and return `404` if the project does not exist or the user is neither owner nor member in `server/src/controllers/taskController.js:32-37`. Status: fixed on branch fix/issue-24-create-task-project-membership.

as a member i can edit any task and change any field, even move it to another project

**Fix - issue 25 (2026-12-13):** `updateTask` passed `req.body` directly to `findByIdAndUpdate` with no permission check or field whitelist. Changed `updateTask` to verify admin/creator/project-owner permissions (returning `403` otherwise) and whitelist only `title`, `description`, `status`, `priority`, `assignee`, and `dueDate` in `server/src/controllers/taskController.js:54-74`. Status: fixed on branch fix/issue-25-task-update-permissions.

when my token expires the app stays half logged in and every request returns 401, it should send me back to the login page

**Fix - issue 26 (2026-12-13):** `client/src/api.js` never handled `401` responses, leaving the app on the dashboard when the saved token was expired or invalid. Added `setUnauthorizedHandler` and a response interceptor in `client/src/api.js:6-27` (excluding `/auth/login`) and registered it in `App` to clear `taskflow_token`, `taskflow_user`, and `user` state in `client/src/App.jsx:235-242`. Status: fixed on branch fix/issue-26-handle-401-unauthorized.

when i send a bad task id the request just hangs instead of giving me a 400 or 404

**Fix - issue 3 (2026-12-13):** Async controllers lacked `try/catch` or promise error forwarding, leaving rejected promises hanging without a response. Created `asyncHandler` in `server/src/utils/async-handler.js:1-3` and wrapped all exported functions in `taskController.js`, `projectController.js`, and `dashboardController.js`. Status: fixed on branch fix/issue-3-async-handler.

if i register with the same email in different case it gives a 500 duplicate key error

**Fix - issue 4 (2026-12-13):** `register` and `login` queried and stored `email` without normalizing case or whitespace, causing case-variant duplicates to bypass the check and hit a 500 duplicate key error. Normalized `email` with `.trim().toLowerCase()` in `register` and `login` in `server/src/controllers/authController.js:18-23` and `server/src/controllers/authController.js:43-44`. Status: fixed on branch fix/issue-4-normalize-email.






