# CyberOps Architecture

```text
[Institution]
   |-- Endpoints / Servers
   |-- Firewall / VPN
   |-- Directory Services
   |
   +--> CyberOps Agent / Integrations
              |
              v
       [Secure Ingestion API]
              |
              v
       [Event Processing Layer]
              |
       +------+------+
       |             |
 [Detection]     [Normalization]
       |             |
       +------+------+
              v
        [Incident Engine]
              |
       +------+------+
       |             |
 [SOC Dashboard] [Analyst Workflow]
       |
 [Audit / Reports]
```

## Tenant isolation

Every organization-owned table carries `organization_id`. Queries must always scope tenant data by the authenticated user's organization.

## Security boundaries

Agents should initiate outbound connections to the platform. The platform should not require inbound access to internal endpoints. Production deployments should use TLS, short-lived credentials, rotation, rate limits, schema validation and centralized secret management.
