const express = require("express");
const cors = require("cors");
const morgan = require("morgan");

const authRoutes = require("./routes/auth.routes");
const articleRoutes = require("./routes/article.routes");
const issueRoutes = require("./routes/issue.routes");

const app = express();

// Global middlewares
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Health check route
app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "API Support Portal Backend is running",
  });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api", articleRoutes);
app.use("/api", issueRoutes);

module.exports = app;
