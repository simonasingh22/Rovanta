const { body, param, validationResult } = require('express-validator');

/**
 * Validate checklist item update.
 */
const validateChecklistItem = [
  body('completed')
    .optional({ nullable: true })
    .isBoolean()
    .withMessage('Completed must be a boolean'),

  body('verificationNotes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Verification notes must not exceed 500 characters')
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
 * Validate deployment ID parameter for readiness endpoints.
 */
const validateDeploymentId = [
  param('deploymentId').isMongoId().withMessage('Invalid deployment ID format'),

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
  validateChecklistItem,
  validateDeploymentId,
};
