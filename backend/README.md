
API Metered Billing System

This project is a simplified metered billing platform built using NestJS, PostgreSQL, Prisma, and Docker.

The idea behind the project is to simulate how SaaS/API company track API usage, aggregate consumption, and generate invoices based on usage tiers.

The system designed mainly supports:

- Usage event ingestion
- Idempotent processing
- Hourly aggregation
- Invoice generation
- Invoice overrides/adjustments
- Customer billing APIs


Tech Stack Used:
- NestJS
- TypeScript
- PostgreSQL
- Prisma ORM
- Docker / Docker Compose

<!-- - Running the Project
- Start the application
- docker compose up --build -->

Backend runs on:

http://localhost:3000

Prisma Studio:

http://localhost:5555
Database Setup

Running migrations: npx prisma migrate dev

Open Prisma Studio: npx prisma studio

Main Features
1. Usage Event Ingestion
Endpoint:
POST /v1/events

Supports:
batch event ingestion
request deduplication using requestId
usage tracking per customer/api key

Example payload:
{
  "events": [
    {
      "requestId": "req-1001",
      "customerId": "customer-id",
      "apiKeyId": "api-key-id",
      "endpoint": "/v1/chat",
      "unitsConsumed": 500,
      "timestamp": "2026-05-25T12:00:00.000Z"
    }
  ]
}
2. Usage Aggregation
Endpoint:
POST /internal/aggregation/hourly

This aggregates raw usage events into hourly usage windows.
The aggregation groups usage by:
customer
api key
hourly window

3. Invoice Generation
Endpoint:
POST /internal/invoices/generate
Example payload:
{
  "customerId": "customer-id",
  "periodStart": "2026-01-01T00:00:00.000Z",
  "periodEnd": "2026-01-31T23:59:59.000Z"
}

The invoice service:
- calculates usage totals
- applies tiered pricing
- adds tax
- creates invoice line items
- stores invoices in DB
- Billing Logic

Pricing rules implemented:
Usage	Pricing:
First 10,000 units are considered to be	Free
Next 90,000 units	@ $0.001/unit
Above 100,000 units	@ $0.0005/unit

Tax:
18% GST applied on subtotal

Invoice Overrides
Endpoint:
POST /internal/invoices/:invoiceId/overrides

Used for:
SLA compensation
goodwill adjustments
manual billing corrections

Overrides automatically recalculate:
- subtotal
- tax
- total
- Customer APIs

Get all customers
- GET /internal/customers

Get customer usage
GET /internal/customers/:customerId/usage

Get customer invoices
GET /internal/customers/:customerId/invoices
Mark Invoice as Paid

Endpoint:
POST /internal/invoices/:invoiceId/pay

Updates invoice status to paid.

Database Models

Main tables used in the project:
Customer
ApiKey
UsageEvent
UsageWindow
Invoice
InvoiceLineItem
InvoiceOverride

Project Structure:
src/
 ├── aggregation/
 ├── customers/
 ├── events/
 ├── invoices/
 ├── prisma/
 ├── usage/

Assumptions taken:
Aggregation is manually triggered
Billing cycle is monthly
Usage events are immutable
requestId is globally unique
Taxes are fixed at 18%
Possible Improvements

If this were extended further, I’d probably add:
scheduled cron aggregation
retry queues
authentication/authorization
Stripe integration
admin dashboard
pagination/filtering
better monitoring/logging

Notes:
This project was built as part of a backend/full-stack coding challenge focused on metered billing systems and usage-based invoicing.