# Render container for the homelab: Node 20 plus the system libraries Chrome Headless Shell needs.
# Remotion downloads its own Chrome Headless Shell and ships its own ffmpeg.
FROM node:20-bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends \
      ca-certificates curl git ffmpeg fonts-liberation \
      libnss3 libdbus-1-3 libatk1.0-0 libatk-bridge2.0-0 libgbm1 libasound2 libxrandr2 \
      libxkbcommon0 libxfixes3 libxcomposite1 libxdamage1 libpango-1.0-0 libcairo2 libcups2 \
      libdrm2 libxshmfence1 libx11-xcb1 \
      libegl1 libgl1-mesa-dri \
    && rm -rf /var/lib/apt/lists/*
# Piper: local neural TTS, the voice provider when Azure is unavailable (voice.config.json "provider": "piper").
# Voice models are downloaded into voices/ (gitignored) on first use.
RUN apt-get update && apt-get install -y --no-install-recommends python3 python3-venv \
    && rm -rf /var/lib/apt/lists/* \
    && python3 -m venv /opt/piper && /opt/piper/bin/pip install --no-cache-dir piper-tts==1.9.0
ENV PATH="/opt/piper/bin:$PATH"
WORKDIR /work
CMD ["bash"]
