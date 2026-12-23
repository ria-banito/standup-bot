const http = require('node:http');
const { LLM_API_KEY: API_KEY, LLM_BASE_URL: BASE_URL, LLM_MODEL: MODEL } = process.env;
const PORT = 8070;
const PROMPT = 'Merge these standup updates into one message: done, next, blocked. Keep names.';
async function ask(system, text) {
  const r = await fetch(`${BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: { authorization: `Bearer ${API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, messages: [{ role: 'system', content: system }, { role: 'user', content: text }] }),
  });
  if (!r.ok) throw new Error(`model request failed: ${r.status}`);
  return (await r.json()).choices[0].message.content;
}

http.createServer((req, res) => {
  if (req.method === 'GET') return res.end('ok\n');
  let body = '';
  req.on('data', (c) => { body += c; if (body.length > 200000) req.destroy(); });
  req.on('end', async () => {
    try { res.end((await ask(PROMPT, body)) + '\n'); } catch (e) { res.statusCode = 502; res.end(e.message + '\n'); }
  });
}).listen(PORT, () => console.log('listening on ' + PORT));
