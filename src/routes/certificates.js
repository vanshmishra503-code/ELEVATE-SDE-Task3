const router = require('express').Router();
const db = require('../db');

// 3. Verify certificate (public)
router.get('/verify/:certificateId', (req, res) => {
  const row = db.prepare(`
    SELECT c.certificateId, a.name, a.phone, c.issuedOn, c.status
    FROM certificates c
    JOIN applications a ON a.applicationId = c.applicationId
    WHERE c.certificateId = ?
  `).get(req.params.certificateId);

  if (!row) return res.status(404).json({ success: false, message: 'Certificate not found' });
  res.json(row);
});

module.exports = router;
