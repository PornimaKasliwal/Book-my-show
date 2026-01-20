const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();
const path = require ("path")

const app = express();

/* ---------- Middleware ---------- */
app.use(express.json());
app.use(cors());

/* ---------- Health Check ---------- */
app.get("/", (req, res) => {
  res.send("Server is running");
});
app.use('/uploads',express.static(path.join(process.cwd(),"uploads")))
app.use("/api/auth", require("./routes/userRouter"))
app.use("/api/movies", require("./routes/movieRouter"))
app.use("/api/bookings", require("./routes/bookingRouter"))
/* ---------- Error Handler ---------- */
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    success: false,
    message: "Server error",
  });
});

/* ---------- Database + Server ---------- */
const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });