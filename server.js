const express = require('express');
const app = express();
app.use(express.json());

// Allow requests from any browser (CORS)
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  res.header('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// Health check
app.get('/', (req, res) => res.send('DD Slack Proxy running ✓'));

// Post to Slack
app.post('/slack', async (req, res) => {
  const { channel, text, token } = req.body;
  if (!channel || !text || !token) {
    return res.status(400).json({ error: 'Missing channel, text, or token' });
  }

  try {
    const response = await fetch('https://slack.com/api/chat.postMessage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ channel, text })
    });
    const data = await response.json();
    if (data.ok) {
      res.json({ ok: true });
    } else {
      res.status(400).json({ error: data.error });
    }
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy running on port ${PORT}`));
