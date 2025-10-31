import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { userModel } from "./model/userSchema.js";

const app = express();
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = "mongodb+srv://todo:todo@cluster0.qnzvjav.mongodb.net/";

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.log("❌ MongoDB Error:", err));

// Default route
app.get("/", (req, res) => {
  res.json({ message: "Server is running successfully ✅" });
});

// Signup API
app.post("/api/signup", async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        message: "Required fields are missing",
        status: false,
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await userModel.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
    });

    res.status(200).json({
      message: "User created successfully ✅",
      user: newUser,
    });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
      error: err.message,
    });
  }
});

// Login API
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and Password are required",
        status: false,
      });
    }

    const user = await userModel.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials ❌" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials ❌" });
    }

    res.status(200).json({ message: "Login successful ✅" });
  } catch (err) {
    res.status(500).json({
      message: "Internal server error",
      error: err.message,
    });
  }
});

// 👇 Important: No app.listen() for Vercel
export default app;
