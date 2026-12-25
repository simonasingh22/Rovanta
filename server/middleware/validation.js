const { body, param, validationResult } = require('express-validator');
const ApiError = require('../utils/ApiError');

const validate = (...rules) => [...rules, (req, res, next) => {
  const error = validationResult(req).array()[0];
  if (error) return next(new ApiError(400, error.path + ' - ' + error.msg));
  next();
}];

const fields = (...allowed) => body().custom(value => {
  if (!value || Array.isArray(value) || !Object.keys(value).length) throw Error('Provide fields to save');
  const extra = Object.keys(value).find(key => !allowed.includes(key));
  if (extra !== undefined) throw Error('Unsupported field ' + extra);
  return true;
});

const text = (key, max, required = false) => {
  const rule = body(key);
  if (!required) rule.optional();
  return rule.isString().bail().trim().isLength({ min: required ? 1 : 0, max })
    .withMessage('Provide up to ' + max + ' characters');
};
const id = (key = 'id') => validate(param(key).isMongoId().withMessage('Invalid ID'));
const environments = ['development', 'staging', 'production'];
module.exports = { validate, fields, text, id, environments };
