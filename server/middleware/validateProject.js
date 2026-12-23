const { body, param, validationResult } = require('express-validator');

/**
 * Validate project creation/update.
 */
const validateProject = [
  body('name')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Project name must be between 1 and 100 characters')
    .escape(),

  body('description')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters')
    .escape(),

  body('repositoryUrl')
    .optional({ nullable: true })
    .trim()
    .isURL()
    .withMessage('Repository URL must be a valid URL')
    .matches(/^https?:\/\//)
    .withMessage('Repository URL must start with http:// or https://'),

  body('defaultBranch')
    .optional({ nullable: true })
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Default branch must be between 1 and 50 characters')
    .matches(/^[a-zA-Z0-9._/-]+$/)
    .withMessage('Default branch contains invalid characters'),

  body('supportedEnvironments')
    .optional({ nullable: true })
    .isArray({ minItems: 1 })
    .withMessage('Supported environments must be an array')
    .each((val) => {
      const valid = ['development', 'staging', 'production'];
      if (!valid.includes(val)) {
        throw new Error(`Environment '${val}' is not valid. Must be one of: ${valid.join(', ')}`);
      }
    }),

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
 * Validate project ID parameter.
 */
const validateProjectId = [
  param('id').isMongoId().withMessage('Invalid project ID format'),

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

module.exports = { validateProject, validateProjectId };
