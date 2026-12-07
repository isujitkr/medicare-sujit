const router = require('express').Router();
const c = require('../controllers/appointmentController');
const { allow } = require('../middleware/auth');
const { validate, rules, body } = require('../middleware/validate');

router.use(allow('PATIENT', 'DOCTOR', 'ADMIN'));

router.get('/', c.list);
router.get('/:id', validate(rules.id), c.get);
router.post(
  '/',
  allow('PATIENT', 'ADMIN'),
  validate(rules.int('doctorId', 1), rules.date('date'), rules.time('time'), rules.text('reason', 500)),
  c.create
);
router.patch('/:id/cancel', allow('PATIENT', 'ADMIN'), validate(rules.id), c.cancel);
router.patch('/:id/reschedule', allow('PATIENT', 'ADMIN'), validate(rules.id, rules.date('date'), rules.time('time')), c.reschedule);
router.patch(
  '/:id/status',
  allow('DOCTOR', 'ADMIN'),
  validate(rules.id, body('status').isIn(['COMPLETED', 'NO_SHOW']).withMessage('Invalid status')),
  c.setStatus
);

module.exports = router;
