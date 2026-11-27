# The Scent Maverick — Admin Panel Completion Brief & Execution Blueprint

> **Source:** Client Evaluation Review & Specification Brief (Screenshots 1–4)  
> **Status:** Analyzed & Formatted for End-to-End Implementation  
> **Target Application:** `The Scent Maverick` (`/admin` workspace & backend services)  
> **Entity / Legal:** Luxsiva Scentura LLP

---

## Executive Summary & Core Objective

The client thoroughly evaluated the public `/admin` interface against their original commercial specification. While the current evaluation mode provides a visual foundation for catalog and basic order management, **critical business-grade capabilities required for real-world e-commerce operations are missing or only partially implemented**.

### Guiding Directives from the Client:
1. **Prioritize Operational Integrity First (P0):**
   - True multi-variant inventory with atomic reservation & stock ledger.
   - Authoritative Razorpay webhook verification & partial/item-level refund workflows.
   - Real shipping routing (Mumbai/Thane Porter local dispatch + Shiprocket air/surface with hazardous/flammable perfume compliance).
   - Valid GST tax invoices for Luxsiva Scentura LLP + separate price-free gift packing slips.
   - Real customer address & postcode capture for fulfillment staff.
2. **Growth, Merchandising & Governance Features Second (P1):**
   - Coupon engine, customer CRM profiles, editorial article drafts, sourcing batch records, and granular India-time sales analytics.
3. **Data Integrity & Security:**
   - Strict separation of Demo/Evaluation state from Live production data.
   - Enforce staff roles, session revocation, and audit logs.

---

## 1. Gap Analysis: Observed vs. Required Completion

| Feature Area | Observed in Evaluation Mode | Required Completion (Client Specification) | Priority |
| :--- | :--- | :--- | :---: |
| **Variant Matrix** | Partial: 1 Size & Concentration field; 1 price pair | Independent variants with **Volume (ml), unique SKU, MRP, Selling Price, Landed Cost, Stock Quantity, Reserved Stock, Packed Weight (g)** | **P0** |
| **Stock Accuracy & Ledger** | Simple in-stock toggle/count | Atomic checkout reservation with timeout release; double-sale prevention; immutable **Stock Ledger** (receipts, sales, returns, damage, adjustments) | **P0** |
| **Order Workspace & Addresses** | Shows city/region only; missing street & postcode | Full shipping & billing address (street, landmark, postcode, phone); immutable snapshot of purchase-time variant price & tax; order timeline & audit trail | **P0** |
| **Razorpay & COD Controls** | Simple method text; unverified | Webhook signature verification; gateway order ID/payment ID tracking; idempotency; partial/item refunds with remaining balance check; COD remittance tracking | **P0** |
| **Invoices & Gift Slips** | Browser print button in order detail | GST-compliant numbered PDF invoice (Luxsiva Scentura LLP, GSTIN, HSN, SGST/CGST/IGST breakdown); price-free gift packing slip with gift message | **P0** |
| **Porter & Shiprocket Routing** | Not visible in order details/settings | Postcode coverage rules (Mumbai, Thane, Navi Mumbai vs Rest of India); Shiprocket API integration (AWB, pickup, manifest, label); Dangerous Goods (flammable/liquid) compliance | **P0** |
| **Returns & Delivery Failures** | Basic status dropdown | Dedicated Returns & RTO queue; inspection workflow (damaged/leaking vs saleable return); reverse pickup tracking; replacement order linking | **P0** |
| **Photo Gallery & Media** | Single image path text field | Multi-image file uploader (JPEG, PNG, WebP) with cover image selection, reordering, alt-text validation, and aspect ratio preview | **P1** |
| **Sourcing & Batch Records** | Not tracked | Batch code, purchase date, supplier/importer name, private procurement invoice records, mandatory consumer disclosure label info | **P1** |
| **Sales Analytics & Reports** | Generic total sales & AOV | Daily/weekly/monthly trends in India Business Time (IST); Prepaid vs COD split; Sales by SKU/variant; Mumbai vs non-local geography split; net sales vs gross | **P1** |
| **Coupon Engine** | Not visible | Percentage & flat discounts, start/end dates, min basket value, max cap, per-customer limits, product exclusions, server-side validation | **P1** |
| **Customer CRM & Inquiries** | Raw message queue; external WhatsApp link | Customer profile with lifetime spend (net of refunds), address book, linked order history; ticket assignment, internal notes, resolution tracking | **P1** |
| **Editorial & Policy CMS** | Limited to announcement & category text | Rich article editor (draft, schedule, publish, slug/SEO metadata); legal policy editor (Shipping, Returns, Privacy, Terms) | **P1** |
| **Taxonomy & Category Alignment** | Only 2 categories exposed in selector | Align real DB taxonomy with storefront: Middle Eastern, French Niche, Designer, Private Blends, plus gender (Men, Women, Unisex), seasons & occasions | **Correction** |
| **Evaluation Mode Transparency** | Live sync badge shown in demo | Clear demo/evaluation banner with simulated vs live indicators, actual DB connection state, and last sync timestamp | **Correction** |

---

## 2. In-Depth Functional Requirements

### Module A: Catalog & Multi-Variant Inventory (P0)

1. **Independent Variant Matrix:**
   - Each perfume can have multiple independent bottle sizes (e.g. 50ml, 100ml, 200ml, 10ml travel atomizer).
   - Each variant possesses:
     - `variant_id` (UUID / CUID)
     - `sku` (Alphanumeric, unique index)
     - `volume_ml` (e.g. 50, 100)
     - `concentration` (Parfum, Extrait de Parfum, EDP, Eau de Toilette)
     - `mrp` (Maximum Retail Price)
     - `price` (Active selling price)
     - `landed_cost` (Private procurement cost for margin reporting)
     - `stock_on_hand` (Total physical units in warehouse)
     - `stock_reserved` (Units locked in pending checkout sessions)
     - `stock_available` = (`stock_on_hand` - `stock_reserved`)
     - `weight_grams` & packed dimensions (L × W × H) for courier rate calculation
     - `is_active` (boolean)
   - *Acceptance Rule:* Selling a 50ml bottle must decrement 50ml stock only; 100ml stock remains completely untouched.

2. **Atomic Stock Reservation & Ledger:**
   - **Reservation Window:** When checkout begins, reserve inventory for 15 minutes. If unpaid after timeout, release reserved units automatically via scheduled worker or database expiration check.
   - **Concurrency Safety:** Prevent race conditions (two customers purchasing the last bottle simultaneously) using database-level atomic decrement (`UPDATE ... WHERE stock_available >= qty`).
   - **Immutable Stock Ledger:** Every inventory movement must insert a row into `inventory_ledger`:
     - Event types: `PURCHASE`, `CANCEL_RESTOCK`, `RETURN_RESTOCK`, `DAMAGE_WRITEOFF`, `SUPPLIER_RECEIPT`, `MANUAL_CORRECTION`.
     - Fields: `variant_id`, `change_qty`, `resulting_balance`, `reason`, `order_id` (if applicable), `staff_user_id`, `created_at`.
   - **Low Stock Alerts:** Configurable threshold per SKU (default < 5 units) with instant dashboard badge and filterable low-stock queue.

3. **Taxonomy & Attributes:**
   - Independent dimensions: **Brand** (Armaf, Afnan, Lattafa, Maison Alhambra, Dior, Creed, etc.), **Gender** (Men, Women, Unisex), **Scent Classification** (Middle Eastern, French Niche, Designer, Private Reserve), **Occasion** (Everyday, Work, Date Night, Celebration), **Season** (Summer, Winter, Monsoon, All-Season), **Notes Hierarchy** (Top Notes, Middle/Heart Notes, Base Notes).

4. **Media & Sourcing Records (P1):**
   - Multi-image dropzone with preview, cover selection, and drag-and-drop ordering.
   - Sourcing drawer: Importer details, batch code, manufacture/expiry dates, purchase invoice attachment.

---

### Module B: Orders, Payments & Financial Records (P0)

1. **Complete Fulfillment Workspace:**
   - Display full buyer info: Full Name, Phone, Email, Delivery Street Address, Landmark, City, State, Postcode.
   - Snapshot purchase records: Retain unit price, discount, and tax captured at the moment of order placement, even if product prices are altered in the catalog later.
   - Search & Filter by: Date range, Postcode/City, Payment Status, Fulfillment Status, Courier, and SKU.

2. **Razorpay & COD Payment Control:**
   - **Authoritative Verification:** Never mark an order `PAID` merely based on client-side frontend redirect. Only mark `PAID` upon receiving and verifying the cryptographically signed `razorpay_signature` / backend webhook (`order.paid`, `payment.captured`).
   - **Idempotency:** Webhook processor must handle duplicate webhook deliveries gracefully without double-crediting orders or duplicating stock decrements.
   - **Partial & Item-Level Refunds:**
     - Admin can select specific order items or custom amounts to refund.
     - Enforce sanity check: total refunded amount cannot exceed `total_paid_amount`.
     - Store refund requests with `refund_id`, status (`REQUESTED`, `PROCESSED`, `FAILED`), reason, and staff authorizer.
   - **COD Lifecycle:**
     - `COD_PENDING_VERIFICATION` (Phone/OTP confirmation).
     - `COD_CONFIRMED` -> `DISPATCHED` -> `COLLECTED_BY_COURIER` -> `REMITTED_TO_BANK`.
     - Track unsettled courier remittances separately from storefront revenue.

3. **GST Invoices & Gift Paperwork:**
   - **Seller Identity:** Luxsiva Scentura LLP, Registered Office Address, GSTIN, State Code.
   - **Invoice Details:** Unique sequential invoice number (`TSM/2026-27/0001`), Invoice Date, HSN Code (`330300` for Perfumes), CGST + SGST (within state) or IGST (interstate) breakdown (18% GST).
   - **Idempotent Downloads:** Re-downloading an invoice must reproduce the exact same invoice number and figures.
   - **Gift Orders:** If buyer selects "This is a gift", the packing slip attached to the parcel must omit prices and include the personalized gift card message, while the tax invoice is emailed directly to the buyer only.

---

### Module C: Shipping, Returns & Reverse Logistics (P0 / P1)

1. **Routing & Dispatch (Local vs. National):**
   - **Local Courier (Porter):**
     - Maintain an editable list of serviceable pin codes for Mumbai, Navi Mumbai, and Thane.
     - One-click Porter CSV/manifest export containing recipient details, parcel dimensions, and pickup instructions.
     - Manual or API tracking reference capture.
   - **National Courier (Shiprocket / Bluedart):**
     - Serviceability & rate check API.
     - Generate AWB, courier allocation, shipping labels, and pickup requests.
     - **Flammable / Liquid Goods Compliance:** Ensure selected shipping modes conform to Indian courier regulations for perfumes containing ethyl alcohol (surface transport routing vs authorized air cargo).

2. **Returns, Replacements & RTO (Return to Origin):**
   - Dedicated Returns Queue with:
     - Reason (Leaking in transit, damaged cap/atomizer, wrong fragrance shipped, genuine defect).
     - Customer photo/video proof.
     - Disposition: Approve Replacement, Approve Refund, or Reject with explanation.
   - **Inventory Quarantine:** Returned bottles must enter `QUARANTINE_INVENTORY` for physical inspection; damaged or opened items must never automatically return to saleable stock.
   - **RTO Tracking:** Distinguish customer-requested returns from courier delivery failures / RTOs, logging reverse shipping fee loss.

3. **Notification Visibility (P1):**
   - Log automated WhatsApp / Email / SMS status updates with delivery receipt, timestamp, and manual retry button.

---

### Module D: Merchandising, Content & Customer CRM (P1)

1. **Coupon & Discount Engine:**
   - Discount Types: Percentage (with max cap, e.g. 10% up to ₹500) or Flat Discount (e.g. ₹300 off).
   - Rules: Minimum order value (e.g. valid on orders > ₹2,500), start/end expiry dates, max total uses, max uses per customer, first-time buyer only.
   - Exclusions: Specific brands or high-heat limited drops can be excluded.
   - Server-side validation during checkout.

2. **Customer Directory & Service:**
   - Searchable customer cards: Total orders placed, Net Spend (Gross minus refunds), saved shipping addresses, customer tier (VIP / Regular).
   - Inquiry Queue: Assign internal staff notes, priority levels (`Urgent`, `Normal`), and resolution status for customer inquiries.

3. **Storefront Merchandising Controls:**
   - Homepage banner manager, promotional announcement bar editor, and policy document editor (Shipping Policy, Refund Policy, Authenticity Guarantee).
   - Journal / Editorial Article CMS with draft, preview, schedule, and SEO metadata controls.

---

### Module E: Security, Audit Trail & Reporting (P0 / P1)

1. **Role-Based Access & Audit:**
   - Restricted roles: `SUPER_ADMIN` (owner, full access to finance/refunds), `FULFILLMENT_STAFF` (can view addresses, print labels and packing slips, cannot issue refunds or alter prices), `SUPPORT_STAFF` (can view customer messages and order status).
   - Immutable audit trail logging every sensitive action (price changes, inventory adjustments, refunds issued, manual address overrides).

2. **Accurate Decision Metrics (IST):**
   - Net Sales = Gross Sales − Discounts − Refunds − Cancelled Orders.
   - Prepaid vs. COD split, Sales by SKU size, Mumbai vs. Rest of India geographic distribution.
   - Strict separation: Never label raw top-line revenue as profit without accounting for landed cost, shipping fees, and gateway charges.

---

## 3. Recommended Admin Navigation Hierarchy

To eliminate clutter and provide an intuitive workflow, group the panel into **7 clear operational tabs**:

```
├── 1. Overview (Dashboard)
│    ├── Daily / Weekly Sales Trends (IST)
│    ├── Live Connection State & DB Status
│    ├── Low Stock & Out of Stock Alerts
│    └── Actionable Queues (Unfulfilled, COD Pending, Open Returns)
│
├── 2. Orders & Fulfillment
│    ├── All Orders (Filter by Postcode, Payment, Courier, Status)
│    ├── Order Workspace (Full Address, Pricing Snapshot, Internal Notes)
│    ├── Shipping & Dispatch (Porter Local vs Shiprocket AWB & Labels)
│    ├── Invoices & Packing Slips (GST PDF Generator & Gift Slips)
│    └── Returns, RTO & Refunds (Inspection Queue, Partial Refunds)
│
├── 3. Catalog & Inventory
│    ├── Products (Multi-variant Table, Status, Brand, Scent Profile)
│    ├── Product Editor (Variants, SKUs, Volumes, Prices, Landed Cost, Images)
│    ├── Stock Ledger (Real-time movement history & Audit logs)
│    └── Taxonomy (Middle Eastern, French Niche, Designer, Notes & Occasions)
│
├── 4. Customers & Concierge
│    ├── Customer Directory (LTV, Net Spend, Order History, Address Book)
│    └── Inquiry Queue (Support Tickets, Assignment, Internal Notes)
│
├── 5. Discounts & Merchandising
│    ├── Coupon Engine (Promo Codes, Usage Caps, Cart Rules)
│    └── Storefront CMS (Announcement Bar, Hero Slides, Policy Editor)
│
├── 6. Journal & Articles
│    └── Editorial CMS (Draft, Preview, Publish Fragrance Reviews & Guides)
│
└── 7. Settings & Governance
     ├── Business & Tax Info (Luxsiva Scentura LLP, GSTIN, HSN)
     ├── Shipping Rules (Mumbai/Thane Pin codes, Flat rates, COD fees)
     ├── Staff Permissions & Audit Trail
     └── Data Backup & Demo/Live Mode Switch
```

---

## 4. Acceptance Test Matrix (Staging Verification)

| # | Test Scenario | Expected Result | Pass / Fail Criteria |
| :---: | :--- | :--- | :--- |
| **T1** | **Variants & Last-Unit Sale** | 50ml and 100ml bottles hold distinct SKUs, prices, and stock. Two concurrent buyers attempting to purchase the last 50ml unit: only one succeeds, the other receives an out-of-stock notification. 100ml stock remains unchanged. | Atomic DB update; zero negative stock. |
| **T2** | **Payment Interruptions & Idempotency** | Closing browser after Razorpay payment completes does not lose the order. Duplicate webhook events do not duplicate order creation, stock deductions, or invoice generation. | Webhook idempotency key verified. |
| **T3** | **Unpaid Checkout Expiry** | Stock reserved during checkout is automatically restored to `available_stock` if the 15-minute checkout window expires without payment. | Reservation auto-release verified. |
| **T4** | **Partial & Full Refunds** | Refunding 1 item out of a 2-item order accurately calculates GST reversal and remaining refundable balance. Multiple clicks cannot trigger duplicate refunds. | Razorpay refund API synced; audit log recorded. |
| **T5** | **Local vs National Shipping Routing** | A delivery address in Bandra/Thane automatically displays the Porter Local dispatch option; an address in Bengaluru/Delhi routes to Shiprocket. | Pin code lookup logic verified. |
| **T6** | **Shiprocket AWB & Label Retry** | A simulated network timeout during AWB generation allows a safe retry without generating duplicate shipment bookings. | Single valid AWB attached to order. |
| **T7** | **GST Invoice & Gift Slip Generation** | Invoice displays Luxsiva Scentura LLP GSTIN, customer tax breakdown, and correct HSN. Re-downloading retains the exact same invoice number. Gift orders generate price-free packing slip. | Tax math exact; invoice numbering immutable. |
| **T8** | **Returns & RTO Stock Quarantine** | A customer return marked as "Damaged Bottle" logs into quarantine stock, not saleable stock. A replacement order generates a new linked shipment. | Inventory ledger correctly segmented. |
| **T9** | **Coupon Limits & Server Validation** | A coupon configured for "First Order Only" or "Min ₹2,500" cannot be manipulated via client-side request tampering. | Server-side validation rejects invalid carts. |
| **T10**| **Role Permissions & Demo Isolation** | Staff with fulfillment role cannot issue refunds or delete products. Demo mode changes do not alter production database tables. | RBAC permission guard tested. |

---

## 5. Execution Roadmap & Next Steps

1. **Step 1: Database Schema Expansion (Supabase / Postgres)**
   - Create tables: `product_variants`, `inventory_ledger`, `stock_reservations`, `order_items_snapshot`, `refund_records`, `coupons`, `shipping_routes`, and `audit_logs`.
2. **Step 2: Admin Order & Fulfillment Workspace Overhaul**
   - Upgrade `/admin` orders table with full street address visibility, GST invoice generation, and Porter/Shiprocket status cards.
3. **Step 3: Multi-Variant Product Manager**
   - Replace single-price form with dynamic variant builder (Volume, SKU, MRP, Price, Landed Cost, Stock).
4. **Step 4: Webhook & Payment Reconciliation**
   - Secure Razorpay webhook route with HMAC signature verification and idempotent order state transition.
5. **Step 5: Staging Verification & Acceptance Tests**
   - Execute all 10 tests in staging environment and prepare evidence package for client handover.
