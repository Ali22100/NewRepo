import mongoose from "mongoose";

const scheduleSchema = new mongoose.Schema(
  {
    date: {
      type: String,
      required: true,
    },

    doctor: {
      name: {
        type: String,
        enum: ["Dr. Marcus Chen", "Dr. Evelyn Reed"],
        required: true,
      },
      speciality: {
        type: String,
        enum: ["Dermatologist", "Cardiologist"],
        required: true,
      },
    },

    location: {
      type: String,
      default: "123 Health Clinic, Suite 200",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Schedule", scheduleSchema);
