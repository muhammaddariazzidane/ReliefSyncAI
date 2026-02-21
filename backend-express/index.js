import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import { Report } from "./models/Report.js";
import { callGeminiAI } from "./package/ai/gemini.js";

dotenv.config();
const app = express();
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  }),
);
app.use(express.json());

// Database Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.error(err));

app.post("/api/reports", async (req, res) => {
  try {
    const { reporter_name, latitude, longitude, image_url } = req.body;

    if (!image_url) {
      return res.status(400).json({
        success: false,
        message: "image_url is required and must be a valid URL",
      });
    }

    const aiResult = await callGeminiAI(image_url);

    const newReport = new Report({
      reporter_name,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      image_url: image_url,
      ...aiResult,
    });

    await newReport.save();
    res.status(201).json({
      success: true,
      data: newReport,
      message: "Laporan berhasil dibuat!",
    });
  } catch (error) {
    console.error("Error AI/DB:", error.message);
    res.status(500).json({
      success: false,
      message: error.message,
      errors: error.errors || null,
    });
  }
});

app.get("/api/reports", async (_, res) => {
  const reports = await Report.find().sort({ created_at: -1 });
  res.json({
    success: true,
    data: reports,
    message: "Laporan berhasil diambil!",
  });
});

app.listen(8080, () => console.log("Server running on port 8080"));
