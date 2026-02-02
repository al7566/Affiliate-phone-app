#!/bin/bash

# ============================================
# MASTER BUILD SCRIPT
# ============================================
# Builds ALL deployment packages at once
#
# This script creates:
# - Production packages (web hosting)
# - Mobile packages (PWA, Android, iOS)
# - Docker images
# - Complete documentation
#
# Usage: ./build-all.sh
# ============================================

set -e

echo "🚀 MASTER BUILD - Creating All Deployment Packages"
echo "=================================================="
echo ""

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check if scripts exist
if [ ! -f "build-production.sh" ] || [ ! -f "build-mobile.sh" ]; then
    echo -e "${RED}❌ Build scripts not found!${NC}"
    echo "Make sure you're in the project root directory."
    exit 1
fi

# Track start time
START_TIME=$(date +%s)

echo -e "${BLUE}╔════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║  Building All Deployment Packages...      ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════════╝${NC}"
echo ""

# ============================================
# Step 1: Production Web Packages
# ============================================
echo -e "${YELLOW}[1/3]${NC} ${BLUE}Building production web packages...${NC}"
echo ""
./build-production.sh

echo ""
echo -e "${GREEN}✅ Production packages complete!${NC}"
echo ""
sleep 1

# ============================================
# Step 2: Mobile Packages
# ============================================
echo -e "${YELLOW}[2/3]${NC} ${BLUE}Building mobile packages...${NC}"
echo ""
./build-mobile.sh

echo ""
echo -e "${GREEN}✅ Mobile packages complete!${NC}"
echo ""
sleep 1

# ============================================
# Step 3: Create Master Documentation
# ============================================
echo -e "${YELLOW}[3/3]${NC} ${BLUE}Creating master documentation...${NC}"
echo ""

# Create all-packages directory structure
mkdir -p all-packages
mkdir -p all-packages/production-web
mkdir -p all-packages/mobile
mkdir -p all-packages/docker

# Copy production packages
cp -r production-packages/* all-packages/production-web/ 2>/dev/null || true

# Copy mobile packages
cp -r mobile-packages/* all-packages/mobile/ 2>/dev/null || true

# Copy Docker files
cp Dockerfile all-packages/docker/
cp docker-compose.yml all-packages/docker/

# Create Docker build instructions
cat > all-packages/docker/BUILD_DOCKER.md << 'EOF'
# Docker Deployment

## Quick Start

### Option 1: Docker Compose (Includes Database)

```bash
# Edit docker-compose.yml with your environment variables
docker-compose up -d
```

Application runs on http://localhost:3000

### Option 2: Docker Build

```bash
# Build image
docker build -t privately-app .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL=your-postgresql-url \
  -e SESSION_SECRET=your-random-secret \
  privately-app
```

## Environment Variables

Set these in docker-compose.yml or pass with -e flag:

- `DATABASE_URL` - PostgreSQL connection string (required)
- `SESSION_SECRET` - Random secret key (required)
- `CLICKBANK_API_KEY` - Your ClickBank API key (optional)
- `AYRSHARE_API_KEY` - Social media automation (optional)
- `OPENAI_API_KEY` - AI content generation (optional)

## Deploy to Cloud

### Docker Hub
```bash
docker tag privately-app yourusername/privately-app
docker push yourusername/privately-app
```

### AWS ECS, Google Cloud Run, Azure Container Instances
- Upload your image to their container registries
- Configure environment variables in their dashboards
- Deploy

See main DEPLOYMENT_OPTIONS.md for detailed cloud deployment guides.
EOF

# Create master README
cat > all-packages/README.md << 'EOF'
# Complete Deployment Package

This package contains everything you need to deploy the Privately app to any platform.

## 📦 What's Included

```
all-packages/
├── production-web/          # Web hosting packages
│   ├── main-app/           # Full-featured app (uncompressed)
│   ├── main-app.tar.gz     # Linux/Mac compressed
│   ├── main-app.zip        # Windows compressed
│   ├── resale-app/         # Sellable version (uncompressed)
│   ├── resale-app.tar.gz   # Linux/Mac compressed
│   ├── resale-app.zip      # Windows compressed
│   └── DEPLOYMENT_INSTRUCTIONS.md
│
├── mobile/                  # Mobile deployment
│   ├── pwa/                # Progressive Web App
│   ├── android/            # Android configuration
│   ├── IOS_DEPLOYMENT.md   # iPhone guide
│   ├── BUILD_ANDROID.md    # Android build guide
│   └── QUICK_DEPLOY_TO_PHONE.md
│
├── docker/                  # Docker deployment
│   ├── Dockerfile
│   ├── docker-compose.yml
│   └── BUILD_DOCKER.md
│
├── README.md (this file)
└── DEPLOYMENT_GUIDE.md     # Master deployment guide
```

## 🚀 Quick Start Guides

### Deploy to Your Phone (Easiest)

1. Read: `mobile/QUICK_DEPLOY_TO_PHONE.md`
2. Deploy app to Vercel: `vercel --prod`
3. Add to phone home screen

### Deploy to Web Hosting

1. Read: `production-web/DEPLOYMENT_INSTRUCTIONS.md`
2. Upload package to your server
3. Extract and run

### Deploy with Docker

1. Read: `docker/BUILD_DOCKER.md`
2. Run: `docker-compose up -d`

## 📋 Deployment Options

| Method | Package | Difficulty | Documentation |
|--------|---------|-----------|---------------|
| **Phone/Tablet (PWA)** | mobile/ | ⭐ Easy | QUICK_DEPLOY_TO_PHONE.md |
| **Vercel (Cloud)** | production-web/ | ⭐ Easy | DEPLOYMENT_INSTRUCTIONS.md |
| **Netlify (Cloud)** | production-web/ | ⭐ Easy | DEPLOYMENT_INSTRUCTIONS.md |
| **Docker** | docker/ | ⭐⭐ Medium | BUILD_DOCKER.md |
| **VPS/Custom Server** | production-web/ | ⭐⭐⭐ Hard | DEPLOYMENT_INSTRUCTIONS.md |
| **Android APK** | mobile/ | ⭐⭐ Medium | BUILD_ANDROID.md |
| **iOS App Store** | mobile/ | ⭐⭐⭐ Hard | IOS_DEPLOYMENT.md |

## 🔑 Environment Setup

All deployment methods need these environment variables:

**Required:**
- `DATABASE_URL` - PostgreSQL connection
- `SESSION_SECRET` - Random secret key

**Optional** (for full features):
- `CLICKBANK_API_KEY`
- `CLICKBANK_CLERK_KEY`
- `CLICKBANK_ACCOUNT_ID`
- `AYRSHARE_API_KEY`
- `OPENAI_API_KEY`

### How to Add Environment Variables

**Cloud Platforms** (Vercel, Netlify, Railway):
- Add in platform dashboard under "Environment Variables"

**VPS/Server**:
- Copy `.env.example` to `.env`
- Edit with your values

**Docker**:
- Edit `docker-compose.yml`
- Or pass with `-e` flag

**After Deployment**:
- Navigate to `/keys` page
- Enter keys securely through web interface

## 💡 Recommended Path

**For personal use on phone:**
1. Deploy to Vercel (1 command: `vercel --prod`)
2. Add API keys in Vercel dashboard
3. Add app to phone home screen (Safari/Chrome)

**For selling on ClickBank:**
1. Deploy resale-app to web hosting
2. Create ClickBank vendor account
3. List product ($47-$197 suggested)

**For full control:**
1. Use Docker deployment
2. Run on your own VPS

## 📞 Support

Each package includes detailed step-by-step instructions:

- **Production Web**: See `production-web/DEPLOYMENT_INSTRUCTIONS.md`
- **Mobile**: See `mobile/QUICK_DEPLOY_TO_PHONE.md`
- **Docker**: See `docker/BUILD_DOCKER.md`

All configurations are pre-configured - just choose your method and deploy!

## ✅ What's Already Configured

- ✅ Build scripts
- ✅ Production optimization
- ✅ Environment templates
- ✅ Platform configurations (Vercel, Netlify, Docker)
- ✅ Mobile manifests (PWA)
- ✅ Security settings
- ✅ Database migrations

**Everything is ready to deploy!**
EOF

# Create comprehensive deployment guide
cat > all-packages/DEPLOYMENT_GUIDE.md << 'EOF'
# Master Deployment Guide

## Overview

This guide covers all deployment options for the Privately app. Choose the method that best fits your needs.

---

## 🎯 Choose Your Deployment Method

### I want to use it on my phone
→ **Go to**: `mobile/QUICK_DEPLOY_TO_PHONE.md`
→ **Time**: 5 minutes
→ **Cost**: Free

### I want quick cloud hosting
→ **Method**: Vercel or Netlify
→ **Go to**: `production-web/DEPLOYMENT_INSTRUCTIONS.md`
→ **Time**: 2 minutes
→ **Cost**: Free tier available

### I want to sell it as a product
→ **Go to**: `production-web/resale-app/`
→ **Platform**: ClickBank
→ **Time**: 1 hour (including ClickBank setup)
→ **Revenue**: $47-$197 per sale

### I want full control (my own server)
→ **Method**: Docker or VPS
→ **Go to**: `docker/BUILD_DOCKER.md` or `production-web/DEPLOYMENT_INSTRUCTIONS.md`
→ **Time**: 30 minutes
→ **Cost**: $5-20/month

---

## 📱 Mobile Deployment (Phone/Tablet)

### Progressive Web App (Recommended)

**Fastest method - works on all phones:**

1. **Deploy to any hosting**:
   ```bash
   npm install -g vercel
   vercel --prod
   ```

2. **On your phone**:
   - iPhone: Safari → Share → Add to Home Screen
   - Android: Chrome → Menu → Install app

**Done!** App works like a native app.

**Full guide**: `mobile/QUICK_DEPLOY_TO_PHONE.md`

### Android APK

**For Google Play or direct install:**

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest https://your-deployed-url.com/manifest.json
bubblewrap build
```

Transfer APK to phone and install.

**Full guide**: `mobile/BUILD_ANDROID.md`

### iOS App

**For App Store or TestFlight:**

Requires Mac + Xcode + Apple Developer account ($99/year)

**Full guide**: `mobile/IOS_DEPLOYMENT.md`

---

## ☁️ Cloud Hosting

### Vercel (Recommended)

**Fastest deployment:**

```bash
npm install -g vercel
cd production-web/main-app
vercel --prod
```

Add environment variables in Vercel dashboard.

### Netlify

```bash
npm install -g netlify-cli
cd production-web/main-app
netlify deploy --prod
```

### Railway

```bash
npm install -g @railway/cli
railway login
cd production-web/main-app
railway up
```

**Full guide**: `production-web/DEPLOYMENT_INSTRUCTIONS.md`

---

## 🐳 Docker Deployment

### With Docker Compose (includes database)

```bash
cd docker
# Edit docker-compose.yml with your environment variables
docker-compose up -d
```

### Docker Only

```bash
docker build -t privately-app .
docker run -p 3000:3000 \
  -e DATABASE_URL=your-db-url \
  -e SESSION_SECRET=your-secret \
  privately-app
```

**Full guide**: `docker/BUILD_DOCKER.md`

---

## 🖥️ VPS Deployment (Custom Server)

### Ubuntu/Debian Server

1. **Upload package**:
   ```bash
   scp -r production-web/main-app/ user@server:/var/www/
   ```

2. **On server**:
   ```bash
   ssh user@server
   cd /var/www/main-app
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Set up environment
   cp .env.example .env
   nano .env  # Add your API keys
   
   # Install PM2
   sudo npm install -g pm2
   
   # Start app
   pm2 start dist/index.cjs --name privately
   pm2 save
   pm2 startup
   ```

**Full guide**: `production-web/DEPLOYMENT_INSTRUCTIONS.md`

---

## 🔑 Environment Variables

### Required for All Deployments

```env
DATABASE_URL=postgresql://user:password@host:5432/database
SESSION_SECRET=random-32-character-secret
```

### Optional (for full features)

```env
CLICKBANK_API_KEY=your-api-key
CLICKBANK_CLERK_KEY=your-clerk-key
CLICKBANK_ACCOUNT_ID=your-vendor-nickname
AYRSHARE_API_KEY=your-ayrshare-key
OPENAI_API_KEY=sk-your-openai-key
```

### How to Add

**Cloud platforms**: Add in dashboard (Environment Variables section)

**VPS/Docker**: Create `.env` file or edit `docker-compose.yml`

**After deployment**: Use `/keys` page for secure input

---

## 💰 Selling the App

### ClickBank Setup

1. **Deploy resale-app**:
   ```bash
   cd production-web/resale-app
   # Deploy to your hosting of choice
   ```

2. **Create ClickBank vendor account**:
   - Go to https://accounts.clickbank.com/signup/
   - Choose "I want to SELL products"

3. **Add product**:
   - Product type: Digital Software
   - Price: $47-$197 (your choice)
   - Commission: 50-75% (attracts affiliates)

4. **Link your deployment**:
   - Thank you page: Your deployed URL
   - Download page: Your deployed URL + `/download`

5. **Submit for approval**

**Expected revenue**: 10 sales/day × $97 = $970/day

---

## 📊 Deployment Comparison

| Method | Setup Time | Monthly Cost | Best For |
|--------|-----------|--------------|----------|
| **Phone (PWA)** | 5 min | Free | Personal use |
| **Vercel** | 2 min | Free-$20 | Quick hosting |
| **Netlify** | 2 min | Free-$19 | Static-first |
| **Railway** | 5 min | Free-$10 | Full-stack |
| **Docker** | 30 min | Varies | Containerized |
| **VPS** | 30 min | $5-20 | Full control |
| **ClickBank** | 1 hour | % of sales | Selling |

---

## ✅ Quick Start Checklist

- [ ] Choose deployment method
- [ ] Read specific guide for that method
- [ ] Deploy application
- [ ] Add environment variables
- [ ] Test deployed URL
- [ ] Add to phone (if using mobile)
- [ ] Set up ClickBank (if selling)

---

## 🆘 Troubleshooting

**"Build failed"**
- Run `npm install` first
- Check Node.js version (needs 18+)

**"Database connection failed"**
- Verify DATABASE_URL is correct
- Check database is running
- Use PostgreSQL 12+

**"App not loading on phone"**
- Try clearing browser cache
- Use HTTPS URL (not HTTP)
- Check PWA manifest is served

**"Can't add environment variables"**
- Cloud: Use platform dashboard
- VPS: Create .env file
- Or use `/keys` page after deployment

---

## 📞 Additional Resources

- **Production Web**: `production-web/DEPLOYMENT_INSTRUCTIONS.md`
- **Mobile**: `mobile/QUICK_DEPLOY_TO_PHONE.md`
- **Docker**: `docker/BUILD_DOCKER.md`
- **Android**: `mobile/BUILD_ANDROID.md`
- **iOS**: `mobile/IOS_DEPLOYMENT.md`

**Everything is pre-configured and ready to deploy!**
EOF

echo -e "${GREEN}✅ Master documentation created!${NC}"
echo ""

# Calculate total time
END_TIME=$(date +%s)
DURATION=$((END_TIME - START_TIME))
MINUTES=$((DURATION / 60))
SECONDS=$((DURATION % 60))

# ============================================
# Final Summary
# ============================================
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                            ║${NC}"
echo -e "${GREEN}║          ✅ ALL PACKAGES BUILD COMPLETE! ✅               ║${NC}"
echo -e "${GREEN}║                                                            ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}⏱️  Total build time: ${YELLOW}${MINUTES}m ${SECONDS}s${NC}"
echo ""
echo -e "${BLUE}📦 Packages created:${NC}"
echo ""
echo "  📁 all-packages/"
echo "     ├── production-web/"
echo "     │   ├── main-app/ (ready to upload)"
echo "     │   ├── main-app.tar.gz"
echo "     │   ├── main-app.zip"
echo "     │   ├── resale-app/ (for ClickBank)"
echo "     │   ├── resale-app.tar.gz"
echo "     │   └── resale-app.zip"
echo "     ├── mobile/"
echo "     │   ├── pwa/ (Progressive Web App)"
echo "     │   ├── android/ (APK configuration)"
echo "     │   └── iOS guides"
echo "     ├── docker/"
echo "     │   ├── Dockerfile"
echo "     │   ├── docker-compose.yml"
echo "     │   └── BUILD_DOCKER.md"
echo "     ├── README.md"
echo "     └── DEPLOYMENT_GUIDE.md"
echo ""
echo -e "${YELLOW}📋 Quick Start Guides:${NC}"
echo "  • For phone: all-packages/mobile/QUICK_DEPLOY_TO_PHONE.md"
echo "  • For cloud: all-packages/DEPLOYMENT_GUIDE.md"
echo "  • For Docker: all-packages/docker/BUILD_DOCKER.md"
echo "  • Master guide: all-packages/README.md"
echo ""
echo -e "${GREEN}🎉 Everything is ready to deploy!${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "  1. cd all-packages"
echo "  2. Read README.md"
echo "  3. Choose your deployment method"
echo "  4. Follow the guide for that method"
echo ""
echo -e "${YELLOW}💡 Tip: For fastest deployment to your phone:${NC}"
echo "  1. Deploy to Vercel: vercel --prod"
echo "  2. Add to phone home screen"
echo "  3. Done!"
echo ""
