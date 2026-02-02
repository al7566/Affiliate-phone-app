# API Keys Setup Guide - Where to Upload Your Keys

This guide explains exactly where to get each API key and how to configure them in your application.

## Table of Contents
1. [Quick Start - Essential Keys Only](#quick-start)
2. [Where to Add Keys](#where-to-add-keys)
3. [Required Keys](#required-keys)
4. [Optional Keys by Feature](#optional-keys)
5. [Security Best Practices](#security)

---

## Quick Start - Essential Keys Only

To get started with the basic functionality, you only need these 2 keys:

1. **DATABASE_URL** - PostgreSQL database
2. **SESSION_SECRET** - Session encryption

All other keys are optional and enable specific features.

---

## Where to Add Keys

### Option 1: Replit Secrets (Recommended for Replit)

1. Open your Replit project
2. Click on **"Tools"** in the sidebar (🔧 icon)
3. Click **"Secrets"**
4. Add each key as a new secret:
   - **Key**: `DATABASE_URL`
   - **Value**: `postgresql://user:pass@host:5432/db`
5. Click **"Add new secret"** for each key you need

**Advantages**: Secure, encrypted, doesn't commit to git

### Option 2: .env File (For Local Development)

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` in your editor

3. Replace placeholder values with your actual keys:
   ```bash
   DATABASE_URL=postgresql://actual-connection-string
   SESSION_SECRET=actual-secret-here
   ```

4. Save the file

**⚠️ IMPORTANT**: Never commit `.env` to git! It's already in `.gitignore`.

### Option 3: Environment Variables (Production Hosting)

**For Vercel**:
1. Go to your project on Vercel
2. Click **Settings** > **Environment Variables**
3. Add each key with its value
4. Redeploy your app

**For Netlify**:
1. Go to **Site Settings** > **Build & Deploy** > **Environment**
2. Click **"Edit variables"**
3. Add each key-value pair
4. Redeploy

**For Railway/Render/Fly.io**:
- Navigate to Environment Variables section
- Add each key

---

## Required Keys

### 1. DATABASE_URL (REQUIRED)

**What it is**: Connection string for your PostgreSQL database

**Where to get it**:

#### Option A: Neon (Recommended - Free Tier)
1. Go to https://neon.tech/
2. Sign up for free account
3. Click **"Create Project"**
4. Choose region closest to you
5. Click **"Connection String"**
6. Copy the connection string (looks like):
   ```
   postgresql://username:password@ep-xxx-xxx.us-east-2.aws.neon.tech/dbname
   ```

#### Option B: Supabase (Free Tier)
1. Go to https://supabase.com/
2. Create new project
3. Go to **Settings** > **Database**
4. Copy **Connection String** > **URI**

#### Option C: ElephantSQL (Free Tier)
1. Go to https://www.elephantsql.com/
2. Create free account
3. Create new instance
4. Copy **URL** from details page

#### Option D: Local PostgreSQL
1. Install PostgreSQL locally
2. Create a database: `createdb privately`
3. Use: `postgresql://postgres:postgres@localhost:5432/privately`

**How to add**:
```bash
DATABASE_URL=postgresql://user:password@host:5432/database
```

---

### 2. SESSION_SECRET (REQUIRED)

**What it is**: Random string to encrypt user sessions

**How to generate**:

```bash
# Run this command in terminal:
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

This outputs something like:
```
a8f5f167f44f4964e6c998dee827110c8d8a2c4a8c8b2c4a8c8b2c4a8c8b2c4a
```

**How to add**:
```bash
SESSION_SECRET=a8f5f167f44f4964e6c998dee827110c8d8a2c4a8c8b2c4a8c8b2c4a8c8b2c4a
```

---

## Optional Keys by Feature

### ClickBank Integration

**Enables**: Affiliate product discovery, earnings tracking, ClickBank marketplace access

**Where to get keys**:

1. **Sign up at**: https://accounts.clickbank.com/
2. **Choose**: "I want to SELL products" for vendor OR "I want to PROMOTE products" for affiliate
3. **Get API Keys**:
   - Log in to ClickBank
   - Navigate to **Settings** > **My Account** > **API Settings**
   - Click **"Create New API Key"**
   - Copy the **Developer Key** → This is your `CLICKBANK_API_KEY`
   - Copy the **Clerk Key** → This is your `CLICKBANK_CLERK_KEY`
4. **Get Account ID**:
   - Your account nickname is shown in the top-right corner
   - Example: if your nickname is "mystore123", use that

**How to add**:
```bash
CLICKBANK_API_KEY=DEV1234567890ABCDEF
CLICKBANK_CLERK_KEY=CLERK1234567890ABCDEF
CLICKBANK_ACCOUNT_ID=mystore123
```

**Cost**: Free to sign up, transaction fees apply on sales

---

### Ayrshare - Social Media Posting

**Enables**: Auto-post to Twitter, Facebook, Instagram, LinkedIn, TikTok, etc.

**Where to get key**:

1. **Sign up at**: https://www.ayrshare.com/
2. **Choose a plan**:
   - **Free**: 5 posts/month (good for testing)
   - **Starter**: $9.99/month - 100 posts
   - **Growth**: $29.99/month - 500 posts
3. **Get API Key**:
   - After signing up, go to **Dashboard**
   - Click **"API Keys"** in sidebar
   - Click **"Create New Key"**
   - Copy your API key

**How to add**:
```bash
AYRSHARE_API_KEY=AYRSHR-XXXX-XXXX-XXXX-XXXXXXXXXXXX
```

**Connect Social Accounts**:
1. In Ayrshare dashboard, click **"Social Accounts"**
2. Click **"Add Account"** for each platform
3. Authorize each social media account

---

### ShareASale Affiliate Network

**Enables**: ShareASale product promotion and earnings tracking

**Where to get keys**:

1. **Sign up at**: https://account.shareasale.com/shareasale.cfm?task=apply
2. **Get approved** (may take 24-48 hours)
3. **Get API credentials**:
   - Log in to ShareASale
   - Go to **Tools** > **API / Integration**
   - Click **"Request API Access"**
   - Once approved, you'll see:
     - **API Token**
     - **API Secret**
     - **Affiliate ID** (shown in top right)

**How to add**:
```bash
SHAREASALE_API_TOKEN=your-token-here
SHAREASALE_API_SECRET=your-secret-here
SHAREASALE_AFFILIATE_ID=123456
```

---

### CJ Affiliate (Commission Junction)

**Enables**: CJ affiliate network integration

**Where to get key**:

1. **Sign up at**: https://signup.cj.com/member/signup/publisher/
2. **Get approved** as a publisher
3. **Get API key**:
   - Log in to CJ
   - Go to **Account** > **Web Services**
   - Click **"Generate Personal Access Token"**
   - Copy your **API Key**
   - Find your **Website ID** in Account settings

**How to add**:
```bash
CJ_API_KEY=your-cj-api-key
CJ_WEBSITE_ID=your-website-id
```

---

### Email Service (SendGrid, Mailgun, or SMTP)

**Enables**: Transactional emails (welcome, notifications, password reset)

#### Option A: SendGrid (Recommended)

1. **Sign up at**: https://signup.sendgrid.com/
2. **Free tier**: 100 emails/day forever
3. **Get API key**:
   - Go to **Settings** > **API Keys**
   - Click **"Create API Key"**
   - Choose **"Full Access"**
   - Copy the key (shown only once!)

**How to add**:
```bash
SENDGRID_API_KEY=SG.xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
EMAIL_FROM=noreply@yourdomain.com
```

#### Option B: Mailgun

1. **Sign up at**: https://www.mailgun.com/
2. **Free tier**: 5,000 emails/month for 3 months
3. **Get credentials**:
   - Go to **Settings** > **API Keys**
   - Copy **Private API Key**
   - Copy your **Domain** from Sending > Domains

**How to add**:
```bash
MAILGUN_API_KEY=key-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
MAILGUN_DOMAIN=mg.yourdomain.com
```

#### Option C: Gmail SMTP

1. Enable **2-Factor Authentication** on your Google account
2. Generate **App Password**:
   - Go to https://myaccount.google.com/apppasswords
   - Create app password for "Mail"
   - Copy the 16-character password

**How to add**:
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-char-app-password
```

---

### OpenAI (GPT) - AI Content Generation

**Enables**: AI-powered blog posts, social media content, product descriptions

**Where to get key**:

1. **Sign up at**: https://platform.openai.com/
2. **Add payment method** (required even for free tier)
3. **Pricing**: Pay-as-you-go
   - GPT-3.5-turbo: ~$0.002 per request
   - GPT-4: ~$0.03 per request
4. **Get API key**:
   - Go to https://platform.openai.com/api-keys
   - Click **"Create new secret key"**
   - Copy the key (shown only once!)

**How to add**:
```bash
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

---

### Stripe Payment Processing

**Enables**: Direct payments (alternative to ClickBank)

**Where to get keys**:

1. **Sign up at**: https://stripe.com/
2. **Get test keys** (for development):
   - Go to https://dashboard.stripe.com/test/apikeys
   - Copy **Publishable key** (starts with `pk_test_`)
   - Copy **Secret key** (starts with `sk_test_`)
3. **Get live keys** (for production):
   - Switch to live mode
   - Copy **Publishable key** (starts with `pk_live_`)
   - Copy **Secret key** (starts with `sk_live_`)

**How to add**:
```bash
# Test mode (for development)
STRIPE_PUBLIC_KEY=pk_test_YOUR_PUBLISHABLE_KEY_HERE
STRIPE_SECRET_KEY=sk_test_YOUR_SECRET_KEY_HERE

# Production mode (when ready to go live)
# STRIPE_PUBLIC_KEY=pk_live_YOUR_PUBLISHABLE_KEY_HERE
# STRIPE_SECRET_KEY=sk_live_YOUR_SECRET_KEY_HERE
```

---

### Google Analytics

**Enables**: Website traffic analytics

**Where to get key**:

1. **Sign up at**: https://analytics.google.com/
2. **Create property** for your app
3. **Get Measurement ID**:
   - Go to **Admin** > **Data Streams**
   - Click your web stream
   - Copy **Measurement ID** (looks like `G-XXXXXXXXXX`)

**How to add**:
```bash
GA_TRACKING_ID=G-XXXXXXXXXX
```

---

### AWS S3 (File Storage)

**Enables**: File uploads, backups, image storage

**Where to get keys**:

1. **Sign up at**: https://aws.amazon.com/
2. **Create IAM user**:
   - Go to IAM Console
   - Click **Users** > **Add User**
   - Enable **Programmatic access**
   - Attach **AmazonS3FullAccess** policy
3. **Copy credentials**:
   - **Access Key ID**
   - **Secret Access Key**
4. **Create S3 bucket**:
   - Go to S3 Console
   - Click **Create Bucket**
   - Choose region
   - Copy bucket name

**How to add**:
```bash
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_REGION=us-east-1
AWS_S3_BUCKET=my-privately-app-bucket
```

---

## Security Best Practices

### ✅ DO:
- Use environment variables or secrets management
- Generate strong random values for SESSION_SECRET
- Use different keys for development and production
- Rotate API keys periodically
- Restrict API key permissions to minimum required
- Monitor API usage for anomalies

### ❌ DON'T:
- Commit `.env` file to git
- Share API keys in public forums or chat
- Use the same SESSION_SECRET across multiple apps
- Hard-code keys in your source code
- Use production keys in development

### Verify .gitignore

Make sure your `.gitignore` includes:
```
.env
.env.local
.env.*.local
```

---

## Testing Your Configuration

After adding your keys, test that everything works:

```bash
# 1. Install dependencies
npm install

# 2. Run database migrations
npm run db:push

# 3. Start the dev server
npm run dev
```

Check the console for any errors related to missing or invalid keys.

---

## Getting Help

**Key not working?**
1. Double-check for typos (no extra spaces)
2. Verify the key hasn't expired
3. Check API service status page
4. Review API rate limits

**Free tier limits exceeded?**
- Most services offer pay-as-you-go pricing
- Upgrade your plan on the service's website

**Need a specific integration?**
- Check the service's documentation
- Look for "API" or "Developer" sections

---

## Summary Table

| Service | Required? | Free Tier | Key Location |
|---------|-----------|-----------|--------------|
| PostgreSQL | ✅ Yes | ✅ Yes | Neon, Supabase, ElephantSQL |
| Session Secret | ✅ Yes | N/A | Generate with crypto |
| ClickBank | ❌ Optional | ✅ Yes | ClickBank Account > API Settings |
| Ayrshare | ❌ Optional | ✅ Yes (5/mo) | Ayrshare Dashboard > API Keys |
| SendGrid | ❌ Optional | ✅ Yes (100/day) | SendGrid > API Keys |
| OpenAI | ❌ Optional | ❌ No | OpenAI Platform > API Keys |
| Stripe | ❌ Optional | ✅ Yes | Stripe Dashboard > API Keys |
| AWS S3 | ❌ Optional | ✅ Yes (5GB) | AWS IAM > Users |

---

For more detailed deployment instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).
