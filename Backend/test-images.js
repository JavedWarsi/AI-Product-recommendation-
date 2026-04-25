import axios from "axios";

// Approach 1: DuckDuckGo Instant Answers
async function testDDG(query) {
  try {
    const url = `https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`;
    const res = await axios.get(url);
    console.log(`DDG "${query}":`, res.data.Image || "No image");
    return res.data.Image;
  } catch(e) {
    console.log(`DDG error:`, e.message);
  }
}

// Approach 2: Wikipedia/Wikidata images 
async function testWiki(query) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
    const res = await axios.get(url);
    console.log(`Wiki "${query}":`, res.data.thumbnail?.source || "No image");
    return res.data.thumbnail?.source;
  } catch(e) {
    console.log(`Wiki: No page for "${query}"`);
  }
}

// Approach 3: Use Gemini with Google Search grounding
async function testGeminiGrounded(query) {
  try {
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "AIzaSyD8QjWgC3Zpe1c046GnQHL0Nq9cGhsB_Xk";
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${GEMINI_API_KEY}`;
    const res = await axios.post(url, {
      contents: [{ parts: [{ text: `Find the official product image URL for "${query}". Return ONLY the direct image URL, nothing else.` }] }],
      tools: [{ google_search: {} }]
    });
    const text = res.data.candidates?.[0]?.content?.parts?.[0]?.text;
    const grounding = res.data.candidates?.[0]?.groundingMetadata;
    console.log(`Gemini grounded "${query}":`, text?.substring(0, 100));
    if (grounding?.searchEntryPoint) console.log("  Has grounding metadata");
    if (grounding?.groundingChunks) {
      for (const chunk of grounding.groundingChunks.slice(0, 2)) {
        console.log("  Source:", chunk.web?.uri?.substring(0, 80));
      }
    }
  } catch(e) {
    console.log(`Gemini grounded error:`, e.response?.data?.error?.message || e.message);
  }
}

console.log("=== Testing DuckDuckGo ===");
await testDDG("Jabra Elite 8 Active earbuds");
await testDDG("Sony WF-1000XM5");

console.log("\n=== Testing Wikipedia ===");
await testWiki("AirPods Pro");
await testWiki("Sony WF-1000XM5");

console.log("\n=== Testing Gemini with Google Search ===");
await testGeminiGrounded("Jabra Elite 8 Active");
