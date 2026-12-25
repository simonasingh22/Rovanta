const { body } = require('express-validator');
const { validate, fields, text, id } = require('./validation');

exports.id = id('deploymentId');
exports.check = validate(
  fields('completed', 'verificationNotes'),
  body('completed').optional().isBoolean({ strict: true }).withMessage('Use true or false'),
  text('verificationNotes', 500)
);
