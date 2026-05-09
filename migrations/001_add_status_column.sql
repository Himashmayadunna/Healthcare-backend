/**
 * Migration: Add Status Column
 * 
 * MS SQL Syntax
 * This is a template migration. Customize table and column names as needed.
 * 
 * To run: Execute this SQL in your MS SQL database
 */

-- Create tables if they don't exist yet
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = N'patients')
BEGIN
    CREATE TABLE patients (
        patient_id INT PRIMARY KEY IDENTITY(1,1),
        name NVARCHAR(255) NOT NULL,
        age INT,
        contact NVARCHAR(20),
        created_at DATETIME DEFAULT GETDATE()
    );
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = N'appointments')
BEGIN
    CREATE TABLE appointments (
        appointment_id INT PRIMARY KEY IDENTITY(1,1),
        patient_id INT,
        doctor_id INT,
        appointment_date DATETIME,
        status NVARCHAR(50) DEFAULT 'Pending',
        created_at DATETIME DEFAULT GETDATE(),
        FOREIGN KEY (patient_id) REFERENCES patients(patient_id)
    );
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = N'prescriptions')
BEGIN
    CREATE TABLE prescriptions (
        prescription_id INT PRIMARY KEY IDENTITY(1,1),
        appointment_id INT,
        created_at DATETIME DEFAULT GETDATE(),
        FOREIGN KEY (appointment_id) REFERENCES appointments(appointment_id)
    );
END

IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = N'prescription_items')
BEGIN
    CREATE TABLE prescription_items (
        item_id INT PRIMARY KEY IDENTITY(1,1),
        prescription_id INT,
        medicine_id INT,
        quantity INT,
        FOREIGN KEY (prescription_id) REFERENCES prescriptions(prescription_id)
    );
END

-- Add status column if it doesn't exist
IF NOT EXISTS (SELECT * FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = N'appointments' AND COLUMN_NAME = N'status')
BEGIN
    ALTER TABLE appointments
    ADD status NVARCHAR(50) DEFAULT 'Pending';
END

PRINT 'Migration completed successfully!';
