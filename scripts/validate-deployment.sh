#!/bin/bash

# Pre-Deployment Validation Script
# This script checks if the application is ready for deployment

set -e

echo "🚀 Pre-Deployment Validation"
echo "============================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

ERRORS=0
WARNINGS=0

# Function to print success
success() {
    echo -e "${GREEN}✓${NC} $1"
}

# Function to print error
error() {
    echo -e "${RED}✗${NC} $1"
    ERRORS=$((ERRORS + 1))
}

# Function to print warning
warning() {
    echo -e "${YELLOW}⚠${NC} $1"
    WARNINGS=$((WARNINGS + 1))
}

echo "1. Checking Environment Variables..."
echo "-----------------------------------"

# Check required environment variables
if [ -z "$DATABASE_URL" ]; then
    error "DATABASE_URL is not set (REQUIRED)"
else
    success "DATABASE_URL is set"
fi

if [ -z "$ENCRYPTION_SECRET" ]; then
    error "ENCRYPTION_SECRET is not set (REQUIRED)"
else
    if [ ${#ENCRYPTION_SECRET} -lt 32 ]; then
        warning "ENCRYPTION_SECRET should be at least 32 characters"
    else
        success "ENCRYPTION_SECRET is set and strong"
    fi
fi

if [ -z "$NODE_ENV" ]; then
    warning "NODE_ENV is not set (recommended: production)"
elif [ "$NODE_ENV" != "production" ]; then
    warning "NODE_ENV is not set to 'production'"
else
    success "NODE_ENV=production"
fi

# Check optional variables
if [ -z "$AYRSHARE_API_KEY" ]; then
    warning "AYRSHARE_API_KEY not set (social media features will be limited)"
else
    success "AYRSHARE_API_KEY is configured"
fi

if [ -z "$CLICKBANK_SECRET_KEY" ]; then
    warning "CLICKBANK_SECRET_KEY not set (affiliate features will be limited)"
else
    success "CLICKBANK_SECRET_KEY is configured"
fi

echo ""
echo "2. Checking Dependencies..."
echo "---------------------------"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    error "node_modules directory not found - run 'npm install'"
else
    success "Dependencies installed"
fi

# Check for critical dependencies
if [ ! -f "node_modules/typescript/package.json" ]; then
    error "TypeScript not installed"
else
    success "TypeScript installed"
fi

if [ ! -f "node_modules/tsx/package.json" ]; then
    error "tsx not installed"
else
    success "tsx installed"
fi

echo ""
echo "3. Running Security Audit..."
echo "----------------------------"

# Run npm audit for production dependencies only
if npm audit --production --audit-level=high 2>&1 | grep -q "found 0 vulnerabilities"; then
    success "No production security vulnerabilities"
else
    error "Security vulnerabilities found - run 'npm audit' for details"
fi

echo ""
echo "4. Type Checking..."
echo "-------------------"

# Run TypeScript type check
if npm run check > /dev/null 2>&1; then
    success "TypeScript type check passed"
else
    error "TypeScript errors found - run 'npm run check' for details"
fi

echo ""
echo "5. Building Application..."
echo "--------------------------"

# Try to build
if npm run build > /dev/null 2>&1; then
    success "Build succeeded"
    
    # Check if dist directory was created
    if [ -d "dist" ]; then
        success "dist/ directory created"
    else
        error "dist/ directory not found after build"
    fi
else
    error "Build failed - run 'npm run build' for details"
fi

echo ""
echo "6. Database Connection Test..."
echo "------------------------------"

# Only test if DATABASE_URL is set
if [ -n "$DATABASE_URL" ]; then
    # Create a simple test script
    cat > /tmp/db-test.mjs << 'EOF'
import pg from 'pg';
const { Client } = pg;

const client = new Client({
    connectionString: process.env.DATABASE_URL,
});

try {
    await client.connect();
    await client.query('SELECT NOW()');
    console.log('OK');
    await client.end();
    process.exit(0);
} catch (error) {
    console.error('FAIL:', error.message);
    process.exit(1);
}
EOF

    if node /tmp/db-test.mjs 2>&1 | grep -q "OK"; then
        success "Database connection successful"
    else
        error "Database connection failed - check DATABASE_URL"
    fi
    
    rm -f /tmp/db-test.mjs
else
    warning "Skipping database test (DATABASE_URL not set)"
fi

echo ""
echo "============================="
echo "Validation Summary"
echo "============================="

if [ $ERRORS -eq 0 ] && [ $WARNINGS -eq 0 ]; then
    echo -e "${GREEN}✓ All checks passed!${NC}"
    echo ""
    echo "Your application is ready for deployment! 🚀"
    echo ""
    echo "Next steps:"
    echo "1. Commit your changes"
    echo "2. Push to your repository"
    echo "3. Deploy using your chosen platform"
    echo ""
    exit 0
elif [ $ERRORS -eq 0 ]; then
    echo -e "${YELLOW}⚠ $WARNINGS warning(s)${NC}"
    echo ""
    echo "You can deploy, but some features may be limited."
    echo "Review warnings above."
    echo ""
    exit 0
else
    echo -e "${RED}✗ $ERRORS error(s), $WARNINGS warning(s)${NC}"
    echo ""
    echo "❌ Deployment will fail. Fix errors above before deploying."
    echo ""
    echo "Common fixes:"
    echo "  - Set DATABASE_URL: Get from neon.tech or your database provider"
    echo "  - Set ENCRYPTION_SECRET: Run 'openssl rand -hex 32'"
    echo "  - Run 'npm install' to install dependencies"
    echo ""
    exit 1
fi
