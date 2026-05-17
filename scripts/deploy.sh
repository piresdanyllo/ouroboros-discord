#!/bin/bash

# Deploy script for production
# Usage: ./scripts/deploy.sh [production|staging]

set -e

ENVIRONMENT=${1:-production}
PROJECT_NAME="ouroboros-discord-bot"

echo "🚀 Deploying $PROJECT_NAME to $ENVIRONMENT..."

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${RED}❌ Error: .env file not found!${NC}"
    echo "Please create .env from .env.example"
    exit 1
fi

# Load environment
source .env

# Check required variables
if [ -z "$DISCORD_TOKEN" ]; then
    echo -e "${RED}❌ Error: DISCORD_TOKEN not set in .env${NC}"
    exit 1
fi

echo -e "${YELLOW}📦 Step 1: Installing dependencies...${NC}"
npm ci

echo -e "${YELLOW}🔍 Step 2: Running linter...${NC}"
npm run lint

echo -e "${YELLOW}🧪 Step 3: Running tests...${NC}"
npm test

echo -e "${YELLOW}🔨 Step 4: Building TypeScript...${NC}"
npm run build

echo -e "${YELLOW}🐳 Step 5: Building Docker image...${NC}"
docker build -t $PROJECT_NAME:latest -t $PROJECT_NAME:$(date +%Y%m%d_%H%M%S) .

echo -e "${YELLOW}✅ Step 6: Testing Docker image...${NC}"
docker-compose up -d
sleep 5
docker-compose logs bot || true

echo -e "${GREEN}✨ Deployment successful!${NC}"
echo -e "${GREEN}To run the bot:${NC}"
echo "  Production with Docker: docker-compose up -d"
echo "  Production with PM2: pm2 start ecosystem.config.js --env production"
echo "  Development: npm run dev"
