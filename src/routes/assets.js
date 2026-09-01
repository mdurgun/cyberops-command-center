const router = require("express").Router();
const db = require("../config/db");
const { requireAuth } = require("../middleware/auth");

router.get("/", requireAuth, async (req, res) => {
  const [assets] = await db.query(
    `SELECT * FROM assets WHERE organization_id=? ORDER BY updated_at DESC`,
    [req.session.user.organizationId]
  );
  res.render("assets", { assets });
});
module.exports = router;