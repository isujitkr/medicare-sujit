const router = require('express').Router();
const c = require('../controllers/dashboardController');
const { allow } = require('../middleware/auth');

router.get('/patient', allow('PATIENT'), c.patient);
router.get('/doctor', allow('DOCTOR'), c.doctor);
router.get('/pharmacist', allow('PHARMACIST'), c.pharmacist);
router.get('/admin', allow('ADMIN'), c.admin);

module.exports = router;
