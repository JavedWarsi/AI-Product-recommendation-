import axios from "axios";
import dotenv from "dotenv";
dotenv.config();

async function test() {
  try {
    const response = await axios.post(
      "https://api.openai.com/v1/chat/completions",
      {
        model: "gpt-3.5-turbo",
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You are a product recommendation assistant. Based on the user's request, recommend real, existing products from the real world. Return a JSON object with a single property 'products' containing an array of recommended product objects. Each product object must have: 'id' (a unique number), 'name' (string), 'category' (string), 'price' (number), 'description' (string), and 'image' (a realistic image url, e.g., 'https://picsum.photos/seed/' + name.replace(/\\s+/g, '') + '/400/400'). Output valid JSON." },
          { role: "user", content: "I want a gaming laptop under $1500" }
        ]
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        }
      }
    );
    console.log(response.data.choices[0].message.content);
  } catch (error) {
    console.error(error.response?.data || error.message);
  }
}
test();
