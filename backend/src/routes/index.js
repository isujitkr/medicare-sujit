const router = require('express').Router();
const { authenticate, allow } = require('../middleware/auth');

router.use('/auth', require('./auth'));
router.use(authenticate); // everything below needs a valid token

router.use('/doctors', allow('PATIENT', 'ADMIN'), require('./doctors'));
router.use('/appointments', require('./appointments'));
router.use('/prescriptions', require('./prescriptions'));
router.use('/medicines', require('./medicines'));
router.use('/orders', require('./orders'));
router.use('/labs', require('./labs'));
router.use('/dashboard', require('./dashboard'));
router.use('/admin', allow('ADMIN'), require('./admin'));

module.exports = router;
