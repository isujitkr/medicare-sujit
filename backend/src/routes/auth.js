const router = require('express').Router();
const c = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { validate, rules, body } = require('../middleware/validate');
const { profileRules } = require('./profileRules');

router.post('/register', validate(rules.name, rules.email, rules.phone, rules.password()), c.register);
router.post('/login', validate(rules.email, body('password').isString().notEmpty().withMessage('Password is required')), c.login);
router.get('/me', authenticate, c.me);
router.put('/profile', authenticate, validate(rules.name, rules.phone, ...profileRules), c.updateProfile);
router.put(
  '/password',
  authenticate,
  validate(body('currentPassword').isString().notEmpty().withMessage('Current password is required'), rules.password('newPassword')),
  c.changePassword
);

module.exports = router;
