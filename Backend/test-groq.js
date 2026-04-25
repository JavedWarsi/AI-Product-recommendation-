import 'dotenv/config';
import axios from 'axios';

async function testGroq() {
  try {
    const response = await axios.post(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: 'Hello!' }]
      },
      {
        headers: {
          'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('✅ API Key is working!');
    console.log('Response:', response.data.choices[0].message.content);
  } catch (error) {
    console.error('❌ API Key failed.');
    console.error(error.response ? error.response.data : error.message);
  }
}

testGroq();
