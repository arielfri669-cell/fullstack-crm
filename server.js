require("dotenv").config();

const express = require("express");
const cors = require("cors")
const helmet = require("helmet");

const connectDB = require("./config/db");

const {
  apiLimiter,
} = require("./middlewares/rateLimit.middleware");

const usersRoutes = require("./routes/users.routes");
const leadsRoutes = require("./routes/leads.routes");
const servicesRoutes = require("./routes/services.routes");

const app = express();
app.use(cors())

// הגנות כלליות על השרת
app.use(helmet());

// הגבלת מספר הבקשות
app.use(apiLimiter);

// מאפשר לשרת לקבל JSON
app.use(express.json());

// נתיבי משתמשים
app.use("/users", usersRoutes);
app.use("/leads", leadsRoutes);
app.use("/services", servicesRoutes);

// נתיב בדיקה ראשי
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CRM server is running",
  });
});

// טיפול בשגיאות העלאת קבצים
app.use((error, req, res, next) => {
  if (error.name === "MulterError") {
    return res.status(400).json({
      success: false,
      message:
        error.code === "LIMIT_FILE_SIZE"
          ? "Image must be smaller than 5MB"
          : error.message,
    });
  }

  if (error.message === "Only image files are allowed") {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }

  console.error("Server error:", error.message);

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(
        `✅ CRM server running at http://localhost:${PORT}`,
      );
    });
  } catch (error) {
    console.error("❌ Server failed to start:", error.message);
    process.exit(1);
  }
};

startServer();
