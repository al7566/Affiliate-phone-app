# Raspberry Pi Deployment Guide

Complete guide to deploying the Affiliate & Security App on Raspberry Pi with self-healing automation.

## 🎯 Overview

This guide shows how to deploy the application on a Raspberry Pi (3B+, 4, or 5) with:
- ✅ **Self-healing automation** (health checks every 5 minutes)
- ✅ **Auto-recovery** when issues detected
- ✅ **Auto-start on boot** (systemd service)
- ✅ **Production-ready** setup with PM2
- ✅ **Monitoring** and logging
- ✅ **Low power consumption** (ideal for 24/7 operation)

## 📋 Requirements

### Hardware
- **Raspberry Pi 3B+ or newer** (4GB RAM recommended for Pi 4/5)
- **32GB+ microSD card** (Class 10 or better)
- **Stable internet connection**
- **Power supply** (official recommended)

### Software
- **Raspberry Pi OS** (64-bit, Bookworm or newer)
- **Node.js 20.x or 22.x**
- **PostgreSQL** (local or remote)

---

## 🚀 Quick Deployment (30 Minutes)

### Step 1: Prepare Raspberry Pi (10 min)

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install required packages
sudo apt install -y git curl build-essential

# Install Node.js 20.x (LTS)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs

# Verify installation
node --version  # Should be v20.x or v22.x
npm --version
```

### Step 2: Install PostgreSQL (5 min)

**Option A: Local PostgreSQL on Raspberry Pi**
```bash
# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Start PostgreSQL
sudo systemctl start postgresql
sudo systemctl enable postgresql

# Create database and user
sudo -u postgres psql <<EOF
CREATE DATABASE affiliateapp;
CREATE USER appuser WITH PASSWORD 'your_secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE affiliateapp TO appuser;
\c affiliateapp
GRANT ALL ON SCHEMA public TO appuser;
EOF

# Get connection string
echo "DATABASE_URL=postgresql://appuser:your_secure_password_here@localhost:5432/affiliateapp"
```

**Option B: Use Free Remote PostgreSQL (Recommended for Pi 3)**
```bash
# Use Neon.tech (free tier) to save Raspberry Pi resources
# Visit: https://neon.tech
# Create database and copy the DATABASE_URL
```

### Step 3: Clone and Setup Application (5 min)

```bash
# Clone repository
cd ~
git clone https://github.com/al7566/Affiliateandsecurityapp.git
cd Affiliateandsecurityapp

# Install dependencies
npm ci --production

# Create environment file
cp .env.example .env
nano .env
```

**Edit `.env` file:**
```bash
# Required
DATABASE_URL=postgresql://appuser:password@localhost:5432/affiliateapp
ENCRYPTION_SECRET=$(openssl rand -hex 32)
NODE_ENV=production
PORT=5000

# Optional (for full features)
CLICKBANK_SECRET_KEY=your_clickbank_secret
AYRSHARE_API_KEY=your_ayrshare_key
AYRSHARE_PROFILE_KEY=your_profile_key
```

### Step 4: Build Application (5 min)

```bash
# Build TypeScript application
npm run build

# Test the build
npm start
# Press Ctrl+C after verifying it starts successfully
```

### Step 5: Install PM2 for Production (5 min)

```bash
# Install PM2 globally
sudo npm install -g pm2

# Start application with PM2
pm2 start npm --name "affiliate-app" -- start

# Configure PM2 to start on boot
pm2 startup
# Copy and run the command it outputs (sudo env PATH=...)
pm2 save

# Check status
pm2 status
pm2 logs affiliate-app --lines 20
```

---

## 🔧 Self-Healing System Configuration

### Built-in Self-Healing Features

The application **already includes** comprehensive self-healing automation in `server/automation.ts`:

#### 1. Health Checks (Every 5 Minutes)
```typescript
// Runs automatically when app starts
// Located in server/automation.ts lines 900-905
setInterval(async () => {
  await performHealthCheck();
}, 5 * 60 * 1000); // Every 5 minutes
```

**What it monitors:**
- ✅ Database connectivity
- ✅ Ayrshare API health
- ✅ ClickBank integration
- ✅ Automation processes
- ✅ Memory usage
- ✅ Disk space

#### 2. Auto-Recovery (When Issues Detected)
```typescript
// Auto-recovery logic in server/automation.ts lines 780-853
// Automatically handles:
- Database reconnection
- API retry with exponential backoff
- Service restarts
- Circuit breaker activation
```

**Recovery Actions:**
- 🔄 **Database down**: Attempts reconnection every 30 seconds
- 🔄 **API failures**: Retries with backoff (3 attempts)
- 🔄 **Memory issues**: Triggers garbage collection
- 🔄 **Service failures**: Restarts affected services

#### 3. Content Optimization (Every 30 Minutes)
- Auto-discovers new products
- Refreshes content
- Optimizes posting strategies
- Updates performance metrics

### Viewing Health Status

```bash
# View real-time logs
pm2 logs affiliate-app

# Monitor health checks
pm2 logs affiliate-app | grep "Health Check"

# Check application status
pm2 status
```

### Manual Health Check

You can trigger a manual health check:

```bash
# SSH into Raspberry Pi
ssh pi@raspberrypi.local

# View health status in logs
pm2 logs affiliate-app --lines 50 | grep -i health
```

---

## 📊 Monitoring Setup

### PM2 Monitoring

```bash
# Real-time monitoring
pm2 monit

# CPU and Memory usage
pm2 status

# Detailed logs
pm2 logs affiliate-app --lines 100

# Application info
pm2 info affiliate-app
```

### System Resource Monitoring

```bash
# Install system monitoring tools
sudo apt install -y htop

# Monitor resources
htop

# Check disk space
df -h

# Check memory
free -h
```

### Log Rotation

```bash
# Configure PM2 log rotation
pm2 install pm2-logrotate

# Configure rotation (keep last 7 days)
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
```

---

## 🔄 Auto-Start on Boot

### Systemd Service (Alternative to PM2)

If you prefer systemd over PM2:

```bash
# Create systemd service
sudo nano /etc/systemd/system/affiliate-app.service
```

**Service file content:**
```ini
[Unit]
Description=Affiliate and Security App
After=network.target postgresql.service

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/Affiliateandsecurityapp
Environment=NODE_ENV=production
EnvironmentFile=/home/pi/Affiliateandsecurityapp/.env
ExecStart=/usr/bin/npm start
Restart=always
RestartSec=10
StandardOutput=syslog
StandardError=syslog
SyslogIdentifier=affiliate-app

[Install]
WantedBy=multi-user.target
```

**Enable and start service:**
```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable service
sudo systemctl enable affiliate-app

# Start service
sudo systemctl start affiliate-app

# Check status
sudo systemctl status affiliate-app

# View logs
sudo journalctl -u affiliate-app -f
```

---

## 🌐 Network Configuration

### Local Network Access

```bash
# Find Raspberry Pi IP address
hostname -I

# Access application
# From any device on your network:
http://192.168.1.XXX:5000
```

### Port Forwarding (Access from Internet)

1. **Find your router admin page** (usually 192.168.1.1)
2. **Setup port forwarding:**
   - External Port: 80 or 443
   - Internal Port: 5000
   - Internal IP: Your Raspberry Pi IP
3. **Use Dynamic DNS** (e.g., DuckDNS) if your ISP uses dynamic IPs

### Optional: Reverse Proxy with Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/affiliate-app
```

**Nginx configuration:**
```nginx
server {
    listen 80;
    server_name your-domain.com;  # or raspberrypi.local

    location / {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

**Enable configuration:**
```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/affiliate-app /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Restart Nginx
sudo systemctl restart nginx
```

---

## 🔒 Security Hardening

### Firewall Setup

```bash
# Install UFW (Uncomplicated Firewall)
sudo apt install -y ufw

# Allow SSH (important!)
sudo ufw allow ssh

# Allow application port
sudo ufw allow 5000/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

### Automatic Security Updates

```bash
# Install unattended-upgrades
sudo apt install -y unattended-upgrades

# Enable automatic updates
sudo dpkg-reconfigure -plow unattended-upgrades
```

### SSH Security

```bash
# Change default SSH port (optional but recommended)
sudo nano /etc/ssh/sshd_config
# Change: Port 22 to Port 2222

# Disable root login
# Change: PermitRootLogin yes to PermitRootLogin no

# Restart SSH
sudo systemctl restart ssh
```

---

## 🛠 Maintenance

### Daily Checks (Automated)

The app automatically performs these every 5 minutes:
- ✅ Database connectivity
- ✅ API health
- ✅ Service status
- ✅ Auto-recovery if needed

### Weekly Manual Checks

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Check disk space
df -h

# Check application status
pm2 status

# View recent errors
pm2 logs affiliate-app --err --lines 50

# Restart if needed
pm2 restart affiliate-app
```

### Backup Strategy

```bash
# Backup database (if local PostgreSQL)
sudo -u postgres pg_dump affiliateapp > ~/backup-$(date +%Y%m%d).sql

# Backup application files
tar -czf ~/app-backup-$(date +%Y%m%d).tar.gz ~/Affiliateandsecurityapp

# Copy to external storage or cloud
# Consider using rclone for automated cloud backups
```

---

## 🐛 Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs affiliate-app --lines 50

# Check environment variables
cat .env

# Rebuild application
npm run build

# Restart
pm2 restart affiliate-app
```

### Database Connection Issues

```bash
# Check PostgreSQL status (if local)
sudo systemctl status postgresql

# Test database connection
psql $DATABASE_URL -c "SELECT 1"

# Check environment variable
echo $DATABASE_URL
```

### High Memory Usage

```bash
# Check memory
free -h

# Restart application to clear memory
pm2 restart affiliate-app

# Increase swap if needed (for Pi 3)
sudo dphys-swapfile swapoff
sudo nano /etc/dphys-swapfile
# Change CONF_SWAPSIZE=100 to CONF_SWAPSIZE=1024
sudo dphys-swapfile setup
sudo dphys-swapfile swapon
```

### Slow Performance

```bash
# Check CPU temperature
vcgencmd measure_temp

# If overheating, ensure proper cooling
# Consider adding heatsinks or fan

# Reduce concurrent processes
# Edit server/automation.ts to increase health check interval:
# Change: 5 * 60 * 1000 to 10 * 60 * 1000 (10 minutes)
```

### Network Issues

```bash
# Check network connectivity
ping google.com

# Restart network
sudo systemctl restart networking

# Check application is listening
sudo netstat -tulpn | grep 5000
```

---

## ⚡ Performance Optimization

### For Raspberry Pi 3B+

```bash
# Use remote PostgreSQL instead of local
# Set in .env:
DATABASE_URL=postgresql://user:pass@neon.tech/db

# Reduce Node.js memory limit
# Edit PM2 start command:
pm2 start npm --name "affiliate-app" --node-args="--max-old-space-size=512" -- start
```

### For Raspberry Pi 4/5

```bash
# Can run PostgreSQL locally
# Default settings work well

# Optional: Increase Node.js memory
pm2 start npm --name "affiliate-app" --node-args="--max-old-space-size=2048" -- start
```

---

## 📱 Remote Access and Management

### SSH Over Internet (Secure)

```bash
# Option 1: Use Tailscale (easiest and most secure)
curl -fsSL https://tailscale.com/install.sh | sh
sudo tailscale up

# Option 2: Use ngrok for temporary access
# Visit ngrok.com, create account
wget https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-arm64.tgz
tar -xvf ngrok-v3-stable-linux-arm64.tgz
./ngrok config add-authtoken YOUR_TOKEN
./ngrok http 5000
```

### Remote Monitoring

```bash
# Install PM2 web monitoring
pm2 install pm2-server-monit

# Access monitoring dashboard
# Visit: http://app.pm2.io
```

---

## 💰 Cost Analysis

### Power Consumption

- **Raspberry Pi 4 (4GB)**: ~3W = $0.26/month (at $0.12/kWh)
- **Raspberry Pi 3B+**: ~2W = $0.17/month
- **Total annual cost**: ~$2-3/year in electricity

**Compare to cloud hosting:**
- Heroku: $7-25/month = $84-300/year
- Railway: $5-20/month = $60-240/year
- VPS: $5-10/month = $60-120/year

**Raspberry Pi pays for itself in 3-6 months!**

---

## ✅ Deployment Verification

### Step 1: Health Check

```bash
# Check application is running
pm2 status

# Should show:
# affiliate-app | online | 0 | ...
```

### Step 2: Test Endpoint

```bash
# From Raspberry Pi
curl http://localhost:5000

# From another device on network
curl http://192.168.1.XXX:5000
```

### Step 3: Monitor Logs

```bash
# Watch for health checks (should appear every 5 minutes)
pm2 logs affiliate-app | grep "Health Check"

# Look for success messages:
# "Health Check: All systems operational ✅"
```

### Step 4: Verify Auto-Recovery

```bash
# Stop PostgreSQL temporarily (if local)
sudo systemctl stop postgresql

# Watch logs - should see recovery attempts
pm2 logs affiliate-app

# Restart PostgreSQL
sudo systemctl start postgresql

# Logs should show successful recovery
```

---

## 🎯 Next Steps After Deployment

1. **Access the application** from your browser
2. **Configure affiliate accounts** (ClickBank, etc.)
3. **Set up social media** (Ayrshare integration)
4. **Monitor performance** via PM2
5. **Watch logs** to see self-healing in action
6. **Start earning** from affiliate commissions!

---

## 📚 Additional Resources

- **Main Documentation**: See `DEPLOYMENT.md` for general deployment info
- **Troubleshooting**: See `TROUBLESHOOTING.md` for common issues
- **Security**: See `SECURITY.md` for security best practices
- **Raspberry Pi OS**: https://www.raspberrypi.com/software/
- **PM2 Documentation**: https://pm2.keymetrics.io/
- **Node.js on ARM**: https://nodejs.org/en/download/

---

## 🆘 Support

If you encounter issues:

1. Check `TROUBLESHOOTING.md`
2. Review PM2 logs: `pm2 logs affiliate-app`
3. Check system resources: `htop`
4. Verify environment: `cat .env`
5. Test database: `psql $DATABASE_URL -c "SELECT 1"`

---

## 🔄 Updates and Upgrades

### Update Application

```bash
cd ~/Affiliateandsecurityapp
git pull origin main
npm ci --production
npm run build
pm2 restart affiliate-app
```

### Update Node.js

```bash
# Check current version
node --version

# Update to latest LTS
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs

# Restart application
pm2 restart affiliate-app
```

### Update System

```bash
sudo apt update
sudo apt upgrade -y
sudo reboot
```

---

**🎉 Congratulations! Your Raspberry Pi is now running a self-healing affiliate application 24/7!**

The app will automatically:
- ✅ Check its health every 5 minutes
- ✅ Recover from failures automatically
- ✅ Optimize content every 30 minutes
- ✅ Run reliably for months without intervention
- ✅ Cost you only ~$2-3/year in electricity

**Start earning passive income!** 💰
