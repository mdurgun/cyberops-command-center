CREATE DATABASE IF NOT EXISTS cyberops;
USE cyberops;

CREATE TABLE organizations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  username VARCHAR(80) UNIQUE,
  email VARCHAR(190) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('admin','analyst','viewer') NOT NULL DEFAULT 'analyst',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE TABLE assets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  asset_type VARCHAR(60) NOT NULL,
  hostname VARCHAR(190),
  ip_address VARCHAR(45),
  criticality ENUM('low','medium','high','critical') DEFAULT 'medium',
  status ENUM('online','offline','unknown') DEFAULT 'unknown',
  last_seen DATETIME NULL,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE TABLE security_events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  asset_id INT NULL,
  event_type VARCHAR(100) NOT NULL,
  severity ENUM('low','medium','high','critical') DEFAULT 'medium',
  source_ip VARCHAR(45),
  message TEXT,
  raw_data JSON,
  occurred_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_events_org_time (organization_id, occurred_at),
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE SET NULL
);

CREATE TABLE incidents (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  severity ENUM('low','medium','high','critical') DEFAULT 'medium',
  status ENUM('open','investigating','contained','resolved') DEFAULT 'open',
  source_ip VARCHAR(45),
  mitre_technique VARCHAR(30),
  risk_score INT DEFAULT 0,
  created_by INT NULL,
  assigned_to INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE TABLE vulnerabilities (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  asset_id INT NULL,
  cve VARCHAR(30),
  title VARCHAR(200) NOT NULL,
  severity ENUM('low','medium','high','critical') DEFAULT 'medium',
  status ENUM('open','accepted','resolved') DEFAULT 'open',
  cvss DECIMAL(3,1),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
  FOREIGN KEY (asset_id) REFERENCES assets(id) ON DELETE SET NULL
);

CREATE TABLE integrations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  type VARCHAR(60) NOT NULL,
  api_token_hash CHAR(64),
  status ENUM('active','disabled') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE TABLE audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  organization_id INT NOT NULL,
  user_id INT NULL,
  action VARCHAR(80) NOT NULL,
  entity_type VARCHAR(80),
  details TEXT,
  ip_address VARCHAR(45),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_org_time (organization_id, created_at),
  FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
);

-- Demo organization
INSERT INTO organizations (name, slug) VALUES ('Demo Municipality', 'demo-municipality');

-- Demo login: username blody / password mami
-- Replace this hash before any real deployment.
INSERT INTO users (organization_id, name, email, password_hash, role)
VALUES (1, 'SOC Administrator', 'admin@demo.local',
'$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC1jH6fG3VjWvG2sF5a', 'admin');

INSERT INTO assets (organization_id,name,asset_type,hostname,ip_address,criticality,status,last_seen) VALUES
(1,'Production Web Server','server','web-prod-01','10.10.10.12','critical','online',NOW()),
(1,'Finance Workstation','workstation','fin-044','10.10.20.44','high','online',NOW()),
(1,'VPN Gateway','network','vpn-gw-01','10.10.1.1','critical','online',NOW());

INSERT INTO incidents (organization_id,title,description,severity,status,source_ip,mitre_technique,risk_score)
VALUES
(1,'Brute Force Attack','Multiple failed authentication attempts detected.','critical','investigating','192.0.2.10','T1110',92),
(1,'Suspicious PowerShell Activity','Encoded PowerShell execution observed.','high','open','192.0.2.44','T1059.001',78);

INSERT INTO vulnerabilities (organization_id,asset_id,cve,title,severity,status,cvss)
VALUES
(1,1,'CVE-2026-DEMO','Outdated web server package','high','open',8.1),
(1,2,'CVE-2026-DEMO2','Unpatched workstation component','medium','open',6.4);