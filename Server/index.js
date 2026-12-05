const express = require("express");
const dotenv = require("dotenv");

// Load environment variables
dotenv.config();

const app = express();

// import middlewares
const cookieParser = require("cookie-parser");
const fileUpload = require("express-fileupload");
const cors = require("cors");

// middlewares
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin: "*",
  })
);

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "tmp",
  })
);

// routes
const authRoutes = require("./routes/user");
const bookRoutes = require("./routes/book");
const transactionRoutes = require("./routes/Transaction");
const dashboardRoutes = require("./routes/dashboard");
const paymentRoutes = require("./routes/payment");

app.use("/api/v1/auth", authRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/v1/book", bookRoutes);
app.use("/api/v1/transaction", transactionRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);
app.use("/api/v1/payment", paymentRoutes);

// connect to db & seed admin
const connectDB = require("./config/db");
const { cloudinaryConnect } = require("./config/cloudinary");
const seedAdmin = require("./utils/seedAdmin");
const { verifyEmailConnection } = require("./utils/sendEmail");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    console.log("[LMS] Starting server...");
    await connectDB();
    cloudinaryConnect();
    await seedAdmin();
    await verifyEmailConnection();

    app.listen(PORT, () => {
      console.log(`[LMS] Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("[LMS] Server startup error:", error.message);
    process.exit(1);
  }
};

startServer();
