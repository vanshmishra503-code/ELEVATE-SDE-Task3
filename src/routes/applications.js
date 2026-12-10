const router = require('express').Router();
const db = require('../db');
const { generateId } = require('../utils');

const FIELDS = ['name', 'phone', 'gender', 'city', 'state'];

// 1. Request certificate
router.post('/', (req, res) => {
  const body = req.body || {};
  const data = {};
  for (const f of FIELDS) data[f] = typeof body[f] === 'string' ? body[f].trim() : '';

  const missing = FIELDS.filter((f) => !data[f]);
  if (missing.length) {
    return res.status(400).json({ success: false, message: `Missing fields: ${missing.join(', ')}` });
  }
  if (!/^\d{10}$/.test(data.phone)) {
    return res.status(400).json({ success: false, message: 'Phone must be 10 digits' });
  }

  const application = {
    applicationId: generateId('APP'),
    ...data,
    status: 'Pending',
    submittedAt: new Date().toISOString(),
  };

  db.prepare(`
    INSERT INTO applications (applicationId, name, phone, gender, city, state, status, submittedAt)
    VALUES (@applicationId, @name, @phone, @gender, @city, @state, @status, @submittedAt)
  `).run(application);

  res.status(201).json({
    success: true,
    message: 'Application submitted successfully',
    applicationId: application.applicationId,
    status: application.status,
  });
});

// 2. Track application
router.get('/track/:applicationId', (req, res) => {
  const row = db.prepare(
    'SELECT applicationId, name, status, submittedAt FROM applications WHERE applicationId = ?'
  ).get(req.params.applicationId);

  if (!row) return res.status(404).json({ success: false, message: 'Application not found' });
  res.json(row);
});

module.exports = router;
