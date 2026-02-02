# Deployment Troubleshooting Guide

This guide helps you resolve common deployment issues.

## Quick Diagnostics

Run this command to check if you're ready to deploy:
```bash
npm run validate:deployment
```

## Common Issues & Solutions

### 🔴 "DATABASE_URL environment variable is required"

**Symptom**: Server fails to start with this error message.

**Cause**: The `DATABASE_URL` environment variable is not set.

**Solution**:
1. **Get a PostgreSQL database** (choose one):
   - **Neon** (recommended, free): https://neon.tech
   - **Railway**: https://railway.app
   - **Heroku Postgres**: `heroku addons:create heroku-postgresql:mini`
   - **DigitalOcean**: Managed PostgreSQL

2. **Set the environment variable**:
   ```bash
   # For local testing (.env file)
   DATABASE_URL=postgresql://user:password@host:5432/database

   # For Heroku
   heroku config:set DATABASE_URL=postgresql://...

   # For Railway
   # Add in Railway dashboard > Variables

   # For Docker
   # Add to docker-compose.yml environment section
   ```

3. **Verify connection**:
   ```bash
   npm run validate:env
   ```

---

### 🔴 "tsx: not found" or "Cannot find module 'tsx'"

**Symptom**: Build fails with `sh: 1: tsx: not found`.

**Cause**: Dependencies are not installed.

**Solution**:
```bash
# Install all dependencies
npm install

# Verify tsx is installed
ls node_modules/.bin/tsx

# Try building again
npm run build
```

---

### 🔴 "ENCRYPTION_SECRET is not set"

**Symptom**: Server warns or fails about missing encryption secret.

**Cause**: The `ENCRYPTION_SECRET` environment variable is not configured.

**Solution**:
```bash
# Generate a strong random secret (32+ characters)
openssl rand -hex 32

# Copy the output and set it as ENCRYPTION_SECRET
# For local (.env file)
ENCRYPTION_SECRET=<paste-generated-secret-here>

# For Heroku
heroku config:set ENCRYPTION_SECRET=$(openssl rand -hex 32)

# For Railway
# Add in dashboard > Variables
```

---

### 🔴 Build Fails with TypeScript Errors

**Symptom**: `npm run check` or `npm run build` fails with TypeScript errors.

**Cause**: Missing dependencies or code issues.

**Solution**:
```bash
# 1. Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# 2. Run type check
npm run check

# 3. If errors persist, check the error messages
# Most common: missing @types packages
npm install --save-dev @types/node @types/express
```

---

### 🔴 "ECONNREFUSED" Database Connection Error

**Symptom**: Server starts but fails when accessing database.

**Cause**: Database is not accessible or DATABASE_URL is incorrect.

**Solutions**:

1. **Check DATABASE_URL format**:
   ```
   postgresql://username:password@hostname:port/database
   ```

2. **Test connection manually**:
   ```bash
   # Using psql
   psql "$DATABASE_URL"

   # Or create a test script
   node -e "import('pg').then(({default:pg})=>{const c=new pg.Client({connectionString:process.env.DATABASE_URL});c.connect().then(()=>console.log('✓ Connected')).catch(e=>console.error('✗',e.message))})"
   ```

3. **Common fixes**:
   - Ensure database accepts connections from your IP
   - Check firewall rules
   - Verify SSL requirements (add `?sslmode=require` to URL if needed)
   - For Neon: Use the pooled connection string

---

### 🔴 "Port already in use" / EADDRINUSE

**Symptom**: Server fails to start with "port already in use".

**Cause**: Another process is using port 5000.

**Solution**:
```bash
# Option 1: Change port
export PORT=3000
npm start

# Option 2: Kill process using port 5000
# On Linux/Mac
lsof -ti:5000 | xargs kill -9

# On Windows
netstat -ano | findstr :5000
taskkill /PID <pid> /F

# Option 3: Use different port in .env
PORT=3000
```

---

### 🔴 Production Build is Too Large

**Symptom**: Warning about chunk size > 500 kB.

**Cause**: This is just a warning, not an error. The app will work fine.

**Optional optimization** (if you want to reduce size):
```bash
# The warning suggests using code splitting
# This is already configured in vite.config.ts
# No action needed unless you want to optimize further
```

---

### 🔴 "Cannot execute a query on a query builder"

**Symptom**: Database queries fail with this error.

**Cause**: Database schema is not initialized.

**Solution**:
```bash
# Initialize database schema
npm run db:push

# This creates all the necessary tables
```

---

### 🔴 GitHub Actions CI Failing

**Symptom**: Build passes locally but fails in CI.

**Cause**: CI environment doesn't have required dependencies or environment variables.

**Solution**:

1. **Check workflow file**: `.github/workflows/webpack.yml`
   - Should run `npm ci` (not `npm install`)
   - Should run `npm run check` before `npm run build`

2. **Set repository secrets** (if needed):
   - Go to GitHub repo > Settings > Secrets and variables > Actions
   - Add `DATABASE_URL` if tests need it

3. **Review CI logs**:
   ```bash
   # Download logs from GitHub Actions UI
   # or use GitHub CLI
   gh run view --log
   ```

---

### 🟡 Social Media Features Not Working

**Symptom**: Posts don't publish, automation doesn't work.

**Cause**: Ayrshare API key not configured.

**Solution**:
```bash
# Get API key from Ayrshare
# Sign up at: https://ayrshare.com

# Set environment variables
AYRSHARE_API_KEY=your-api-key-here
AYRSHARE_PROFILE_KEY=your-profile-key  # optional

# Restart server
npm start
```

**Note**: App will work without Ayrshare, but social features will be disabled.

---

### 🟡 Affiliate Network Sync Not Working

**Symptom**: ClickBank products don't appear.

**Cause**: ClickBank credentials not configured.

**Solution**:
```bash
# Set ClickBank credentials
CLICKBANK_SECRET_KEY=your-secret-key
CLICKBANK_CLERK_KEY=your-clerk-key

# Restart server
npm start

# Manually trigger sync via admin interface
```

**Note**: App will work without ClickBank, but you'll need to add products manually.

---

### 🟡 WebSocket Connection Fails

**Symptom**: Real-time updates don't work, WebSocket errors in browser console.

**Causes & Solutions**:

1. **Reverse proxy configuration** (Nginx, Apache):
   ```nginx
   # Add to your Nginx config
   location /ws {
       proxy_pass http://localhost:5000;
       proxy_http_version 1.1;
       proxy_set_header Upgrade $http_upgrade;
       proxy_set_header Connection "upgrade";
   }
   ```

2. **Platform-specific**:
   - **Heroku**: WebSockets work by default
   - **Railway**: WebSockets work by default
   - **DigitalOcean App Platform**: Enable WebSockets in app settings
   - **AWS/VPS**: Check security groups allow WebSocket connections

---

### 🟡 Slow Performance After Deployment

**Causes & Solutions**:

1. **Database connection pooling**:
   ```bash
   # For Neon, use pooled connection string
   DATABASE_URL=postgresql://user:pass@host.pooler.neon.tech:5432/db?sslmode=require
   ```

2. **Cold starts** (serverless platforms):
   - Normal on free tiers
   - Upgrade to always-on instance if needed

3. **Resource limits**:
   - Check your platform's resource usage
   - Upgrade plan if necessary

---

## Platform-Specific Issues

### Heroku

**Issue**: `Error R10 (Boot timeout)`
**Solution**: 
```bash
# Increase boot timeout (in heroku.yml or Procfile)
# Or optimize startup time
```

**Issue**: Database connection limit exceeded
**Solution**:
```bash
# Use connection pooling
# Add to DATABASE_URL: ?pool_max=5
```

### Railway

**Issue**: Deployment fails but no clear error
**Solution**:
```bash
# Check Railway logs
railway logs

# Ensure all environment variables are set
railway variables
```

### Docker

**Issue**: Container exits immediately
**Solution**:
```bash
# Check logs
docker-compose logs

# Ensure .env file exists and is loaded
docker-compose config
```

---

## Getting Help

If you're still stuck:

1. **Check logs**:
   ```bash
   # Local
   npm start  # Watch console output

   # Heroku
   heroku logs --tail

   # Railway
   railway logs

   # Docker
   docker-compose logs -f
   ```

2. **Run full diagnostics**:
   ```bash
   npm run validate:deployment
   ```

3. **Check GitHub Issues**:
   - Search for similar problems
   - Create new issue with:
     - Error message (full text)
     - Platform (Heroku, Railway, Docker, etc.)
     - Output of `npm run validate:deployment`

---

## Prevention Checklist

Before deploying, always:

✅ Run `npm run validate:deployment`
✅ Set all required environment variables
✅ Test locally with production build (`npm run build && npm start`)
✅ Verify database connection
✅ Check CI/CD passes
✅ Review deployment platform documentation

---

## Emergency Rollback

If deployment breaks production:

```bash
# Heroku
heroku releases
heroku rollback v<previous-version>

# Railway
# Use Railway dashboard > Deployments > Redeploy previous

# Docker
docker-compose down
git checkout <previous-commit>
docker-compose up -d
```

---

**Last Updated**: 2026-01-17
**Version**: 1.0.0
