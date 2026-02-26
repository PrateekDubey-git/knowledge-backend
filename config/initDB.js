const mysql = require("mysql2");
require("dotenv").config({
  path: require("path").resolve(__dirname, "../.env"),
});

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

connection.query(
  `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`,
  (err) => {
    if (err) throw err;
    console.log("✅ Database created/exists");

    connection.query(`USE ${process.env.DB_NAME}`, (err) => {
      if (err) throw err;

      const usersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;

      const articlesTable = `
      CREATE TABLE IF NOT EXISTS articles (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(255) NOT NULL,
        content LONGTEXT NOT NULL,
        summary TEXT,
        category VARCHAR(50),
        tags VARCHAR(255),
        author_id INT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `;

      connection.query(usersTable, (err) => {
        if (err) throw err;
        console.log("✅ Users table ready");
      });

      connection.query(articlesTable, (err) => {
        if (err) throw err;
        console.log("✅ Articles table ready");
        connection.end();
      });
    });
  }
);
