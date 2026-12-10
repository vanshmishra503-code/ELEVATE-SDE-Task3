const crypto = require('crypto');

// Example: APP-9F3A1C7B2D4E
const generateId = (prefix) =>
  `${prefix}-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;

module.exports = { generateId };
