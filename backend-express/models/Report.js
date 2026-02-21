import mongoose from "mongoose";

const ReportSchema = new mongoose.Schema({
  reporter_name: { type: String, required: true },
  latitude: { type: Number, required: true },
  longitude: { type: Number, required: true },
  image_url: { type: String, required: true },

  // Hasil Analisis AI
  disaster_type: String,
  risk_level: String,
  confidence_score: Number,
  description: String,
  recommendations: [String],
  image_analysis: String,

  elevation: { type: Number, default: 0 },
  distance_from_water: { type: Number, default: 0 },
  created_at: { type: Date, default: Date.now },
});

export const Report = mongoose.model("Report", ReportSchema);
