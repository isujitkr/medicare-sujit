const router = require('express').Router();
const c = require('../controllers/adminController');
const { validate, rules, body } = require('../middleware/validate');
const { profileRules } = require('./profileRules');

const account = [rules.name, rules.email, rules.phone, ...profileRules];
const doctorRequired = [
  rules.text('specialization', 80),
  rules.text('qualifications'),
  rules.number('consultationFee'),
  body('timings').exists().withMessage('Timings are required'),
];
const status = [rules.id, body('isActive').isBoolean().withMessage('isActive must be true or false').toBoolean()];

for (const type of ['doctors', 'patients']) {
  const required = type === 'doctors' ? doctorRequired : [];
  router.get(`/${type}`, c[type].list);
  router.post(`/${type}`, validate(rules.password(), ...required, ...account), c[type].create);
  router.put(`/${type}/:id`, validate(rules.id, ...account), c[type].update);
  router.patch(`/${type}/:id/status`, validate(...status), c[type].setActive);
}

module.exports = router;
