# ============================================
# Complete Deployment Guide
# ============================================

## All Available Deployment Methods

This repository includes configurations and scripts for deploying to multiple platforms. Choose the method that works best for you.

---

## 📦 Method 1: Manual Package Upload

**Best for**: Self-hosting, VPS, custom servers

### Build Production Packages

```bash
./build-production.sh
```

This creates:
- `production-packages/main-app/` - Full app (uncompressed)
- `production-packages/main-app.tar.gz` - Linux/Mac package
- `production-packages/main-app.zip` - Windows package
- `production-packages/resale-app/` - Resale version
- `production-packages/DEPLOYMENT_INSTRUCTIONS.md` - Detailed guide

### Upload & Deploy

1. **Upload** package to your server (FTP, SCP, hosting panel)
2. **Extract** the archive
3. **Set environment variables** (copy .env.example to .env)
4. **Run**: `./start.sh` (Linux/Mac) or `start.bat` (Windows)

See `production-packages/DEPLOYMENT_INSTRUCTIONS.md` for full details.

---

## 📱 Method 2: Mobile Deployment (Phone/Tablet)

**Best for**: Running on mobile devices, app stores

### Build Mobile Packages

```bash
./build-mobile.sh
```

This creates:
- `mobile-packages/pwa/` - Progressive Web App
- `mobile-packages/android/` - Android configuration
- `mobile-packages/IOS_DEPLOYMENT.md` - iPhone guide
- `mobile-packages/QUICK_DEPLOY_TO_PHONE.md` - Quick start

### Deploy to Phone (Easiest - PWA)

1. Deploy app to any hosting (Vercel, Netlify, etc.)
2. On phone, open deployed URL in browser
3. **iPhone**: Safari → Share → Add to Home Screen
4. **Android**: Chrome → Menu → Install app

See `mobile-packages/QUICK_DEPLOY_TO_PHONE.md` for details.

### Build Android APK

```bash
npm install -g @bubblewrap/cli
bubblewrap init --manifest https://your-deployed-url.com/manifest.json
bubblewrap build
```

Transfer APK to phone and install.

---

## ☁️ Method 3: Vercel (One Command)

**Best for**: Quick deployment, GitHub integration

### Deploy

```bash
npm install -g vercel
vercel --prod
```

### Add Environment Variables

```bash
vercel env add DATABASE_URL
vercel env add SESSION_SECRET
# Add other keys as needed
```

Or add them in Vercel dashboard: Settings → Environment Variables

**Configuration**: `vercel.json` (already included)

---

## 🌐 Method 4: Netlify

**Best for**: Static-first apps, GitHub integration

### Deploy

```bash
npm install -g netlify-cli
npm run build
netlify deploy --prod
```

Add environment variables in Netlify dashboard.

**Configuration**: `netlify.toml` (already included)

---

## 🐳 Method 5: Docker

**Best for**: Containerized deployments, consistent environments

### Build Docker Image

```bash
docker build -t privately-app .
```

### Run with Docker

```bash
docker run -p 3000:3000 \
  -e DATABASE_URL=your-db-url \
  -e SESSION_SECRET=your-secret \
  privately-app
```

### Or Use Docker Compose

```bash
# Edit docker-compose.yml with your environment variables
docker-compose up -d
```

Includes PostgreSQL database automatically.

**Configuration**: `Dockerfile` and `docker-compose.yml` (already included)

---

## 🚂 Method 6: Railway

**Best for**: Full-stack apps with database

### Deploy from GitHub

1. Go to https://railway.app
2. Click "New Project" → "Deploy from GitHub repo"
3. Select this repository
4. Railway auto-detects configuration
5. Add environment variables in dashboard

### Or Use Railway CLI

```bash
npm install -g @railway/cli
railway login
railway init
railway up
```

---

## 🎨 Method 7: Render

**Best for**: Free tier hosting

### Deploy from GitHub

1. Go to https://render.com
2. New → Web Service
3. Connect GitHub repo
4. Build command: `npm run build`
5. Start command: `node dist/index.cjs`
6. Add environment variables

---

## 🔧 Method 8: Custom VPS (DigitalOcean, Linode, AWS)

**Best for**: Full control, custom setup

### Steps

1. **Create VPS** (Ubuntu 22.04 recommended)

2. **Connect via SSH**:
   ```bash
   ssh root@your-server-ip
   ```

3. **Install Node.js**:
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

4. **Upload build package**:
   ```bash
   scp -r production-packages/main-app/ root@your-server-ip:/var/www/
   ```

5. **Install PM2** (process manager):
   ```bash
   sudo npm install -g pm2
   ```

6. **Start app**:
   ```bash
   cd /var/www/main-app
   cp .env.example .env
   nano .env  # Add your API keys
   pm2 start dist/index.cjs --name privately
   pm2 save
   pm2 startup
   ```

7. **Configure nginx** (optional, for domain):
   ```bash
   sudo apt install nginx
   # Configure reverse proxy to localhost:3000
   ```

---

## 🌍 Method 9: GitHub Actions (CI/CD)

**Best for**: Automated deployments on git push

GitHub Actions workflows can deploy to any platform automatically.

### Example: Auto-deploy to Vercel on push

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Vercel
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID}}
          vercel-project-id: ${{ secrets.PROJECT_ID}}
```

---

## 🔑 Environment Variables Setup

**All deployment methods require these environment variables:**

### Required

- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Random secret key (generate with `openssl rand -hex 32`)

### Optional (for full features)

- `CLICKBANK_API_KEY` - Your ClickBank Developer API key
- `CLICKBANK_CLERK_KEY` - Your ClickBank Clerk API key
- `CLICKBANK_ACCOUNT_ID` - Your ClickBank vendor nickname
- `AYRSHARE_API_KEY` - For social media automation
- `OPENAI_API_KEY` - For AI content generation

### How to Add

**Option 1**: Platform dashboard (Vercel, Netlify, Railway, etc.)
**Option 2**: `.env` file (for VPS, Docker, local)
**Option 3**: After deployment, use `/keys` page

---

## 📊 Comparison Table

| Method | Difficulty | Cost | Best For |
|--------|-----------|------|----------|
| Manual Package | Medium | Varies | Self-hosting |
| Mobile (PWA) | Easy | Free | Phone/tablet |
| Vercel | Easy | Free tier | Quick deploy |
| Netlify | Easy | Free tier | Static-first |
| Docker | Medium | Varies | Containers |
| Railway | Easy | Free tier | Full-stack |
| Render | Easy | Free tier | Budget hosting |
| VPS | Hard | $5-20/mo | Full control |
| GitHub Actions | Medium | Free | Auto-deploy |

---

## 🎯 Recommended by Use Case

**Want it on your phone now?**
→ Build mobile package, deploy to Vercel, add to home screen

**Want to test locally first?**
→ Build production package, run locally

**Want free cloud hosting?**
→ Vercel or Netlify (one command)

**Want full control?**
→ Docker + VPS

**Want to sell the app?**
→ Build production package, deploy resale-app, list on ClickBank

---

## 🆘 Need Help?

1. **Quick start**: Run `./build-production.sh` for packages
2. **Mobile**: Run `./build-mobile.sh` for phone deployment
3. **Cloud**: Use Vercel/Netlify for fastest deployment
4. **Read guides**: Each package includes detailed instructions

All configurations are already set up - just choose your method and deploy!
