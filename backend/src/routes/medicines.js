const router = require('express').Router();
const c = require('../controllers/medicineController');
const { allow } = require('../middleware/auth');
const { validate, rules, body } = require('../middleware/validate');

const medicineRules = [
  rules.text('name', 120),
  rules.text('category', 60),
  body('description').optional().isLength({ max: 255 }).withMessage('Description is too long'),
  rules.number('price'),
  rules.int('stock'),
  rules.date('expiryDate'),
  body('isActive').optional().isBoolean().toBoolean(),
];
const staff = allow('PHARMACIST', 'ADMIN');

router.get('/', c.list);
router.post('/', staff, validate(...medicineRules), c.create);
router.put('/:id', staff, validate(rules.id, ...medicineRules), c.update);
router.delete('/:id', staff, validate(rules.id), c.remove);

module.exports = router;
