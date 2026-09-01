const mysql = require("mysql2/promise");

// Empty values in .env are treated as "not configured".
// This is especially useful with XAMPP, where the default MySQL user is root.
const config = {
  host: (process.env.DB_HOST || "127.0.0.1").trim(),
  port: Number(process.env.DB_PORT || 3306),
  user: (process.env.DB_USER || "root").trim() || "root",
  password: process.env.DB_PASSWORD || "",
  database: (process.env.DB_NAME || "cyberops").trim() || "cyberops",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

module.exports = mysql.createPool(config);
