const { body, query } = require('express-validator');

const createTaskValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }).withMessage('Title max 100 chars'),
  body('description').optional().trim().isLength({ max: 500 }).withMessage('Description max 500 chars'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium, or high'),
  body('dueDate').optional().isISO8601().withMessage('Due date must be a valid ISO date'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Invalid status')
];

const updateTaskValidator = [
  body('title').optional().trim().notEmpty().isLength({ max: 100 }),
  body('description').optional().trim().isLength({ max: 500 }),
  body('priority').optional().isIn(['low', 'medium', 'high']),
  body('dueDate').optional().isISO8601(),
  body('status').optional().isIn(['todo', 'in_progress', 'done'])
];

module.exports = { createTaskValidator, updateTaskValidator };
