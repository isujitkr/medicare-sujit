const router = require('express').Router();
const c = require('../controllers/orderController');
const { allow } = require('../middleware/auth');
const { validate, rules, body } = require('../middleware/validate');

router.use(allow('PATIENT', 'PHARMACIST', 'ADMIN'));

router.get('/', c.list);
router.post(
  '/',
  allow('PATIENT'),
  validate(
    body('items').isArray({ min: 1, max: 30 }).withMessage('Your cart is empty'),
    rules.int('items.*.medicineId', 1),
    rules.int('items.*.quantity', 1),
    body('prescriptionId').optional({ values: 'null' }).isInt({ min: 1 }).withMessage('Invalid prescription')
  ),
  c.create
);
router.patch('/:id/status', validate(rules.id, body('status').isIn(['DELIVERED', 'CANCELLED']).withMessage('Invalid status')), c.setStatus);

module.exports = router;
