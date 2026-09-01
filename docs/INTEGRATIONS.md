# CyberOps Integration Guide

## A. Public feed
For CISA/NVD:
- no secret required for the basic connector
- HTTPS endpoint
- scheduled read-only polling
- records normalized into `intel_records`

## B. URLhaus
- create a free URLhaus Auth-Key through the provider's official portal
- paste it into the Integration Wizard
- CyberOps encrypts the value before storing it
- the connector uses the provider's API and caches normalized records

## C. Organization System B
Minimum requirements:
- an outbound HTTPS connection from System B to CyberOps
- a CyberOps bearer token
- JSON event payload
- a stable event type and severity
- source IP / asset identity where available

Recommended payload fields:
`event_type`, `severity`, `source_ip`, `asset_id`, `message`, `timestamp`, `host`, `user`, `raw`

The current ingestion endpoint accepts the core fields and stores the complete incoming JSON in `raw_data` for future normalization.

## D. Why a connector layer?
A connector isolates provider-specific authentication and payload formats. When System C is added later, create a new `source_kind` adapter rather than changing the incident/detection pipeline.
