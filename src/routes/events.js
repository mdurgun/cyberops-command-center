const router = require("express").Router();
const db = require("../config/db");
const { requireAuth } = require("../middleware/auth");

router.get("/", requireAuth, async (req, res, next) => { try { const [events]=await db.query(`SELECT * FROM security_events WHERE organization_id=? ORDER BY occurred_at DESC LIMIT 100`,[req.session.user.organizationId]);res.render("events",{events}); } catch(e){next(e)} });
router.post('/simulate', requireAuth, async(req,res,next)=>{try{const org=req.session.user.organizationId;const ip='198.51.100.42';const [assets]=await db.query('SELECT id FROM assets WHERE organization_id=? ORDER BY id LIMIT 1',[org]);for(let n=0;n<10;n++)await db.query(`INSERT INTO security_events(organization_id,asset_id,event_type,severity,source_ip,message,raw_data) VALUES(?,?,?,?,?,?,?)`,[org,assets[0]?.id,'failed_auth','high',ip,'Failed authentication attempt (simulator)',JSON.stringify({source:'CyberOps simulator',sequence:n+1})]);res.redirect('/events')}catch(e){next(e)}});
module.exports=router;
