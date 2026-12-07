const { body, param, query, validationResult } = require('express-validator');

// Runs the rules and returns 400 with field errors if any fail
const validate = (...rules) => [
  ...rules,
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    const errors = result.array({ onlyFirstError: true }).map((e) => ({ field: e.path, message: e.msg }));
    res.status(400).json({ message: errors[0].message, status: 400, timestamp: new Date().toISOString(), errors });
  },
];

// Common rules
const rules = {
  id: param('id').isInt({ min: 1 }).withMessage('Invalid id'),
  name: body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2-100 characters'),
  email: body('email').trim().toLowerCase().isEmail().withMessage('Enter a valid email'),
  phone: body('phone').trim().matches(/^[6-9]\d{9}$/).withMessage('Enter a valid 10-digit mobile number'),
  password: (field = 'password') =>
    body(field)
      .isString()
      .isLength({ min: 6, max: 72 })
      .withMessage('Password must be at least 6 characters')
      .matches(/^(?=.*[A-Za-z])(?=.*\d)/)
      .withMessage('Password must contain letters and numbers'),
  date: (field) => body(field).isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage(`${field} must be YYYY-MM-DD`),
  time: (field) => body(field).matches(/^([01]\d|2[0-3]):[0-5]\d$/).withMessage(`${field} must be HH:MM`),
  text: (field, max = 255) => body(field).trim().notEmpty().withMessage(`${field} is required`).isLength({ max }).withMessage(`${field} is too long`),
  int: (field, min = 0) => body(field).isInt({ min }).withMessage(`${field} must be a whole number of at least ${min}`).toInt(),
  number: (field) => body(field).isFloat({ min: 0 }).withMessage(`${field} must be 0 or more`).toFloat(),
};

module.exports = { validate, rules, body, query };
