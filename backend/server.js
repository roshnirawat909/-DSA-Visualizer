const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors()); // Allow frontend to communicate with backend
app.use(express.json()); // Parse JSON bodies

// Database Connection
const db = process.env.MONGODB_URI;

mongoose
  .connect(db, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('✅ MongoDB Connected successfully!'))
  .catch(err => {
    console.error('❌ MongoDB Connection Error:', err.message);
    console.log('💡 Fix: Update backend/.env with valid MONGODB_URI (mongodb:// or mongodb+srv://)');
    console.log('💡 Local: Install MongoDB & use mongodb://localhost:27017/algoanim');
    console.log('💡 Atlas: mongodb+srv://user:pass@cluster...?');
    process.exit(1);
  });

// Mount routes
app.use('/api/auth', require('./auth'));

// Health Check
app.get('/', (req, res) => res.send('API Running'));

// AI Video Generation Route
const axios = require('axios');

app.post('/generate', async (req, res) => {
  try {
    const { algorithmText } = req.body;
    if (!algorithmText) {
      return res.status(400).json({ error: 'algorithmText required' });
    }

    const invokeUrl = "https://integrate.api.nvidia.com/v1/chat/completions";
    const stream = false;

    const headers = {
      "Authorization": `Bearer ${process.env.NVIDIA_API_KEY}`,
      "Accept": stream ? "text/event-stream" : "application/json"
    };

    const payload = {
      "model": "meta/llama-4-maverick-17b-128e-instruct",
      "messages": [{
        "role": "user",
        "content": `Generate JSON animation data for visualizing the algorithm: "${algorithmText}".

Each step is an object with:
- "overlay": string description
- "objects": array of {id: "str", type: "box"|"sphere"|"arrow", x: number, y: number, z: number, color: "#hex", label: "str", size?: number}

Keep 5-15 steps. Use positions x:-3 to 3, colors like #ff5555/#55ff55. Example:
[
  {"overlay": "Initial array", "objects": [{"id": "a0", "type": "box", "x": -2, "y": 0, "z": 0, "color": "#ff5555", "label": "5"}] }
]

Output ONLY valid JSON array, no other text:`
      }],
      "max_tokens": 2048,
      "temperature": 0.3,
      "top_p": 0.9,
      "stream": stream
    };

    const response = await axios.post(invokeUrl, payload, {
      headers: headers,
      responseType: stream ? 'stream' : 'json'
    });

    if (stream) {
      let fullResponse = '';
      response.data.on('data', (chunk) => {
        fullResponse += chunk.toString();
      });
      response.data.on('end', () => {
        try {
          const content = fullResponse.match(/\[[\s\S]*\]/)?.[0];
          const animationData = JSON.parse(content);
          res.json({ animationData, explanation: 'AI Generated Animation' });
        } catch (e) {
          res.status(500).json({ error: 'Failed to parse AI response' });
        }
      });
    } else {
      const content = response.data.choices[0]?.message?.content;
      if (!content) {
        return res.status(500).json({ error: 'No response from AI' });
      }
      const match = content.match(/\[[\s\S]*\]/);
      if (!match) {
        return res.status(500).json({ error: 'Invalid JSON in AI response' });
      }
      const animationData = JSON.parse(match[0]);
      res.json({ animationData, explanation: `AI Generated for: ${algorithmText}` });
    }
  } catch (error) {
    console.error('NVIDIA API Error:', error.response?.data || error.message);
    res.status(500).json({ error: 'AI generation failed. Check NVIDIA_API_KEY?' });
  }
});

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`Server started on port ${PORT}`);
});