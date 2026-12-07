const app = require('./app');
const { port } = require('./config/env');
const { sequelize } = require('./models');

sequelize
  .authenticate()
  .then(() => app.listen(port, () => console.log(`MediCare API running on http://localhost:${port}`)))
  .catch((err) => {
    console.error('Could not connect to the database:', err.message);
    process.exit(1);
  });
