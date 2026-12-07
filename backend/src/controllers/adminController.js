// Admin management of doctors and patients. Accounts are deactivated, never deleted,
// so appointment history is kept.
const { Op } = require('sequelize');
const { sequelize, User, Doctor, Patient } = require('../models');
const { createUser } = require('../services/userService');
const ApiError = require('../utils/ApiError');
const { listPage, like } = require('../utils/query');
const { pick } = require('../utils/pick');

const PROFILES = {
  doctors: {
    Model: Doctor,
    role: 'DOCTOR',
    fields: ['specialization', 'qualifications', 'experienceYears', 'consultationFee', 'bio', 'timings'],
    searchable: ['specialization'],
  },
  patients: {
    Model: Patient,
    role: 'PATIENT',
    fields: ['age', 'gender', 'bloodGroup', 'address', 'allergies', 'emergencyContact'],
    searchable: [],
  },
};

const include = { model: User, attributes: ['id', 'name', 'email', 'phone', 'isActive', 'createdAt'] };

const handlers = (type) => {
  const { Model, role, fields, searchable } = PROFILES[type];

  const find = async (id) => {
    const profile = await Model.findByPk(id, { include: User });
    if (!profile) throw new ApiError(404, 'Record not found');
    return profile;
  };

  return {
    async list(req, res) {
      const { q } = req.query;
      const columns = ['$user.name$', '$user.email$', '$user.phone$', ...searchable];
      const where = q ? { [Op.or]: columns.map((c) => ({ [c]: like(q) })) } : {};
      res.json(await listPage(Model, req.query, { where, include, order: [['id', 'DESC']] }));
    },

    async create(req, res) {
      const profile = await sequelize.transaction(async (transaction) => {
        const user = await createUser(req.body, role, transaction);
        return Model.create({ ...pick(req.body, fields), userId: user.id }, { transaction });
      });
      res.status(201).json({ id: profile.id });
    },

    async update(req, res) {
      const profile = await find(req.params.id);
      const { email } = req.body;
      const taken = await User.findOne({ where: { email, id: { [Op.ne]: profile.userId } } });
      if (taken) throw new ApiError(409, 'Email is already registered');

      await sequelize.transaction(async (transaction) => {
        await profile.user.update(pick(req.body, ['name', 'email', 'phone']), { transaction });
        await profile.update(pick(req.body, fields), { transaction });
      });
      res.json({ id: profile.id });
    },

    async setActive(req, res) {
      const profile = await find(req.params.id);
      const { isActive } = req.body;
      await sequelize.transaction(async (transaction) => {
        await profile.user.update({ isActive }, { transaction });
        // R9: a deactivated doctor leaves search and cannot be booked
        if (type === 'doctors') await profile.update({ isAvailable: isActive }, { transaction });
      });
      res.json({ id: profile.id, isActive });
    },
  };
};

module.exports = { doctors: handlers('doctors'), patients: handlers('patients') };
