Design a modern, professional **Pharmaceutical Material Resource Planning (MRP) web application** for a pharmaceutical manufacturing company.

The application should be designed for **material planning, inventory monitoring, material download planning, expiry management, non-moving inventory analysis, and production material availability**.

### 1. Login Page

Create a secure login page with:

* Company logo: **Anaga Software Solutions**
* Username
* Password
* Remember Me
* Login button
* Forgot Password
* Clean pharmaceutical/enterprise-style UI

After login, open the MRP Dashboard.

---

# 2. Main Navigation

Create a left-side navigation menu with:

1. Dashboard
2. Product Master
3. Material Master
4. BOM / Product Materials
5. Production Plan
6. Material Requirement Planning
7. Material Download Plan
8. Inventory
9. Near Expiry Materials
10. Non-Moving Materials
11. Material Shortage
12. Purchase / Procurement
13. Reports
14. Upload Excel
15. Administration

Include a global search, notifications, user profile, and date filter.

---

# 3. Excel Data Upload

The user will **manually maintain and upload Excel files**.

Create an Excel Upload module where users can:

* Upload Excel
* Select data type
* Validate uploaded data
* Show validation errors
* Preview records before import
* Import data
* Download error file
* View upload history
* Show last uploaded date/time and uploaded by

Supported master/data uploads:

### Product Master

Fields:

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

### Material Master

Fields:

* Material Code
* Material Name
* Material Type
* Material Category
* UOM
* Supplier
* Shelf Life
* Minimum Stock
* Maximum Stock
* Reorder Level
* Lead Time
* Storage Condition

### Inventory

Fields:

* Material Code
* Material Name
* Batch Number
* AR Number
* Material Type
* Available Quantity
* UOM
* Manufacturing Date
* Expiry Date
* Location
* BIN
* Status
* Reserved Quantity
* Available Stock

### Production Plan

Fields:

* Product
* Product Code
* Batch Size
* Number of Batches
* Planned Production Date
* Production Order
* Priority
* Status

---

# 4. Executive Dashboard

Create a highly visual pharmaceutical MRP dashboard.

Top KPI cards:

* Total Inventory Value
* Total Materials
* Available Stock
* Materials Required
* Materials to be Downloaded
* Material Shortage
* Near Expiry Materials
* Expired Materials
* Non-Moving Materials
* Excess Inventory
* Critical Materials

Use visual indicators for:

* Critical
* High
* Medium
* Normal

Dashboard charts:

### Inventory Overview

Bar/column chart:

* Raw Materials
* Packaging Materials
* Finished Goods
* Other Materials

### Material Requirement vs Availability

Show:

* Required Quantity
* Available Quantity
* Shortage Quantity
* Excess Quantity

### Expiry Analysis

Show materials expiring:

* Within 30 days
* 31–60 days
* 61–90 days
* 91–180 days

### Non-Moving Inventory

Show:

* 0–30 days
* 31–90 days
* 91–180 days
* > 180 days

### Material Download Status

Show:

* Required
* Downloaded
* Pending
* Partially Downloaded
* Not Required

### Production Material Readiness

Show percentage readiness for each planned product/batch.

---

# 5. Material Requirement Planning

Create an MRP calculation screen.

Users should be able to select:

* Product
* Production Order
* Production Date
* Number of Batches
* Batch Size

The system should calculate material requirements based on the product's BOM.

Display:

| Material Code | Material Name | Required Qty | Available Qty | Reserved Qty | Shortage | Excess | Download Required | Status |

Status should automatically show:

* Available
* Shortage
* Partial
* Excess
* Not Available

Use color-coded status badges.

Allow users to:

* Filter
* Sort
* Search
* Export to Excel
* Download MRP report

---

# 6. Material Download Planning

Create a dedicated **Material Download Plan** module.

This is one of the most important functions of the system.

Show materials that need to be physically downloaded/issued from warehouse for production.

Columns:

* Production Order
* Product
* Batch Number
* Material Code
* Material Name
* Material Type
* Required Quantity
* Available Quantity
* Quantity Already Downloaded
* Balance to Download
* UOM
* Warehouse
* BIN
* Material Batch
* Expiry Date
* Download Priority
* Status

Calculate:

**Balance to Download = Required Quantity - Already Downloaded Quantity**

Highlight materials requiring immediate action.

Priority:

* Critical
* High
* Medium
* Low

Allow:

* Generate Download Plan
* Print Download List
* Export Excel
* Mark as Downloaded
* Partial Download
* View Download History

---

# 7. Near Expiry Material Dashboard

Create a dedicated Near Expiry screen.

Automatically identify materials based on expiry date.

Categories:

* Expired
* Expiring within 30 days
* 31–60 days
* 61–90 days
* 91–180 days

Display:

* Material Code
* Material Name
* Batch Number
* Quantity
* UOM
* Manufacturing Date
* Expiry Date
* Days to Expiry
* Location
* BIN
* Product Allocation
* Status

Add filters:

* Material Type
* Supplier
* Warehouse
* Product
* Expiry Period

Use a visual countdown indicator for Days to Expiry.

---

# 8. Non-Moving Material Analysis

Create a Non-Moving Material dashboard.

Calculate material movement based on the last transaction / consumption date.

Categories:

* 0–30 days
* 31–90 days
* 91–180 days
* 181–365 days
* > 365 days

Display:

* Material Code
* Material Name
* Quantity
* Stock Value
* Last Movement Date
* Days Since Last Movement
* Supplier
* Location
* BIN
* Material Type

Show total:

* Quantity
* Inventory Value
* Number of Materials

Add Pareto chart to identify materials contributing the highest non-moving inventory value.

---

# 9. Material Shortage Dashboard

Create a dashboard showing materials that are insufficient for planned production.

KPIs:

* Total Short Materials
* Critical Shortages
* Production Orders Affected
* Quantity Short
* Estimated Purchase Requirement

Table:

* Production Order
* Product
* Material Code
* Material Name
* Required Qty
* Available Qty
* Shortage Qty
* Lead Time
* Required Date
* Expected Procurement Date
* Status

Automatically highlight materials where:

**Available Quantity < Required Quantity**

---

# 10. Inventory Dashboard

Create inventory analytics with:

* Total stock quantity
* Total stock value
* Raw material stock
* Packaging material stock
* Blocked stock
* Quarantine stock
* Released stock
* Reserved stock
* Excess stock

Charts:

* Inventory by Material Type
* Inventory by Warehouse
* Inventory by Product
* Inventory Aging
* Top 10 Highest Value Materials
* Top 10 Excess Materials

---

# 11. Product / BOM Screen

Create a Product Master screen.

Display the product attributes from the provided PPT:

* Product Type
* Item No.
* Product
* Form
* Pack Type
* Pack Size
* Count
* Batch Size in Kgs
* Batch Size in Units
* Batch Size in Packs
* Pack Style

Each product should have a BOM.

BOM fields:

* Product
* Material Code
* Material Name
* Material Type
* Required Quantity
* UOM
* Percentage / Yield
* Material Loss
* Effective Date
* Status

Allow Excel upload and manual viewing/editing.

---

# 12. Reports

Create a Reports module with downloadable Excel/PDF reports:

* Daily MRP Report
* Material Download Report
* Material Shortage Report
* Near Expiry Report
* Expired Material Report
* Non-Moving Material Report
* Excess Inventory Report
* Inventory Aging Report
* Production Material Readiness Report
* Product-wise Material Requirement
* Material-wise Requirement
* Batch-wise Requirement
* Purchase Requirement Report

Every report should have:

* Date range
* Filters
* Search
* Export Excel
* Export PDF
* Print

---

# 13. Alerts & Notifications

Create an alert center.

Automatically generate alerts for:

🔴 Critical:

* Material shortage
* Expired material
* Production cannot proceed due to material shortage

🟠 Warning:

* Material expiring within 30 days
* Stock below reorder level
* Material download pending

🟡 Attention:

* Non-moving material
* Excess inventory
* Production order approaching

Show notification count on the header.

---

# 14. Production Readiness

Create a screen showing whether each planned production batch has sufficient material.

Example:

Product: Product A
Production Order: PO-10025
Batch: BATCH-001

Material readiness:

API Material     100% Available
Excipient         100% Available
Packing Material   80% Available
Carton             100% Available

Overall Readiness: **92%**

Use a progress bar.

Statuses:

* Ready
* Partially Ready
* Not Ready

---

# 15. User Experience

Design should look like a modern **enterprise pharmaceutical ERP/MRP system**.

Style:

* Professional
* Clean
* Minimal
* Data-rich
* Responsive
* Desktop-first
* Easy for warehouse, production, planning and management users

Use:

* White/light background
* Blue/teal pharmaceutical-style accents
* Cards
* Tables
* Charts
* Status badges
* Progress bars
* Filters
* Date selectors
* Search
* Drill-down functionality

Avoid an overly decorative design. Prioritize **data visibility and operational usability**.

---

# 16. Dashboard Drill-Down

Every KPI and chart should be clickable.

Example:

Click **Near Expiry: 24**
→ Open Near Expiry Materials
→ Show all 24 materials
→ Click material
→ Show batch, quantity, expiry, location and associated products.

Click **Material Shortage: 12**
→ Open shortage list
→ Click material
→ Show affected production orders and required quantity.

Click **Materials to Download: 35**
→ Open Material Download Plan.

---

# 17. User Roles

Create role-based access:

### Administrator

Full access.

### Production Planner

* Production Plan
* MRP
* Material Requirement
* Reports

### Warehouse User

* Inventory
* Material Download
* Near Expiry
* BIN/Location

### Purchase User

* Shortage
* Purchase Requirement
* Supplier information

### Management

* Dashboard
* Reports
* Analytics
* Inventory trends

---

# 18. Important Business Logic

The system should primarily answer these questions:

1. **What materials are required for upcoming production?**
2. **How much material is available?**
3. **How much material needs to be downloaded from the warehouse?**
4. **Which materials are short?**
5. **Which materials are near expiry?**
6. **Which materials are expired?**
7. **Which materials are not moving?**
8. **Which materials are excess?**
9. **Which production batches are fully material-ready?**
10. **What materials need to be purchased?**
11. **Which warehouse/BIN contains the required material?**
12. **Which material batches should be prioritized based on expiry/FIFO/FEFO?**

---

# 19. Overall Application Flow

Login
↓
Dashboard
↓
Upload Excel Master Data
↓
Product / BOM
↓
Production Plan
↓
MRP Calculation
↓
Material Requirement
↓
Check Inventory
↓
Calculate Shortage / Excess
↓
Calculate Material Download Requirement
↓
Generate Download Plan
↓
Track Download Status
↓
Monitor Near Expiry / Non-Moving Materials
↓
Generate Reports

Create realistic sample pharmaceutical data throughout the prototype so that all dashboards, tables and charts appear populated and functional.

The final Figma prototype should feel like a **production-ready pharmaceutical MRP application**, not a generic dashboard.
