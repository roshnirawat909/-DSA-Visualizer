# TODO.md - Ollama integration plan

## Goal
Use **Ollama** to generate `animationData` (array of JSON steps) for algorithm visualization.

## Plan
1. Inspect current backend `/generate` implementation.
   - File: `backend/server.js`
   - Confirm response shape: `{ animationData, explanation }`
2. Add Ollama config and helper in backend.
   - Endpoint defaults to `http://localhost:11434/api/chat` (or compatible)
   - Env vars (optional): `OLLAMA_URL`, `OLLAMA_MODEL`
3. Replace NVIDIA call with Ollama call.
   - Prompt Ollama to output **ONLY valid JSON** (no markdown).
   - Parse JSON into `animationData`.
4. Validate compatibility with Visualizer.
   - Steps must be `{ overlay, objects:[...] , transition? }`.
5. Run tests / quick smoke test.

## Progress
- [x] Confirm existing pipeline: frontend->`POST /generate` -> `animationData` -> `Visualizer` -> MediaRecorder video export.
- [ ] Implement Ollama call + prompt parsing in `backend/server.js`.
- [ ] Smoke test `/generate` returns valid JSON array.

