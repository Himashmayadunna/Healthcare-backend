# MS SQL Database Setup Guide

All database-related code has been removed from the Oracle database. Follow these steps to set up MS SQL:

## 1. Install MS SQL Driver

```bash
npm install mssql
```

## 2. Configure Environment Variables

Copy `.env.example` to `.env` and update with your MS SQL server details:

```bash
DB_SERVER=your-server-address
DB_USER=your-username
DB_PASSWORD=your-password
DB_NAME=healthcare_db
```

## 3. Update Database Connection

Edit `db/db.js` to implement the MS SQL connection:

```javascript
const sql = require('mssql');
const config = {
  server: process.env.DB_SERVER,
  port: parseInt(process.env.DB_PORT || '1433'),
  authentication: {
    type: 'default',
    options: {
      userName: process.env.DB_USER,
      password: process.env.DB_PASSWORD
    }
  },
  options: {
    database: process.env.DB_NAME,
    encrypt: true,
    trustServerCertificate: false
  }
};

let pool;

async function connectDB() {
  if (!pool) {
    pool = new sql.ConnectionPool(config);
    await pool.connect();
  }
  return pool;
}

module.exports = connectDB;
```

## 4. Run Database Migrations

Once you've set up the MS SQL connection in `db/db.js`, uncomment the `runMigrations()` call in `migrate.js`:

```bash
node migrate.js
```

The migration will create the required tables: `patients`, `appointments`, `prescriptions`, and `prescription_items`.

## 5. Update Controllers

The controllers are ready for MS SQL integration. Uncomment the database logic in:
- `controllers/patientController.js`
- `controllers/appointmentController.js`
- `controllers/prescriptionController.js`

Use MS SQL syntax with `@parameterName` instead of `:parameterName`.

## 6. Start the Backend

```bash
npm start
```

## Database Schema

The migration creates the following tables:

### patients
- `patient_id` (INT, PRIMARY KEY, IDENTITY)
- `name` (NVARCHAR)
- `age` (INT)
- `contact` (NVARCHAR)
- `created_at` (DATETIME)

### appointments
- `appointment_id` (INT, PRIMARY KEY, IDENTITY)
- `patient_id` (INT, FOREIGN KEY)
- `doctor_id` (INT)
- `appointment_date` (DATETIME)
- `status` (NVARCHAR, DEFAULT 'Pending')
- `created_at` (DATETIME)

### prescriptions
- `prescription_id` (INT, PRIMARY KEY, IDENTITY)
- `appointment_id` (INT, FOREIGN KEY)
- `created_at` (DATETIME)

### prescription_items
- `item_id` (INT, PRIMARY KEY, IDENTITY)
- `prescription_id` (INT, FOREIGN KEY)
- `medicine_id` (INT)
- `quantity` (INT)

## Troubleshooting

- **Connection failed**: Verify MS SQL Server is running and accessible at `DB_SERVER`
- **Authentication failed**: Check `DB_USER` and `DB_PASSWORD`
- **Database not found**: Ensure `DB_NAME` database exists or create it first
- **IDENTITY INSERT**: When inserting specific IDs, use `SET IDENTITY_INSERT table_name ON/OFF`
