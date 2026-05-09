const express = require("express");
const cors = require("cors");
require("dotenv").config();

const patientRoutes = require("./routes/patientRoutes");
const appointmentRoutes = require("./routes/appointmentRoutes");
const prescriptionRoutes = require("./routes/prescriptionRoutes");
const { connectDB } = require("./db/db");

const app = express();

// CORS configuration: allow localhost and Vercel previews.
// Use a function so regex matches work reliably and we can log blocked origins.
const allowedOrigins = [
  process.env.CORS_ORIGIN || null, // optional env override, e.g. https://your-ngrok-or-frontend.example
  "http://localhost:3000",
  "http://localhost:5000",
  /https:\/\/.*\.vercel\.app$/,
].filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    // allow requests with no origin (e.g., server-to-server, curl)
    if (!origin) return callback(null, true);

    const isAllowed = allowedOrigins.some((o) => {
      if (o instanceof RegExp) return o.test(origin);
      return o === origin;
    });

    if (isAllowed) return callback(null, true);

    console.warn(`CORS blocked origin: ${origin}`);
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
};

// If you need a quick permissive test (not for production), set CORS_ALLOW_ALL=true
if (process.env.CORS_ALLOW_ALL === "true") {
  console.warn("CORS_ALLOW_ALL=true — using permissive CORS (for testing only)");
  app.use(cors({ origin: true, credentials: true }));
} else {
  app.use(cors(corsOptions));
}
app.use(express.json());

app.use("/api/patients", patientRoutes);
app.use("/api/appointments", appointmentRoutes);
app.use("/api/prescriptions", prescriptionRoutes);

// Health check endpoint
app.get("/api/health", async (req, res) => {
  try {
    const pool = await connectDB();
    await pool.request().query("SELECT 1 AS ok");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(500).json({ error: "Database connection failed: " + err.message });
  }
});

// For local development
if (process.env.NODE_ENV !== "production") {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Database server: ${process.env.DB_SERVER || "not set"}`);
  });
}

// Export for Vercel serverless
module.exports = app;