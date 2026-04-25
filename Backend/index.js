import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";
import google from "googlethis";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`;

const SYSTEM_PROMPT = `You are a product recommendation engine. When the user asks for products, recommend REAL products that actually exist in the market today.

IMPORTANT RULES:
- Only recommend real, currently available products from well-known brands.
- Provide accurate, realistic prices in USD.
- Return between 3 and 9 products depending on the query.
- Include a short 'buyLink' that is a real search URL on Google Shopping: https://www.google.com/search?tbm=shop&q=PRODUCT+NAME

You MUST return ONLY a valid JSON object in this exact format, with NO extra text before or after:
{
  "products": [
    {
      "id": 1,
      "name": "Product Name",
      "brand": "Brand Name",
      "category": "category",
      "price": 999,
      "rating": 4.5,
      "description": "A brief 1-2 sentence description of the product with key features.",
      "buyLink": "https://www.google.com/search?tbm=shop&q=Product+Name"
    }
  ]
}`;

app.get("/api/products", (req, res) => {
  res.json([]);
});

app.post("/api/recommend", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ error: "Message is required" });
    }

    const response = await axios.post(GEMINI_URL, {
      systemInstruction: {
        parts: [{ text: SYSTEM_PROMPT }]
      },
      contents: [
        {
          parts: [{ text: message }]
        }
      ],
      generationConfig: {
        responseMimeType: "application/json",
        temperature: 0.7
      }
    }, {
      headers: { "Content-Type": "application/json" }
    });

    const textContent = response.data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textContent) {
      console.error("No text in Gemini response:", JSON.stringify(response.data));
      return res.status(500).json({ error: "Empty AI response" });
    }

    let products = [];
    try {
      const parsed = JSON.parse(textContent);
      products = parsed.products || [];
    } catch (e) {
      console.error("Failed to parse Gemini JSON:", textContent);
      return res.status(500).json({ error: "Invalid AI response format" });
    }

    // Fetch real images for each product using googlethis
    const productsWithImages = await Promise.all(products.map(async (product) => {
      try {
        const images = await google.image(product.name + ' product', { safe: false });
        if (images && images.length > 0) {
          product.image = images[0].url;
        } else {
          product.image = null;
        }
      } catch (err) {
        console.error(`Failed to fetch image for ${product.name}:`, err.message);
        product.image = null;
      }
      return product;
    }));

    res.json({ products: productsWithImages });

  } catch (error) {
    console.error("🔥 GEMINI ERROR:", error.response?.data || error.message);
    res.status(500).json({ error: "Failed to get AI response" });
  }
});

app.listen(process.env.PORT || 5000, () =>
  console.log("✅ Server running on http://localhost:5000 (Gemini API with Real Images)")
);

export default app;