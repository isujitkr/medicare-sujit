// Optional doctor / patient profile fields, shared by profile and admin forms
const { body } = require('../middleware/validate');

const optional = (field) => body(field).optional({ values: 'falsy' });
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

const validTimings = (t) =>
  Array.isArray(t?.days) &&
  t.days.length > 0 &&
  t.days.every((d) => Number.isInteger(d) && d >= 0 && d <= 6) &&
  TIME.test(t.start) &&
  TIME.test(t.end) &&
  t.start < t.end &&
  [15, 20, 30, 45, 60].includes(t.slotMinutes);

const profileRules = [
  optional('age').isInt({ min: 0, max: 120 }).withMessage('Age must be between 0 and 120'),
  optional('gender').isIn(['MALE', 'FEMALE', 'OTHER']).withMessage('Invalid gender'),
  optional('bloodGroup').isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).withMessage('Invalid blood group'),
  optional('address').isLength({ max: 255 }).withMessage('Address is too long'),
  optional('allergies').isLength({ max: 255 }).withMessage('Allergies is too long'),
  optional('emergencyContact').matches(/^[6-9]\d{9}$/).withMessage('Emergency contact must be a 10-digit mobile number'),
  body('specialization').optional().trim().isLength({ min: 2, max: 80 }).withMessage('Specialization is required'),
  body('qualifications').optional().trim().isLength({ min: 2, max: 255 }).withMessage('Qualifications are required'),
  body('experienceYears').optional().isInt({ min: 0, max: 70 }).withMessage('Experience must be 0 or more'),
  body('consultationFee').optional().isFloat({ min: 0 }).withMessage('Fee must be 0 or more'),
  optional('bio').isLength({ max: 1000 }).withMessage('Bio is too long'),
  body('timings').optional().custom(validTimings).withMessage('Choose working days and a valid start/end time'),
];

module.exports = { profileRules };
