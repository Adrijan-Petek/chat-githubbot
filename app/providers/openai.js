const fetch = require('node-fetch');

async function call(input, opts){
  const apiKey = opts.apiKey || process.env.OPENAI_API_KEY;
  if(!apiKey) throw new Error('OpenAI API key required');
  const body = { model: opts.model || 'gpt-4o-mini', messages:[{role:'user', content: input}], max_tokens: opts.max_tokens || 512 };
  const res = await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json', Authorization:'Bearer '+apiKey}, body: JSON.stringify(body)});
  const data = await res.json();
  if(!res.ok) throw new Error(JSON.stringify(data));
  return data.choices?.[0]?.message?.content || JSON.stringify(data);
}

module.exports = { call };