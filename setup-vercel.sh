#!/bin/bash

# ============================================
# Vercel Setup Helper Script
# ============================================
# This script helps you set up Vercel deployment
# ============================================

set -e

echo "🚀 Vercel Deployment Setup Helper"
echo "=================================="
echo ""

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check if vercel CLI is installed
if ! command -v vercel &> /dev/null; then
    echo -e "${YELLOW}📦 Vercel CLI not found. Installing...${NC}"
    npm install -g vercel@latest
    echo -e "${GREEN}✅ Vercel CLI installed${NC}"
    echo ""
fi

echo -e "${BLUE}This script will help you:${NC}"
echo "  1. Initialize Vercel projects"
echo "  2. Get your Vercel IDs"
echo "  3. Generate setup instructions"
echo ""

read -p "Continue? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "Setup cancelled."
    exit 0
fi

echo ""
echo -e "${BLUE}Step 1: Login to Vercel${NC}"
echo ""

vercel login

echo ""
echo -e "${GREEN}✅ Logged in to Vercel${NC}"
echo ""

# ============================================
# Setup Main App
# ============================================
echo -e "${BLUE}Step 2: Initialize Main App${NC}"
echo ""
echo "We'll now link the main app to Vercel..."
echo ""

vercel link --yes

echo ""
echo -e "${GREEN}✅ Main app linked${NC}"
echo ""

# ============================================
# Setup Resale App
# ============================================
echo -e "${BLUE}Step 3: Initialize Resale App${NC}"
echo ""
echo "Now let's link the resale app..."
echo ""

cd resale_app
vercel link --yes
cd ..

echo ""
echo -e "${GREEN}✅ Resale app linked${NC}"
echo ""

# ============================================
# Get IDs
# ============================================
echo -e "${BLUE}Step 4: Collecting Vercel IDs${NC}"
echo ""

# Get main app project ID
if [ -f ".vercel/project.json" ]; then
    MAIN_PROJECT_ID=$(cat .vercel/project.json | grep -o '"projectId":"[^"]*' | cut -d'"' -f4)
    ORG_ID=$(cat .vercel/project.json | grep -o '"orgId":"[^"]*' | cut -d'"' -f4)
fi

# Get resale app project ID
if [ -f "resale_app/.vercel/project.json" ]; then
    RESALE_PROJECT_ID=$(cat resale_app/.vercel/project.json | grep -o '"projectId":"[^"]*' | cut -d'"' -f4)
fi

echo -e "${GREEN}✅ IDs collected${NC}"
echo ""

# ============================================
# Create setup instructions
# ============================================
echo -e "${BLUE}Step 5: Generating setup instructions${NC}"
echo ""

cat > VERCEL_SETUP_COMPLETE.md << EOF
# ✅ Vercel Setup Complete!

## Your Vercel Configuration

### Organization ID
\`\`\`
${ORG_ID}
\`\`\`

### Main App Project ID
\`\`\`
${MAIN_PROJECT_ID}
\`\`\`

### Resale App Project ID
\`\`\`
${RESALE_PROJECT_ID}
\`\`\`

---

## Next Steps

### 1. Add GitHub Secrets

Go to your GitHub repository:
**Settings → Secrets and variables → Actions → New repository secret**

Add these secrets:

#### VERCEL_TOKEN
1. Go to https://vercel.com/account/tokens
2. Create new token
3. Copy the token
4. Add as GitHub secret: \`VERCEL_TOKEN\`

#### VERCEL_ORG_ID
- Value: \`${ORG_ID}\`

#### VERCEL_PROJECT_ID
- Value: \`${MAIN_PROJECT_ID}\`

#### VERCEL_PROJECT_ID_RESALE
- Value: \`${RESALE_PROJECT_ID}\`

### 2. Add Environment Variables to Vercel

Go to Vercel Dashboard: https://vercel.com/dashboard

For **Main App** project:
1. Go to Settings → Environment Variables
2. Add these variables:

**Required:**
- \`DATABASE_URL\` - Your PostgreSQL connection string
- \`SESSION_SECRET\` - Random secret (run: \`openssl rand -hex 32\`)

**Optional:**
- \`CLICKBANK_API_KEY\`
- \`CLICKBANK_CLERK_KEY\`
- \`CLICKBANK_ACCOUNT_ID\`
- \`AYRSHARE_API_KEY\`
- \`OPENAI_API_KEY\`

Repeat for **Resale App** project.

### 3. Test Deployment

Push to GitHub:
\`\`\`bash
git add .
git commit -m "Setup Vercel deployment"
git push
\`\`\`

Watch deployment in GitHub Actions tab!

---

## Manual Deployment (Optional)

You can also deploy manually:

**Main App:**
\`\`\`bash
vercel --prod
\`\`\`

**Resale App:**
\`\`\`bash
cd resale_app
vercel --prod
\`\`\`

---

## Deployment URLs

After deployment, your apps will be available at:

- **Main App**: https://your-project.vercel.app
- **Resale App**: https://your-resale-project.vercel.app

Check Vercel dashboard for exact URLs.

---

## 🎉 You're All Set!

✅ Vercel projects created
✅ Configuration files generated
✅ GitHub Actions workflows ready
✅ Setup instructions provided

**Next:** Add GitHub secrets and environment variables as described above!
EOF

echo -e "${GREEN}✅ Setup instructions created: VERCEL_SETUP_COMPLETE.md${NC}"
echo ""

# ============================================
# Summary
# ============================================
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                            ║${NC}"
echo -e "${GREEN}║     ✅ VERCEL SETUP COMPLETE! ✅          ║${NC}"
echo -e "${GREEN}║                                            ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📝 Your Configuration:${NC}"
echo ""
echo "  Organization ID: ${YELLOW}${ORG_ID}${NC}"
echo "  Main Project ID: ${YELLOW}${MAIN_PROJECT_ID}${NC}"
echo "  Resale Project ID: ${YELLOW}${RESALE_PROJECT_ID}${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "  1. Read: ${BLUE}VERCEL_SETUP_COMPLETE.md${NC}"
echo "  2. Add GitHub secrets (IDs above)"
echo "  3. Add environment variables to Vercel"
echo "  4. Push to GitHub to trigger deployment"
echo ""
echo -e "${GREEN}🚀 Ready for automatic deployment!${NC}"
echo ""
