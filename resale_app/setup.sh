#!/bin/bash

# Privately - Automated Setup Script
# This script helps you set up the app with minimal manual work

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  Privately - Automated AI Setup                            ║"
echo "║  Let's get your AI automation running in 5 minutes!        ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file already exists${NC}"
    read -p "Do you want to overwrite it? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Setup cancelled. Your existing .env is unchanged."
        exit 0
    fi
fi

echo -e "${BLUE}Creating .env file from template...${NC}"
cp .env.example .env

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  STEP 1: Database Configuration"
echo "═══════════════════════════════════════════════════════════"
echo ""

read -p "Do you already have a PostgreSQL database URL? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "Paste your database connection string below:"
    echo "(Format: postgresql://user:password@host:5432/database)"
    read -r db_url
    
    # Update .env file
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s|DATABASE_URL=.*|DATABASE_URL=$db_url|" .env
    else
        sed -i "s|DATABASE_URL=.*|DATABASE_URL=$db_url|" .env
    fi
    echo -e "${GREEN}✅ Database URL configured${NC}"
else
    echo ""
    echo "No problem! You can use one of these FREE database options:"
    echo "  1. Neon (https://neon.tech) - Recommended, 10GB free"
    echo "  2. Supabase (https://supabase.com) - 500MB free"
    echo "  3. ElephantSQL (https://www.elephantsql.com) - 20MB free"
    echo ""
    echo "After creating a database, run this script again with your connection string."
fi

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  STEP 2: Session Secret (Auto-Generated)"
echo "═══════════════════════════════════════════════════════════"
echo ""

# Generate random session secret
SESSION_SECRET=$(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")

if [[ "$OSTYPE" == "darwin"* ]]; then
    sed -i '' "s|SESSION_SECRET=.*|SESSION_SECRET=$SESSION_SECRET|" .env
else
    sed -i "s|SESSION_SECRET=.*|SESSION_SECRET=$SESSION_SECRET|" .env
fi

echo -e "${GREEN}✅ Session secret auto-generated${NC}"

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  STEP 3: ClickBank API (For Affiliate Automation)"
echo "═══════════════════════════════════════════════════════════"
echo ""

read -p "Do you have a ClickBank account with API access? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    echo "Get your keys from: https://accounts.clickbank.com/"
    echo "Navigate to: Settings > API Settings"
    echo ""
    
    read -p "ClickBank API Key (Developer Key): " cb_api_key
    read -p "ClickBank Clerk Key: " cb_clerk_key
    read -p "ClickBank Account ID (vendor nickname): " cb_account_id
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s|CLICKBANK_API_KEY=.*|CLICKBANK_API_KEY=$cb_api_key|" .env
        sed -i '' "s|CLICKBANK_CLERK_KEY=.*|CLICKBANK_CLERK_KEY=$cb_clerk_key|" .env
        sed -i '' "s|CLICKBANK_ACCOUNT_ID=.*|CLICKBANK_ACCOUNT_ID=$cb_account_id|" .env
    else
        sed -i "s|CLICKBANK_API_KEY=.*|CLICKBANK_API_KEY=$cb_api_key|" .env
        sed -i "s|CLICKBANK_CLERK_KEY=.*|CLICKBANK_CLERK_KEY=$cb_clerk_key|" .env
        sed -i "s|CLICKBANK_ACCOUNT_ID=.*|CLICKBANK_ACCOUNT_ID=$cb_account_id|" .env
    fi
    
    echo -e "${GREEN}✅ ClickBank configured${NC}"
else
    echo ""
    echo "ℹ️  You can sign up at: https://accounts.clickbank.com/"
    echo "   Choose 'I want to PROMOTE products' for affiliate marketing"
    echo "   or 'I want to SELL products' to sell this software itself!"
fi

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  STEP 4: Ayrshare (For Social Media Automation)"
echo "═══════════════════════════════════════════════════════════"
echo ""

read -p "Do you have an Ayrshare API key? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    read -p "Ayrshare API Key: " ayrshare_key
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s|AYRSHARE_API_KEY=.*|AYRSHARE_API_KEY=$ayrshare_key|" .env
    else
        sed -i "s|AYRSHARE_API_KEY=.*|AYRSHARE_API_KEY=$ayrshare_key|" .env
    fi
    
    echo -e "${GREEN}✅ Ayrshare configured${NC}"
else
    echo ""
    echo "ℹ️  Sign up at: https://www.ayrshare.com/"
    echo "   Free tier: 5 posts/month"
    echo "   Starter plan: $9.99/month for 100 posts"
fi

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  STEP 5: OpenAI (Optional - For AI Content)"
echo "═══════════════════════════════════════════════════════════"
echo ""

read -p "Do you want to enable AI-powered content generation? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    read -p "OpenAI API Key (starts with sk-): " openai_key
    
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s|OPENAI_API_KEY=.*|OPENAI_API_KEY=$openai_key|" .env
    else
        sed -i "s|OPENAI_API_KEY=.*|OPENAI_API_KEY=$openai_key|" .env
    fi
    
    echo -e "${GREEN}✅ OpenAI configured${NC}"
else
    echo ""
    echo "ℹ️  The app can generate content without OpenAI using built-in templates"
    echo "   For better AI content, sign up at: https://platform.openai.com/"
fi

echo ""
echo "═══════════════════════════════════════════════════════════"
echo "  Installation Complete!"
echo "═══════════════════════════════════════════════════════════"
echo ""

echo -e "${GREEN}✅ Configuration saved to .env${NC}"
echo ""
echo "Next steps:"
echo ""
echo "  1. Install dependencies:"
echo -e "     ${BLUE}npm install${NC}"
echo ""
echo "  2. Set up the database:"
echo -e "     ${BLUE}npm run db:push${NC}"
echo ""
echo "  3. Start the application:"
echo -e "     ${BLUE}npm run dev${NC}"
echo ""
echo "  4. Open your browser to: http://localhost:3000"
echo ""
echo "  5. Go to Settings > Automation and enable:"
echo "     ✅ Auto-discover products"
echo "     ✅ Auto-generate content"
echo "     ✅ Auto-post to social media"
echo ""
echo "═══════════════════════════════════════════════════════════"
echo -e "${YELLOW}🤖 The AI will handle everything else automatically!${NC}"
echo "═══════════════════════════════════════════════════════════"
echo ""
echo "For detailed guides, see:"
echo "  • KEYS_SETUP_GUIDE.md - Where to get all API keys"
echo "  • AI_AUTOMATION_GUIDE.md - How the automation works"
echo "  • DEPLOYMENT.md - Deploy to ClickBank, Google Play, etc."
echo ""
echo "Questions? Check the docs or open an issue on GitHub."
echo ""
