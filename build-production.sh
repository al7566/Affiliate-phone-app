#!/bin/bash

# ============================================
# Production Build Script - Manual Deployment
# ============================================
# This script builds production-ready packages
# that can be manually uploaded to any hosting platform

set -e  # Exit on error

echo "🚀 Starting Production Build Process..."
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================
# Step 1: Clean Previous Builds
# ============================================
echo -e "${BLUE}📦 Step 1: Cleaning previous builds...${NC}"
rm -rf dist/
rm -rf build/
rm -rf production-packages/
mkdir -p production-packages

echo -e "${GREEN}✅ Clean complete${NC}"
echo ""

# ============================================
# Step 2: Install Dependencies
# ============================================
echo -e "${BLUE}📦 Step 2: Installing dependencies...${NC}"
npm install --production=false

echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# ============================================
# Step 3: Build Main Application
# ============================================
echo -e "${BLUE}🔨 Step 3: Building main application...${NC}"
npm run build

echo -e "${GREEN}✅ Main app built successfully${NC}"
echo ""

# ============================================
# Step 4: Create Production Package
# ============================================
echo -e "${BLUE}📦 Step 4: Creating production package...${NC}"

# Create package directory
mkdir -p production-packages/main-app
mkdir -p production-packages/main-app/dist
mkdir -p production-packages/main-app/node_modules

# Copy built files
cp -r dist/* production-packages/main-app/dist/
cp package.json production-packages/main-app/
cp package-lock.json production-packages/main-app/
cp .env.example production-packages/main-app/.env.example

# Copy essential documentation
cp README.md production-packages/main-app/
cp DEPLOYMENT.md production-packages/main-app/
cp WHERE_TO_PUT_KEYS.md production-packages/main-app/
cp KEYS_SETUP_GUIDE.md production-packages/main-app/

# Create production .gitignore
cat > production-packages/main-app/.gitignore << 'EOF'
node_modules
.env
.env.local
.env.*.local
.DS_Store
EOF

# Create startup script
cat > production-packages/main-app/start.sh << 'EOF'
#!/bin/bash
echo "Starting Privately - Affiliate & Security App..."
export NODE_ENV=production
node dist/index.cjs
EOF

chmod +x production-packages/main-app/start.sh

# Create Windows startup script
cat > production-packages/main-app/start.bat << 'EOF'
@echo off
echo Starting Privately - Affiliate & Security App...
set NODE_ENV=production
node dist/index.cjs
pause
EOF

echo -e "${GREEN}✅ Production package created${NC}"
echo ""

# ============================================
# Step 5: Build Resale App (Separate Package)
# ============================================
echo -e "${BLUE}🔨 Step 5: Building resale app...${NC}"

cd resale_app
npm install --production=false
npm run build
cd ..

mkdir -p production-packages/resale-app
mkdir -p production-packages/resale-app/dist

# Copy resale app files
cp -r resale_app/dist/* production-packages/resale-app/dist/
cp resale_app/package.json production-packages/resale-app/
cp resale_app/package-lock.json production-packages/resale-app/
cp resale_app/.env.example production-packages/resale-app/.env.example

# Copy resale app documentation
cp resale_app/README.md production-packages/resale-app/ 2>/dev/null || cp README.md production-packages/resale-app/
cp resale_app/DEPLOYMENT.md production-packages/resale-app/ 2>/dev/null || cp DEPLOYMENT.md production-packages/resale-app/
cp resale_app/WHERE_TO_PUT_KEYS.md production-packages/resale-app/ 2>/dev/null || cp WHERE_TO_PUT_KEYS.md production-packages/resale-app/

# Create resale app startup scripts
cat > production-packages/resale-app/start.sh << 'EOF'
#!/bin/bash
echo "Starting Privately Resale App..."
export NODE_ENV=production
node dist/index.cjs
EOF

chmod +x production-packages/resale-app/start.sh

cat > production-packages/resale-app/start.bat << 'EOF'
@echo off
echo Starting Privately Resale App...
set NODE_ENV=production
node dist/index.cjs
pause
EOF

echo -e "${GREEN}✅ Resale app built successfully${NC}"
echo ""

# ============================================
# Step 6: Install Production Dependencies
# ============================================
echo -e "${BLUE}📦 Step 6: Installing production dependencies...${NC}"

cd production-packages/main-app
npm install --production
cd ../..

cd production-packages/resale-app
npm install --production
cd ../..

echo -e "${GREEN}✅ Production dependencies installed${NC}"
echo ""

# ============================================
# Step 7: Create Deployment Instructions
# ============================================
echo -e "${BLUE}📝 Step 7: Creating deployment instructions...${NC}"

cat > production-packages/DEPLOYMENT_INSTRUCTIONS.md << 'EOF'
# Manual Deployment Instructions

## Packages Created

You now have two production-ready packages:

1. **main-app/** - Full-featured affiliate automation system
2. **resale-app/** - Standalone version to sell on ClickBank

## How to Deploy Manually

### Option 1: Upload to Any Cloud Server

1. **Compress the package**:
   ```bash
   # For main app
   cd production-packages
   tar -czf main-app.tar.gz main-app/
   
   # For resale app
   tar -czf resale-app.tar.gz resale-app/
   ```

2. **Upload to your server** (via FTP, SCP, or hosting panel)

3. **On the server**, extract and run:
   ```bash
   tar -xzf main-app.tar.gz
   cd main-app
   
   # Set up environment variables
   cp .env.example .env
   nano .env  # Edit with your API keys
   
   # Start the app
   ./start.sh
   ```

### Option 2: Deploy to Vercel

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Deploy:
   ```bash
   cd production-packages/main-app
   vercel --prod
   ```

3. Add environment variables in Vercel dashboard

### Option 3: Deploy to Render/Railway

1. Upload the entire folder to your platform
2. Set build command: `npm install`
3. Set start command: `node dist/index.cjs`
4. Add environment variables in platform settings

### Option 4: Deploy to Your Own VPS

1. **Upload files**:
   ```bash
   scp -r production-packages/main-app/ user@your-server:/var/www/
   ```

2. **SSH into server**:
   ```bash
   ssh user@your-server
   cd /var/www/main-app
   ```

3. **Set up environment**:
   ```bash
   cp .env.example .env
   nano .env  # Add your API keys
   ```

4. **Install Node.js** (if not installed):
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

5. **Start with PM2** (process manager):
   ```bash
   sudo npm install -g pm2
   pm2 start dist/index.cjs --name privately
   pm2 save
   pm2 startup
   ```

### Option 5: Run Locally (Testing)

**Linux/Mac**:
```bash
cd production-packages/main-app
./start.sh
```

**Windows**:
```bash
cd production-packages\main-app
start.bat
```

## Environment Variables Required

Add these to your `.env` file or hosting platform:

**Required**:
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Random secret key

**Optional** (for full features):
- `CLICKBANK_API_KEY`
- `CLICKBANK_CLERK_KEY`
- `CLICKBANK_ACCOUNT_ID`
- `AYRSHARE_API_KEY`
- `OPENAI_API_KEY`

See `WHERE_TO_PUT_KEYS.md` for detailed setup.

## After Deployment

1. Navigate to `https://your-domain.com/keys`
2. Enter your API keys securely
3. Keys are stored in server memory only
4. Start using the app!

## Selling the Resale App

The `resale-app` package is configured to sell on ClickBank:

1. Deploy `resale-app` to your server
2. Create ClickBank vendor account
3. Add product listing ($47-$197 suggested price)
4. Set commission (50-75% to attract affiliates)
5. Link your deployed URL in ClickBank settings

See `DEPLOYMENT.md` for complete ClickBank setup guide.
EOF

echo -e "${GREEN}✅ Deployment instructions created${NC}"
echo ""

# ============================================
# Step 8: Create Compressed Packages
# ============================================
echo -e "${BLUE}📦 Step 8: Creating compressed packages...${NC}"

cd production-packages

# Create tar.gz for Linux/Mac
tar -czf main-app.tar.gz main-app/
tar -czf resale-app.tar.gz resale-app/

# Create zip for Windows/General
zip -r main-app.zip main-app/ -q
zip -r resale-app.zip resale-app/ -q

cd ..

echo -e "${GREEN}✅ Compressed packages created${NC}"
echo ""

# ============================================
# Build Complete Summary
# ============================================
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                        ║${NC}"
echo -e "${GREEN}║          ✅ PRODUCTION BUILD COMPLETE! ✅             ║${NC}"
echo -e "${GREEN}║                                                        ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📦 Packages created in: ${YELLOW}production-packages/${NC}"
echo ""
echo "Available packages:"
echo "  📁 main-app/          - Uncompressed folder"
echo "  📦 main-app.tar.gz    - Linux/Mac compressed"
echo "  📦 main-app.zip       - Windows/General compressed"
echo ""
echo "  📁 resale-app/        - Uncompressed folder"
echo "  📦 resale-app.tar.gz  - Linux/Mac compressed"
echo "  📦 resale-app.zip     - Windows/General compressed"
echo ""
echo "  📄 DEPLOYMENT_INSTRUCTIONS.md - How to deploy"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Read: production-packages/DEPLOYMENT_INSTRUCTIONS.md"
echo "  2. Upload your chosen package to your hosting platform"
echo "  3. Set up environment variables (API keys)"
echo "  4. Start the application!"
echo ""
echo -e "${GREEN}🎉 Ready to deploy manually to any platform!${NC}"
echo ""
