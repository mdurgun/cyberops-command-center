const router = require("express").Router();

const db = require("../config/db");

const { requireAuth } = require("../middleware/auth");

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const org = req.session.user.organizationId;

    const [[stats]] = await db.query(
      `
      SELECT
        (SELECT COUNT(*)
         FROM assets
         WHERE organization_id=?) assets,

        (SELECT COUNT(*)
         FROM incidents
         WHERE organization_id=?
           AND status <> 'resolved') active_incidents,

        (SELECT COUNT(*)
         FROM incidents
         WHERE organization_id=?
           AND severity='critical'
           AND status <> 'resolved') critical_incidents,

        (SELECT COUNT(*)
         FROM vulnerabilities
         WHERE organization_id=?
           AND status <> 'resolved') vulnerabilities,

        (SELECT COUNT(*)
         FROM security_events
         WHERE organization_id=?
           AND occurred_at >= NOW()-INTERVAL 24 HOUR) events_24h,

        (SELECT COUNT(*)
         FROM integrations
         WHERE organization_id=?
           AND status='active') integrations
      `,
      [org, org, org, org, org, org]
    );

    const [incidents] = await db.query(
      `
      SELECT
        id,
        title,
        severity,
        status,
        source_ip,
        mitre_technique,
        risk_score,
        created_at
      FROM incidents
      WHERE organization_id=?
      ORDER BY created_at DESC
      LIMIT 6
      `,
      [org]
    );

    const [events] = await db.query(
      `
      SELECT
        event_type,
        severity,
        source_ip,
        message,
        occurred_at
      FROM security_events
      WHERE organization_id=?
      ORDER BY occurred_at DESC
      LIMIT 7
      `,
      [org]
    );

    const [eventSeverity] = await db.query(
      `
      SELECT
        severity,
        COUNT(*) total
      FROM security_events
      WHERE organization_id=?
        AND occurred_at >= NOW()-INTERVAL 24 HOUR
      GROUP BY severity
      `,
      [org]
    );

    // Fixed for MySQL ONLY_FULL_GROUP_BY.
    // Group by the complete hour bucket and explicitly include label.
    const [hourlyEvents] = await db.query(
      `
      SELECT
        DATE_FORMAT(occurred_at, '%H:00') AS label,
        COUNT(*) AS total
      FROM security_events
      WHERE organization_id=?
        AND occurred_at >= NOW()-INTERVAL 24 HOUR
      GROUP BY
        DATE_FORMAT(occurred_at, '%Y-%m-%d %H'),
        DATE_FORMAT(occurred_at, '%H:00')
      ORDER BY MIN(occurred_at)
      `,
      [org]
    );

    const [[feedHealth]] = await db.query(
      `
      SELECT
        COUNT(*) feeds,
        SUM(
          status='active'
          AND (last_error IS NULL OR last_error='')
        ) healthy,
        MAX(last_sync_at) last_sync
      FROM integrations i
      JOIN integration_configs c
        ON c.integration_id=i.id
      WHERE i.organization_id=?
        AND i.type='feed'
      `,
      [org]
    );

    const [assetStatus] = await db.query(
      `
      SELECT
        status,
        COUNT(*) total
      FROM assets
      WHERE organization_id=?
      GROUP BY status
      `,
      [org]
    );

    const [vulnSeverity] = await db.query(
      `
      SELECT
        severity,
        COUNT(*) total
      FROM vulnerabilities
      WHERE organization_id=?
        AND status<>'resolved'
      GROUP BY severity
      `,
      [org]
    );

    res.render("dashboard", {
      stats,
      incidents,
      events,
      eventSeverity,
      hourlyEvents,
      assetStatus,
      vulnSeverity,
      feedHealth
    });

  } catch (e) {
    next(e);
  }
});

module.exports = router;
