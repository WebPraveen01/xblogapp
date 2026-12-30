const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
dotenv.config({
  path: path.join(__dirname, ".env"),
});
// console.log("Firebase environment check:", {
//   projectId: Boolean(process.env.FIREBASE_PROJECT_ID),
//   clientEmail: Boolean(process.env.FIREBASE_CLIENT_EMAIL),
//   privateKey: Boolean(process.env.FIREBASE_PRIVATE_KEY),
// });
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const postRoutes = require("./routes/postRoutes");
const adminRoutes = require("./routes/adminRoutes");


dotenv.config();

const connectDB = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/comments", adminRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "XBlogApp API is running"
    });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
};

startServer();