const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const db = new Database(path.join(__dirname, '..', 'database.db'));
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS applications (
    applicationId TEXT PRIMARY KEY,
    name          TEXT NOT NULL,
    phone         TEXT NOT NULL,
    gender        TEXT NOT NULL,
    city          TEXT NOT NULL,
    state         TEXT NOT NULL,
    status        TEXT NOT NULL DEFAULT 'Pending'
                  CHECK (status IN ('Pending','Approved','Rejected')),
    submittedAt   TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS certificates (
    certificateId TEXT PRIMARY KEY,
    applicationId TEXT NOT NULL UNIQUE REFERENCES applications(applicationId),
    issuedOn      TEXT NOT NULL,
    status        TEXT NOT NULL DEFAULT 'Valid'
                  CHECK (status IN ('Valid','Revoked'))
  );

  CREATE TABLE IF NOT EXISTS admins (
    username TEXT PRIMARY KEY,
    password TEXT NOT NULL
  );
`);

// Create the first admin from .env (password is stored hashed)
const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env;
if (ADMIN_USERNAME && ADMIN_PASSWORD) {
  db.prepare('INSERT OR IGNORE INTO admins (username, password) VALUES (?, ?)')
    .run(ADMIN_USERNAME, bcrypt.hashSync(ADMIN_PASSWORD, 10));
}

module.exports = db;
