const { connectDB, sql } = require("../db/db");

exports.getAppointments = async (req, res) => {
  try {
    const pool = await connectDB();
    const result = await pool
      .request()
      .query(
        "SELECT appointment_id, patient_id, doctor_id, appointment_date, status, created_at FROM dbo.appointments ORDER BY appointment_id DESC"
      );
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching appointments:", err.message);
    res.status(500).json({ error: err.message });
  }
};

exports.createAppointment = async (req, res) => {
  try {
    const { patient_id, doctor_id = null, appointment_date, status = "Pending" } = req.body;

    if (!patient_id || !appointment_date) {
      return res.status(400).json({ error: "patient_id and appointment_date are required" });
    }

    const pool = await connectDB();
    const result = await pool
      .request()
      .input("patient_id", sql.Int, patient_id)
      .input("doctor_id", sql.Int, doctor_id)
      .input("appointment_date", sql.DateTime2, appointment_date)
      .input("status", sql.NVarChar(50), status)
      .query(
        `INSERT INTO dbo.appointments (patient_id, doctor_id, appointment_date, status)
         OUTPUT inserted.appointment_id, inserted.patient_id, inserted.doctor_id, inserted.appointment_date, inserted.status, inserted.created_at
         VALUES (@patient_id, @doctor_id, @appointment_date, @status)`
      );

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("Error creating appointment:", err.message);
    res.status(500).json({ error: err.message });
  }
};