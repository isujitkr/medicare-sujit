const { clientUrl } = require('./config/env'); // loads .env first
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(cors({ origin: clientUrl, exposedHeaders: ['Content-Disposition'] }));
app.use(express.json());
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.use('/api', require('./routes'));
app.use(notFound);
app.use(errorHandler);

module.exports = app;
