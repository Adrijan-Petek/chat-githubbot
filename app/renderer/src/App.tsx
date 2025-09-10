import React, { useState } from 'react';

export default function App(){
  const [provider, setProvider] = useState('github-model');
  const [repo, setRepo] = useState('octocat/Hello-World');
  const [input, setInput] = useState('Summarize this repo in 3 bullets.');
  const [messages, setMessages] = useState([]);

  async function send(){
    const prompt = input;
    setMessages(m=>[...m, {role:'user', text:prompt}]);
    const opts = { repo, modelServer: 'http://127.0.0.1:8080/generate' };
    const res = await (window as any).electronAPI.callProvider({ provider, input: prompt, opts });
    if(res.ok){
      setMessages(m=>[...m, {role:'assistant', text:res.result}]);
    } else {
      setMessages(m=>[...m, {role:'assistant', text:'Error: '+res.error}]);
    }
  }

  return (<div style={{padding:20,fontFamily:'Inter, Arial'}}><h1>LocalChat — GitHubBot</h1><div style={{marginBottom:8}}><label>Repo: <input value={repo} onChange={e=>setRepo(e.target.value)} style={{width:300}}/></label></div><div style={{marginBottom:8}}>Prompt:<br/><textarea value={input} onChange={e=>setInput(e.target.value)} rows={4} style={{width:600}}/></div><div><button onClick={send}>Send</button></div><div style={{marginTop:20}}>{messages.map((m,i)=> (<div key={i} style={{border:m.role==='user'?'1px solid #cbd5e1':'1px solid #e2e8f0', padding:8, marginBottom:8}}><strong>{m.role}</strong><pre style={{whiteSpace:'pre-wrap'}}>{m.text}</pre></div>))}</div></div>); }