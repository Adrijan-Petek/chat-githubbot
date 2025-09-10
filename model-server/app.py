from fastapi import FastAPI, Body
from pydantic import BaseModel
import os, subprocess, json, textwrap

app = FastAPI(title="Local GitHubBot Model Server")

class GenRequest(BaseModel):
    prompt: str
    max_new_tokens: int = 256

# Try to load a transformers model if available. If not, return a simple heuristic response.
MODEL_ID = os.environ.get("MODEL_ID", "")

try:
    from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
    import torch
    if MODEL_ID:
        tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
        model = AutoModelForCausalLM.from_pretrained(MODEL_ID, torch_dtype=torch.float16, device_map="auto")
        gen = pipeline("text-generation", model=model, tokenizer=tokenizer, device=0 if torch.cuda.is_available() else -1)
    else:
        gen = None
except Exception as e:
    gen = None

@app.post("/generate")
async def generate(req: GenRequest):
    prompt = req.prompt
    max_new = req.max_new_tokens
    # If a transformers pipeline is available, use it.
    if gen is not None:
        out = gen(prompt, max_new_tokens=max_new, do_sample=True, top_p=0.95, temperature=0.2)
        text = out[0]["generated_text"]
        return {"text": text}
    # Fallback: very simple heuristic that extracts headings and lists from the prompt (useful for READMEs)
    lines = prompt.splitlines()
    # try to summarize README-like content by taking headings and first paragraphs
    bullets = []
    heading = None
    for ln in lines:
        ln = ln.strip()
        if ln.startswith('#'):
            heading = ln.lstrip('#').strip()
        elif heading and ln:
            bullets.append(f"- {heading}: {ln[:200]}")
            heading = None
        if len(bullets) >= 8:
            break
    if not bullets:
        # fallback fuzzy echo
        snippet = '\n'.join(lines[:20])
        return {"text": "I couldn't run a local model. Here's a context snippet:\n\n" + snippet}
    return {"text": "Summary:\n" + "\n".join(bullets)}
