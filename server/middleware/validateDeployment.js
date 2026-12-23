const { body, param, validationResult } = require('express-validator');

/**
 * Validate deployment creation.
 */
const validateCreateDeployment = [
  body('project')
    .isMongoId()
    .withMessage('Project ID must be a valid MongoDB object ID'),

  body('version')
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Version must be between 1 and 50 characters'),

  body('environment')
    .isIn(['development', 'staging', 'production'])
    .withMessage('Environment must be one of: development, staging, production'),

  body('branch')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Branch must be between 1 and 100 characters')
    .matches(/^[a-zA-Z0-9._/-]+$/)
    .withMessage('Branch contains invalid characters'),

  body('commitHash')
    .optional({ nullable: true })
    .trim()
    .isLength({ min: 1, max: 64 })
    .withMessage('Commit hash must be between 1 and 64 characters')
    .matches(/^[0-9a-fA-F]{24}$/)
    .withMessage('Commit hash must be a valid 24-character hex string'),

  body('triggeredBy')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 })
    .withMessage('Triggered by must not exceed 100 characters'),

  body('notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters')
    .escape(),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    next();
  },
];

/**
 * Validate deployment status transition.
 */
const validateStatusTransition = [
  body('newStatus')
    .isIn(['pending', 'running', 'successful', 'failed'])
    .withMessage('Status must be one of: pending, running, successful, failed'),

  body('notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Notes must not exceed 500 characters')
    .escape(),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    next();
  },
];

/**
 * Validate deployment ID parameter.
 */
const validateDeploymentId = [
  param('id').isMongoId().withMessage('Invalid deployment ID format'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }
    next();
  },
];

module.exports = {
  validateCreateDeployment,
  validateStatusTransition,
  validateDeploymentId,
};
