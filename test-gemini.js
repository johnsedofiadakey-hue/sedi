const https = require('https');
const data = JSON.stringify({
  system_instruction: { parts: [{ text: "You are a helpful coach." }] },
  contents: [{ role: "user", parts: [{ text: "Hello" }] }]
});
const req = https.request('https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=AIzaSyAE3wFtSmbzaOBznTsne-DJ4ZoFlzOXNWU', {
  method: 'POST',
  headers: {'Content-Type':'application/json'}
}, (res) => {
  let body = '';
  res.on('data', d => body+=d);
  res.on('end', () => console.log(body));
});
req.write(data);
req.end();
