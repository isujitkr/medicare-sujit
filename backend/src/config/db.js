const { Sequelize } = require('sequelize');
const { db } = require('./env');

module.exports = new Sequelize(db.name, db.user, db.password, {
  host: db.host,
  port: db.port,
  dialect: 'mysql',
  timezone: db.timezone,
  dialectOptions: db.options,
  logging: false,
  define: { underscored: true },
});
