# The image of the app and of the builder service: the pinned Node image plus poppler-utils, so the figure watcher
# reads PDF sources (pdftotext) on the server too (without it those figures are counted as "PDF okunamadı" and never
# e-mail), and git: the panel shows a page's history (app) and every panel edit is a commit (builder).
FROM node:24.17.0-bookworm-slim
RUN apt-get update \
  && apt-get install -y --no-install-recommends poppler-utils git \
  && rm -rf /var/lib/apt/lists/* \
  && pdftotext -v \
  && git --version
