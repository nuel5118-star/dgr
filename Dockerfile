FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package.json ./

# Install ALL deps including devDeps (needed for vite build)
# NODE_ENV may be set to production by Railway, so force include devDeps
RUN npm install --include=dev

# Copy source
COPY . .

# Build React frontend
RUN npm run build

# Remove devDeps after build to keep image lean
RUN npm prune --production

# Expose port
EXPOSE 3001

CMD ["node", "server/index.js"]
