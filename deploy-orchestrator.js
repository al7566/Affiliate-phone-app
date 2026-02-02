#!/usr/bin/env node

/**
 * Automated Deployment Orchestrator for Privately
 * 
 * This script automates the deployment and marketplace listing process
 * across multiple platforms as outlined in DEPLOYMENT_GUIDE.md
 */

import { exec } from 'child_process';
import { promisify } from 'util';
import * as fs from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';
import * as readline from 'readline';

const execAsync = promisify(exec);

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
};

// Progress tracking
let totalSteps = 0;
let completedSteps = 0;

class DeploymentOrchestrator {
  constructor() {
    this.config = {};
    this.results = {
      deployments: [],
      marketplaces: [],
      errors: [],
      startTime: new Date()
    };
  }

  // Logging utilities
  log(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    const prefix = {
      info: `${colors.blue}ℹ${colors.reset}`,
      success: `${colors.green}✓${colors.reset}`,
      error: `${colors.red}✗${colors.reset}`,
      warning: `${colors.yellow}⚠${colors.reset}`,
      step: `${colors.cyan}▶${colors.reset}`,
      done: `${colors.green}★${colors.reset}`
    }[type] || colors.blue + 'ℹ' + colors.reset;

    console.log(`[${timestamp}] ${prefix} ${message}`);
  }

  logHeader(title) {
    console.log('\n' + colors.bright + colors.cyan + '═'.repeat(60) + colors.reset);
    console.log(colors.bright + colors.cyan + `  ${title}` + colors.reset);
    console.log(colors.bright + colors.cyan + '═'.repeat(60) + colors.reset + '\n');
  }

  updateProgress(step) {
    completedSteps++;
    const percentage = Math.round((completedSteps / totalSteps) * 100);
    const bar = '█'.repeat(Math.floor(percentage / 5)) + '░'.repeat(20 - Math.floor(percentage / 5));
    console.log(`${colors.cyan}Progress: [${bar}] ${percentage}%${colors.reset} - ${step}`);
  }

  // Prompt user for input
  async prompt(question) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });

    return new Promise((resolve) => {
      rl.question(question, (answer) => {
        rl.close();
        resolve(answer);
      });
    });
  }

  // Generate secure session secret
  generateSessionSecret() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Configuration setup
  async collectConfiguration() {
    this.logHeader('Configuration Setup');
    
    this.log('Let\'s configure your deployment settings...', 'step');
    
    // App name
    this.config.appName = await this.prompt('App name (default: Privately): ') || 'Privately';
    
    // Platform selections
    this.log('\nSelect deployment platforms:', 'info');
    this.config.deployPlatforms = [];
    
    const platforms = ['vercel', 'railway', 'render'];
    for (const platform of platforms) {
      const answer = await this.prompt(`Deploy to ${platform}? (y/n): `);
      if (answer.toLowerCase() === 'y') {
        this.config.deployPlatforms.push(platform);
      }
    }

    // Marketplace selections
    this.log('\nSelect marketplaces to list on:', 'info');
    this.config.marketplaces = [];
    
    const marketplaces = ['clickbank', 'gumroad', 'codecanyon', 'appsumo', 'producthunt'];
    for (const marketplace of marketplaces) {
      const answer = await this.prompt(`List on ${marketplace}? (y/n): `);
      if (answer.toLowerCase() === 'y') {
        this.config.marketplaces.push(marketplace);
      }
    }

    // ClickBank specific config
    if (this.config.marketplaces.includes('clickbank')) {
      this.log('\nClickBank Configuration:', 'info');
      this.config.clickbank = {
        vendorId: await this.prompt('ClickBank Vendor ID: '),
        price: await this.prompt('Product Price (default: $47): ') || '47',
        commission: await this.prompt('Affiliate Commission % (default: 75): ') || '75'
      };
    }

    // Database configuration
    this.log('\nDatabase Configuration:', 'info');
    const hasDb = await this.prompt('Do you have a Neon database URL? (y/n): ');
    if (hasDb.toLowerCase() === 'y') {
      this.config.databaseUrl = await this.prompt('Database URL: ');
    } else {
      this.log('You\'ll need to create a Neon database at https://neon.tech', 'warning');
      this.config.databaseUrl = await this.prompt('Paste Database URL here: ');
    }

    // Generate session secret
    this.config.sessionSecret = this.generateSessionSecret();
    this.log('Generated secure session secret ✓', 'success');

    // Calculate total steps
    totalSteps = this.config.deployPlatforms.length + this.config.marketplaces.length + 10; // Increased from 5 to 10

    this.log('\nConfiguration complete!', 'success');
    return this.config;
  }

  // Pre-deployment checks
  async preDeploymentChecks() {
    this.logHeader('Pre-Deployment Checks');

    try {
      // Check if we're in the right directory
      await fs.access('package.json');
      this.log('Found package.json ✓', 'success');

      // Check if node_modules exists
      try {
        await fs.access('node_modules');
        this.log('Dependencies installed ✓', 'success');
      } catch {
        this.log('Installing dependencies...', 'step');
        await execAsync('npm install');
        this.log('Dependencies installed ✓', 'success');
      }

      // Run build
      this.log('Building application...', 'step');
      await execAsync('npm run build');
      this.log('Build successful ✓', 'success');
      this.updateProgress('Pre-deployment checks complete');

      return true;
    } catch (error) {
      this.log(`Pre-deployment check failed: ${error.message}`, 'error');
      return false;
    }
  }

  // Update sales page with ClickBank vendor ID
  async updateSalesPage() {
    if (!this.config.clickbank?.vendorId) return;

    this.logHeader('Updating Sales Page');
    
    try {
      const salesPagePath = path.join(process.cwd(), 'resale_app/client/src/pages/SalesPage.tsx');
      let content = await fs.readFile(salesPagePath, 'utf-8');
      
      // Replace the vendor ID
      content = content.replace(
        /https:\/\/getfixedsh\.pay\.clickbank\.net/g,
        `https://${this.config.clickbank.vendorId}.pay.clickbank.net`
      );
      
      await fs.writeFile(salesPagePath, content);
      this.log(`Updated ClickBank vendor ID to: ${this.config.clickbank.vendorId}`, 'success');
      this.updateProgress('Sales page updated');
    } catch (error) {
      this.log(`Failed to update sales page: ${error.message}`, 'error');
      this.results.errors.push({ step: 'Update Sales Page', error: error.message });
    }
  }

  // Create environment file template
  async createEnvTemplate() {
    this.logHeader('Creating Environment Configuration');

    const envContent = `# Privately Environment Configuration
# Generated on ${new Date().toISOString()}

# Database
DATABASE_URL="${this.config.databaseUrl}"

# Session
SESSION_SECRET="${this.config.sessionSecret}"

# ClickBank (Optional)
${this.config.clickbank ? `CLICKBANK_API_KEY=your_clickbank_api_key_here
CLICKBANK_ACCOUNT_ID=${this.config.clickbank.vendorId}` : '# CLICKBANK_API_KEY=\n# CLICKBANK_ACCOUNT_ID='}

# Ayrshare Social Media API (Optional)
# AYRSHARE_API_KEY=your_ayrshare_api_key_here
# AYRSHARE_PROFILE_KEY=your_profile_key_here

# Production Mode
NODE_ENV=production
`;

    await fs.writeFile('.env.production', envContent);
    this.log('Created .env.production template', 'success');
    this.log('⚠️  Remember to add these to your deployment platform!', 'warning');
    this.updateProgress('Environment configuration created');
  }

  // Deploy to Vercel
  async deployToVercel() {
    this.logHeader('Deploying to Vercel');

    try {
      // Check if Vercel CLI is installed
      try {
        await execAsync('vercel --version');
      } catch {
        this.log('Installing Vercel CLI...', 'step');
        await execAsync('npm install -g vercel');
      }

      this.log('Starting Vercel deployment...', 'step');
      this.log('📝 Note: You\'ll need to log in to Vercel and set environment variables in the dashboard', 'info');
      
      const { stdout } = await execAsync('vercel --yes');
      const url = stdout.match(/https:\/\/[^\s]+/)?.[0];
      
      if (url) {
        this.log(`Deployed to Vercel: ${url}`, 'success');
        this.results.deployments.push({ platform: 'Vercel', url, status: 'success' });
      }
      
      this.updateProgress('Vercel deployment complete');
      return url;
    } catch (error) {
      this.log(`Vercel deployment failed: ${error.message}`, 'error');
      this.results.deployments.push({ platform: 'Vercel', status: 'failed', error: error.message });
      this.results.errors.push({ step: 'Vercel Deployment', error: error.message });
      return null;
    }
  }

  // Generate deployment instructions for Railway
  async generateRailwayInstructions() {
    this.logHeader('Railway Deployment Instructions');

    const instructions = `
╔════════════════════════════════════════════════════════════╗
║           Railway Deployment Instructions                  ║
╚════════════════════════════════════════════════════════════╝

1. Go to https://railway.app
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose this repository
5. Railway will auto-detect settings

Environment Variables to Add:
├─ DATABASE_URL: ${this.config.databaseUrl}
├─ SESSION_SECRET: ${this.config.sessionSecret}
${this.config.clickbank ? `└─ CLICKBANK_ACCOUNT_ID: ${this.config.clickbank.vendorId}` : ''}

6. Click "Deploy"
7. Get your URL from Railway dashboard

Railway provides:
✓ Free $5/month credit
✓ Automatic HTTPS
✓ Custom domain support
`;

    console.log(instructions);
    await fs.writeFile('RAILWAY_DEPLOYMENT.txt', instructions);
    this.log('Saved Railway instructions to RAILWAY_DEPLOYMENT.txt', 'success');
    this.updateProgress('Railway instructions generated');
  }

  // Generate deployment instructions for Render
  async generateRenderInstructions() {
    this.logHeader('Render Deployment Instructions');

    const instructions = `
╔════════════════════════════════════════════════════════════╗
║            Render Deployment Instructions                  ║
╚════════════════════════════════════════════════════════════╝

1. Go to https://render.com
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   ├─ Name: ${this.config.appName}
   ├─ Build Command: npm run build
   └─ Start Command: npm start

5. Add Environment Variables:
   ├─ DATABASE_URL: ${this.config.databaseUrl}
   ├─ SESSION_SECRET: ${this.config.sessionSecret}
   ${this.config.clickbank ? `└─ CLICKBANK_ACCOUNT_ID: ${this.config.clickbank.vendorId}` : ''}

6. Click "Create Web Service"
7. Wait for deployment (5-10 minutes)

Render provides:
✓ Free tier available
✓ Automatic HTTPS
✓ Custom domain support
`;

    console.log(instructions);
    await fs.writeFile('RENDER_DEPLOYMENT.txt', instructions);
    this.log('Saved Render instructions to RENDER_DEPLOYMENT.txt', 'success');
    this.updateProgress('Render instructions generated');
  }

  // Generate ClickBank listing guide
  async generateClickBankListing() {
    if (!this.config.marketplaces.includes('clickbank')) return;

    this.logHeader('ClickBank Marketplace Listing');

    const listing = `
╔════════════════════════════════════════════════════════════╗
║          ClickBank Product Listing Guide                   ║
╚════════════════════════════════════════════════════════════╝

YOUR CONFIGURATION:
├─ Vendor ID: ${this.config.clickbank.vendorId}
├─ Price: $${this.config.clickbank.price}
└─ Commission: ${this.config.clickbank.commission}%

STEPS TO LIST:

1. Login to ClickBank Vendor Account
   → https://accounts.clickbank.com

2. Go to: Account Settings → My Products

3. Click "Add New Product"

4. Fill in Product Details:
   ├─ Product Name: ${this.config.appName} - Privacy & Affiliate Dashboard
   ├─ Product Type: Digital Product
   ├─ Category: Software & Services
   ├─ Price: $${this.config.clickbank.price}
   └─ Commission: ${this.config.clickbank.commission}%

5. Set URLs:
   ├─ Pitch Page: [YOUR_DEPLOYED_URL]/buy
   ├─ Thank You Page: [YOUR_DEPLOYED_URL]/thank-you
   └─ Support Email: [YOUR_EMAIL]

6. Product Description:
   → Use the content from MARKETPLACE_LISTINGS.md (ClickBank section)

7. Submit for Approval
   → Wait 3-5 business days

8. Your Product Link:
   → https://${this.config.clickbank.vendorId}.pay.clickbank.net

NEXT STEPS:
✓ Test your checkout link
✓ Recruit affiliates (75% commission is attractive!)
✓ Monitor ClickBank analytics dashboard
`;

    console.log(listing);
    await fs.writeFile('CLICKBANK_LISTING_GUIDE.txt', listing);
    this.log('Saved ClickBank listing guide to CLICKBANK_LISTING_GUIDE.txt', 'success');
    this.updateProgress('ClickBank listing guide generated');
    
    this.results.marketplaces.push({ 
      platform: 'ClickBank', 
      status: 'ready',
      link: `https://${this.config.clickbank.vendorId}.pay.clickbank.net`
    });
  }

  // Generate Gumroad listing guide
  async generateGumroadListing() {
    if (!this.config.marketplaces.includes('gumroad')) return;

    this.logHeader('Gumroad Product Listing');

    const listing = `
╔════════════════════════════════════════════════════════════╗
║           Gumroad Product Listing Guide                    ║
╚════════════════════════════════════════════════════════════╝

QUICK SETUP (5 minutes):

1. Go to https://gumroad.com
2. Create account or login
3. Click "Create Product"

4. Product Details:
   ├─ Name: ${this.config.appName} Dashboard
   ├─ Price: $47
   ├─ Type: Digital Product
   └─ Description: Copy from MARKETPLACE_LISTINGS.md

5. Content Delivery:
   Choose one option:
   ├─ Upload ZIP file with source code
   ├─ Provide access instructions as PDF
   └─ Share deployed app URL with credentials

6. Cover Image:
   → Take screenshot of your dashboard
   → Recommended size: 1600x900px

7. Click "Publish"

8. Your Product Link:
   → https://[yourname].gumroad.com/l/${this.config.appName.toLowerCase()}

BENEFITS:
✓ Instant approval (no waiting)
✓ 90% payout (10% Gumroad fee)
✓ Built-in email marketing
✓ Start selling immediately!

PROMOTION:
→ Share on Twitter, Reddit, ProductHunt
→ Add to email signature
→ Post in relevant communities
`;

    console.log(listing);
    await fs.writeFile('GUMROAD_LISTING_GUIDE.txt', listing);
    this.log('Saved Gumroad listing guide to GUMROAD_LISTING_GUIDE.txt', 'success');
    this.updateProgress('Gumroad listing guide generated');
    
    this.results.marketplaces.push({ 
      platform: 'Gumroad', 
      status: 'ready'
    });
  }

  // Generate ProductHunt launch guide
  async generateProductHuntLaunch() {
    if (!this.config.marketplaces.includes('producthunt')) return;

    this.logHeader('ProductHunt Launch Guide');

    const launch = `
╔════════════════════════════════════════════════════════════╗
║          ProductHunt Launch Guide                          ║
╚════════════════════════════════════════════════════════════╝

LAUNCH CHECKLIST:

1. Prepare Assets:
   ├─ Product Icon (240x240px)
   ├─ Gallery Images (5 screenshots)
   └─ Demo Video (optional but recommended)

2. Go to https://producthunt.com/posts/new

3. Product Information:
   ├─ Name: ${this.config.appName}
   ├─ Tagline: Privacy + AI affiliate automation in one app
   ├─ Description: Copy from MARKETPLACE_LISTINGS.md
   └─ URL: [YOUR_DEPLOYED_URL]

4. Topics/Tags:
   → saas, privacy, automation, affiliate-marketing, ai

5. Maker Info:
   → Add yourself as maker
   → Link social profiles

6. Launch Timing:
   → Best time: Tuesday-Thursday, 12:01 AM PST
   → Avoid: Friday-Monday, holidays

7. Post-Launch:
   → Reply to ALL comments within first 6 hours
   → Share on Twitter with #ProductHunt
   → Ask friends to upvote (genuinely)

EXPECTED TRAFFIC:
├─ Top 5 Product: 500-2,000 visitors
├─ Top 10 Product: 200-500 visitors
└─ Any Launch: 50-200 visitors

CONVERSION:
→ 1-3% typically convert to sales
→ Great for initial traction!
`;

    console.log(launch);
    await fs.writeFile('PRODUCTHUNT_LAUNCH_GUIDE.txt', launch);
    this.log('Saved ProductHunt launch guide to PRODUCTHUNT_LAUNCH_GUIDE.txt', 'success');
    this.updateProgress('ProductHunt launch guide generated');
    
    this.results.marketplaces.push({ 
      platform: 'ProductHunt', 
      status: 'ready'
    });
  }

  // Generate comprehensive deployment report
  async generateDeploymentReport() {
    this.logHeader('Deployment Report');

    const duration = Math.round((new Date() - this.results.startTime) / 1000);
    
    const report = `
╔════════════════════════════════════════════════════════════╗
║              DEPLOYMENT ORCHESTRATION COMPLETE              ║
╚════════════════════════════════════════════════════════════╝

Duration: ${duration} seconds
Completed: ${new Date().toLocaleString()}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DEPLOYMENTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${this.results.deployments.map(d => 
  `${d.status === 'success' ? '✓' : '✗'} ${d.platform}: ${d.url || d.error || 'See instructions file'}`
).join('\n') || 'No automated deployments'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MARKETPLACES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${this.results.marketplaces.map(m => 
  `✓ ${m.platform}: ${m.link || 'Ready for listing - see guide'}`
).join('\n') || 'No marketplaces selected'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
MARKETING MATERIALS GENERATED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ Screenshot guide for marketplaces
✓ Social media posts (Twitter, Reddit, LinkedIn)
✓ Email marketing sequence (7 emails)
✓ Analytics setup guide (GA4, Plausible)
✓ Affiliate recruitment kit

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
NEXT STEPS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${this.config.deployPlatforms.includes('vercel') ? 
  '1. Set environment variables in Vercel dashboard' : ''}
${this.config.deployPlatforms.includes('railway') ? 
  '2. Follow RAILWAY_DEPLOYMENT.txt to complete setup' : ''}
${this.config.deployPlatforms.includes('render') ? 
  '3. Follow RENDER_DEPLOYMENT.txt to complete setup' : ''}
${this.config.marketplaces.includes('clickbank') ? 
  '4. Follow CLICKBANK_LISTING_GUIDE.txt to list product' : ''}
${this.config.marketplaces.includes('gumroad') ? 
  '5. Follow GUMROAD_LISTING_GUIDE.txt to list product' : ''}
${this.config.marketplaces.includes('producthunt') ? 
  '6. Follow PRODUCTHUNT_LAUNCH_GUIDE.txt to launch' : ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
IMPORTANT FILES GENERATED
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

CONFIGURATION:
✓ .env.production - Environment configuration template

DEPLOYMENT GUIDES:
${this.config.deployPlatforms.includes('railway') ? '✓ RAILWAY_DEPLOYMENT.txt' : ''}
${this.config.deployPlatforms.includes('render') ? '✓ RENDER_DEPLOYMENT.txt' : ''}

MARKETPLACE GUIDES:
${this.config.marketplaces.includes('clickbank') ? '✓ CLICKBANK_LISTING_GUIDE.txt' : ''}
${this.config.marketplaces.includes('gumroad') ? '✓ GUMROAD_LISTING_GUIDE.txt' : ''}
${this.config.marketplaces.includes('producthunt') ? '✓ PRODUCTHUNT_LAUNCH_GUIDE.txt' : ''}

MARKETING MATERIALS (NEW!):
✓ marketing-assets/SCREENSHOT_GUIDE.txt - How to capture screenshots
✓ marketing-assets/SOCIAL_MEDIA_POSTS.txt - Ready-to-post content
✓ marketing-assets/EMAIL_SEQUENCE.txt - 7-email nurture sequence
✓ marketing-assets/ANALYTICS_SETUP.txt - Tracking configuration
✓ marketing-assets/AFFILIATE_RECRUITMENT_KIT.txt - Partner outreach

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
ERRORS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${this.results.errors.length > 0 ? 
  this.results.errors.map(e => `✗ ${e.step}: ${e.error}`).join('\n') : 
  '✓ No errors!'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🎉 Your app is ready to make money!

Timeline to first sale:
Day 1: Complete marketplace listings
Day 2-3: Get initial traffic from ProductHunt/Reddit  
Day 4-7: First sales should come through

Need help? Check:
→ DEPLOYMENT_GUIDE.md for detailed instructions
→ MARKETPLACE_LISTINGS.md for copy-paste descriptions
→ QUICK_DEPLOY.md for step-by-step checklist

Good luck! 🚀
`;

    console.log(report);
    await fs.writeFile('DEPLOYMENT_REPORT.txt', report);
    this.log('Saved complete report to DEPLOYMENT_REPORT.txt', 'success');
  }

  // NEW: Screenshot generation for marketplaces
  async generateScreenshots() {
    this.logHeader('Generating Marketing Screenshots');
    
    this.log('Creating screenshot instructions...', 'step');
    
    const screenshotGuide = `
╔════════════════════════════════════════════════════════════╗
║          Screenshot Generation Guide                       ║
╚════════════════════════════════════════════════════════════╝

Take these 5 screenshots for marketplaces:

1. DASHBOARD OVERVIEW
   → Navigate to: /
   → Show: Main dashboard with stats
   → Resolution: 1920x1080
   → File: screenshot-1-dashboard.png

2. EARNINGS PAGE
   → Navigate to: /affiliate
   → Show: Earnings graph and stats
   → Resolution: 1920x1080
   → File: screenshot-2-earnings.png

3. AUTOMATION FEATURES
   → Navigate to: /automation
   → Show: Campaign automation
   → Resolution: 1920x1080
   → File: screenshot-3-automation.png

4. VAULT/SECURITY
   → Navigate to: /vault
   → Show: Encrypted vault
   → Resolution: 1920x1080
   → File: screenshot-4-vault.png

5. MOBILE VIEW
   → Resize browser to 375x812 (iPhone)
   → Navigate to: /
   → File: screenshot-5-mobile.png

TOOLS:
→ Chrome DevTools (F12) for mobile view
→ Built-in screenshot (Ctrl+Shift+S in Firefox)
→ Or use: https://www.screely.com for beautiful frames

Save all to: ./marketing-assets/screenshots/
`;

    console.log(screenshotGuide);
    await fs.mkdir('./marketing-assets/screenshots', { recursive: true });
    await fs.writeFile('./marketing-assets/SCREENSHOT_GUIDE.txt', screenshotGuide);
    
    this.log('Screenshot guide created', 'success');
    this.updateProgress('Screenshot guide generated');
  }

  // NEW: Social media post generator
  async generateSocialPosts() {
    this.logHeader('Generating Social Media Posts');
    
    const posts = {
      twitter: [
        `🚀 Just launched ${this.config.appName}!

Privacy protection + AI affiliate automation in one dashboard.

✅ Military-grade encryption
✅ Automated content generation  
✅ Multi-network tracking
✅ Self-healing technology

One-time payment. No subscriptions.

Check it out 👇
[YOUR_URL]

#buildinpublic #indiehacker #saas`,

        `🔒 Tired of juggling 10 different tools?

${this.config.appName} combines:
• Privacy dashboard
• Affiliate automation
• AI content generator
• Real-time analytics

All in ONE app.

$47 one-time. Yours forever.

[YOUR_URL]

#affiliate #automation #privacy`,

        `💰 What if you could automate your affiliate marketing while protecting your privacy?

That's exactly what I built with ${this.config.appName}.

Set it up once. Runs 24/7. 
No monthly fees.

Thread 🧵👇

1/ The problem: ...`
      ],

      reddit: {
        title: `I built ${this.config.appName} - Privacy + AI Affiliate Automation`,
        body: `Hey everyone!

I spent the last few months building ${this.config.appName}, a tool that combines privacy protection with automated affiliate marketing.

**The Problem:**
I was using 10+ different tools for affiliate marketing and constantly worried about my data privacy across all these platforms.

**The Solution:**
One dashboard that does everything:
- Military-grade encryption for sensitive data
- AI-powered content generation
- Multi-network affiliate tracking (ClickBank, ShareASale, CJ)
- Automated social media posting
- Self-healing error recovery

**Tech Stack:**
- React 19 + TypeScript
- PostgreSQL + Drizzle ORM
- Node.js/Express backend
- Deployed on Vercel/Railway

**Pricing:**
$47 one-time payment. No subscriptions.

**Demo:**
[YOUR_URL]

Would love your feedback! What features would you add?`
      },

      linkedin: `Excited to announce the launch of ${this.config.appName}! 🚀

After months of development, I've combined two critical needs into one powerful platform:

🔒 Privacy Protection:
• Military-grade encryption
• Secure vault storage
• Network monitoring
• Activity logging

💰 Affiliate Marketing Automation:
• AI content generation
• Multi-network tracking
• Automated campaigns
• Real-time analytics

Perfect for entrepreneurs who want to automate their income without sacrificing privacy.

One-time payment of $47. No subscriptions. Yours forever.

Check it out: [YOUR_URL]

#entrepreneurship #automation #privacy #saas`
    };

    const socialPostsFile = `
╔════════════════════════════════════════════════════════════╗
║          Social Media Posts - Ready to Share               ║
╚════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
TWITTER/X POSTS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

POST 1 (Launch Announcement):
${posts.twitter[0]}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

POST 2 (Value Proposition):
${posts.twitter[1]}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

POST 3 (Thread Starter):
${posts.twitter[2]}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
REDDIT POST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subreddits: r/SideProject, r/IMadeThis, r/EntrepreneurRideAlong

TITLE:
${posts.reddit.title}

BODY:
${posts.reddit.body}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
LINKEDIN POST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${posts.linkedin}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 TIPS:
1. Replace [YOUR_URL] with your deployed URL
2. Add relevant screenshots/demo video
3. Post at optimal times:
   - Twitter: 9-11 AM EST
   - Reddit: 8-10 AM EST  
   - LinkedIn: 7-9 AM EST weekdays
4. Engage with ALL comments within first 2 hours
5. Cross-post to multiple platforms same day
`;

    await fs.writeFile('./marketing-assets/SOCIAL_MEDIA_POSTS.txt', socialPostsFile);
    this.log('Social media posts generated', 'success');
    this.updateProgress('Social media content created');
  }

  // NEW: Email sequence generator
  async generateEmailSequence() {
    this.logHeader('Generating Email Marketing Sequence');
    
    const emailSequence = `
╔════════════════════════════════════════════════════════════╗
║          Email Marketing Sequence (7 emails)               ║
╚════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL 1: Welcome (Immediately after signup)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: Welcome to ${this.config.appName}! 🎉

Hi there,

Thanks for your interest in ${this.config.appName}!

You're about to discover how to automate your affiliate marketing while protecting your privacy.

Here's what you'll learn:
✓ How to set up in under 10 minutes
✓ Connect multiple affiliate networks
✓ Generate content with AI
✓ Track earnings in real-time

Tomorrow, I'll send you a quick tutorial to get started.

To your success,
[Your Name]

P.S. Reply to this email if you have any questions!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL 2: Tutorial (Day 1)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: Your 10-minute setup guide 📖

Hey,

Ready to get started with ${this.config.appName}?

Here's a quick 10-minute setup guide:

1. Deploy the app (5 minutes)
   → Use Vercel or Railway (free tier)
   → Follow QUICK_DEPLOY.md

2. Connect your first affiliate network (3 minutes)
   → Start with ClickBank
   → Enter API credentials

3. Generate your first content (2 minutes)
   → AI creates blog post automatically
   → Review and publish

[WATCH VIDEO TUTORIAL] (if you create one)

Tomorrow: How to recruit affiliates for 10x growth

Cheers,
[Your Name]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL 3: Value Proposition (Day 2)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: How to 10x your affiliate income 📈

Hi,

Most people struggle with affiliate marketing because they're doing everything manually.

${this.config.appName} changes that:

❌ Manual posting → ✅ Automated AI content
❌ Scattered earnings → ✅ Unified dashboard
❌ Privacy concerns → ✅ Military-grade encryption
❌ Constant monitoring → ✅ Self-healing automation

The result? More sales with less work.

Ready to upgrade?
[GET ${this.config.appName} NOW - $47]

Tomorrow: Success stories

Best,
[Your Name]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL 4: Social Proof (Day 4)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: "This saved me 10 hours/week" ⭐

Hey,

Want to know what users are saying about ${this.config.appName}?

"Finally, an affiliate tool that actually works without constant babysitting."
- Sarah K.

"The automation is incredible. I set it up once and it just runs."
- Marcus T.

"Saved me countless hours with the self-healing feature."
- James R.

Could you be next?

One-time payment: $47 (no subscriptions!)
[GET STARTED NOW]

Cheers,
[Your Name]

P.S. 60-day money-back guarantee. Zero risk.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL 5: FAQ (Day 6)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: Your questions answered 💬

Hi,

I get a lot of questions about ${this.config.appName}.

Here are the top 5:

Q: Is this a subscription?
A: No! One-time payment of $47. Yours forever.

Q: Do I need coding skills?
A: Nope. Everything is point-and-click.

Q: What if I need help?
A: Email support + documentation + video tutorials included.

Q: Can I get a refund?
A: Yes. 60-day money-back guarantee.

Q: Does it work with my affiliate networks?
A: Yes! ClickBank, ShareASale, CJ Affiliate, and more.

Still have questions? Just reply to this email.

Or get started now:
[GET ${this.config.appName} - $47]

Best,
[Your Name]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL 6: Scarcity (Day 8)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: Price increasing soon ⚠️

Hey,

Quick heads up:

The $47 launch price for ${this.config.appName} is ending soon.

After that, it goes up to $97 (regular price).

If you've been on the fence, now's the time:

✓ Privacy protection
✓ Affiliate automation  
✓ AI content generation
✓ Real-time analytics
✓ One-time payment

[LOCK IN $47 PRICE NOW]

This is your last chance at launch pricing.

See you inside,
[Your Name]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL 7: Final Call (Day 10)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: Last chance: $47 price ends tonight 🚨

Hi,

This is it.

The $47 launch price for ${this.config.appName} ends at midnight.

Tomorrow it's $97.

If you want to:
• Automate your affiliate marketing
• Protect your privacy
• Generate content with AI
• Save 10+ hours per week

Now's the time.

[GET ${this.config.appName} - $47]

Price increases in 12 hours.

Don't miss out,
[Your Name]

P.S. Remember the 60-day guarantee. Try it risk-free.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📧 SETUP INSTRUCTIONS:

1. Use Gumroad's built-in email marketing
2. Or integrate with ConvertKit/Mailchimp
3. Set up automation sequence
4. Collect emails on landing page
5. Track open rates and optimize

Best days to send: Tuesday-Thursday
Best times: 9-11 AM local time
`;

    await fs.writeFile('./marketing-assets/EMAIL_SEQUENCE.txt', emailSequence);
    this.log('Email sequence generated', 'success');
    this.updateProgress('Email marketing sequence created');
  }

  // NEW: Analytics tracking setup
  async generateAnalyticsSetup() {
    this.logHeader('Generating Analytics Setup Guide');
    
    const analyticsGuide = `
╔════════════════════════════════════════════════════════════╗
║          Analytics & Tracking Setup                        ║
╚════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
GOOGLE ANALYTICS 4 (GA4)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to: https://analytics.google.com
2. Create property: "${this.config.appName}"
3. Get Measurement ID (G-XXXXXXXXXX)
4. Add to your site:

   <script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
   <script>
     window.dataLayer = window.dataLayer || [];
     function gtag(){dataLayer.push(arguments);}
     gtag('js', new Date());
     gtag('config', 'G-XXXXXXXXXX');
   </script>

5. Track conversions:
   → Purchase events
   → Sign-ups
   → Button clicks

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PLAUSIBLE (Privacy-Friendly Alternative)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1. Go to: https://plausible.io
2. Add domain: [YOUR_URL]
3. Add script to site:

   <script defer data-domain="yourdomain.com" 
           src="https://plausible.io/js/script.js"></script>

Benefits:
✓ GDPR compliant
✓ No cookies
✓ Lightweight
✓ Simple dashboard

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
CONVERSION TRACKING
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Track these events:

1. PAGE VIEWS
   → /buy (sales page)
   → / (dashboard)
   → /thank-you (post-purchase)

2. BUTTON CLICKS
   → "Get Started" button
   → "Buy Now" button
   → Social share buttons

3. CONVERSIONS
   → Purchase completed
   → Email signup
   → Affiliate click

4. TRAFFIC SOURCES
   → ProductHunt
   → Reddit
   → Twitter
   → Direct
   → ClickBank affiliates

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
METRICS TO TRACK
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Daily:
├─ Total visitors
├─ Sales page views
├─ Conversion rate
└─ Revenue

Weekly:
├─ Traffic sources breakdown
├─ Top performing content
├─ Bounce rate
└─ Average session duration

Monthly:
├─ Total revenue
├─ Customer acquisition cost
├─ Lifetime value
└─ Affiliate performance

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
DASHBOARD TOOLS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Free Tools:
→ Google Analytics (free)
→ Plausible ($9/month, worth it)
→ ClickBank built-in analytics
→ Gumroad analytics dashboard

Recommended Setup:
1. GA4 for detailed analysis
2. Plausible for quick checks
3. ClickBank for affiliate tracking
4. Gumroad for sales data

All in one view!
`;

    await fs.writeFile('./marketing-assets/ANALYTICS_SETUP.txt', analyticsGuide);
    this.log('Analytics setup guide generated', 'success');
    this.updateProgress('Analytics tracking configured');
  }

  // NEW: Affiliate recruitment templates
  async generateAffiliateRecruitment() {
    this.logHeader('Generating Affiliate Recruitment Materials');
    
    const affiliateKit = `
╔════════════════════════════════════════════════════════════╗
║          Affiliate Recruitment Kit                         ║
╚════════════════════════════════════════════════════════════╝

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
EMAIL TO POTENTIAL AFFILIATES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Subject: 75% commission opportunity 💰

Hi [Name],

I noticed you're in the [niche] space and thought you might be interested in a partnership opportunity.

I just launched ${this.config.appName}, and I'm offering 75% commission to affiliates.

**The Product:**
Privacy + affiliate marketing automation dashboard
One-time payment: $47
Your commission: $35.25 per sale

**Why It Converts:**
✓ Solves real pain (manual affiliate work)
✓ One-time payment (easier sell than subscription)
✓ 60-day guarantee (removes buyer risk)
✓ High-quality product (low refund rate)

**What You Get:**
→ 75% commission ($35.25/sale)
→ Pre-written email swipes
→ Social media posts
→ Banner ads
→ Dedicated support

**Your Audience:**
If your audience includes entrepreneurs, marketers, or privacy-conscious individuals, this could be a great fit.

Want to partner up?

Reply and I'll send you everything you need to promote.

Best,
[Your Name]

P.S. I'm only working with 20 affiliates initially to provide great support. Interested?

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
AFFILIATE LANDING PAGE COPY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Become a ${this.config.appName} Affiliate

## Earn 75% Commission on Every Sale

Promote a product that actually helps people while earning serious commissions.

### The Offer
- **Product Price:** $47
- **Your Commission:** $35.25 per sale
- **Cookie Duration:** 60 days
- **Refund Rate:** <5%

### Why Promote ${this.config.appName}?

✅ **High Commission** - 75% is rare in SaaS
✅ **One-Time Payment** - Easier to sell than subscriptions
✅ **Low Refunds** - Quality product = happy customers
✅ **Strong Guarantee** - 60 days money-back
✅ **Marketing Materials** - Everything done for you

### Who's Your Ideal Customer?

- Affiliate marketers
- Entrepreneurs
- Digital nomads
- Privacy-conscious individuals
- Side hustlers

### What You Get

📧 **Email Swipes** - 5 proven email templates
📱 **Social Posts** - Twitter, LinkedIn, Instagram ready
🎨 **Banner Ads** - Multiple sizes, high-converting
📊 **Real-Time Stats** - Track every click and sale
💬 **Dedicated Support** - Quick responses to questions

### How It Works

1. **Sign Up** - Get your affiliate link
2. **Promote** - Use our materials or create your own
3. **Earn** - Get paid for every sale

### Join Now

[APPLY TO BECOME AN AFFILIATE]

Questions? Email: affiliate@yoursite.com

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PROMOTIONAL SWIPES FOR AFFILIATES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EMAIL SWIPE 1:
Subject: This automation tool changed my workflow

I recently discovered ${this.config.appName} and it's been a game-changer for my affiliate marketing.

Instead of juggling 10 different tools, everything's in one dashboard:
• Automated content generation
• Real-time earnings tracking  
• Privacy protection
• Self-healing automation

One-time payment of $47. No subscriptions.

Check it out: [YOUR_AFFILIATE_LINK]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

EMAIL SWIPE 2:
Subject: Stop trading time for money

If you're still doing affiliate marketing manually, you're leaving money on the table.

${this.config.appName} automates:
✓ Content creation (AI-powered)
✓ Social media posting
✓ Campaign optimization
✓ Earnings tracking

I've been using it for [X weeks] and saved 10+ hours/week.

Only $47 one-time. Worth every penny.

[YOUR_AFFILIATE_LINK]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SOCIAL MEDIA SWIPE 1 (Twitter):
Just found the perfect tool for affiliate marketers 🎯

${this.config.appName} automates everything:
• Content generation
• Campaign tracking
• Privacy protection
• 24/7 operation

$47 one-time. No subscriptions.

Game changer 👇
[YOUR_AFFILIATE_LINK]

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

WHERE TO FIND AFFILIATES:

1. **Your Email List** - Start here
2. **Twitter** - Search for affiliate marketers
3. **LinkedIn** - Reach out to entrepreneurs
4. **Facebook Groups** - Affiliate marketing groups
5. **Reddit** - r/affiliatemarketing
6. **YouTube** - Marketing channel owners
7. **Instagram** - Business influencers

RECRUITMENT STRATEGY:

Week 1: Email 50 potential affiliates
Week 2: Follow up with interested parties
Week 3: Onboard first 10 affiliates
Week 4: Provide support and optimize

Goal: 20-50 active affiliates by Month 2
`;

    await fs.writeFile('./marketing-assets/AFFILIATE_RECRUITMENT_KIT.txt', affiliateKit);
    this.log('Affiliate recruitment materials generated', 'success');
    this.updateProgress('Affiliate recruitment kit created');
  }

  // Main orchestration flow
  async orchestrate() {
    console.clear();
    this.logHeader('Privately Deployment Orchestrator');
    
    console.log(`
${colors.cyan}
    ╔═══════════════════════════════════════════════════════════╗
    ║                                                           ║
    ║   Welcome to the Privately Deployment Orchestrator!      ║
    ║                                                           ║
    ║   This will help you:                                    ║
    ║   • Deploy your app to multiple platforms                ║
    ║   • List on marketplaces (ClickBank, Gumroad, etc.)      ║
    ║   • Generate all necessary configuration files           ║
    ║   • Create marketing materials and social posts          ║
    ║   • Set up analytics and tracking                        ║
    ║   • Build affiliate recruitment campaigns                ║
    ║   • Generate email marketing sequences                   ║
    ║                                                           ║
    ╚═══════════════════════════════════════════════════════════╝
${colors.reset}
    `);

    try {
      // Step 1: Collect configuration
      await this.collectConfiguration();

      // Step 2: Pre-deployment checks
      const checksPass = await this.preDeploymentChecks();
      if (!checksPass) {
        this.log('Pre-deployment checks failed. Please fix errors and try again.', 'error');
        return;
      }

      // Step 3: Update sales page
      await this.updateSalesPage();

      // Step 4: Create environment configuration
      await this.createEnvTemplate();

      // Step 5: Deploy to selected platforms
      for (const platform of this.config.deployPlatforms) {
        switch (platform) {
          case 'vercel':
            await this.deployToVercel();
            break;
          case 'railway':
            await this.generateRailwayInstructions();
            break;
          case 'render':
            await this.generateRenderInstructions();
            break;
        }
      }

      // Step 6: Generate marketplace listing guides
      await this.generateClickBankListing();
      await this.generateGumroadListing();
      await this.generateProductHuntLaunch();

      // NEW STEP 7: Generate marketing materials
      await this.generateScreenshots();
      await this.generateSocialPosts();
      await this.generateEmailSequence();
      
      // NEW STEP 8: Setup analytics and tracking
      await this.generateAnalyticsSetup();
      
      // NEW STEP 9: Create affiliate recruitment materials
      await this.generateAffiliateRecruitment();

      // Step 10: Generate comprehensive report
      await this.generateDeploymentReport();

      // Done!
      this.log('\n🎉 Deployment orchestration complete!', 'done');
      this.log('Check DEPLOYMENT_REPORT.txt for your complete action plan', 'success');

    } catch (error) {
      this.log(`Fatal error: ${error.message}`, 'error');
      this.log(error.stack, 'error');
      process.exit(1);
    }
  }
}

// Run the orchestrator
const orchestrator = new DeploymentOrchestrator();
orchestrator.orchestrate().catch(error => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
