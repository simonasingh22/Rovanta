const { body, query } = require('express-validator');
const { validate, fields, text, id, environments } = require('./validation');
const statuses = ['pending', 'running', 'successful', 'failed'];
const editable = ['version', 'branch', 'commitHash', 'triggeredBy', 'notes'];
const details = required => [
  text('version', 50, required).notEmpty().withMessage('Enter a version'),
  text('branch', 100, required).matches(/^[a-zA-Z0-9._/-]+$/).withMessage('Invalid branch'),
  text('commitHash', 64).matches(/^(?:[a-f0-9]{7,64})?$/i).withMessage('Use 7 to 64 hexadecimal characters'),
  text('triggeredBy', 100),
  text('notes', 500),
];

exports.id = id();
exports.create = validate(
  fields('project', 'environment', ...editable),
  body('project').isString().isMongoId().withMessage('Invalid project ID'),
  body('environment').isString().isIn(environments).withMessage('Select a valid environment'),
  ...details(true)
);
exports.update = validate(fields(...editable), ...details(false));
exports.transition = validate(
  fields('newStatus', 'notes', 'changedBy'),
  body('newStatus').isString().isIn(statuses).withMessage('Select a valid status'),
  text('notes', 500), text('changedBy', 100)
);
exports.list = validate(
  query('sortBy').optional().isString().isIn(['createdAt', 'version', 'status', 'environment']),
  query('sortOrder').optional().isString().isIn(['asc', 'desc']),
  query('page').optional().isString().isInt({ min: 1, max: 1000000 }).toInt(),
  query('limit').optional().isString().isInt({ min: 1, max: 100 }).toInt(),
  query('search').optional().isString().trim().isLength({ max: 100 }),
  query('environment').optional().isString().isIn(environments),
  query('status').optional().isString().isIn(statuses),
  query('projectId').optional().isString().isMongoId()
);
