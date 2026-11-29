# Vlog Studio AI Gateway

This repository is a static GitHub Pages app. The AI gateway must run separately (Cloudflare Worker) so provider API keys never appear in browser code.

## Deploy (recommended: connect GitHub, no code copy/paste)

1. In Cloudflare, open Workers & Pages and select the existing Worker named `vlogstudio-ai`.
2. Open **Settings > Builds > Connect** and connect the GitHub repository `fernth2001-lab/vlogstudio`.
3. Select branch `main`. Keep the root directory as `/`; leave Build command empty; use Deploy command `npx wrangler deploy`.
4. Save and deploy. Cloudflare reads `wrangler.toml` from the repository root. The Worker name in Cloudflare must match `name = "vlogstudio-ai"` in that file.
5. In the Worker, open **Settings > Variables and Secrets** and add secrets:
   - `OPENAI_API_KEY` (optional; enables OpenAI Responses, transcription and TTS)
   - `GEMINI_API_KEY` (optional; enables Gemini vision/text and audio transcription)
   Add the value as type **Secret**, never as a plain-text variable. Deploy after adding them.
6. `CORS_ORIGIN` is already declared in `wrangler.toml` as `https://fernth2001-lab.github.io`. The optional `AI_RATE_LIMITER` binding is configured in `wrangler.toml`; it is not required for the first connection test.
7. Open Vlog Studio > AI Studio. The Gateway URL field is prefilled with the existing Worker URL; press **Connect**.

If GitHub connection is not available, a parent/guardian or authorized adult can deploy `worker.js` through the Cloudflare editor. Do not put API keys in GitHub, `index.html`, or localStorage.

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
