# LedgerGuard – Database Schema Documentation

## 1. Introduction

LedgerGuard uses MongoDB as its database management system and Mongoose as an Object Data Modeling (ODM) library. The project follows a Dynamic Multi-Tenant Database Architecture in which each tenant has a separate database. This architecture helps maintain data isolation between different companies.

The database stores user information, invoice records, and analytics-related data.

## 2. Database Architecture

LedgerGuard uses a separate MongoDB database for each tenant.

For example:

- Company A: `ledgerguard_companyA`
- Company B: `ledgerguard_companyB`
- Company C: `ledgerguard_companyC`

The database name is generated dynamically using the base database name from the MongoDB connection URI and the tenant ID.

Each tenant's invoice records are stored in its own database. This prevents one tenant from directly accessing another tenant's invoice records through the application's tenant-specific database connection.

## 3. User Collection Schema

The User collection stores authentication and user-related information.

### Fields and Data Types

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| _id | ObjectId | Auto-generated | Unique user identifier |
| name | String | Required | User's name |
| email | String | Required, Unique | User's email address |
| password | String | Required | Hashed user password |
| role | String | Default: admin | User's role |
| tenantId | String | Required | Identifies the tenant |
| createdAt | Date | Automatic | User creation time |
| updatedAt | Date | Automatic | Last update time |

### User Schema Features

1. Required Validation: Name, email, password, and tenantId are required fields.
2. Unique Email: A unique index is defined on the email field.
3. Password Hashing: Passwords are hashed using bcryptjs before saving.
4. Password Verification: The matchPassword() method compares the entered password with the stored hashed password.
5. Default Role: The default role is admin.
6. Timestamps: Mongoose automatically maintains createdAt and updatedAt fields.

## 4. Invoice Collection Schema

The Invoice collection stores billing and transaction-related information for each tenant.

### Fields and Data Types

| Field | Data Type | Constraints | Description |
|---|---|---|---|
| _id | ObjectId | Auto-generated | Unique invoice identifier |
| clientName | String | Required | Client's name |
| amount | Number | Required | Invoice amount |
| status | String | pending or paid | Invoice payment status |
| idempotencyKey | String | Required, Unique | Prevents duplicate invoice creation |
| createdAt | Date | Automatic | Invoice creation time |
| updatedAt | Date | Automatic | Last update time |

### Invoice Schema Features

1. Required Validation: Client name and amount are required.
2. Status Validation: Only pending and paid values are accepted.
3. Default Status: Every new invoice receives pending status by default.
4. Idempotency Key: A unique key helps prevent duplicate invoice creation.
5. Timestamps: createdAt and updatedAt are maintained automatically.

## 5. Database Relationships

LedgerGuard uses tenant-based database separation instead of a traditional direct foreign-key relationship between users and invoices.

- The User schema contains a tenantId field.
- The Invoice schema does not directly contain a tenantId field.
- Each tenant has a separate database.
- Invoice records are stored in the database selected using the authenticated user's tenantId.
- The dynamic database connection system maintains tenant-specific access.

## 6. Indexing Strategy

The following unique indexes are defined in the Mongoose schemas:

| Collection | Field | Index Type | Purpose |
|---|---|---|---|
| User | email | Unique | Prevents duplicate email values |
| Invoice | idempotencyKey | Unique | Prevents duplicate invoice keys |

These unique indexes enforce uniqueness within their respective tenant databases.

## 7. Dynamic Database Connection Management

The dynamicDb.ts file manages tenant-specific MongoDB connections.

### Main Features

1. Tenant ID Validation: Validates tenant IDs before generating database names.
2. Dynamic Database URI: Generates a separate database URI for each tenant.
3. Connection Caching: Stores active and pending connections in a Map.
4. Connection Reuse: Reuses existing active connections.
5. Connection Pooling: Uses maxPoolSize: 10 for connection pooling.
6. Duplicate Connection Prevention: Caches pending connection promises to avoid creating duplicate connections.
7. Error Handling: Removes failed connections from the cache.
8. Connection Closing: Provides functions to close one tenant connection or all tenant connections.

## 8. MongoDB Analytics Aggregation

LedgerGuard uses MongoDB aggregation pipelines to calculate invoice analytics.

The getAnalytics() function uses the $facet stage to execute multiple analytics pipelines on the same input collection.

### 8.1 Overview Analytics

The overview pipeline calculates:

- Total Invoices
- Total Revenue
- Paid Revenue
- Pending Amount
- Paid Invoices
- Pending Invoices

It uses the $group and $project stages to calculate and format the overall statistics.

### 8.2 Monthly Analytics

The monthlyAnalytics pipeline calculates monthly invoice statistics.

Main aggregation stages:

1. $match: Filters documents with valid createdAt date values.
2. $group: Groups invoices using the year-month format (%Y-%m).
3. $sum: Calculates invoice count and revenue amounts.
4. $sort: Sorts monthly results in ascending chronological order.

Monthly metrics include total invoices, total revenue, paid revenue, and pending amount.

### 8.3 Yearly Analytics

The yearlyAnalytics pipeline calculates yearly invoice statistics.

Main aggregation stages:

1. $match: Filters documents with valid createdAt date values.
2. $group: Groups invoices by year using the %Y format.
3. $sum: Calculates invoice count and revenue amounts.
4. $sort: Sorts yearly results in ascending order.

Yearly metrics include total invoices, total revenue, paid revenue, and pending amount.

## 9. Worker Thread Analytics

LedgerGuard uses Node.js Worker Threads for additional analytics calculations.

The reportWorker.ts file calculates:

- Average Invoice Value
- Paid Rate
- Monthly Revenue Growth Percentage

These calculations are performed in a separate worker thread after MongoDB aggregation results are obtained.

MongoDB aggregation itself runs in the main request flow.

## 10. Data Isolation and Security

The project follows tenant-based database isolation.

- Each tenant uses a separate MongoDB database.
- The authenticated user's tenantId determines the database connection.
- Invoice operations use the selected tenant-specific connection.
- Unique indexes help prevent duplicate email values and invoice idempotency keys within their respective databases.
- Passwords are stored as bcrypt hashes rather than plain text.

## 11. Conclusion

The LedgerGuard database architecture provides a structured way to manage user and invoice information using MongoDB and Mongoose. Dynamic database connections, connection caching, unique indexes, validation rules, and tenant-specific databases help maintain data separation and consistency. MongoDB aggregation pipelines and Worker Threads provide additional analytics capabilities for monthly, yearly, and overall billing reports.