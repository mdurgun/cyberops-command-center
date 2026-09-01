# 🛡️ CyberOps Command Center

> A multi-tenant Security Operations Center (SOC) platform for centralized security telemetry, threat detection, incident response, vulnerability management, and threat intelligence.

**Developed by Muhammet Durgun**

CyberOps Command Center is a portfolio-focused cybersecurity platform designed to model how a modern SOC can collect security events from multiple systems, correlate suspicious activity, create incidents, enrich threats with intelligence, map activity to MITRE ATT&CK, and maintain an auditable response workflow.

## ✨ Features

### 🔐 Identity & Access
- User registration and login
- Session-based authentication
- Role-based access control foundation
- Organization / tenant isolation
- bcrypt password hashing
- Account and profile management
- Password change
- Audit logging

### 🚨 Security Operations
- SOC dashboard
- Security event ingestion
- Event normalization
- Detection and correlation engine
- Incident lifecycle management
- Severity and risk scoring
- Analyst assignment
- Open → Investigating → Contained → Resolved workflow

### 🧠 Threat Detection

The current detection engine includes an explainable brute-force correlation rule:

```text
10+ failed authentication events
        ↓
Same source IP
        ↓
Within 10 minutes
        ↓
Detection rule matched
        ↓
Critical incident created
        ↓
MITRE ATT&CK: T1110
        ↓
Risk score: 95/100
```

The architecture is designed so additional detection rules can be added without rewriting the entire platform.

### 🎯 MITRE ATT&CK
- Technique catalog
- Incident-to-technique mapping
- T1110 — Brute Force
- T1059.001 — PowerShell
- T1078 — Valid Accounts
- T1566.001 — Spearphishing Attachment

### 🕵️ Threat Intelligence
- IOC management
- IP, domain, hash and URL indicators
- Confidence scoring
- Source tracking
- External public threat-intelligence feeds
- Cached intelligence records
- Feed health monitoring

### 🐛 Vulnerability Management
- CVE tracking
- CVSS scoring
- Severity classification
- Asset association
- Remediation status
- Vulnerability resolution workflow

### 🔌 Integrations
- Endpoint agent integration
- Webhook/event ingestion
- External threat-intelligence connectors
- Configurable polling
- Connection testing
- Integration status monitoring
- Hashed API tokens
- Encrypted integration secrets

### 📊 Reporting & UI
- Security posture dashboard
- Event volume and incident distribution
- Risk indicators
- Asset inventory
- Operational reports
- Audit logs
- Turkish / English interface
- Dark / Light theme
- Global search
- Notifications
- Analyst profile and settings

## 🏗️ Architecture

```text
                         ┌──────────────────────────┐
                         │   Public Threat Intel    │
                         │   CISA / NVD / Feeds     │
                         └────────────┬─────────────┘
                                      │
                                      ▼
                         ┌──────────────────────────┐
                         │   Integration Layer      │
                         │  Connectors / Scheduler   │
                         └────────────┬─────────────┘
                                      │
                                      ▼
┌────────────────┐          ┌──────────────────────────┐
│ Endpoint Agent │─────────▶│      Event Ingestion     │
└────────────────┘          │       REST API           │
                            └────────────┬─────────────┘
                                         │
                                         ▼
                            ┌──────────────────────────┐
                            │ Detection & Correlation  │
                            │         Engine           │
                            └────────────┬─────────────┘
                                         │
                                         ▼
                            ┌──────────────────────────┐
                            │     Incident Manager     │
                            └────────────┬─────────────┘
                                         │
                    ┌────────────────────┼────────────────────┐
                    ▼                    ▼                    ▼
             ┌────────────┐      ┌────────────┐      ┌────────────┐
             │ MITRE      │      │ Risk       │      │ Audit      │
             │ ATT&CK     │      │ Scoring    │      │ Logs       │
             └────────────┘      └────────────┘      └────────────┘
```

## 🔄 How an Organization Connects

CyberOps uses an outbound telemetry model. An organization does not need to expose its internal systems directly to the CyberOps server.

```text
Organization Network
        │
        ├── Servers
        ├── Workstations
        ├── VPN
        ├── Firewall
        └── Identity Systems
                │
                ▼
        CyberOps Agent
                │
                │ HTTPS / Bearer Token
                ▼
        CyberOps Event API
                │
                ▼
        Detection Engine
```

Example:

```http
POST /api/v1/events
Authorization: Bearer <AGENT_TOKEN>
Content-Type: application/json
```

```json
{
  "event_type": "failed_auth",
  "severity": "high",
  "source_ip": "198.51.100.42",
  "message": "Failed SSH authentication attempt"
}
```

## 🌍 Live Threat Intelligence

CyberOps separates real external intelligence from synthetic demonstration telemetry.

The platform can consume public security-intelligence sources such as:

- CISA Known Exploited Vulnerabilities (KEV)
- NIST National Vulnerability Database (NVD)
- Additional authorized feeds/connectors

Data flow:

```text
External Source
      ↓
Connector
      ↓
Validation
      ↓
Normalization
      ↓
Database Cache
      ↓
Threat Intelligence
      ↓
SOC Dashboard
```

If an external source becomes unavailable, the application can distinguish cached/offline data from currently synchronized intelligence rather than pretending stale information is live.

## 🗄️ Database Model

```text
organizations
    │
    ├── users
    ├── assets
    ├── security_events
    ├── incidents
    ├── vulnerabilities
    ├── iocs
    ├── integrations
    └── audit_logs
```

Tenant-owned records contain an `organization_id` so application queries can be scoped to the authenticated organization.

## 🔒 Security Controls

- bcrypt password hashing
- Parameterized SQL queries
- Tenant-aware database queries
- HTTP-only session cookies
- SameSite session protection
- Helmet security headers
- API rate limiting
- Login/signup rate limiting
- Hashed integration tokens
- Encrypted integration secrets
- SSRF-aware external feed validation
- Audit logging
- Role-based authorization foundation

### Production Hardening Roadmap

For a real production deployment:

- MFA / WebAuthn
- CSRF protection
- HTTPS/TLS termination
- Short-lived access tokens
- Token rotation and revocation
- Signed agent requests
- Strict request schema validation
- Centralized secret management
- Message queues for high-volume ingestion
- Immutable audit storage
- SAST / DAST
- Dependency scanning
- CI/CD security gates
- Container isolation

## 🛠️ Technology Stack

### Backend
- Node.js
- Express.js
- MySQL
- EJS

### Frontend
- HTML5
- CSS3
- JavaScript
- Bootstrap
- Bootstrap Icons

### Security
- bcrypt
- Helmet
- Express Rate Limit
- HTTP sessions
- API token hashing
- AES-based secret encryption

## 🚀 Installation

### Requirements
- Node.js 18+
- MySQL 8+ or MariaDB
- XAMPP can be used for local development

### 1. Clone

```bash
git clone https://github.com/YOUR_USERNAME/cyberops-command-center.git
cd cyberops-command-center
```

### 2. Install

```bash
npm install
```

### 3. Configure `.env`

Copy `.env.example` to `.env`:

```env
PORT=3000
NODE_ENV=development
SESSION_SECRET=change-this-to-a-long-random-secret
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=cyberops
```

### 4. Start MySQL

If using XAMPP:

```text
XAMPP → MySQL → Start
```

### 5. Initialize

```bash
npm run setup
```

The setup creates the database, schema, demo organization, administrator, sample assets/incidents/events/IOCs and a demo integration.

### 6. Start

```bash
npm start
```

Open:

```text
http://localhost:3000
```

## 👤 Demo Account

The local setup creates a demo administrator:

```text
Username: blody
Password: mami
```

> Do not reuse this password in production.

## 🧪 Detection Engine Demo

After logging in:

```text
Security Events
      ↓
Simulate brute-force detection
```

The simulator creates repeated failed-authentication telemetry. Once the correlation threshold is reached, CyberOps creates a critical incident mapped to T1110 / Brute Force.

## 🔌 Adding a New System

CyberOps is designed around a connector/integration layer.

```text
System A
   ↓
Integration
   ↓
Event API
```

Later:

```text
System B
   ↓
New Connector / Agent
   ↓
Same Event API
```

The detection and incident layers remain unchanged. This allows the platform to evolve from a single-source application into a multi-source security operations platform.

## 📁 Project Structure

```text
cyberops-command-center/
│
├── agent/
├── docs/
├── locales/
├── public/
├── scripts/
├── src/
│   ├── config/
│   ├── middleware/
│   ├── routes/
│   ├── utils/
│   └── views/
├── .env.example
├── .gitignore
├── app.js
├── package.json
└── README.md
```

## 📌 Project Status

### Implemented

- [x] Authentication
- [x] User registration
- [x] Multi-tenancy
- [x] Dashboard
- [x] Asset management
- [x] Security event ingestion
- [x] Detection engine
- [x] Incident management
- [x] Risk scoring
- [x] MITRE ATT&CK mapping
- [x] Threat intelligence
- [x] Vulnerability management
- [x] Integration management
- [x] Audit logging
- [x] Reports
- [x] Turkish / English UI
- [x] Dark / Light theme
- [x] Agent API
- [x] Public threat-intelligence connectors

### Future Improvements

- [ ] MFA / WebAuthn
- [ ] Advanced detection rule engine
- [ ] SIEM connectors
- [ ] EDR integrations
- [ ] Syslog collector
- [ ] Message queue / stream processing
- [ ] Automated response playbooks
- [ ] Docker deployment
- [ ] CI/CD security pipeline
- [ ] Automated security testing

## 🎯 Portfolio Purpose

CyberOps Command Center was developed as a practical cybersecurity/software engineering portfolio project.

It demonstrates:

- SOC architecture
- Security telemetry
- Event correlation
- Incident response
- Threat intelligence
- Vulnerability management
- MITRE ATT&CK
- REST API design
- Multi-tenant applications
- Authentication and authorization
- Database design
- Secure integration patterns

The platform uses synthetic local security events for demonstrations and authorized public threat-intelligence sources for external intelligence.

## ⚠️ Disclaimer

CyberOps Command Center is an educational and defensive security operations project.

Only connect systems, APIs, feeds, and data sources that you own or are explicitly authorized to monitor.

The project is not intended for unauthorized access, exploitation, surveillance, or offensive activity.

## 📄 License

Choose and add an appropriate open-source license before publishing the repository.

For example:

```text
MIT License
```
## 👨‍💻 Developer

**Muhammet Durgun**

CyberOps Command Center was designed and developed by **Muhammet Durgun** as a cybersecurity and software engineering portfolio project.
