# Complete Setup Guide for Privately App

This guide will walk you through setting up all the necessary API keys and environment variables to deploy and run your Privately application.

## Table of Contents

1. [Quick Start](#quick-start)
2. [Database Setup](#database-setup)
3. [Environment Variables](#environment-variables)
4. [ClickBank Integration](#clickbank-integration)
5. [Ayrshare Social Media Integration](#ayrshare-social-media-integration)
6. [Deployment](#deployment)
7. [Troubleshooting](#troubleshooting)

---

## Quick Start

### 1. Clone and Install

```bash
git clone <your-repo-url>
cd Affiliateandsecurityapp
npm install
```

### 2. Set Up Environment Variables

If deploying on **Replit**:
- Go to the "Secrets" tab (lock icon in left sidebar)
- Add each environment variable as a secret

If deploying **locally** or on **other platforms**:
```bash
cp .env.example .env
# Edit .env with your actual values
nano .env
```

### 3. Run Database Migrations

```bash
npm run db:push
```

### 4. Start the Application

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm run build
npm start
```

---

## Database Setup

### Required: PostgreSQL Database

This application requires a PostgreSQL database. We recommend using **Neon** for its serverless capabilities and free tier.

#### Option 1: Neon (Recommended)

1. Go to [https://neon.tech](https://neon.tech)
2. Sign up for a free account
3. Create a new project
4. Copy your connection string (it looks like: `postgresql://user:pass@ep-cool-name-123456.us-east-2.aws.neon.tech/mydb`)
5. Add it as `DATABASE_URL` in your environment variables

#### Option 2: Other PostgreSQL Providers

You can also use:
- **Supabase**: [https://supabase.com](https://supabase.com)
- **Railway**: [https://railway.app](https://railway.app)
- **Amazon RDS**: [https://aws.amazon.com/rds/postgresql/](https://aws.amazon.com/rds/postgresql/)
- **Local PostgreSQL**: Install PostgreSQL on your machine

Just make sure to get the connection string in the format:
```
postgresql://username:password@host:port/database
```

---

## Environment Variables

### Required Variables

These **must** be set for the application to run:

#### `DATABASE_URL`
- **Description**: PostgreSQL connection string
- **Example**: `postgresql://user:pass@host:5432/mydb`
- **How to get**: See [Database Setup](#database-setup) section

#### `SESSION_SECRET`
- **Description**: Secret key for encrypting user sessions
- **Example**: A random 32+ character string
- **How to generate**:
  ```bash
  openssl rand -base64 32
  ```
  Or use any random password generator

### Optional Variables

#### `ENCRYPTION_SECRET`
- **Description**: Separate key for encrypting vault data
- **Default**: Uses `DATABASE_URL` for key derivation if not set
- **How to generate**: Same as `SESSION_SECRET`

#### `PORT`
- **Description**: Port the application runs on
- **Default**: `5000`
- **Note**: Replit sets this automatically

#### `NODE_ENV`
- **Description**: Environment mode
- **Options**: `development` or `production`
- **Default**: `development`

---

## ClickBank Integration

ClickBank integration is **optional** but enables powerful affiliate marketing features.

### What is ClickBank?

ClickBank is an affiliate marketplace where you can:
- Sell your own digital products
- Promote other people's products as an affiliate
- Track sales and commissions

### Setup Steps

#### 1. Create a ClickBank Account

- **To sell products** (Vendor): [https://accounts.clickbank.com/signup/](https://accounts.clickbank.com/signup/)
- **To promote products** (Affiliate): Same signup page, choose "Promote products"

#### 2. Get Your API Credentials

**For API Key (Developer API):**
1. Log into ClickBank
2. Go to Settings → My Site → Advanced Tools → Developer API
3. Enable API access
4. Copy your Developer API Key
5. Add as `CLICKBANK_API_KEY`

**For Clerk API Key (Alternative):**
1. Go to Settings → Clerk API Keys
2. Generate a new key
3. Add as `CLICKBANK_CLERK_KEY`

**For Secret Key (Webhooks):**
1. Go to Settings → My Site → Advanced Tools
2. Find "Secret Key" under IPN/Webhook settings
3. Add as `CLICKBANK_SECRET_KEY`

#### 3. Get Your Account ID

- This is your ClickBank "nickname" or "vendor ID"
- You chose this when you signed up
- Add as `CLICKBANK_ACCOUNT_ID`

### Required Environment Variables

```env
CLICKBANK_API_KEY=your-api-key-here
CLICKBANK_CLERK_KEY=your-clerk-key-here
CLICKBANK_SECRET_KEY=your-secret-key-here
CLICKBANK_ACCOUNT_ID=your-vendor-nickname
```

### Features Enabled

When ClickBank is configured, you get:
- Automated product sync
- Real-time sales tracking
- Commission tracking
- Earnings dashboard
- Payout history

### Selling Your App on ClickBank

See the detailed guide: [resale_app/CLICKBANK_VENDOR_SETUP.md](resale_app/CLICKBANK_VENDOR_SETUP.md)

---

## Ayrshare Social Media Integration

Ayrshare integration is **optional** but enables automated social media marketing.

### What is Ayrshare?

Ayrshare is a social media API that allows you to:
- Post to multiple platforms simultaneously (Facebook, Twitter, Instagram, LinkedIn, TikTok)
- Schedule posts
- Auto-generate hashtags
- Track engagement analytics
- Manage multiple brands

### Setup Steps

#### 1. Create an Ayrshare Account

1. Go to [https://www.ayrshare.com](https://www.ayrshare.com)
2. Sign up for an account
3. Choose a plan:
   - **Free tier**: Limited posts per month
   - **Starter**: $19/month
   - **Business**: $99/month (includes direct messaging)
   - **Premium**: $249/month (includes ads API)

#### 2. Connect Your Social Accounts

1. In Ayrshare dashboard, go to "Platforms"
2. Connect each social media account you want to post to:
   - Facebook
   - Twitter/X
   - Instagram
   - LinkedIn
   - TikTok
   - YouTube
   - Pinterest

#### 3. Get Your API Key

1. In Ayrshare dashboard, go to "API Keys" or "Settings"
2. Copy your API Key
3. Add as `AYRSHARE_API_KEY`

#### 4. (Optional) Multi-Brand Management

If managing multiple brands:
1. Create profiles in Ayrshare
2. Get the Profile Key for each brand
3. Add as `AYRSHARE_PROFILE_KEY`

### Required Environment Variables

```env
AYRSHARE_API_KEY=your-ayrshare-api-key

# Optional: for multi-brand management
AYRSHARE_PROFILE_KEY=your-profile-key
```

### Features Enabled

When Ayrshare is configured, you get:
- Automated social media posting
- Cross-platform campaign management
- Scheduled content
- Auto-hashtag generation
- Engagement analytics
- Direct messaging (Business plan+)
- Facebook Ads integration (Premium plan)

---

## Deployment

### Deploying on Replit

1. **Fork this Repl** or import the GitHub repository
2. **Add Secrets**:
   - Click the lock icon (🔒) in the left sidebar
   - Add each required environment variable
   - Example:
     ```
     DATABASE_URL = postgresql://user:pass@host/db
     SESSION_SECRET = your-secret-here
     ```
3. **Click Run** - Replit will automatically:
   - Install dependencies
   - Run migrations
   - Start the server

### Deploying on Other Platforms

#### Vercel / Netlify

1. Connect your GitHub repository
2. Add environment variables in the platform's dashboard
3. Set build command: `npm run build`
4. Set start command: `npm start`
5. Set Node version: `20.x`

#### Railway

1. Create new project from GitHub
2. Add environment variables
3. Railway will auto-detect and deploy

#### Docker

```dockerfile
# Coming soon - Docker support planned
```

#### Traditional Hosting (VPS/Dedicated Server)

1. SSH into your server
2. Clone the repository
3. Create `.env` file with your variables
4. Install dependencies: `npm install`
5. Run migrations: `npm run db:push`
6. Build: `npm run build`
7. Start with PM2: `pm2 start npm --name "privately" -- start`

---

## Troubleshooting

### Common Issues

#### "DATABASE_URL environment variable is required"

**Solution**: Make sure you've set `DATABASE_URL` in your environment variables/secrets.

#### "Connection refused" or "ECONNREFUSED"

**Solution**: 
- Check your database connection string is correct
- Verify the database host is accessible
- For Neon, make sure you're using the pooled connection string

#### "Session secret is too short"

**Solution**: Generate a longer secret with `openssl rand -base64 32`

#### ClickBank API returns 401 Unauthorized

**Solution**:
- Verify your API key is correct
- Make sure you've enabled API access in ClickBank settings
- Check if you're using the right key (Developer API vs Clerk API)

#### Ayrshare posts fail

**Solution**:
- Verify your API key is correct
- Make sure you've connected the social platforms in Ayrshare dashboard
- Check your plan limits (free tier has limited posts)

#### Build fails on deployment

**Solution**:
- Make sure Node version is 20.x or higher
- Clear cache and reinstall: `rm -rf node_modules package-lock.json && npm install`
- Check deployment logs for specific errors

### Getting Help

If you encounter issues:

1. Check the [Replit documentation](https://docs.replit.com)
2. For ClickBank: [https://support.clickbank.com/](https://support.clickbank.com/)
3. For Ayrshare: [https://docs.ayrshare.com/](https://docs.ayrshare.com/)
4. For database issues: Check your provider's documentation (Neon, Supabase, etc.)

---

## Next Steps

After setup:

1. **Test the Application**: Visit your deployed URL
2. **Configure ClickBank Webhooks**: Set up IPN notifications for real-time updates
3. **Set Up Social Accounts**: Connect all desired platforms in Ayrshare
4. **Customize Branding**: Update colors, logos, and content
5. **Add Products**: Start adding affiliate products or your own products
6. **Launch**: Start promoting and tracking sales!

---

## Security Best Practices

- ✅ Never commit `.env` files to version control
- ✅ Use strong, random secrets (32+ characters)
- ✅ Rotate API keys periodically
- ✅ Use different secrets for development and production
- ✅ Enable 2FA on all service accounts (ClickBank, Ayrshare, database provider)
- ✅ Review API key permissions and limit scopes when possible
- ✅ Monitor API usage for suspicious activity

---

## Summary

**Minimum Required Setup:**
1. Create PostgreSQL database (Neon recommended)
2. Set `DATABASE_URL`
3. Generate and set `SESSION_SECRET`
4. Run `npm install`
5. Run `npm run db:push`
6. Run `npm run dev`

**Optional Enhancements:**
- Add ClickBank keys for affiliate marketing
- Add Ayrshare keys for social media automation

Your app will work with just the required setup, but optional integrations unlock powerful features!
