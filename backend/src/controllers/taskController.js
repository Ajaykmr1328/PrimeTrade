const { v4: uuidv4 } = require('uuid');
const db = require('../config/database');
const { successResponse, errorResponse } = require('../utils/response');

const getAllTasks = (req, res) => {
  const { status, priority, page = 1, limit = 10 } = req.query;
  let tasks = db.get('tasks');

  // Admin sees all, user sees own tasks
  if (req.user.role !== 'admin') {
    tasks = tasks.filter({ userId: req.user.id });
  }
  if (status) tasks = tasks.filter({ status });
  if (priority) tasks = tasks.filter({ priority });

  const allTasks = tasks.value();
  const total = allTasks.length;
  const start = (parseInt(page) - 1) * parseInt(limit);
  const paginated = allTasks.slice(start, start + parseInt(limit));

  return successResponse(res, {
    tasks: paginated,
    pagination: { total, page: parseInt(page), limit: parseInt(limit), pages: Math.ceil(total / limit) }
  }, 'Tasks fetched.');
};

const getTask = (req, res) => {
  const { id } = req.params;
  const task = db.get('tasks').find({ id }).value();
  if (!task) return errorResponse(res, 'Task not found.', 404);
  if (req.user.role !== 'admin' && task.userId !== req.user.id) {
    return errorResponse(res, 'Forbidden.', 403);
  }
  return successResponse(res, task, 'Task fetched.');
};

const createTask = (req, res) => {
  const { title, description = '', priority = 'medium', dueDate, status = 'todo' } = req.body;
  const task = {
    id: uuidv4(),
    title,
    description,
    priority,
    status,
    dueDate: dueDate || null,
    userId: req.user.id,
    createdBy: req.user.name,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.get('tasks').push(task).write();
  return successResponse(res, task, 'Task created.', 201);
};

const updateTask = (req, res) => {
  const { id } = req.params;
  const task = db.get('tasks').find({ id }).value();
  if (!task) return errorResponse(res, 'Task not found.', 404);
  if (req.user.role !== 'admin' && task.userId !== req.user.id) {
    return errorResponse(res, 'Forbidden.', 403);
  }

  const updates = { ...req.body, updatedAt: new Date().toISOString() };
  const updated = db.get('tasks').find({ id }).assign(updates).write();
  return successResponse(res, db.get('tasks').find({ id }).value(), 'Task updated.');
};

const deleteTask = (req, res) => {
  const { id } = req.params;
  const task = db.get('tasks').find({ id }).value();
  if (!task) return errorResponse(res, 'Task not found.', 404);
  if (req.user.role !== 'admin' && task.userId !== req.user.id) {
    return errorResponse(res, 'Forbidden.', 403);
  }
  db.get('tasks').remove({ id }).write();
  return successResponse(res, null, 'Task deleted.');
};

const getStats = (req, res) => {
  const tasks = req.user.role === 'admin'
    ? db.get('tasks').value()
    : db.get('tasks').filter({ userId: req.user.id }).value();

  const stats = {
    total: tasks.length,
    byStatus: {
      todo: tasks.filter(t => t.status === 'todo').length,
      in_progress: tasks.filter(t => t.status === 'in_progress').length,
      done: tasks.filter(t => t.status === 'done').length
    },
    byPriority: {
      low: tasks.filter(t => t.priority === 'low').length,
      medium: tasks.filter(t => t.priority === 'medium').length,
      high: tasks.filter(t => t.priority === 'high').length
    }
  };
  return successResponse(res, stats, 'Stats fetched.');
};

module.exports = { getAllTasks, getTask, createTask, updateTask, deleteTask, getStats };
