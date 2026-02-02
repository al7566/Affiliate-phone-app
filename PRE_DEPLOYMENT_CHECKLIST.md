# Pre-Deployment Checklist

Use this checklist to ensure your deployment will succeed. Check off each item before deploying.

## 1. Environment Setup ✓

### Required Environment Variables
- [ ] `DATABASE_URL` - PostgreSQL connection string (REQUIRED)
- [ ] `ENCRYPTION_SECRET` - 32+ character random string (REQUIRED)
- [ ] `NODE_ENV=production` - Set to production mode (REQUIRED)

### Optional Environment Variables (for full features)
- [ ] `AYRSHARE_API_KEY` - Social media posting API key
- [ ] `AYRSHARE_PROFILE_KEY` - Social media profile identifier
- [ ] `CLICKBANK_SECRET_KEY` - ClickBank affiliate integration
- [ ] `PORT` - Server port (defaults to 5000)

### Validate Environment Variables
Run this command to check your environment:
```bash
npm run validate:env
```

## 2. Database Setup ✓

### Get a PostgreSQL Database
Choose one option:

**Option A: Neon (Free, Recommended)**
1. Go to https://neon.tech
2. Sign up for free account
3. Create new project
4. Copy connection string
5. Add to `.env` as `DATABASE_URL`

**Option B: Other Providers**
- Railway (free tier with PostgreSQL)
- Heroku Postgres
- DigitalOcean Managed Database
- AWS RDS

### Initialize Database Schema
```bash
npm run db:push
```

## 3. Security Validation ✓

### Generate Encryption Secret
```bash
# Generate a strong random secret
openssl rand -hex 32
```
Copy the output and set it as `ENCRYPTION_SECRET` in your environment.

### Audit Dependencies
```bash
# Check production dependencies
npm audit --production

# Should show: 0 vulnerabilities
```

## 4. Build Validation ✓

### Install Dependencies
```bash
npm install
```

### Type Check
```bash
npm run check
```
Should complete with no errors.

### Build Application
```bash
npm run build
```
Should create `dist/` directory with compiled code.

### Test Production Server (locally)
```bash
# Set DATABASE_URL first!
npm start
```
Server should start without errors on port 5000.

## 5. Pre-Deployment Tests ✓

Run the complete pre-deployment validation:
```bash
npm run validate:deployment
```

This will check:
- ✓ Environment variables are set
- ✓ Dependencies are installed
- ✓ TypeScript compiles
- ✓ Build succeeds
- ✓ Database connection works
- ✓ No security vulnerabilities

## 6. Platform-Specific Setup

### Heroku
```bash
heroku create
heroku addons:create heroku-postgresql:mini
heroku config:set ENCRYPTION_SECRET=$(openssl rand -hex 32)
heroku config:set NODE_ENV=production
git push heroku main
```

### Railway
1. Connect GitHub repo
2. Add PostgreSQL database
3. Set environment variables in dashboard
4. Deploy automatically

### Docker
```bash
# Set environment variables in .env
docker-compose up -d
```

### VPS (DigitalOcean, AWS, etc.)
```bash
# Setup PM2 for process management
npm install -g pm2
pm2 start npm --name "affiliate-app" -- start
pm2 save
pm2 startup
```

## 7. Post-Deployment Validation ✓

After deployment, verify:
- [ ] Application loads at your URL
- [ ] Database connection is working
- [ ] Health check endpoint responds: `/api/health`
- [ ] Can log in to admin interface
- [ ] WebSocket connection established
- [ ] Self-healing system is running

### Health Check
```bash
curl https://your-domain.com/api/health
```

Should return:
```json
{
  "status": "healthy",
  "database": "connected",
  "automation": "running"
}
```

## Common Deployment Issues

### Issue: "DATABASE_URL environment variable is required"
**Solution**: Set `DATABASE_URL` in your environment variables

### Issue: "Cannot execute a query on a query builder"
**Solution**: Run `npm run db:push` to initialize database schema

### Issue: Build fails with TypeScript errors
**Solution**: Run `npm install` to ensure all dependencies are installed

### Issue: "ECONNREFUSED" database error
**Solution**: Check DATABASE_URL is correct and database is accessible

### Issue: Port already in use
**Solution**: Set `PORT` environment variable to a different port

## Ready to Deploy? ✓

If all items are checked:
1. Commit all changes
2. Push to your repository
3. Deploy using your chosen platform
4. Run post-deployment validation
5. Monitor logs for first 24 hours

**Questions?** See `DEPLOYMENT.md` for detailed platform-specific guides.
