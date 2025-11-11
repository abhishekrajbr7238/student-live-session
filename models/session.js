import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema({
  type: { type: String, default: "admin" },
  unique_id: { type: String, required: true, unique: true },
  userurl: { type: String, required: true },
  fileUrl: { type: String },
  name: { type: String },   // Admin Name
  email: { type: String },  // Admin Email
  course: { type: String }, // Course Name
  createdAt: { type: Date, default: Date.now },
});

const Session = mongoose.model("Session", sessionSchema);
export default Session;
