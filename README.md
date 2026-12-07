# CyberOps Command Center

A defensive security operations portfolio project built with Node.js, Express, MySQL, and EJS. It demonstrates a local workflow for collecting security events, correlating a small set of detections, managing incidents and vulnerabilities, and reviewing threat-intelligence records.

> **Status: educational prototype.** This is not a production SIEM/SOC service. Do not expose it to the public internet or connect real organizational telemetry, credentials, or personal data without a separate security review and hardening.

## What it demonstrates

- A local dashboard for assets, security events, incidents, vulnerabilities, indicators, integrations, and audit records.
- A demo event-ingestion API and an explainable failed-authentication correlation rule.
- Incident status and severity workflows, with example MITRE ATT&CK technique mappings.
- Public-feed integrations for CISA KEV and NVD, with cached records and sync status.
- A Turkish/English interface, dark/light themes, and search.
- Baseline application controls in the current codebase, including Express sessions, HTTP-only/SameSite cookies, Helmet headers, request rate limiting, password hashing, and database queries using bound parameters in the setup code.

The included tenant, event, incident, vulnerability, and indicator records are synthetic examples for local demonstration. The sample detection logic is illustrative; it is not a validated detection product and can produce missed detections or false positives.

## Architecture

```text
CISA KEV / NVD
      │
      ▼
Feed connectors ──► validation and cache
                           │
                           ▼
Agent / webhook ──► Event API ──► normalization
                                      │
                                      ▼
                             Detection rules
                                      │
                                      ▼
                    Incidents, assets, reports, audit log
```

The demo seed uses documentation-only IP addresses and synthetic event content. Keep that data separate from real incident records.

## Requirements

- Node.js 18 or newer
- MySQL 8 or MariaDB
- A local database user that can create the project database during setup

## Run locally

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/mdurgun/cyberops-command-center.git
   cd cyberops-command-center
   npm install
   ```

2. Create a local `.env` file. There is no checked-in `.env.example` at the moment. Set a unique session secret and a strong demo password before creating the database:

   ```dotenv
   PORT=3000
   NODE_ENV=development
   SESSION_SECRET=replace-with-a-long-random-value
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_USER=cyberops_local
   DB_PASSWORD=replace-with-your-local-db-password
   DB_NAME=cyberops
   DEMO_ACCOUNT_ENABLED=true
   DEMO_USERNAME=blody
   DEMO_EMAIL=admin@demo.local
   DEMO_PASSWORD=replace-with-a-strong-unique-password
   ```

   The application has development fallbacks for `SESSION_SECRET` and the demo password. Do not rely on those defaults. Runtime startup creates or updates a demo account by default. `DEMO_ACCOUNT_ENABLED=false` skips that runtime bootstrap, but the current `npm run setup` script still seeds a demo administrator; disabling the runtime bootstrap alone does not remove that seeded account.

3. Start MySQL/MariaDB, then initialize the schema and synthetic demo data:

   ```bash
   npm run setup
   ```

4. Start the application:

   ```bash
   npm start
   ```

5. Open `http://localhost:3000`. Use the demo username and password configured in `.env`. The application synchronizes configured CISA/NVD feeds, so the first run needs network access for those sources.

The setup process may create `storage/demo-agent-token.txt`. Treat it as a secret. Do not commit or share it. Before committing, confirm that `.env`, `storage/`, `node_modules/`, database dumps, and generated logs are excluded from Git; the repository currently needs explicit local-secret handling.

## Demo workflow

1. Sign in to the seeded local demo organization.
2. Open **Security Events** and use the simulator to generate synthetic failed-login events.
3. Review the correlated incident and its ATT&CK mapping.
4. Explore the seeded assets, vulnerability records, threat-intelligence entries, and audit trail.

Do not import real incident data into a public demo deployment. The sample account and records exist for local evaluation only.

## Security and deployment limits

This repository is a learning and portfolio project, not a security-reviewed product. The current README and feature list do not establish production readiness. Before any shared or production deployment, the application needs a separate review of authentication, authorization and tenant isolation, CSRF protections, secret storage, agent authentication, feed URL validation, logging, backup and recovery, dependency updates, and deployment configuration.

At minimum:

- Use HTTPS and a unique, protected `SESSION_SECRET`. Session cookies are marked `Secure`; keep that protection enabled outside a trusted local development setup.
- Replace or disable demo accounts and use non-default credentials.
- Keep `.env`, generated tokens, database dumps, and logs out of version control.
- Use a restricted database account and a private, isolated environment.
- Connect only systems and data you own or are explicitly authorized to monitor.
- Review the external feed configuration and the data it retrieves.

No claim is made that the detection rules are complete, that the application prevents all cross-tenant access, or that its security controls have passed an independent audit. Treat every dashboard result as a lead to review.

## Roadmap

The existing project notes identify these areas for future work:

- MFA/WebAuthn and stronger session/CSRF protections
- More detection rules and tested rule behavior
- SIEM/EDR and Syslog integrations
- Message-queue processing and automated response workflows
- Containerized deployment, CI checks, and automated security testing

Contributions should include a clear use case, reproducible steps, and the scope of any security-sensitive change. Never include real credentials, tokens, customer data, or live incident details in an issue or pull request.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).

Copyright (c) 2026 Muhammet Durgun

## Maintainer

Muhammet Durgun · [GitHub](https://github.com/mdurgun)

