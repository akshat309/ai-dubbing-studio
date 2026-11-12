# Lumen Dub — AI Video Dubbing & Lip-Sync Studio

Local-first web app for **Hindi → English** video dubbing: upload a talking-head clip, transcribe, translate with Gemini, edit the transcript, synthesize speech with Qwen3-TTS, replace the original audio on a timestamped timeline, optionally lip-sync with Wav2Lip, and download a validated MP4.

Requires a **GEMINI_API_KEY** for translation. TTS/ASR/lip-sync run locally. Tuned for **~6–8 GB VRAM** (0.6B Qwen3-TTS); use `qwen3-tts-1.7b` on ~8GB+ cards.

## Quick start (Windows PowerShell)

```powershell
cd ai-dubbing-studio

# 1) Backend venv + PyTorch CUDA + deps
.\scripts\setup_backend.ps1

# 2) Start API (terminal 1)
.\scripts\start_backend.ps1

# 3) Start UI (terminal 2)
.\scripts\start_frontend.ps1
```

Open http://localhost:3000 — API docs at http://127.0.0.1:8000/docs

### Prerequisites on this machine

| Tool | Status notes |
|------|----------------|
| NVIDIA driver + RTX A4000 | Required for fast GPU inference |
| Python 3.11 | Used for backend |
| Node.js 20 | Frontend |
| FFmpeg / FFprobe | Media extract / mux |
| Git | Optional (for cloning Wav2Lip repo) |

Generate a diagnostics dump:

```powershell
.\scripts\diagnostics.ps1
```

## Pipeline stages

`queued → validating → extracting_audio → transcribing → translating → waiting_for_review → generating_audio → aligning_audio → lip_syncing → rendering → validating_output → completed`

After translation, the UI lets you edit source/target text before TTS continues.

## Models (see `models/registry.json`)

| Role | Default | Licence summary | Notes |
|------|---------|-----------------|-------|
| ASR | faster-whisper-large-v3-turbo | MIT | Better Hindi than whisper-small |
| Translation | Gemini API | Google API ToS | Set `GEMINI_API_KEY` in `.env`; Opus-MT removed |
| TTS | Qwen3-TTS 0.6B Base | Apache-2.0 | Voice clone from source audio; no Hindi speech output |
| Lip-sync | Wav2Lip GAN | Research / check weights | 640p / chunked for 6–8 GB |

Checkpoints download on first use. Large weights are gitignored.

Copy `.env.example` → `.env` and set:

```env
ASR_MODEL=faster-whisper-large-v3-turbo
TRANSLATION_MODEL=gemini
GEMINI_API_KEY=your_key_here
TTS_MODEL=qwen3-tts-0.6b
```

Use `TTS_MODEL=qwen3-tts-1.7b` for higher quality (~8GB VRAM).

### Optional: Wav2Lip weights

```powershell
.\scripts\setup_wav2lip.ps1
```

If Studio selects **Wav2Lip GAN** but weights are missing or no face is detected, the job **fails** with an actionable error (audio-replace is never mislabeled as lip-sync). Choose **Audio replace only** when you want mux without mouth sync.

## API

- `GET /api/health`
- `GET /api/system/capabilities`
- `GET /api/models`
- `POST /api/jobs` (multipart upload)
- `GET /api/jobs/{id}`
- `GET /api/jobs/{id}/events` (SSE)
- `PUT /api/jobs/{id}/transcript`
- `POST /api/jobs/{id}/continue`
- `GET /api/jobs/{id}/result`
- `DELETE /api/jobs/{id}`

## Tests

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
$env:PYTHONPATH = (Get-Location).Path
pytest -q
```

Unit tests mock / avoid heavy GPU checkpoints. Real GPU integration is optional and marked separately when added.

## Memory policy (16 GB VRAM)

- Load ASR → unload → translate → unload → TTS → unload → lip-sync → unload
- FP16 on CUDA when enabled
- Job concurrency default = 1
- Informative OOM errors from PyTorch bubble up as job failures

## Security / privacy

- Uploads validated (extension, size, media probe)
- Safe FFmpeg argv (no shell interpolation)
- Path traversal guards on result access
- Optional `API_KEY` + `REQUIRE_AUTH=true` for remote deployments
- Voice cloning requires an explicit consent checkbox

## Project layout

```
ai-dubbing-studio/
  frontend/     Next.js + Tailwind
  backend/      FastAPI + workers + model adapters
  models/       registry.json + downloaded weights
  storage/      SQLite + per-job workspaces
  scripts/      setup / start / diagnostics
  docs/         environment & model notes
```

## Known limitations

- First validated language pair is Hindi→English.
- Perfect voice identity / emotion is not promised.
- Lip-sync quality depends on face visibility and installed weights.
- System RAM is ~20 GB — keep other GPU apps closed during long jobs.
- MSI Node install may fail without admin; portable Node under `.tools/` works.

## Licence of this application code

Application code in this repository is provided for the major project; third-party model weights keep their own licences — review `models/registry.json` before commercial use.
