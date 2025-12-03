import mongoose from "mongoose"

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },

    profileImageUrl: {
      type: String,
      default: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
    },

    role: {
      type: String,
      enum: ["admin", "doctor", "nurse", "receptionist", "patient", "pharmacist", "lab_technician", "billing_staff"],
      default: "patient",
    },

    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },

    // User profile fields
    gender: {
      type: String,
      enum: ["Male", "Female", "Other"],
    },

    age: {
      type: Number,
    },

    address: {
      type: String,
    },

    phone: {
      type: String,
    },

    bloodGroup: {
      type: String,
      enum: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"],
    },

    profileCompleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

const User = mongoose.model("User", userSchema)

export default User
