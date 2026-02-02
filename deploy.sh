#!/bin/bash

# Privately Deployment Orchestrator (Shell Script Version)
# Simple automation for deploying and listing on marketplaces

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Progress tracking
STEP=0
TOTAL_STEPS=10

print_header() {
    echo -e "\n${CYAN}╔════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║  $1${NC}"
    echo -e "${CYAN}╚════════════════════════════════════════════════════════╝${NC}\n"
}

print_step() {
    STEP=$((STEP + 1))
    echo -e "${BLUE}[Step $STEP/$TOTAL_STEPS]${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

# Banner
clear
echo -e "${CYAN}"
cat << "EOF"
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║      PRIVATELY DEPLOYMENT ORCHESTRATOR                    ║
║                                                           ║
║   Automated deployment to multiple platforms              ║
║   and marketplace listing generation                      ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
EOF
echo -e "${NC}"

# Step 1: Environment check
print_header "Environment Check"
print_step "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    print_error "Node.js not found. Please install Node.js first."
    exit 1
fi
print_success "Node.js found: $(node --version)"

if ! command -v npm &> /dev/null; then
    print_error "npm not found. Please install npm first."
    exit 1
fi
print_success "npm found: $(npm --version)"

if [ ! -f "package.json" ]; then
    print_error "package.json not found. Are you in the right directory?"
    exit 1
fi
print_success "package.json found"

# Step 2: Install dependencies
print_header "Installing Dependencies"
print_step "Running npm install..."

if [ ! -d "node_modules" ]; then
    npm install
    print_success "Dependencies installed"
else
    print_success "Dependencies already installed"
fi

# Step 3: Generate session secret
print_header "Security Configuration"
print_step "Generating session secret..."

SESSION_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
print_success "Session secret generated"

# Step 4: Configuration collection
print_header "Configuration"

echo -e "${YELLOW}Please provide the following information:${NC}\n"

read -p "App name (default: Privately): " APP_NAME
APP_NAME=${APP_NAME:-Privately}

read -p "Do you have a Neon database URL? (y/n): " HAS_DB
if [ "$HAS_DB" = "y" ]; then
    read -p "Database URL: " DATABASE_URL
else
    print_warning "You need to create a database at https://neon.tech"
    read -p "Paste Database URL here: " DATABASE_URL
fi

read -p "ClickBank Vendor ID (or press Enter to skip): " CLICKBANK_VENDOR
read -p "Deploy to Vercel? (y/n): " DEPLOY_VERCEL

# Step 5: Create environment file
print_header "Creating Environment Configuration"
print_step "Generating .env.production..."

cat > .env.production << EOF
# Privately Environment Configuration
# Generated on $(date)

# Database
DATABASE_URL="$DATABASE_URL"

# Session
SESSION_SECRET="$SESSION_SECRET"

# ClickBank (Optional)
${CLICKBANK_VENDOR:+CLICKBANK_ACCOUNT_ID=$CLICKBANK_VENDOR}

# Production Mode
NODE_ENV=production
EOF

print_success "Environment configuration created"
print_warning "Remember to set these variables in your deployment platform!"

# Step 6: Update sales page if ClickBank vendor ID provided
if [ -n "$CLICKBANK_VENDOR" ]; then
    print_header "Updating Sales Page"
    print_step "Setting ClickBank vendor ID to: $CLICKBANK_VENDOR"
    
    if [ -f "resale_app/client/src/pages/SalesPage.tsx" ]; then
        sed -i.bak "s/getfixedsh\.pay\.clickbank\.net/$CLICKBANK_VENDOR.pay.clickbank.net/g" \
            resale_app/client/src/pages/SalesPage.tsx
        print_success "Sales page updated"
    else
        print_warning "Sales page not found, skipping..."
    fi
fi

# Step 7: Build the application
print_header "Building Application"
print_step "Running production build..."

npm run build
print_success "Build completed"

# Step 8: Deploy to Vercel (if selected)
if [ "$DEPLOY_VERCEL" = "y" ]; then
    print_header "Deploying to Vercel"
    print_step "Checking Vercel CLI..."
    
    if ! command -v vercel &> /dev/null; then
        print_warning "Vercel CLI not found. Installing..."
        npm install -g vercel
    fi
    
    print_step "Deploying to Vercel..."
    print_warning "You may need to login to Vercel..."
    
    VERCEL_URL=$(vercel --yes 2>&1 | grep -o 'https://[^ ]*' | head -1)
    
    if [ -n "$VERCEL_URL" ]; then
        print_success "Deployed to Vercel: $VERCEL_URL"
        echo "$VERCEL_URL" > VERCEL_URL.txt
    else
        print_error "Vercel deployment may have failed. Check output above."
    fi
fi

# Step 9: Generate deployment guides
print_header "Generating Deployment Guides"
print_step "Creating platform-specific guides..."

# Railway guide
cat > RAILWAY_QUICK_DEPLOY.txt << EOF
╔════════════════════════════════════════════════════════════╗
║           Quick Railway Deployment                         ║
╚════════════════════════════════════════════════════════════╝

1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Add environment variables:
   - DATABASE_URL: $DATABASE_URL
   - SESSION_SECRET: $SESSION_SECRET
   ${CLICKBANK_VENDOR:+- CLICKBANK_ACCOUNT_ID: $CLICKBANK_VENDOR}
5. Click "Deploy"

Your app will be live in 5-10 minutes!
EOF

# Render guide
cat > RENDER_QUICK_DEPLOY.txt << EOF
╔════════════════════════════════════════════════════════════╗
║            Quick Render Deployment                         ║
╚════════════════════════════════════════════════════════════╝

1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - Build Command: npm run build
   - Start Command: npm start
5. Add environment variables:
   - DATABASE_URL: $DATABASE_URL
   - SESSION_SECRET: $SESSION_SECRET
   ${CLICKBANK_VENDOR:+- CLICKBANK_ACCOUNT_ID: $CLICKBANK_VENDOR}
6. Click "Create Web Service"

Deployment takes 5-10 minutes.
EOF

print_success "Deployment guides created"

# Step 10: Generate marketplace guides
if [ -n "$CLICKBANK_VENDOR" ]; then
    cat > CLICKBANK_READY_TO_LIST.txt << EOF
╔════════════════════════════════════════════════════════════╗
║         ClickBank - Ready to List!                         ║
╚════════════════════════════════════════════════════════════╝

Your vendor ID: $CLICKBANK_VENDOR

QUICK STEPS:

1. Login: https://accounts.clickbank.com
2. Go to: My Products → Add New Product
3. Fill in:
   - Name: $APP_NAME - Privacy & Affiliate Dashboard
   - Price: \$47
   - Commission: 75%
   - Type: Digital Product

4. URLs (use your deployed URL):
   - Pitch Page: [YOUR_URL]/buy
   - Thank You: [YOUR_URL]/thank-you

5. Description: Copy from MARKETPLACE_LISTINGS.md

6. Submit for approval (3-5 days)

Your buy link will be:
https://$CLICKBANK_VENDOR.pay.clickbank.net

✅ Sales page already updated with your vendor ID!
EOF
    print_success "ClickBank guide created"
fi

# Final summary
print_header "Deployment Complete!"

cat << EOF

${GREEN}╔════════════════════════════════════════════════════════════╗
║                    SUCCESS!                                ║
╚════════════════════════════════════════════════════════════╝${NC}

${CYAN}FILES CREATED:${NC}
✓ .env.production - Environment configuration
✓ RAILWAY_QUICK_DEPLOY.txt - Railway deployment guide
✓ RENDER_QUICK_DEPLOY.txt - Render deployment guide
${CLICKBANK_VENDOR:+✓ CLICKBANK_READY_TO_LIST.txt - ClickBank listing guide}
${DEPLOY_VERCEL:+✓ VERCEL_URL.txt - Your Vercel deployment URL}

${CYAN}NEXT STEPS:${NC}

${YELLOW}Immediate (Today):${NC}
1. Deploy to Railway or Render (5 min)
   → Follow RAILWAY_QUICK_DEPLOY.txt or RENDER_QUICK_DEPLOY.txt
2. List on Gumroad (5 min)
   → https://gumroad.com - instant approval!
3. Post on ProductHunt (10 min)
   → Use templates from MARKETPLACE_LISTINGS.md

${YELLOW}This Week:${NC}
${CLICKBANK_VENDOR:+4. Submit to ClickBank
   → Follow CLICKBANK_READY_TO_LIST.txt}
5. Post on Reddit (r/SideProject, r/IMadeThis)
6. Share on Twitter with #buildinpublic

${YELLOW}Timeline to First Sale:${NC}
→ Gumroad: 24-72 hours
→ ClickBank: After approval (3-5 days)
→ Target Week 1: \$47-\$235 (1-5 sales)

${GREEN}🎉 You're ready to start making money!${NC}

${CYAN}Need detailed help?${NC}
→ DEPLOYMENT_GUIDE.md - Complete deployment guide
→ MARKETPLACE_LISTINGS.md - Copy-paste product descriptions
→ QUICK_DEPLOY.md - Step-by-step checklist

${GREEN}Good luck! 🚀${NC}

EOF

# Open deployment guides
if command -v open &> /dev/null; then
    open RAILWAY_QUICK_DEPLOY.txt 2>/dev/null || true
elif command -v xdg-open &> /dev/null; then
    xdg-open RAILWAY_QUICK_DEPLOY.txt 2>/dev/null || true
fi

print_success "Deployment orchestration complete!"
