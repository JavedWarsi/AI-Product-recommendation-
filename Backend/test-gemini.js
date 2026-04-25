import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

async function test() {
  const models = [
    "gemini-flash-latest",
    "gemini-2.0-flash-lite",
    "gemini-1.5-flash",
    "gemini-2.5-flash-preview-04-17"
  ];

  for (const model of models) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const response = await axios.post(url, {
        contents: [{ parts: [{ text: "Say hello in 5 words" }] }]
      }, { headers: { "Content-Type": "application/json" } });
      console.log(`✅ ${model} WORKS:`, response.data.candidates[0].content.parts[0].text);
      return; // stop on first success
    } catch (error) {
      console.log(`❌ ${model}: ${error.response?.data?.error?.message?.substring(0, 80) || error.message}`);
    }
  }
}
test();
