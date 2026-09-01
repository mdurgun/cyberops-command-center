const router = require('express').Router();
const db = require('../config/db');
const { requireAuth } = require('../middleware/auth');
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const q = String(req.query.q || '').trim().slice(0, 100);
    const like = `%${q}%`;
    const org = req.session.user.organizationId;
    const [incidents] = q ? await db.query(`SELECT id,title,severity,status,source_ip,created_at FROM incidents WHERE organization_id=? AND (title LIKE ? OR description LIKE ? OR source_ip LIKE ?) ORDER BY created_at DESC LIMIT 20`, [org,like,like,like]) : [[]];
    const [events] = q ? await db.query(`SELECT id,event_type,severity,source_ip,message,occurred_at FROM security_events WHERE organization_id=? AND (event_type LIKE ? OR message LIKE ? OR source_ip LIKE ?) ORDER BY occurred_at DESC LIMIT 20`, [org,like,like,like]) : [[]];
    const [assets] = q ? await db.query(`SELECT id,name,hostname,ip_address,status,criticality FROM assets WHERE organization_id=? AND (name LIKE ? OR hostname LIKE ? OR ip_address LIKE ?) ORDER BY updated_at DESC LIMIT 20`, [org,like,like,like]) : [[]];
    res.render('search', { q, incidents, events, assets });
  } catch (e) { next(e); }
});
module.exports = router;
