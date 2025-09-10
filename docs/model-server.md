# GitHubBot model server & provider

This folder includes a small FastAPI model server that will attempt to load a Hugging Face transformers model if `MODEL_ID` is set and dependencies are installed.

If you don't have a GPU or large models, the server will run a fallback summarizer that extracts headings and first paragraphs from README-like content.

Usage:

1. Install requirements: `pip install -r requirements.txt` (prefer a virtualenv)
2. Optionally set `MODEL_ID` to a local or HF model id and ensure you have the model files available.
3. Start server: `python app.py`

Then point the Electron app provider to `http://127.0.0.1:8080/generate`.
