const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env'), quiet: true });

process.env.TZ = process.env.TZ || 'Asia/Kolkata';

if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET is missing. Copy backend/.env.example to backend/.env');
}

// MySQL 8 password login without TLS needs this. Allowed only for a database on this machine.
const isLocalDb = ['localhost', '127.0.0.1', '::1'].includes(process.env.DB_HOST || 'localhost');

module.exports = {
  port: process.env.PORT || 5000,
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    name: process.env.DB_NAME || 'medicare',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    timezone: process.env.DB_TIMEZONE || '+05:30',
    options: { allowPublicKeyRetrieval: isLocalDb },
  },
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};
