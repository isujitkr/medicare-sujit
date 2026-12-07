const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { jwtSecret, jwtExpiresIn } = require('../config/env');
const { sequelize, User, Doctor, Patient } = require('../models');
const { createUser } = require('../services/userService');
const ApiError = require('../utils/ApiError');
const { pick } = require('../utils/pick');

const publicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  phone: user.phone,
  role: user.role,
  patient: user.patient || undefined,
  doctor: user.doctor || undefined,
});

const signToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role }, jwtSecret, { expiresIn: jwtExpiresIn });

const loadUser = (id) => User.findByPk(id, { include: [Doctor, Patient] });

// Public registration always creates a PATIENT, whatever the body says
async function register(req, res) {
  const user = await sequelize.transaction(async (transaction) => {
    const created = await createUser(req.body, 'PATIENT', transaction);
    await Patient.create({ userId: created.id }, { transaction });
    return created;
  });
  res.status(201).json({ token: signToken(user), user: publicUser(await loadUser(user.id)) });
}

async function login(req, res) {
  const { email, password, role } = req.body;
  const user = await User.findOne({ where: { email }, include: [Doctor, Patient] });
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new ApiError(401, 'Wrong email or password');
  if (role && role !== user.role) throw new ApiError(401, 'This account does not have the selected role');
  if (!user.isActive) throw new ApiError(403, 'Your account is deactivated. Contact the admin.');
  res.json({ token: signToken(user), user: publicUser(user) });
}

const me = (req, res) => res.json(publicUser(req.user));

async function updateProfile(req, res) {
  const { user } = req;
  await sequelize.transaction(async (transaction) => {
    await user.update(pick(req.body, ['name', 'phone']), { transaction });
    if (user.patient) {
      const fields = ['age', 'gender', 'bloodGroup', 'address', 'allergies', 'emergencyContact'];
      await user.patient.update(pick(req.body, fields), { transaction });
    }
    if (user.doctor) {
      const fields = ['specialization', 'qualifications', 'experienceYears', 'consultationFee', 'bio', 'timings'];
      await user.doctor.update(pick(req.body, fields), { transaction });
    }
  });
  res.json(publicUser(await loadUser(user.id)));
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  if (!(await bcrypt.compare(currentPassword, req.user.passwordHash))) {
    throw new ApiError(400, 'Current password is wrong');
  }
  await req.user.update({ passwordHash: await bcrypt.hash(newPassword, 10) });
  res.json({ message: 'Password changed' });
}

module.exports = { register, login, me, updateProfile, changePassword };
