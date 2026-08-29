# Material Resource Planning (MRP) Web Application – Figma AI Design Prompt

Design a modern, enterprise-grade **Material Resource Planning (MRP) web application** for a manufacturing organization. The application will be used by Planning, Production, Warehouse, Procurement, Stores, Quality, and Management teams to plan material requirements, monitor inventory, manage indents, track sales orders, identify shortages/excess stock, and ensure material availability.

The UI should be professional, clean, data-driven, and suitable for a regulated manufacturing environment. Use a responsive desktop-first design with clear navigation, dashboards, tables, filters, alerts, charts, status indicators, drill-down views, and role-based actions.

## 1. Login Page

Create a professional login page containing:

* Company logo
* Application name: "Material Resource Planning"
* Username / Email
* Password
* Show/Hide password
* Remember me
* Login button
* Forgot password
* Help / Support link
* Version information

After successful login, navigate to the MRP Dashboard.

---

# 2. Main Application Layout

Use a persistent left-side navigation menu and top header.

### Left Navigation

1. Dashboard
2. Material Planning
3. Material Requisition / Indent
4. Inventory / Stock
5. Batch-Wise Stock
6. Material Master
7. Product Master
8. Alternate Materials
9. MOQ Management
10. Minimum Stock / Reorder Level
11. Sales Orders
12. Pending Supply
13. Near-Expiry Materials
14. Non-Moving Materials
15. GRN / Procurement
16. Reports
17. Administration

### Top Header

Include:

* Global search
* Notifications
* Pending approvals indicator
* User profile
* Role
* Date
* Plant / Location selector
* Logout

---

# 3. Main MRP Dashboard

Create an executive dashboard showing the overall material planning position.

Top KPI cards:

* Total Materials
* Total Inventory Value
* Materials Required
* Materials Available
* Material Shortage
* Excess Materials
* Pending Indents
* Overdue Indents
* Near-Expiry Materials
* Expired Materials
* Non-Moving Materials
* Open Sales Orders
* Pending Supplies

Use interactive KPI cards where clicking a card opens the corresponding detailed report.

### Dashboard visualizations

Include:

* Material Availability vs Requirement
* Stock Sufficiency
* Material Shortage by Month
* Material Requirement by Month
* Pending Indents by Month
* Near-Expiry Materials
* Non-Moving Inventory Aging
* Sales Orders vs Pending Supply
* Inventory Value by Material Type
* Top 10 Short Materials
* Top 10 Excess Materials

Provide date, month, product, material type, warehouse, and plant filters.

---

# 4. Material Planning Screen

Create a detailed material planning screen based on the following information.

Use a highly usable spreadsheet-style table with frozen columns, horizontal scrolling, sorting, filtering, grouping, column selection, export to Excel/PDF, and drill-down.

### Product Planning Fields

* Product Type
* Item No.
* Product
* Form
* Pack Type
* Pack Size
* Count
* Batch Size (in Kgs)
* Batch Size (in Units)
* Batch Size (in Packs)
* Pack Style

### Material Information

* Material Code
* Material Name
* Material Type
* Required Qty
* Buffer Qty

### Monthly Requirement

* M1
* M2
* M3
* M4
* Total

### Monthly Requirement / SKU

* M1 Req
* M2 Req
* M3 Req
* M4 Req
* Total SKU

### Monthly Material Totals

* M1 Total
* M2 Total
* M3 Total
* M4 Total
* Total Req

### Inventory

* Present Stock
* M1 Stock Left
* M2 Stock Left
* M3 Stock Left
* M4 Stock Left
* Excess / Short
* Stock Sufficient For

Use conditional formatting:

* Red = shortage
* Orange = critical / warning
* Yellow = monitoring
* Green = sufficient
* Blue = informational

Provide a detailed material planning drill-down when the user clicks a material.

---

# 5. Material Requisition / Indent

Create a material requisition workflow.

### Requisition Form

Fields:

* Indent Number – auto-generated
* Request Date
* Required Date
* Department
* Product
* Production Batch
* Material Code
* Material Name
* Material Type
* Required Quantity
* Available Stock
* Buffer Quantity
* MOQ
* Proposed Order Quantity
* Supplier
* Expected Delivery Date
* Priority
* Remarks
* Attachments

Buttons:

* Save Draft
* Submit
* Cancel
* Approve
* Reject

Display approval status and audit trail.

---

# 6. Alternate Material Suggestion

During material requisition, automatically suggest alternate/substitute materials.

Create an "Alternate Material Suggestions" panel.

For each alternate material display:

* Material Code
* Material Name
* Material Type
* Original Material
* Available Quantity
* Required Quantity
* Material Value
* Unit Cost
* Lead Time
* Supplier
* MOQ
* Stock Status
* Compatibility / Approval Status
* Suggestion Score

Rank alternatives using:

1. Availability
2. Material value / cost
3. Lead time
4. Existing stock
5. Approved substitute status

Use a recommendation badge such as:

"Best Alternative"

"Available Now"

"Lower Cost"

"Shorter Lead Time"

Allow the user to:

* Select Alternate
* Compare Materials
* View Material Details
* Request Approval

---

# 7. MOQ Management

Create an MOQ master and warning mechanism.

### MOQ Master

Columns:

* Material Code
* Material Name
* Supplier
* MOQ
* UOM
* Lead Time
* Effective Date
* Status
* Last Updated By
* Last Updated Date

### MOQ Alert

When requested quantity is below MOQ, show a prominent warning:

"Requested quantity is below the defined MOQ."

Display:

* Requested Quantity
* MOQ
* Difference
* Suggested Order Quantity

Buttons:

* Accept MOQ Quantity
* Proceed with Exception
* Cancel

Exception approval should require authorization and capture reason.

---

# 8. Minimum Stock Level Dashboard

Create a dedicated dashboard for minimum stock / reorder levels.

KPI cards:

* Total Materials Below Minimum Level
* Critical Stock
* Reorder Required
* Materials at Minimum Level
* Materials Above Minimum Level

Main table:

* Material Code
* Material Name
* Material Type
* Warehouse
* Present Stock
* Minimum Stock Level
* Reorder Level
* Safety Stock
* Open Purchase Orders
* Pending Indents
* Shortfall
* Recommended Order Qty
* Status

Status:

🔴 Critical – Below minimum stock

🟠 Warning – Approaching minimum level

🟡 Monitoring

🟢 Healthy

Include charts for:

* Materials Below Minimum Level
* Stock vs Reorder Level
* Reorder Requirement by Month

---

# 9. Pending Indent Status Dashboard

Create a dedicated month-wise dashboard to monitor pending material indents.

KPI cards:

* Total Pending Indents
* Overdue
* Due This Month
* Due Next Month
* Future Planned
* Critical Indents

Display a month-wise planning timeline/calendar.

Status indicators:

🔴 Red – Overdue: Due date has been crossed

🟠 Orange – Warning: Due within the current month

🟡 Yellow – Monitoring: Planned for the next month

🟢 Green – On Track: Planned for future months

Table fields:

* Indent No.
* Request Date
* Department
* Product
* Material
* Quantity
* Required Date
* Current Status
* Supplier
* Expected Delivery
* Aging
* Responsible Person

Allow filtering by month, department, material, supplier, and status.

---

# 10. Near-Expiry Material Dashboard

Create a dedicated expiry monitoring dashboard.

KPI cards:

* Total Expired
* Expiring within 3 Months
* Expiring in 90–180 Days
* Expiring in 180–365 Days
* Total Quantity at Risk
* Inventory Value at Risk

Status indicators:

🔴 Red – Expired: Expiry date crossed

🟠 Orange – Warning: Expiring within next 3 months

🟡 Yellow – Monitoring: Expiry within 90–180 days

🟢 Green – On Track: Expiry within 180–365 days

Table:

* Material Code
* Material Name
* Material Type
* Batch Number
* Quantity
* UOM
* Manufacturer
* Supplier
* GRN Number
* Receipt Date
* Manufacturing Date
* Expiry Date
* Days to Expiry
* Inventory Value
* Status

Add an expiry timeline visualization.

---

# 11. Sales Order & Pending Supply Dashboard

Create Sales Order management and pending supply monitoring.

### Sales Order Fields

* Sales Order Number
* Customer
* Order Date
* Product
* Product Code
* Quantity
* UOM
* Required Delivery Date
* Planned Production Date
* Planned Dispatch Date
* Supplied Quantity
* Pending Quantity
* Status

### Dashboard KPIs

* Total Sales Orders
* Open Orders
* Completed Orders
* Pending Supply
* Overdue Supply
* Supply Due This Month
* Supply Due Next Month

Create a month-wise chart:

Sales Orders vs Planned Supply vs Actual Supply vs Pending Supply

Use status indicators:

🔴 Overdue

🟠 Due Soon

🟡 Planned

🟢 On Track

---

# 12. Non-Moving Material Dashboard & Report

Create a dashboard to identify materials that have not moved for a defined period.

Provide configurable aging filters:

* 30 Days
* 60 Days
* 90 Days
* 180 Days
* 365+ Days

Table fields:

* Material Code
* Material Name
* Material Type
* Batch Number
* Warehouse
* Available Quantity
* UOM
* Inventory Value
* Last Movement Date
* Days Since Last Movement
* Aging Category
* Manufacturer
* Supplier
* Recommended Action

Dashboard charts:

* Non-Moving Inventory by Aging
* Non-Moving Inventory Value
* Non-Moving Quantity by Material Type
* Top 10 Highest Value Non-Moving Materials

Recommended actions:

* Use in upcoming production
* Transfer
* Return to supplier
* Review for expiry
* Dispose / write-off
* Management review

---

# 13. Batch-Wise Stock Report with GRN Traceability

Create a detailed batch-wise inventory screen with complete GRN traceability.

Table fields:

* Material Code
* Material Name
* Material Type
* Product
* Manufacturer
* Supplier
* Batch Number
* AR Number
* Quantity Received
* Present Stock
* UOM
* Manufacturing Date
* Expiry Date
* Receipt Date
* GRN Number
* GRN Date
* Purchase Order Number
* Warehouse
* Storage Location
* Status

Each batch should have a "View Traceability" action.

Traceability screen should show:

Purchase Order
↓
Supplier
↓
GRN
↓
Material Batch
↓
Warehouse / Storage Location
↓
Material Consumption
↓
Remaining Stock

Include complete transaction history.

---

# 14. Material Master

Create a Material Master management screen.

Fields:

* Material Code
* Material Name
* Material Type
* Description
* UOM
* Material Category
* Supplier
* Manufacturer
* Lead Time
* MOQ
* Minimum Stock Level
* Reorder Level
* Safety Stock
* Alternate Material
* Storage Conditions
* Shelf Life
* Expiry Control
* Active / Inactive
* Created By
* Created Date
* Modified By
* Modified Date

Provide Add, Edit, View, Deactivate, Import, Export functions.

---

# 15. Product Master

Create Product Master with:

* Product Code
* Product Name
* Product Type
* Form
* Pack Type
* Pack Size
* Count
* Batch Size in Kgs
* Batch Size in Units
* Batch Size in Packs
* Pack Style
* Standard Material Requirement
* Buffer Percentage
* Active / Inactive

---

# 16. Reports Module

Create a centralized reports page with report cards:

* Material Requirement Report
* Material Availability Report
* Material Shortage Report
* Excess Stock Report
* Batch-Wise Stock Report
* GRN Traceability Report
* Minimum Stock Report
* MOQ Exception Report
* Alternate Material Report
* Pending Indent Report
* Near-Expiry Report
* Non-Moving Material Report
* Sales Order Report
* Pending Supply Report
* Inventory Valuation Report

All reports should support:

* Date filter
* Month filter
* Material filter
* Product filter
* Warehouse filter
* Supplier filter
* Export Excel
* Export PDF
* Print
* Save Filter

---

# 17. Notifications & Alerts

Create a notification center.

Alert categories:

🔴 Critical

🟠 Warning

🟡 Monitoring

🟢 Information

Examples:

"Material RM-1025 is below minimum stock."

"Indent IND-2026-0045 is overdue."

"Material RM-2040 expires in 45 days."

"Requested quantity is below MOQ."

"Sales Order SO-10245 has pending supply."

"Material RM-3010 has not moved for 180 days."

Allow users to mark alerts as:

* Read
* Acknowledge
* Assign
* Resolve

---

# 18. Global Search

Create a powerful global search allowing users to search by:

* Material Code
* Material Name
* Product
* Batch Number
* GRN Number
* Purchase Order
* Sales Order
* Indent Number
* Supplier
* Manufacturer

Show categorized search results and allow direct navigation to the relevant record.

---

# 19. Material Detail Page

When a material is selected, create a detailed material profile.

Header:

Material Code + Material Name + Status

KPI cards:

* Present Stock
* Required Quantity
* Available Balance
* Minimum Stock
* Reorder Level
* Open Indent
* Open Purchase Order
* Pending Supply
* Expiring Quantity

Tabs:

1. Overview
2. Stock
3. Batch Details
4. Requirements
5. Indents
6. Purchase Orders
7. GRNs
8. Suppliers
9. Alternate Materials
10. Transactions
11. Audit Trail

---

# 20. Audit Trail

For important transactions, maintain an audit trail.

Display:

* Date & Time
* User
* Action
* Old Value
* New Value
* Reason
* Approval
* IP / System information

Use an easy-to-read timeline design.

---

# 21. UI / UX Design Requirements

Design language:

* Modern enterprise SaaS
* Clean and professional
* Data-dense but easy to read
* Manufacturing / supply-chain oriented
* Desktop-first
* Responsive
* Minimal visual clutter
* Clear hierarchy
* Consistent spacing
* Rounded cards
* Subtle borders and shadows
* Professional typography
* Accessible contrast

Use a neutral enterprise color system with semantic colors:

* Red = Critical / Overdue / Expired / Shortage
* Orange = Warning
* Yellow = Monitoring
* Green = On Track / Sufficient
* Blue = Information / Primary action
* Grey = Neutral

Do not use excessive decorative graphics. Prioritize tables, charts, KPIs, status badges, timelines, filters, and actionable information.

---

# 22. Important Interactive Behaviors

Design the prototype with these interactions:

* KPI card → detailed report
* Material → Material Detail
* Batch → Batch Traceability
* Indent → Indent Detail
* Sales Order → Sales Order Detail
* Alert → Related transaction
* Alternate Material → Comparison view
* Shortage → Requisition screen
* MOQ warning → Exception workflow
* Near-expiry item → Batch details
* Non-moving material → Material transaction history

Use realistic sample manufacturing data throughout the prototype.

---

# 23. Key Dashboard Layout

The main dashboard should visually prioritize:

TOP:
KPI summary cards

SECOND ROW:
Material Availability | Material Shortage | Minimum Stock Alerts

THIRD ROW:
Pending Indents | Near-Expiry Materials | Pending Sales Supply

FOURTH ROW:
Non-Moving Inventory | Monthly Material Requirement

BOTTOM:
Critical Alerts | Recent Activities | Pending Approvals

Provide filters at the top:

Plant | Warehouse | Month | Product | Material Type | Supplier

---

# 24. Prototype Screens to Generate

Create high-fidelity screens for at least:

1. Login
2. Main Dashboard
3. Material Planning
4. Material Requisition
5. Alternate Material Suggestions
6. MOQ Warning
7. Minimum Stock Dashboard
8. Pending Indent Dashboard
9. Near-Expiry Dashboard
10. Sales Order Dashboard
11. Non-Moving Material Dashboard
12. Batch-Wise Stock / GRN Traceability
13. Material Master
14. Product Master
15. Material Detail
16. Reports
17. Notifications
18. Audit Trail

Create realistic sample data and demonstrate the complete workflow from:

**Product Planning → Material Requirement → Stock Check → Alternate Material → MOQ Check → Requisition → Procurement → GRN → Batch Stock → Production Consumption → Remaining Stock → Expiry / Non-Moving Monitoring**

The final design should look like a production-ready enterprise MRP application rather than a generic dashboard template.
