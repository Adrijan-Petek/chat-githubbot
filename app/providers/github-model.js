const fetch = require('node-fetch');

async function fetchRepoReadme(owner, repo, token) {
  const url = `https://api.github.com/repos/${owner}/${repo}/readme`;
  const headers = { Accept: 'application/vnd.github.v3.raw' };
  if (token) headers.Authorization = `token ${token}`;
  const res = await fetch(url, { headers });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error('GitHub readme fetch failed: ' + res.status + ' ' + txt);
  }
  return await res.text();
}

async function fetchTopFiles(owner, repo, token, paths=['README.md','CONTRIBUTING.md','LICENSE']){
  const files = {};
  for(const p of paths){
    try{
      const url = `https://api.github.com/repos/${owner}/${repo}/contents/${p}`;
      const headers = { Accept: 'application/vnd.github.v3.raw' };
      if (token) headers.Authorization = `token ${token}`;
      const res = await fetch(url, { headers });
      if(res.ok){
        files[p] = await res.text();
      }
    }catch(e){ /* ignore */ }
  }
  return files;
}

async function call(input, opts) {
  // opts: { repo: "owner/repo", token, modelServer: "http://127.0.0.1:8080/generate" }
  const repo = opts.repo;
  if(!repo) throw new Error('repo required in opts, format owner/repo');
  const [owner, name] = repo.split('/');
  const token = opts.token;
  const modelServer = opts.modelServer || 'http://127.0.0.1:8080/generate';

  const readme = await fetchRepoReadme(owner, name, token).catch(e => 'README not available: '+e.message);
  const files = await fetchTopFiles(owner, name, token);

  const context = `Repo: ${repo}\n\nREADME:\n${readme}\n\nFILES:\n${Object.keys(files).map(k=>k+':\n'+files[k]).join('\n---\n')}`;

  const prompt = `You are GitHubBot, an assistant that explains repositories.

Context:\n${context}\n\nUser Question:\n${input}\n
Give a clear, numbered, and action-oriented answer. If commands are suggested, wrap them in triple backticks.`;

  const body = { prompt, max_new_tokens: opts.max_new_tokens || 512 };
  const res = await fetch(modelServer, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(body) });
  if(!res.ok){
    const txt = await res.text();
    throw new Error('model server error: '+res.status+' '+txt);
  }
  const data = await res.json();
  return data.text || JSON.stringify(data);
}

module.exports = { call };