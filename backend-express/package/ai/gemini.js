import "dotenv/config.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import axios from "axios";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export const callGeminiAI = async (imageUrl) => {
  const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

  const prompt = `Analisis gambar ini untuk penilaian risiko bencana.
		Kamu HARUS memberikan output dalam format JSON murni tanpa teks penjelasan di luar JSON.
		Gunakan struktur berikut:
		{
			"risk_level": "Low/Medium/High/Very High",
			"description": "deskripsi singkat kerusakan",
			"recommendations": ["rekomendasi 1", "rekomendasi 2"],
			"elevation": 5.0,
			"distance_from_water": 10.0,
			"image_analysis": "penjelasan mendalam apa yang dilihat",
			"type_of_disaster": "flood/landslide/earthquake/tsunami/other"
			"confidence": 0.85
		}

		Penting: Pastikan field elevation dan distance_from_water hanya berupa angka (float) tanpa satuan meter di dalamnya.
		Jika gambar tidak menunjukkan indikasi bencana, set type_of_disaster menjadi 'normal' dan risk_level menjadi 'Low'.`;

  const response = await axios.get(imageUrl, { responseType: "arraybuffer" });
  const base64Image = Buffer.from(response.data, "binary").toString("base64");

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: "image/jpeg",
    },
  };

  const result = await model.generateContent([prompt, imagePart]);
  const aiResponse = await result.response;
  let text = aiResponse.text();

  text = text.replace(/```json|```/g, "").trim();

  try {
    return JSON.parse(text);
  } catch (error) {
    console.error("Gagal parse JSON dari Gemini. Raw Text:", text);
    throw new Error("Format respons AI tidak valid");
  }
};
