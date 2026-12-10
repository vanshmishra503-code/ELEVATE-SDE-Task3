const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');
const { generateId } = require('../utils');

// 4. Admin login
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string') {
    return res.status(401).json({ success: false, message: 'Invalid login' });
  }

  const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return res.status(401).json({ success: false, message: 'Invalid login' });
  }

  const token = jwt.sign({ username }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ success: true, message: 'Login successful', token });
});

// Every route below needs a valid token
router.use(auth);

const findApplication = (id) =>
  db.prepare('SELECT * FROM applications WHERE applicationId = ?').get(id);

// Only Pending applications can be approved or rejected
function requirePending(req, res, next) {
  const application = findApplication(req.params.applicationId);
  if (!application) {
    return res.status(404).json({ success: false, message: 'Application not found' });
  }
  if (application.status !== 'Pending') {
    return res.status(409).json({ success: false, message: `Application is already ${application.status}` });
  }
  next();
}

// 5. List applications
router.get('/applications', (req, res) => {
  res.json(db.prepare('SELECT * FROM applications ORDER BY submittedAt DESC').all());
});

// 6. Approve: update status and create certificate together (all or nothing)
const approve = db.transaction((applicationId) => {
  const certificateId = generateId('CERT');
  db.prepare("UPDATE applications SET status = 'Approved' WHERE applicationId = ?").run(applicationId);
  db.prepare(
    "INSERT INTO certificates (certificateId, applicationId, issuedOn, status) VALUES (?, ?, ?, 'Valid')"
  ).run(certificateId, applicationId, new Date().toISOString());
  return certificateId;
});

router.patch('/applications/:applicationId/approve', requirePending, (req, res) => {
  const certificateId = approve(req.params.applicationId);
  res.json({ success: true, message: 'Application approved', certificateId });
});

// 7. Reject. The optional reason is echoed back, not stored (not part of the given schema)
router.patch('/applications/:applicationId/reject', requirePending, (req, res) => {
  db.prepare("UPDATE applications SET status = 'Rejected' WHERE applicationId = ?")
    .run(req.params.applicationId);
  res.json({ success: true, message: 'Application rejected', reason: req.body?.reason });
});

// 8. List certificates
router.get('/certificates', (req, res) => {
  res.json(db.prepare('SELECT * FROM certificates ORDER BY issuedOn DESC').all());
});

// 9. Revoke: changes only the certificate, never the application
router.get('/certificates/:certificateId/revoke', (req, res) => {
  const { certificateId } = req.params;
  const cert = db.prepare('SELECT status FROM certificates WHERE certificateId = ?').get(certificateId);

  if (!cert) return res.status(404).json({ success: false, message: 'Certificate not found' });
  if (cert.status === 'Revoked') {
    return res.status(409).json({ success: false, message: 'Certificate is already revoked' });
  }

  db.prepare("UPDATE certificates SET status = 'Revoked' WHERE certificateId = ?").run(certificateId);
  res.json({ success: true, message: 'Certificate revoked' });
});

module.exports = router;
