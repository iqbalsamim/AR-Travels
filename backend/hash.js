const bcrypt = require('bcryptjs');
const sql = require('mssql');
require('dotenv').config();

const config = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER,
  database: process.env.DB_DATABASE,
  port: parseInt(process.env.DB_PORT),
  options: { encrypt: false, trustServerCertificate: true }
};

async function createUser() {
  try {
    const pool = await sql.connect(config);
    const email = 'admin@example.com';       // change as needed
    const plainPassword = 'admin123';        // change as needed
    const role = 'Admin';
    const name = 'Admin User';

    const hash = await bcrypt.hash(plainPassword, 10);

    await pool.request()
      .input('email', sql.NVarChar, email)
      .input('password', sql.NVarChar, hash)
      .input('role', sql.NVarChar, role)
      .input('name', sql.NVarChar, name)
      .query(`
        INSERT INTO Users (Email, Password, Role, Name)
        VALUES (@email, @password, @role, @name)
      `);

    console.log('User created successfully!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

createUser();