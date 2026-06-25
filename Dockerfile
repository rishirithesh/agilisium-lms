# Development stage
FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package.json package-lock.json ./

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Build Prisma client (required for runtime)
RUN npm run prisma:generate

# Expose port
EXPOSE 3000

# Start development server
CMD ["npm", "run", "dev"]
