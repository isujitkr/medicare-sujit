const router = require('express').Router();
const c = require('../controllers/labController');
const { allow } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { validate, rules } = require('../middleware/validate');

router.use(allow('PATIENT', 'DOCTOR', 'ADMIN'));

router.get('/tests', c.tests);
router.get('/bookings', c.list);
router.post('/bookings', validate(rules.int('labTestId', 1), rules.date('bookingDate')), c.book);
router.patch('/bookings/:id/advance', allow('ADMIN'), upload.single('report'), validate(rules.id), c.advance);
router.get('/bookings/:id/report', validate(rules.id), c.report);

module.exports = router;
