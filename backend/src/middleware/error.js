const ApiError = require('../utils/ApiError');

const notFound = (req) => {
  throw new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`);
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || err.statusCode || 500;
  let message = err.message;

  if (err.name === 'SequelizeUniqueConstraintError') {
    status = 409;
    const keys = Object.keys(err.fields || {}).join(' ');
    if (keys.includes('uq_doctor_slot')) message = 'Slot already booked';
    else if (keys.includes('uq_patient_slot')) message = 'You already have an appointment at this time';
    else if (keys.includes('email')) message = 'Email is already registered';
    else if (keys.includes('appointment_id')) message = 'A prescription already exists for this appointment';
    else message = 'Record already exists';
  } else if (err.name === 'MulterError') {
    status = 400;
  } else if (status === 500) {
    console.error(err);
    message = 'Something went wrong on the server';
  }

  res.status(status).json({ message, status, timestamp: new Date().toISOString() });
};

module.exports = { notFound, errorHandler };
