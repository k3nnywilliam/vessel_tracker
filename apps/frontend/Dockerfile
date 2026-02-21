# ----------------------------
# Stage 1 — Build
# ----------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files first (better layer caching)
COPY package.json package-lock.json* ./

RUN npm ci

# Copy source
COPY . .

# Build production bundle
RUN npm run build


# ----------------------------
# Stage 2 — NGINX Runtime
# ----------------------------
FROM nginx:alpine

# Remove default config
RUN rm /etc/nginx/conf.d/default.conf

# Copy custom nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy built app
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]