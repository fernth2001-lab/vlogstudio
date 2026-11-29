# Vlog Studio AI Gateway

This repository is a static GitHub Pages app. The AI gateway must run separately (Cloudflare Worker) so provider API keys never appear in browser code.

## Deploy

1. Create a Cloudflare Worker named `vlogstudio-ai`.
2. Upload `worker.js` as the Worker entry point (or deploy this folder with Wrangler).
3. Add Worker Secrets in the Cloudflare dashboard:
   - `OPENAI_API_KEY` (optional but recommended; enables Responses, transcription and TTS)
   - `GEMINI_API_KEY` (optional; enables Gemini vision/text and audio transcription)
4. Set `CORS_ORIGIN` to `https://fernth2001-lab.github.io`.
5. Enable the `AI_RATE_LIMITER` binding from `wrangler.toml` (20 requests/minute per source IP; approximate limit). If configuring in the Cloudflare dashboard, add a Rate Limiting binding with that name.
6. Deploy and copy the Worker URL, e.g. `https://vlogstudio-ai.<account>.workers.dev`.
7. Open Vlog Studio > AI Studio and paste the Worker URL into Gateway URL, then press Connect.

## Routes

- `GET /api/health`: status and configured providers.
- `POST /api/ai`: text + up to 8 image frames; provider is `auto`, `openai`, or `gemini`.
- `POST /api/transcribe`: base64 audio; OpenAI transcription or Gemini audio understanding.
- `POST /api/tts`: MP3 speech generation through OpenAI.

## Notes

- The optional rate limit is approximate and keyed by source IP; people sharing a network may share a quota. It is not a strict global spending cap. Set provider billing alerts/limits too.
- Provider API keys are Worker Secrets only. Never put keys in `index.html`, GitHub Pages, or localStorage.
- Auto mode tries OpenAI first and falls back to Gemini when configured.
- Video analysis sends selected still frames, not the entire video file. Local scene-cut detection remains available in the browser.
- Transcription accepts audio files up to about 18 MB in this starter gateway. Browser upload and provider limits still apply.
- TTS currently uses OpenAI. The text/vision and transcription routes support provider selection/fallback.
