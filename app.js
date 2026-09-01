require("dotenv").config();

const express = require("express");
const session = require("express-session");
const MySQLStore = require("express-mysql-session")(session);
const helmet = require("helmet");
const path = require("path");
const rateLimit = require("express-rate-limit");

const app = express();

// Vercel / Railway reverse proxy
app.set("trust proxy", 1);

app.disable("x-powered-by");

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "src/views"));

app.use(
  helmet({
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "'unsafe-inline'"
        ],
        styleSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "https://fonts.googleapis.com",
          "'unsafe-inline'"
        ],
        fontSrc: [
          "'self'",
          "https://fonts.gstatic.com",
          "https://cdn.jsdelivr.net",
          "data:"
        ],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"]
      }
    }
  })
);

app.use(express.urlencoded({ extended: true }));
app.use(express.json({ limit: "256kb" }));
app.use(express.static(path.join(__dirname, "public")));

// ============================================================
// MySQL Session Store
// ============================================================

const sessionStore = new MySQLStore({
  host: (process.env.DB_HOST || "127.0.0.1").trim(),
  port: Number(process.env.DB_PORT || 3306),
  user: (process.env.DB_USER || "root").trim(),
  password: process.env.DB_PASSWORD || "",
  database: (process.env.DB_NAME || "cyberops").trim(),

  createDatabaseTable: true,
  clearExpired: true,
  checkExpirationInterval: 15 * 60 * 1000,
  expiration: 8 * 60 * 60 * 1000,
  connectionLimit: 2
});

app.use(
  session({
    store: sessionStore,
    secret: process.env.SESSION_SECRET || "dev-secret-change-me",
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: true,
      maxAge: 8 * 60 * 60 * 1000
    }
  })
);

// ============================================================
// Rate Limiting
// ============================================================

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-7",
    legacyHeaders: false
  })
);

// ============================================================
// Global locals
// ============================================================

app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.lang = req.session.lang || "en";
  res.locals.path = req.path;

  res.locals.t = require(
    "./locales/" + (res.locals.lang === "tr" ? "tr" : "en") + ".json"
  );

  res.locals.csrfToken =
    req.session.csrfToken ||
    (req.session.csrfToken = require("crypto")
      .randomBytes(24)
      .toString("hex"));

  next();
});

// ============================================================
// Routes
// ============================================================

app.use("/", require("./src/routes/auth"));
app.use("/dashboard", require("./src/routes/dashboard"));
app.use("/settings", require("./src/routes/settings"));
app.use("/search", require("./src/routes/search"));
app.use("/incidents", require("./src/routes/incidents"));
app.use("/assets", require("./src/routes/assets"));
app.use("/events", require("./src/routes/events"));
app.use("/vulnerabilities", require("./src/routes/vulnerabilities"));
app.use("/threat-intelligence", require("./src/routes/threatIntel"));
app.use("/mitre", require("./src/routes/mitre"));
app.use("/integrations", require("./src/routes/integrations"));
app.use("/audit-logs", require("./src/routes/audit"));
app.use("/reports", require("./src/routes/reports"));
app.use("/api", require("./src/routes/api"));
app.use("/api/live", require("./src/routes/live"));

app.get("/", (req, res) => {
  res.redirect(req.session.user ? "/dashboard" : "/login");
});

// ============================================================
// 404
// ============================================================

app.use((req, res) => {
  res.status(404).render("error", {
    code: 404,
    message: "Page not found."
  });
});

// ============================================================
// Error Handler
// ============================================================

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).render("error", {
    code: 500,
    message: "Unexpected server error."
  });
});

const PORT = process.env.PORT || 3000;

// ============================================================
// Demo Account Bootstrap
// ============================================================

async function ensureDemoAccount() {
  if (
    String(process.env.DEMO_ACCOUNT_ENABLED || "true").toLowerCase() ===
    "false"
  ) {
    return;
  }

  const bcrypt = require("bcrypt");
  const db = require("./src/config/db");

  const username = String(
    process.env.DEMO_USERNAME || "blody"
  )
    .trim()
    .toLowerCase();

  const email = String(
    process.env.DEMO_EMAIL || "admin@demo.local"
  )
    .trim()
    .toLowerCase();

  const password = String(
    process.env.DEMO_PASSWORD || "mami"
  );

  const [orgs] = await db.query(
    "SELECT id FROM organizations WHERE slug='demo-municipality' LIMIT 1"
  );

  let organizationId = orgs[0]?.id;

  if (!organizationId) {
    const [result] = await db.query(
      "INSERT INTO organizations(name,slug) VALUES(?,?)",
      ["Demo Municipality", "demo-municipality"]
    );

    organizationId = result.insertId;
  }

  const hash = await bcrypt.hash(password, 12);

  const [users] = await db.query(
    "SELECT id FROM users WHERE username=? OR email=? LIMIT 1",
    [username, email]
  );

  if (users[0]) {
    await db.query(
      `UPDATE users
       SET organization_id=?,
           name=?,
           username=?,
           email=?,
           password_hash=?,
           role='admin',
           status='active'
       WHERE id=?`,
      [
        organizationId,
        "SOC Administrator",
        username,
        email,
        hash,
        users[0].id
      ]
    );
  } else {
    await db.query(
      `INSERT INTO users
       (organization_id,name,username,email,password_hash,role,status)
       VALUES(?,?,?,?,?,'admin','active')`,
      [
        organizationId,
        "SOC Administrator",
        username,
        email,
        hash
      ]
    );
  }

  console.log(`[DEMO] Account ready: ${username}`);
}

// ============================================================
// Start Server
// ============================================================

app.listen(PORT, async () => {
  console.log(`CyberOps running at http://localhost:${PORT}`);

  try {
    const db = require("./src/config/db");

    await ensureDemoAccount();

    const { runIntegration } = require("./src/services/integrationManager");

    const [rows] = await db.query(`
      SELECT
        i.id,
        i.organization_id
      FROM integrations i
      JOIN integration_configs c
        ON c.integration_id = i.id
      WHERE i.status='active'
        AND c.source_kind IN ('cisa_kev','nvd_cve')
    `);

    for (const x of rows) {
      runIntegration(x.id, x.organization_id).catch((e) =>
        console.warn("Initial feed sync:", e.message)
      );
    }

    setInterval(async () => {
      try {
        const [items] = await db.query(`
          SELECT
            i.id,
            i.organization_id,
            c.last_sync_at,
            c.poll_interval_seconds
          FROM integrations i
          JOIN integration_configs c
            ON c.integration_id = i.id
          WHERE i.status='active'
            AND c.source_kind IN (
              'cisa_kev',
              'nvd_cve',
              'urlhaus',
              'generic_json'
            )
        `);

        for (const x of items) {
          const due =
            !x.last_sync_at ||
            Date.now() -
              new Date(x.last_sync_at).getTime() >=
              Number(x.poll_interval_seconds || 600) * 1000;

          if (due) {
            runIntegration(x.id, x.organization_id).catch((e) =>
              console.warn(`Feed ${x.id}:`, e.message)
            );
          }
        }
      } catch (e) {
        console.warn("Feed scheduler:", e.message);
      }
    }, 60000);
  } catch (e) {
    console.warn("Feed bootstrap:", e.message);
  }
});