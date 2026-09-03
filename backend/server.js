const path = require("path");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const authRoutes = require("./routes/auth");
const drinkRoutes = require("./routes/drinks");
const salesRoutes = require("./routes/sales");
const analyticsRoutes = require("./routes/analytics");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/drinks", drinkRoutes);
app.use("/api/sales", salesRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use(express.static(path.join(__dirname, "public")));
// Backend çalışıyor mu diye bakmak için küçük test route'u
app.get("/api/health", (req, res) => {
  res.json({ message: "BrewTrack backend is running." });
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB connected.");

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.log("MongoDB connection error:", error.message);
  });