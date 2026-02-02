# GitHub Actions - Raspberry Pi Auto-Deployment Setup

This guide shows how to set up automatic deployment from GitHub to your Raspberry Pi whenever you push code.

## 🎯 What This Does

Every time you push to the `main` branch, GitHub will automatically:
1. ✅ Build your application
2. ✅ Run security checks
3. ✅ Deploy to your Raspberry Pi via SSH
4. ✅ Restart the application
5. ✅ Verify it's running
6. ✅ Rollback if deployment fails

## 📋 Prerequisites

- Raspberry Pi with the app already deployed (see `RASPBERRY_PI_DEPLOYMENT.md`)
- GitHub repository access
- SSH access to Raspberry Pi

---

## 🚀 Setup Instructions (10 Minutes)

### Step 1: Generate SSH Key for GitHub Actions

On your **Raspberry Pi**, create a dedicated SSH key for deployments:

```bash
# SSH into your Raspberry Pi
ssh pi@raspberrypi.local

# Generate SSH key (no passphrase)
ssh-keygen -t ed25519 -C "github-actions-deploy" -f ~/.ssh/github-actions -N ""

# Add the key to authorized_keys
cat ~/.ssh/github-actions.pub >> ~/.ssh/authorized_keys

# Display the private key (you'll need this for GitHub)
cat ~/.ssh/github-actions
```

**Copy the entire private key** (including `-----BEGIN` and `-----END` lines).

### Step 2: Configure GitHub Secrets

1. Go to your GitHub repository
2. Click **Settings** → **Secrets and variables** → **Actions**
3. Click **New repository secret**

Add these secrets:

#### Secret 1: RASPBERRY_PI_HOST
- **Name**: `RASPBERRY_PI_HOST`
- **Value**: Your Raspberry Pi's IP address or hostname
  - Example: `192.168.1.100` (local network)
  - Example: `raspberrypi.local` (local network)
  - Example: `your-domain.com` (if using dynamic DNS)

#### Secret 2: RASPBERRY_PI_USER
- **Name**: `RASPBERRY_PI_USER`
- **Value**: `pi` (or your username)

#### Secret 3: RASPBERRY_PI_SSH_KEY
- **Name**: `RASPBERRY_PI_SSH_KEY`
- **Value**: Paste the entire private key from Step 1

#### Secret 4: RASPBERRY_PI_PORT (Optional)
- **Name**: `RASPBERRY_PI_PORT`
- **Value**: `22` (or your custom SSH port)

### Step 3: Enable GitHub Actions

The workflow file is already in `.github/workflows/deploy-to-raspberry-pi.yml`.

To enable it:
1. Push the workflow file to GitHub:
   ```bash
   git add .github/workflows/deploy-to-raspberry-pi.yml
   git commit -m "Add Raspberry Pi auto-deployment workflow"
   git push origin main
   ```

2. Check GitHub Actions:
   - Go to your repository on GitHub
   - Click **Actions** tab
   - You should see the workflow running!

### Step 4: Verify Deployment

```bash
# On GitHub: Actions tab → Click the running workflow → Watch the logs

# On Raspberry Pi: Check the application
ssh pi@raspberrypi.local
pm2 status
pm2 logs affiliate-app
```

---

## 📊 How It Works

### Automatic Deployment Flow

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Developer pushes code to 'main' branch                   │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. GitHub Actions triggers deployment workflow              │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. Build & Test on GitHub servers                           │
│    - npm ci (install dependencies)                           │
│    - npm run check (TypeScript validation)                   │
│    - npm run build (compile application)                     │
│    - npm audit (security check)                              │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. SSH into Raspberry Pi                                    │
│    - Create backup of current version                        │
│    - Pull latest code from GitHub                            │
│    - Install dependencies                                    │
│    - Build application                                       │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. Restart application                                      │
│    - pm2 restart affiliate-app                               │
│    - Save PM2 configuration                                  │
└────────────────────┬────────────────────────────────────────┘
                     ▼
┌─────────────────────────────────────────────────────────────┐
│ 6. Verify deployment                                        │
│    - Check PM2 status                                        │
│    - Test health endpoint                                    │
│    - View logs                                               │
└────────────────────┬────────────────────────────────────────┘
                     ▼
        ┌────────────┴────────────┐
        ▼                         ▼
┌──────────────┐          ┌──────────────┐
│  ✅ Success  │          │  ❌ Failure  │
│  Deployed!   │          │  Rollback!   │
└──────────────┘          └──────────────┘
```

### Rollback on Failure

If deployment fails:
1. Automatically restores from latest backup
2. Rebuilds application
3. Restarts with working version
4. **Zero downtime!**

---

## 🎮 Manual Deployment

You can also trigger deployment manually:

1. Go to **Actions** tab on GitHub
2. Click **Deploy to Raspberry Pi** workflow
3. Click **Run workflow** button
4. Select branch (usually `main`)
5. Click **Run workflow**

---

## 🔍 Monitoring Deployments

### View Deployment Logs on GitHub

1. Go to repository → **Actions** tab
2. Click on the latest workflow run
3. Click **deploy** job
4. Expand steps to see detailed logs

### Check Deployment on Raspberry Pi

```bash
# View application status
pm2 status

# View application logs
pm2 logs affiliate-app

# View last 50 lines
pm2 logs affiliate-app --lines 50

# View only errors
pm2 logs affiliate-app --err
```

### View Deployment History

```bash
# On Raspberry Pi: Check backups
ls -lh ~/backups/

# Each backup is named: app-backup-YYYYMMDD_HHMMSS.tar.gz
# Last 5 backups are kept automatically
```

---

## 🛠 Troubleshooting

### Deployment Fails with "Permission denied"

```bash
# On Raspberry Pi: Check SSH key permissions
chmod 700 ~/.ssh
chmod 600 ~/.ssh/authorized_keys
chmod 600 ~/.ssh/github-actions

# Verify key was added
cat ~/.ssh/authorized_keys | grep github-actions
```

### Deployment Fails with "Host not found"

Check GitHub Secrets:
- Ensure `RASPBERRY_PI_HOST` is correct
- Try IP address instead of hostname
- Verify Raspberry Pi is online: `ping raspberrypi.local`

### Deployment Succeeds but App Doesn't Start

```bash
# SSH into Raspberry Pi
ssh pi@raspberrypi.local

# Check logs
pm2 logs affiliate-app --err --lines 50

# Common issues:
# 1. Environment variables missing
cat ~/.env

# 2. Database connection
echo $DATABASE_URL
psql $DATABASE_URL -c "SELECT 1"

# 3. Port already in use
sudo netstat -tulpn | grep 5000
pm2 restart affiliate-app
```

### Want to Test Without Deploying

You can test the workflow locally using `act`:

```bash
# Install act (GitHub Actions local runner)
curl https://raw.githubusercontent.com/nektos/act/master/install.sh | sudo bash

# Run the workflow locally
act -j deploy
```

---

## ⚙️ Configuration Options

### Change Deployment Branch

Edit `.github/workflows/deploy-to-raspberry-pi.yml`:

```yaml
on:
  push:
    branches: [ main, production ]  # Add your branch
```

### Deploy Only on Tags

```yaml
on:
  push:
    tags:
      - 'v*'  # Deploy on version tags like v1.0.0
```

### Add Notifications

Add Slack, Discord, or email notifications on deployment success/failure:

```yaml
- name: Notify Slack
  if: always()
  uses: 8398a7/action-slack@v3
  with:
    status: ${{ job.status }}
    webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

### Change Backup Retention

Edit the cleanup step in workflow:

```bash
# Keep last 10 backups instead of 5
ls -t app-backup-*.tar.gz | tail -n +11 | xargs -r rm
```

---

## 🔒 Security Best Practices

### 1. Use Dedicated SSH Key
✅ **DO**: Create a separate SSH key for GitHub Actions  
❌ **DON'T**: Use your personal SSH key

### 2. Limit SSH Key Permissions

On Raspberry Pi, restrict the GitHub Actions key:

```bash
# Edit ~/.ssh/authorized_keys
nano ~/.ssh/authorized_keys

# Prepend to the github-actions key:
command="cd ~/Affiliateandsecurityapp && $SSH_ORIGINAL_COMMAND" ssh-ed25519 AAAA...
```

### 3. Use Firewall Rules

```bash
# Allow SSH only from GitHub Actions IPs
sudo ufw allow from 192.30.252.0/22 to any port 22
sudo ufw allow from 185.199.108.0/22 to any port 22
sudo ufw allow from 140.82.112.0/20 to any port 22
```

### 4. Monitor Deployment Activity

```bash
# View SSH login history
sudo journalctl -u ssh | grep github-actions

# View deployment logs
pm2 logs affiliate-app | grep -i deploy
```

### 5. Use Private Repository

Ensure your repository is **private** if it contains sensitive information.

---

## 📈 Advanced Features

### Multi-Environment Deployment

Deploy to different Raspberry Pis based on branch:

```yaml
jobs:
  deploy-staging:
    if: github.ref == 'refs/heads/staging'
    # Deploy to staging Raspberry Pi
    
  deploy-production:
    if: github.ref == 'refs/heads/main'
    # Deploy to production Raspberry Pi
```

### Health Check Endpoint

Add a health check to your app (recommended):

```typescript
// In server/index.ts
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});
```

Then the workflow can verify it's working!

### Deployment Notifications

Get notified when deployments happen:

```bash
# On Raspberry Pi: Send yourself an email or SMS
# Add to deployment script:
curl -X POST https://api.pushover.net/1/messages.json \
  -d "token=YOUR_TOKEN" \
  -d "user=YOUR_USER" \
  -d "message=App deployed successfully!"
```

---

## 📊 Deployment Metrics

Track deployment frequency and success rate:

```bash
# On GitHub: Actions tab shows:
- Total deployments
- Success rate
- Average deployment time
- Failure reasons

# On Raspberry Pi:
# Count deployments
ls ~/backups/ | wc -l

# Check deployment times
ls -lh ~/backups/
```

---

## 🎯 Benefits of Auto-Deployment

### Time Savings
- **Manual deployment**: 10-15 minutes
- **Auto deployment**: 0 minutes (happens automatically)
- **Savings**: ~2-3 hours/week if deploying multiple times daily

### Reliability
- ✅ Consistent deployment process every time
- ✅ Automatic rollback on failure
- ✅ No human error
- ✅ Automatic backups

### Productivity
- 🚀 Push code and it's live in 3-5 minutes
- 🚀 No manual SSH required
- 🚀 Deploy from anywhere (even your phone!)
- 🚀 Multiple deployments per day = faster iteration

---

## 🆘 Support

### Common Commands

```bash
# View workflow status
gh run list

# View latest workflow logs
gh run view --log

# Re-run failed workflow
gh run rerun <run-id>

# Cancel running workflow
gh run cancel <run-id>
```

### Useful Links

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [SSH Action Documentation](https://github.com/appleboy/ssh-action)
- [PM2 Documentation](https://pm2.keymetrics.io/)

---

## ✅ Verification Checklist

After setup, verify everything works:

- [ ] GitHub secrets configured correctly
- [ ] SSH key added to Raspberry Pi
- [ ] Workflow file committed to repository
- [ ] First deployment succeeded
- [ ] Application is running on Raspberry Pi
- [ ] Logs show no errors
- [ ] Can access app in browser
- [ ] Backup was created in `~/backups/`

---

## 🎉 You're All Set!

Now you can:
1. **Edit code** on your computer
2. **Push to GitHub**: `git push origin main`
3. **Wait 3-5 minutes** while GitHub deploys
4. **App is live** on your Raspberry Pi!

**No manual deployment ever again!** 🚀

The workflow runs automatically every time you push code. Your Raspberry Pi will always have the latest version, and if something goes wrong, it automatically rolls back to the last working version.

**Start coding and let GitHub handle the deployment!** 💻
