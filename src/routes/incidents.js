const router = require("express").Router();
const db = require("../config/db");
const { requireAuth } = require("../middleware/auth");
const { writeAudit } = require("../utils/audit");

router.get("/", requireAuth, async (req, res, next) => {
  try { const [incidents] = await db.query(`SELECT * FROM incidents WHERE organization_id=? ORDER BY created_at DESC`, [req.session.user.organizationId]); res.render("incidents", { incidents }); } catch(e){next(e)}
});
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const org=req.session.user.organizationId; const severity=["low","medium","high","critical"].includes(req.body.severity)?req.body.severity:"medium";
    const risk={low:20,medium:45,high:70,critical:95}[severity];
    const [x]=await db.query(`INSERT INTO incidents (organization_id,title,description,severity,status,source_ip,risk_score,created_by) VALUES (?,?,?,?, 'open', ?,?,?)`,[org,String(req.body.title||'Untitled incident').slice(0,200),String(req.body.description||'').slice(0,5000),severity,req.body.source_ip||null,risk,req.session.user.id]);
    await writeAudit(req,"created","incident",x.insertId,`Created incident: ${req.body.title}`); res.redirect("/incidents");
  } catch(e){next(e)}
});
router.post("/:id/status", requireAuth, async (req,res,next)=>{
  try{const status=["open","investigating","contained","resolved"].includes(req.body.status)?req.body.status:"open";const id=Number(req.params.id);await db.query('UPDATE incidents SET status=? WHERE id=? AND organization_id=?',[status,id,req.session.user.organizationId]);await writeAudit(req,"status_changed","incident",id,`Changed incident status to ${status}`);res.redirect('/incidents')}catch(e){next(e)}
});
module.exports=router;
