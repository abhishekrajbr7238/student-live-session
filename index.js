import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import Session from "./models/session.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));
app.use("/uploads", express.static(path.join(__dirname, "uploads"))); 

// ------------------ MongoDB Connection ------------------
mongoose
  .connect(
    "mongodb+srv://abhishekkumarbr7238_db_user:abhishek123@tutorarc.fduuvie.mongodb.net/tutorarc?retryWrites=true&w=majority",
    { useNewUrlParser: true, useUnifiedTopology: true }
  )
  .then(() => console.log("✅ MongoDB Connected"))
  .catch((err) => console.error("❌ MongoDB Error:", err));

// ------------------ Multer Setup ------------------
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, `${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

// ------------------ Routes ------------------

// Serve frontend pages
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "public/admin.html")));
app.get("/dashboard", (req, res) => res.sendFile(path.join(__dirname, "public/dashboard.html")));
app.get("/student", (req, res) => res.sendFile(path.join(__dirname, "public/student-dashboard.html")));
app.get("/session/:unique_id", (req, res) => res.sendFile(path.join(__dirname, "public/live-session.html")));

// ------------------ API Routes ------------------

// Create new session (Admin)
app.post("/api/sessions", upload.single("video"), async (req, res) => {
  try {
    const { name, email, course } = req.body;
    const unique_id = uuidv4();
    const fileUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const userurl = `${req.protocol}://${req.get("host")}/session/${unique_id}`;

    const newSession = new Session({
      type: "admin",
      unique_id,
      userurl,
      fileUrl,
      name,
      email,
      course,
    });

    await newSession.save();
    res.status(201).json({ message: "✅ Session started successfully!", newSession });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to start session" });
  }
});

// Get all sessions (Admin)
app.get("/api/sessions", async (req, res) => {
  try {
    const sessions = await Session.find().sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
});

// Get session by unique_id (Live Session)
app.get("/api/session/:unique_id", async (req, res) => {
  try {
    const session = await Session.findOne({ unique_id: req.params.unique_id });
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(session);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch session" });
  }
});

// Get sessions by student email
app.get("/api/student-sessions/:email", async (req, res) => {
  try {
    const email = req.params.email;
    const sessions = await Session.find({ email }).sort({ createdAt: -1 });
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch student sessions" });
  }
});

// Delete session (Admin)
app.delete("/api/sessions/:unique_id", async (req, res) => {
  try {
    const session = await Session.findOneAndDelete({ unique_id: req.params.unique_id });
    if (!session) return res.status(404).json({ error: "Session not found" });

    if (session.fileUrl) {
      const filePath = path.join(__dirname, session.fileUrl);
      fs.unlink(filePath, (err) => { if (err) console.error(err); });
    }

    res.json({ message: "✅ Session deleted successfully!" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete session" });
  }
});

// ------------------ Server ------------------
const PORT = 5500;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
