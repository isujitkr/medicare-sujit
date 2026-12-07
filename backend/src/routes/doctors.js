const router = require('express').Router();
const c = require('../controllers/doctorController');
const { validate, rules, query } = require('../middleware/validate');

router.get('/', c.list);
router.get('/specializations', c.specializations);
router.get('/:id', validate(rules.id), c.profile);
router.get('/:id/slots', validate(rules.id, query('date').isDate({ format: 'YYYY-MM-DD', strictMode: true }).withMessage('date must be YYYY-MM-DD')), c.slots);
router.get('/:id/calendar', validate(rules.id, query('month').matches(/^\d{4}-(0[1-9]|1[0-2])$/).withMessage('month must be YYYY-MM')), c.calendar);

module.exports = router;
