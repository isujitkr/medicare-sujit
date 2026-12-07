const bcrypt = require('bcryptjs');
const { User } = require('../models');
const ApiError = require('../utils/ApiError');

// R7: email is unique across all users
async function createUser({ name, email, password, phone }, role, transaction) {
  if (await User.findOne({ where: { email }, transaction })) throw new ApiError(409, 'Email is already registered');
  return User.create({ name, email, phone, role, passwordHash: await bcrypt.hash(password, 10) }, { transaction });
}

module.exports = { createUser };
