const { connectDB, sql } = require("../db/db");

exports.getPrescriptions = async (req, res) => {
  try {
    const pool = await connectDB();
    const result = await pool.request().query(
      `SELECT prescription_id, appointment_id, created_at
       FROM dbo.prescriptions
       ORDER BY prescription_id DESC`
    );
    res.json(result.recordset);
  } catch (err) {
    console.error("Error fetching prescriptions:", err.message);
    res.status(500).json({ error: err.message });
  }
};

exports.createPrescription = async (req, res) => {
  const { appointment_id, medicines = [] } = req.body;

  if (!appointment_id) {
    return res.status(400).json({ error: "appointment_id is required" });
  }

  let pool;
  let transaction;

  try {
    pool = await connectDB();
    transaction = new sql.Transaction(pool);
    await transaction.begin();

    const prescriptionResult = await new sql.Request(transaction)
      .input("appointment_id", sql.Int, appointment_id)
      .query(
        `INSERT INTO dbo.prescriptions (appointment_id)
         OUTPUT inserted.prescription_id, inserted.appointment_id, inserted.created_at
         VALUES (@appointment_id)`
      );

    const prescription = prescriptionResult.recordset[0];

    for (const med of medicines) {
      await new sql.Request(transaction)
        .input("prescription_id", sql.Int, prescription.prescription_id)
        .input("medicine_id", sql.Int, med.medicine_id)
        .input("quantity", sql.Int, med.quantity)
        .query(
          `INSERT INTO dbo.prescription_items (prescription_id, medicine_id, quantity)
           VALUES (@prescription_id, @medicine_id, @quantity)`
        );
    }

    await transaction.commit();
    res.status(201).json({
      message: "Prescription created",
      prescription,
      itemsCreated: medicines.length,
    });
  } catch (err) {
    if (transaction) {
      try {
        await transaction.rollback();
      } catch (rollbackErr) {
        console.error("Error rolling back transaction:", rollbackErr.message);
      }
    }

    console.error("Error creating prescription:", err.message);
    res.status(500).json({ error: err.message });
  }
};
