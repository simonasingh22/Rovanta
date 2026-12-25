const { body } = require('express-validator');
const { validate, fields, text, id, environments } = require('./validation');

const project = required => validate(
  fields('name', 'description', 'repositoryUrl', 'defaultBranch', 'supportedEnvironments'),
  text('name', 100, required).notEmpty().withMessage('Enter a project name'),
  text('description', 500),
  text('repositoryUrl', 2048).if(value => value !== '').isURL({
    protocols: ['http', 'https'], require_protocol: true, disallow_auth: true,
  }).withMessage('Enter an HTTP or HTTPS URL'),
  text('defaultBranch', 50).matches(/^[a-zA-Z0-9._/-]+$/).withMessage('Invalid branch'),
  body('supportedEnvironments').optional().custom(values =>
    Array.isArray(values) && values.length > 0 && new Set(values).size === values.length &&
    values.every(value => environments.includes(value))
  ).withMessage('Select one or more distinct environments')
);

module.exports = { create: project(true), update: project(false), id: id() };
