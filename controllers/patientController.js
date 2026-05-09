const { connectDB, sql } = require("../db/db");

exports.getPatients = async (req, res) => {
  try {
    const pool = await connectDB();
    const result = await pool
      .request()
      .query(
        "SELECT patient_id, name, age, contact, created_at FROM dbo.patients ORDER BY patient_id DESC"
      );
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching patients:", err.message);
    res.status(500).json({ error: err.message });
  }
};

exports.addPatient = async (req, res) => {
  try {
    const { name, age = null, contact = null } = req.body;

    if (!name) {
      return res.status(400).json({ error: "name is required" });
    }

    const pool = await connectDB();
    const result = await pool
      .request()
      .input("name", sql.NVarChar(255), name)
      .input("age", sql.Int, age)
      .input("contact", sql.NVarChar(50), contact)
      .query(
        `INSERT INTO dbo.patients (name, age, contact)
         OUTPUT inserted.patient_id, inserted.name, inserted.age, inserted.contact, inserted.created_at
         VALUES (@name, @age, @contact)`
      );

    res.status(201).json(result.recordset[0]);
  } catch (err) {
    console.error("Error adding patient:", err.message);
    res.status(500).json({ error: err.message });
  }
};