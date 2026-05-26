API Metered Billing System

Overview

Author: Ramesh
Tech Stack: NestJS, Prisma, PostgreSQL, Redis, Docker

This project implements a simplified SaaS metered billing platform that supports:

- Usage event ingestion
- Hourly aggregation
- Tiered billing
- Invoice generation
- Invoice overrides
- Customer operations APIs
- Dockerized local development environment

The system is designed to simulate how modern API-first SaaS companies bill customers based on API consumption.

Architecture

High Level Flow
Client/API Consumer
        ↓
Usage Event API
        ↓
PostgreSQL (raw events)
        ↓
Aggregation Job
        ↓
Usage Windows
        ↓
Invoice Generator
        ↓
Invoices + Line Items
        ↓
Ops APIs / Internal Dashboard


Tech Stack
Layer	Technology
Backend Framework: NestJS
Language: TypeScript
Database: PostgreSQL
ORM: Prisma
Cache / Queue Ready: Redis
Containerization: Docker + Docker Compose
API Testing: Postman
Database Design

Customer

Represents a SaaS customer.

Customer
- id
- name
- email
- createdAt

Relationships:
has many API keys
has many usage events
has many invoices
API Key

Used to authenticate API consumers.

ApiKey
- id
- key
- customerId

Each API key belongs to a customer.

Usage Event
Stores raw incoming usage data.

UsageEvent
- requestId
- customerId
- apiKeyId
- endpoint
- unitsConsumed
- timestamp

Raw events are preserved for:

auditability
replay capability
debugging
anomaly analysis
Usage Window

Stores aggregated hourly usage.

UsageWindow
- customerId
- apiKeyId
- windowStart
- totalUnits
Why did I choose aggregate?

Without aggregation: invoice generation becomes expensive & querying millions of raw events is slow

Aggregation improves:
performance
scalability
reporting speed
Invoice
Stores billing records.

Invoice:
- customerId
- periodStart
- periodEnd
- subtotal
- tax
- total
- status

Statuses:
- draft
- issued
- paid
- Invoice Line Item

Represents invoice breakdown rows.

InvoiceLineItem
- description
- units
- unitPrice
- amount
Invoice Override

Stores manual billing adjustments.

InvoiceOverride
- invoiceId
- amount
- reason

Used for:

SLA compensation
manual discounts
support adjustments
Billing Logic
Pricing Model

The system uses tiered pricing.

Pricing Tiers
Tier	Pricing
First 10,000 units	Free
Next 90,000 units	$0.001 per unit
Beyond 100,000 units	$0.0005 per unit
Tax Calculation

Flat 18% tax applied.

total = subtotal + tax
Aggregation Strategy

Usage events are aggregated hourly.

Example
2026-05-25 10:00 → 11:00

All events inside this bucket are grouped together.

Benefits
smaller invoice queries
faster analytics
scalable reporting
lower database load
API Design
Public API
Usage Ingestion
POST /v1/usage

Accepts:
requestId
customerId
apiKey
unitsConsumed
Internal Ops APIs
Customers
List Customers
GET /internal/customers
Customer Usage
GET /internal/customers/:customerId/usage
Customer Invoices
GET /internal/customers/:customerId/invoices
Invoices
Generate Invoice
POST /internal/invoices/generate
Mark Invoice Paid
POST /internal/invoices/:invoiceId/pay
Apply Override
POST /internal/invoices/:invoiceId/overrides
Docker Setup

The project is fully containerized.

Services
PostgreSQL

Stores:
customers
usage
invoices
billing data
Redis

Prepared for:
queues
caching
cron jobs
async processing
Backend

NestJS application container.
Seed Generator

The seed script generates:
demo customers
API keys
usage events

Purpose:
local testing
demo data
invoice generation testing
Scalability Considerations
Why raw + aggregated storage? This hybrid approach balances:

correctness
performance
scalability

Raw events are immutable source-of-truth.

Aggregated tables optimize reads.

Future Scaling Improvements
Queue-Based Ingestion

Current:

API → DB

Future:

API → Queue → Workers → DB

Benefits:
absorbs traffic spikes
retries failed writes
improves resilience
Partitioned Tables

Large usage tables can be partitioned by:

month
customer
timestamp

Improves:
query speed
storage efficiency
Redis Job Queue

Redis can later support:
BullMQ
background aggregation
invoice scheduling
retry handling
Reliability Considerations
Idempotency

requestId is unique.

This prevents duplicate billing if the same request is retried.

Transaction Safety

Invoice updates and overrides should ideally use database transactions to avoid partial writes.

Security Considerations

Potential improvements:
JWT authentication
API key validation middleware
rate limiting
audit logging
RBAC for ops APIs
Future Improvements
Anomaly Detection

Detect:
traffic spikes
abuse patterns
unusual billing increases
Scheduled Invoice Generation

Cron jobs can automate:
monthly billing
aggregation jobs
overdue invoice reminders
Multi-Currency Support

Future invoices could support:
USD
INR
EUR
Subscription Plans

Support:
enterprise contracts
custom pricing tiers
prepaid credits
Tradeoffs
Decision                                      Tradeoff
Hourly aggregation	              Slight delay in reporting
Flat tax model	                      Simplified implementation
Synchronous invoice generation     Easier implementation but less scalable
PostgreSQL relational model	     Strong consistency but heavier writes


Conclusion
This project demonstrates the core architecture of a production-style SaaS metered billing platform.
It focuses on:

clean modular backend design
scalable billing concepts
aggregation strategies
operational APIs
containerized deployment

The system is intentionally simplified while keeping the architecture extensible for real-world scale.