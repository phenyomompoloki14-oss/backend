require("dotenv").config();

const express = require("express");
const cors = require("cors");
const { connect } = require("./db/database");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "TaskFlow API is running ✅" });
});

app.use((err, req, res, next) => {
  console.error("Error:", err.message);
  res.status(500).json({ error: "Internal server error." });
});

connect().then(() => {
  const authRoutes = require("./routes/auth");
  const taskRoutes = require("./routes/tasks");

  app.use("/api/auth", authRoutes);
  app.use("/api/tasks", taskRoutes);

  app.listen(PORT, () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error("❌ Failed to connect to MySQL:", err.message);
});