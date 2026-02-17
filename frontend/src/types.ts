// src/types.ts
export interface AIAnalysis {
  risk_level: "Low" | "Medium" | "High" | "Very High";
  description: string;
  recommendations: string[];
  elevation: number;
  distance_from_water: number;
  image_analysis: string;
  type_of_disaster: string;
  confidence_score: number;
  disaster_type: string;
}

export interface Report extends AIAnalysis {
  id: number;
  reporter_name: string;
  latitude: number;
  longitude: number;
  image_url: string;
  created_at: string;
}
