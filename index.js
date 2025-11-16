import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import Schedule from "./model/userSchema.js" // model import

const app = express();
app.use(express.json());
app.use(cors());

// -------------------- MONGODB CONNECTION --------------------
mongoose
  .connect("mongodb+srv://todo:todo@cluster0.qnzvjav.mongodb.net/medicalApp", {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("DB Error:", err));


// -------------------------------------------------------------
// Allowed Schedule Timings
// -------------------------------------------------------------
const allowedTimings = [
  "09:00 AM",
  "09:30 AM",
  "10:00 AM",
  "10:30 AM",
  "11:00 AM",
  "02:00 PM",
  "02:30 PM",
  "03:00 PM",
  "03:30 PM",
  "04:00 PM",
];


// -------------------------------------------------------------
// 1️⃣ CREATE (POST) — Book New Schedule
// -------------------------------------------------------------
app.post("/schedule", async (req, res) => {
  try {
    const { date, doctor, location } = req.body;

    // Doctor validation
    if (!["Dr. Marcus Chen", "Dr. Evelyn Reed"].includes(doctor.name)) {
      return res.status(400).json({ message: "Invalid doctor selected." });
    }

    if (!["Dermatologist", "Cardiologist"].includes(doctor.speciality)) {
      return res.status(400).json({ message: "Invalid speciality." });
    }

    // Timing validation
    const time = date.split(" at ")[1];
    if (!allowedTimings.includes(time)) {
      return res.status(400).json({ message: "Invalid time slot." });
    }

    // Duplicate prevention
    const already = await Schedule.findOne({
      date,
      "doctor.name": doctor.name,
    });

    if (already) {
      return res.status(409).json({ message: "This slot is already booked." });
    }

    const schedule = await Schedule.create({ date, doctor, location });
    res.status(201).json({ message: "Schedule created", schedule });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// -------------------------------------------------------------
// 2️⃣ GET ALL Schedules
// -------------------------------------------------------------
app.get("/schedule", async (req, res) => {
  try {
    const schedules = await Schedule.find().sort({ createdAt: -1 });
    res.status(200).json(schedules);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// -------------------------------------------------------------
// 3️⃣ GET SINGLE Schedule by ID
// -------------------------------------------------------------
app.get("/schedule/:id", async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.id);

    if (!schedule) return res.status(404).json({ message: "Not found" });

    res.status(200).json(schedule);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// -------------------------------------------------------------
// 4️⃣ UPDATE Schedule
// -------------------------------------------------------------
app.put("/schedule/:id", async (req, res) => {
  try {
    const { date, doctor, location } = req.body;

    // Doctor validation
    if (doctor?.name && !["Dr. Marcus Chen", "Dr. Evelyn Reed"].includes(doctor.name)) {
      return res.status(400).json({ message: "Invalid doctor" });
    }

    if (doctor?.speciality && !["Dermatologist", "Cardiologist"].includes(doctor.speciality)) {
      return res.status(400).json({ message: "Invalid speciality" });
    }

    // Time validation
    if (date) {
      const time = date.split(" at ")[1];
      if (!allowedTimings.includes(time)) {
        return res.status(400).json({ message: "Invalid time slot" });
      }
    }

    // Duplicate check
    if (date && doctor?.name) {
      const exist = await Schedule.findOne({
        date,
        "doctor.name": doctor.name,
        _id: { $ne: req.params.id },
      });

      if (exist) {
        return res.status(409).json({ message: "This slot already booked" });
      }
    }

    const updated = await Schedule.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updated) return res.status(404).json({ message: "Not found" });

    res.status(200).json({ message: "Updated", schedule: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// -------------------------------------------------------------
// 5️⃣ DELETE Schedule
// -------------------------------------------------------------
app.delete("/schedule/:id", async (req, res) => {
  try {
    const deleted = await Schedule.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Not found" });

    res.status(200).json({ message: "Deleted Successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


// -------------------------------------------------------------
app.listen(5000, () => console.log("Server running on port 5000"));
