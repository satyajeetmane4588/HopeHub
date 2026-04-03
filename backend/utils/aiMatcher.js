const axios = require('axios');

const calculateUrgencyScore = async ({ foodType, expiresAt, quantity, servings }) => {
  try {
    const hoursLeft = (new Date(expiresAt) - new Date()) / (1000 * 60 * 60);
    
    const response = await axios.post('https://api.anthropic.com/v1/messages', {
      model: 'claude-sonnet-4-20250514',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `You are a food waste AI. Score the urgency of this food donation from 0 to 100.
Food type: ${foodType}
Hours until expiry: ${hoursLeft.toFixed(1)}
Quantity: ${quantity}
Servings: ${servings}

Reply with ONLY a JSON: {"score": number, "reason": "one sentence"}`
      }]
    }, {
      headers: {
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      }
    });

    const text = response.data.content[0].text;
    const parsed = JSON.parse(text);
    return parsed.score;
  } catch {
    // Fallback formula
    const hoursLeft = (new Date(expiresAt) - new Date()) / (1000 * 60 * 60);
    if (hoursLeft < 2) return 95;
    if (hoursLeft < 6) return 75;
    if (hoursLeft < 12) return 50;
    return 25;
  }
};

module.exports = { calculateUrgencyScore };