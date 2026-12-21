FROM node:26.15.0-bookworm-slim
WORKDIR /srv/astra
COPY package*.json worker.mjs ./
COPY apps/web/package.json ./apps/web/
RUN --mount=type=cache,target=/root/.npm npm ci --ignore-scripts --no-audit --no-fund && node worker.mjs
# Use the bundled native addon and fail the build if its cipher is unavailable.
RUN node -e "const DB = require('better-sqlite3-multiple-ciphers'); const db = new DB(':memory:'); if (db.pragma('cipher', {simple:true}) !== 'chacha20') process.exit(1); db.close()"
COPY apps/web ./apps/web
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build && mkdir -p apps/web/.data /srv/atlas-keys && chown node:node apps/web/.data /srv/atlas-keys
ENV ATLAS_KEY_DIR=/srv/atlas-keys
WORKDIR /srv/astra/apps/web
USER node
CMD ["node","secure-server.mjs"]
