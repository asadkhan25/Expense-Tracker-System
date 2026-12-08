import pkg from 'pg';
const { Pool } = pkg;
import config from '../config/index.js';

const poolConfig = config.db.connectionString
  ? {
      connectionString: config.db.connectionString,
      ssl: config.db.ssl ? { rejectUnauthorized: false } : false,
      max: config.isVercel ? 5 : 10,
    }
  : {
      host: config.db.host,
      port: config.db.port,
      database: config.db.database,
      user: config.db.user,
      password: config.db.password,
      ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
    };

const pool = new Pool(poolConfig);

pool.on('connect', () => {
  console.log('✅ Connected to PostgreSQL database:', config.db.database);
});

pool.on('error', (err) => {
  console.error('❌ Database error:', err.message);
});

// Test connection on startup
const testConnection = async () => {
  try {
    const client = await pool.connect();
    console.log('✅ Database connection successful!');
    client.release();
    return true;
  } catch (err) {
    console.error('❌ Database connection failed!');
    console.error('   Host:', config.db.host);
    console.error('   Port:', config.db.port);
    console.error('   Database:', config.db.database);
    console.error('   User:', config.db.user);
    console.error('   Error:', err.message);
    console.error('\n📝 Please check:');
    console.error('   1. PostgreSQL is running');
    console.error('   2. Database "' + config.db.database + '" exists');
    console.error('   3. Password in .env is correct');
    return false;
  }
};

export const query = (text, params) => pool.query(text, params);
export const getClient = () => pool.connect();
export { pool, testConnection };

export default {
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
  pool,
  testConnection,
};
