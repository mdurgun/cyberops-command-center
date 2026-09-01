const mysql = require("mysql2/promise");

const required = [
  "DB_HOST",
  "DB_PORT",
  "DB_USER",
  "DB_PASSWORD",
  "DB_NAME"
];

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  throw new Error(
    `Missing database environment variables: ${missing.join(", ")}`
  );
}

const config = {
  host: process.env.DB_HOST.trim(),
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER.trim(),
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME.trim(),

  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,

  connectTimeout: 10000
};

console.log(
  `[DB] Connecting to ${config.host}:${config.port}/${config.database}`
);

module.exports = mysql.createPool(config);
