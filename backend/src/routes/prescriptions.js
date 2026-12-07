const router = require('express').Router();
const c = require('../controllers/prescriptionController');
const { allow } = require('../middleware/auth');
const { validate, rules, body } = require('../middleware/validate');

const itemRules = [
  body('notes').optional().isString().isLength({ max: 2000 }).withMessage('Advice is too long'),
  body('items').isArray({ min: 1, max: 20 }).withMessage('Add at least one medicine'),
  rules.int('items.*.medicineId', 1),
  rules.text('items.*.dose', 50),
  rules.text('items.*.frequency', 60),
  rules.int('items.*.duration', 1),
  rules.int('items.*.quantity', 1),
];

router.get('/', c.list);
router.get('/:id', validate(rules.id), c.get);
router.post('/', allow('DOCTOR', 'ADMIN'), validate(rules.int('appointmentId', 1), ...itemRules), c.create);
router.put('/:id', allow('DOCTOR', 'ADMIN'), validate(rules.id, ...itemRules), c.update);

module.exports = router;
