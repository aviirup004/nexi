# Customs Broker Onboarding MVP

An end-to-end customer onboarding workflow MVP built for customs brokers. This application allows customs brokers to register, securely verify their identity, and access a modern dashboard to onboard their exporter/importer customers. It includes an administrative view to review registrations, manage licenses, and monitor global customs compliance.

---

## ⚡ Key Features

1. **Broker Registration & Identity Verification**: Brokers can register with their email and document type/license number.
2. **Secure Authentications**: Secured with pure-JS `bcryptjs` password hashing on registration/login, issuing state-retaining JWT tokens.
3. **Broker Dashboard**: Displays real-time client metrics, recent activities, a customs filing volume trend graph, and an interactive customer onboarding portal.
4. **GSTIN Compliance Validation**: Enforces Indian Goods and Services Tax Identification Number (GSTIN) validations matching the exact regulatory 15-character standard (`^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$`) client-side and server-side.
5. **Client Filtering**: Fast interactive client search filtering.
6. **Admin Dashboard (Bonus)**: Review all registered brokers, toggle identity verification approvals, inspect the compliance timestamp log, and oversee all system records.
7. **Database Interoperability**: Built using Knex.js, running out-of-the-box on SQLite for zero configuration local testing, but supports PostgreSQL.

---

## 🛠️ Architecture Overview

The system is designed with a decoupled Client-Server architecture:

```
[ React + Vite Frontend ]  <--- (REST API + JWT) --->  [ Node.js + Express Backend ]
                                                                │
                                                                ├──> (Knex.js ORM)
                                                                │
                                                                ├──> SQLite (local development)
                                                                └──> PostgreSQL (production ready)
```

- **Frontend**: A single page React application compiled using Vite. Utilizes React Router for client routing and a custom, hand-crafted Vanilla CSS design system featuring dark glassmorphism, responsive grids, and clean visual alerts.
- **Backend**: Express REST API exposing authentication endpoints, dashboard statistics, customer records, and admin privilege controls.
- **Database**: Layered using Knex.js query builder, enabling dynamic driver binding depending on settings.

---

## 🔒 Security Implementations

1. **Cryptographic Hashing**: All passwords are encrypted on register before storage using `bcryptjs` with a work factor salt of 10.
2. **Stateless JWT Authorization**: Requests to protected routes require a `Bearer <token>` HTTP Authorization header, which contains cryptographically verified broker credentials.
3. **Input Sanitization**: Email format checking, name trim, and strict regular-expression formatting for GSTIN identifiers are enforced.
4. **Privilege-based Access**: Admin operations (e.g. fetching broker listings, changing status) are blocked by security middleware checking token payload roles.

---

## 🗄️ Database Schemas

### `users` Table (Brokers & Administrators)
| Field | Data Type | Constraint / Default | Purpose |
| :--- | :--- | :--- | :--- |
| `id` | Integer | Primary Key (Autoincrement) | Unique identifier |
| `name` | String | Not Null | Broker's display name |
| `email` | String | Unique, Not Null | Account identifier |
| `password_hash` | String | Not Null | Hashed credential |
| `identity_verified` | Boolean | Default: `false` | Approval status |
| `identity_document_type`| String | Nullable | Document name (e.g. License) |
| `identity_document_number`| String | Nullable | License certificate ID |
| `role` | String | Default: `'broker'` | Role (`broker` or `admin`) |
| `created_at` | Timestamp | Current time | Account creation date |

### `customers` Table (Onboarded Exporters/Importers)
| Field | Data Type | Constraint / Default | Purpose |
| :--- | :--- | :--- | :--- |
| `id` | Integer | Primary Key (Autoincrement) | Unique customer ID |
| `broker_id` | Integer | Foreign Key (References `users.id`) | Linked broker |
| `name` | String | Not Null | Client company name |
| `email` | String | Not Null | Corporate email |
| `gstin` | String | Unique, Not Null | Indian GSTIN compliance ID |
| `created_at` | Timestamp | Current time | Onboarded timestamp |

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Installation
Run the following orchestrator command from the project root directory to automatically install dependencies for both the frontend and backend:
```bash
npm run install:all
```

---

## 🏃 Running the Application

### 1. Run with SQLite (Default / Recommended Zero-Configuration)
Launch both servers in parallel:
```bash
npm start
```
The console will boot:
- **Backend API**: Running on `http://localhost:5000` (auto-runs migrations and seeds initial database records).
- **React Frontend**: Ready at `http://localhost:5173/`.

### 2. Run with PostgreSQL
If you want to run the application using a PostgreSQL server:
1. Create a database named `nexi` on your PostgreSQL server.
2. In the `backend/.env` file, edit the database configuration:
   ```env
   DB_CLIENT=pg
   DATABASE_URL=postgres://your_user:your_password@your_host:5432/nexi
   DB_SSL=false # Set to true if using cloud hosted PG (e.g. Neon, Render, Supabase)
   ```
3. Start the application using `npm start` (Knex will automatically detect the driver change, run migrations, and bootstrap the data onto PostgreSQL).

---

## 👥 Seed Credentials (Demo Login)

### Customs Broker Account
- **Email**: `broker@nexi.com`
- **Password**: `broker123`

### Administrator Account
- **Email**: `admin@nexi.com`
- **Password**: `admin123`
