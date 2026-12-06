FROM scratch AS audiveris
ADD --checksum=sha256:ae714594f40e54b1a4951fc3f914f08ae38fe5d07b7f2283b1a904fdb6e0a318 \
    https://github.com/Audiveris/audiveris/releases/download/5.11.0/Audiveris-5.11.0-ubuntu22.04-x86_64.deb /audiveris.deb

FROM node:22-bookworm-slim AS frontend
WORKDIR /build
COPY frontend/package.json frontend/package-lock.json frontend/.npmrc ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM python:3.10-slim-bookworm
ENV PYTHONUNBUFFERED=1 PYTHONDONTWRITEBYTECODE=1 PYTHONUTF8=1
WORKDIR /srv/piano
RUN apt-get update && apt-get install -y --no-install-recommends ffmpeg libgl1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*
COPY backend/requirements.txt ./backend/requirements.txt
RUN pip install --no-cache-dir -r backend/requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
# Audiveris registers a desktop entry even in a headless image.
RUN --mount=from=audiveris,source=/audiveris.deb,target=/tmp/audiveris.deb \
    mkdir -p /usr/share/applications /usr/share/desktop-directories /etc/xdg/menus/applications-merged \
    && apt-get update && apt-get install -y --no-install-recommends /tmp/audiveris.deb \
    && rm -rf /var/lib/apt/lists/*
# A fixed scale prevents Audiveris from looking for a GTK display in batch mode.
ENV PIANO_AUDIVERIS=/opt/audiveris/bin/Audiveris GDK_SCALE=1
COPY backend/ ./backend/
COPY --from=frontend /build/dist/client ./frontend/dist/client
RUN groupadd --system piano && useradd --system --gid piano --create-home piano \
    && mkdir -p outputs/api && chown -R piano:piano outputs
USER piano
EXPOSE 8000
CMD ["python", "backend/api_server.py"]
