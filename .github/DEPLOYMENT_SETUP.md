# GitHub Actions + Vercel Deployment Setup Guide

This repository is configured for automatic deployment to Vercel via GitHub Actions.

## 🚀 What's Configured

### Workflows

1. **deploy-vercel.yml** - Deploys main app on every push to main/master
2. **deploy-resale.yml** - Deploys resale app when resale_app/ changes
3. **build.yml** - Runs builds and tests on all pushes

### Auto-Deployment Features

- ✅ Automatic deployment on git push
- ✅ Preview deployments for pull requests
- ✅ Production deployment to main branch
- ✅ Build artifacts uploaded
- ✅ Deployment URLs commented on PRs
- ✅ Build summaries in GitHub Actions

---

## 📋 Setup Instructions

### Step 1: Get Vercel Tokens

1. **Go to Vercel Dashboard**: https://vercel.com/account/tokens

2. **Create a new token**:
   - Click "Create Token"
   - Name: `GitHub Actions`
   - Scope: Full Account
   - Copy the token (you'll need it in Step 2)

3. **Get your Organization ID**:
   - Go to https://vercel.com/account
   - Under "Your ID", copy the ID

4. **Get your Project IDs**:
   
   **Option A: Create projects in Vercel first**
   - Go to https://vercel.com/new
   - Import this GitHub repository
   - After creation, go to Settings → General
   - Copy "Project ID"
   - Do this for both main app and resale app
   
   **Option B: Let workflow create them**
   - Run `vercel` in your project directory
   - Follow prompts to create project
   - Get project ID from `.vercel/project.json`

### Step 2: Add GitHub Secrets

1. **Go to your GitHub repository**

2. **Navigate to**: Settings → Secrets and variables → Actions

3. **Add these secrets** (click "New repository secret"):

   - **Name**: `VERCEL_TOKEN`
     - **Value**: The token from Step 1.2
   
   - **Name**: `VERCEL_ORG_ID`
     - **Value**: Your Organization ID from Step 1.3
   
   - **Name**: `VERCEL_PROJECT_ID`
     - **Value**: Project ID for main app
   
   - **Name**: `VERCEL_PROJECT_ID_RESALE`
     - **Value**: Project ID for resale app

### Step 3: Add Environment Variables to Vercel

1. **Go to Vercel Dashboard**: https://vercel.com

2. **Select your project** (main app)

3. **Go to**: Settings → Environment Variables

4. **Add these variables**:

   **Required**:
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `SESSION_SECRET` - Random secret (generate: `openssl rand -hex 32`)

   **Optional** (for full features):
   - `CLICKBANK_API_KEY`
   - `CLICKBANK_CLERK_KEY`
   - `CLICKBANK_ACCOUNT_ID`
   - `AYRSHARE_API_KEY`
   - `OPENAI_API_KEY`

5. **Repeat for resale app project**

### Step 4: Test Deployment

1. **Make a small change** and push to GitHub:
   ```bash
   echo "# Test" >> README.md
   git add README.md
   git commit -m "Test deployment"
   git push
   ```

2. **Watch GitHub Actions**:
   - Go to GitHub → Actions tab
   - You'll see the workflow running
   - Click on it to see progress

3. **Check deployment**:
   - After success, you'll see deployment URL in the workflow
   - Also posted as comment if it's a PR

---

## 🎯 How It Works

### Automatic Deployments

**Every time you push to main/master**:
1. GitHub Actions triggers
2. Code is built automatically
3. Deployed to Vercel production
4. You get a deployment URL

**Every time you open a Pull Request**:
1. Preview deployment created
2. Unique URL for testing
3. URL posted as PR comment

### Manual Deployment

You can also trigger deployment manually:

1. Go to GitHub → Actions
2. Select "Deploy to Vercel" workflow
3. Click "Run workflow"
4. Choose branch
5. Click "Run workflow"

---

## 📁 Project Structure

```
.github/
└── workflows/
    ├── deploy-vercel.yml    # Main app deployment
    ├── deploy-resale.yml    # Resale app deployment
    └── build.yml            # Build and test
```

### Main App Deployment

**Triggers on**:
- Push to main/master
- Pull requests to main/master

**Deploys to**: Your main Vercel project

### Resale App Deployment

**Triggers on**:
- Changes to `resale_app/` directory
- Manual workflow dispatch

**Deploys to**: Separate Vercel project (for ClickBank sales)

---

## 🔧 Configuration Files

### vercel.json

Already configured for production deployment:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "dist/index.cjs",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "dist/index.cjs"
    }
  ]
}
```

### GitHub Actions Secrets

Required secrets (add to GitHub):

- `VERCEL_TOKEN` - Vercel API token
- `VERCEL_ORG_ID` - Your Vercel organization ID
- `VERCEL_PROJECT_ID` - Main app project ID
- `VERCEL_PROJECT_ID_RESALE` - Resale app project ID

---

## 🚨 Troubleshooting

### "VERCEL_TOKEN is not set"

**Solution**: Add VERCEL_TOKEN to GitHub Secrets (Settings → Secrets)

### "Project not found"

**Solution**: 
1. Make sure VERCEL_PROJECT_ID is correct
2. Create project in Vercel first
3. Or run `vercel` locally to initialize

### "Build failed"

**Solution**:
1. Check GitHub Actions logs for errors
2. Test build locally: `npm run build`
3. Make sure all dependencies are in package.json

### "Environment variables not working"

**Solution**: Add them to Vercel project settings, not GitHub secrets
- Vercel Dashboard → Project → Settings → Environment Variables

---

## 📊 Deployment Status

### Check Deployment Status

1. **GitHub Actions tab**: See all deployments
2. **Vercel Dashboard**: https://vercel.com/dashboard
3. **Deployment URLs**: Posted in workflow output

### Rollback Deployment

If something goes wrong:

1. **In Vercel Dashboard**:
   - Go to Deployments
   - Find previous working deployment
   - Click "..." → "Promote to Production"

2. **Or revert in GitHub**:
   ```bash
   git revert HEAD
   git push
   ```
   New deployment will be triggered automatically

---

## 🎉 Benefits

✅ **Automatic deployment** - Push and deploy
✅ **Preview environments** - Test PRs before merging
✅ **Zero configuration** - Already set up
✅ **Fast builds** - Optimized for speed
✅ **Rollback support** - Easy to undo
✅ **Free tier** - Vercel's hobby plan is free

---

## 📞 Quick Reference

### Deploy Main App
```bash
git add .
git commit -m "Your changes"
git push origin main
```

### Deploy Resale App
```bash
# Make changes in resale_app/
git add resale_app/
git commit -m "Update resale app"
git push origin main
```

### Check Deployment
- GitHub: https://github.com/your-username/your-repo/actions
- Vercel: https://vercel.com/dashboard

### Environment Variables
- Add in Vercel Dashboard → Settings → Environment Variables
- NOT in GitHub Secrets (those are for Vercel API tokens only)

---

## ✅ Next Steps

1. ✅ Follow setup instructions above
2. ✅ Add GitHub secrets
3. ✅ Add Vercel environment variables
4. ✅ Push to GitHub
5. ✅ Watch automatic deployment
6. ✅ Visit your deployed URL!

**Everything is configured and ready to use!**
