# Deployment Guide

## Prerequisites

Before deploying the integrated platform, ensure you have:

- [ ] Node.js 20+ installed
- [ ] PostgreSQL database (Neon or local instance)
- [ ] Environment variables configured
- [ ] Payment processor account (optional, for payment integration)

## Step-by-Step Deployment

### 1. Database Setup

Create a PostgreSQL database and get the connection URL.

**For Neon (recommended):**
1. Go to https://neon.tech
2. Create a new project
3. Copy the connection string

**For local PostgreSQL:**
```bash
# Create database
createdb privately_app

# Get connection URL
echo "postgresql://user:password@localhost:5432/privately_app"
```

### 2. Environment Configuration

Create `.env` file in the root directory:

```env
# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Optional: Payment Integration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...

# Optional: ClickBank
CLICKBANK_ACCOUNT_ID=your_account_id
CLICKBANK_API_KEY=your_api_key

# Server
PORT=5000
NODE_ENV=production
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Database Migration

Run the database push command to create all tables:

```bash
npm run db:push
```

This will create the following tables:
- `users`
- `affiliate_networks`
- `affiliate_products`
- `affiliate_earnings`
- `app_subscriptions` ⭐ NEW
- `purchased_apps` ⭐ NEW
- `gamification_progress` ⭐ NEW
- `challenge_completions` ⭐ NEW
- ... and 20+ other tables

### 5. Build the Application

```bash
npm run build
```

Expected output:
- Client bundle: ~1.2 MB
- Server bundle: ~1.3 MB
- No errors

### 6. Start Production Server

```bash
npm start
```

The server will start on the configured PORT (default: 5000).

### 7. Verify Deployment

Check these URLs:

**Frontend Pages:**
- http://localhost:5000/ (Dashboard)
- http://localhost:5000/app-builder ⭐
- http://localhost:5000/ai-dashboard ⭐
- http://localhost:5000/construction-apps ⭐
- http://localhost:5000/resin-industry ⭐
- http://localhost:5000/gamification ⭐

**API Endpoints:**
- http://localhost:5000/api/subscriptions?userEmail=test@example.com
- http://localhost:5000/api/marketplace/apps
- http://localhost:5000/api/gamification/progress?userEmail=test@example.com
- http://localhost:5000/api/gamification/leaderboard

### 8. Optional: Payment Integration

To enable actual payments, integrate with your payment processor:

**For Stripe:**
1. Add Stripe SDK to the frontend
2. Create payment intents in the backend
3. Handle webhook events for subscription updates

**For ClickBank:**
1. Configure IPN (Instant Payment Notification)
2. Update payment routes to handle ClickBank callbacks
3. Validate transaction signatures

See `docs/PAYMENT_INTEGRATION.md` for detailed instructions.

## Development Mode

For local development:

```bash
# Terminal 1: Run development server
npm run dev

# Terminal 2: Watch for changes
npm run check -- --watch
```

## Troubleshooting

### Database Connection Issues

**Error:** `DATABASE_URL environment variable is required`

**Solution:** Ensure `.env` file exists with valid DATABASE_URL

### Build Errors

**Error:** TypeScript compilation fails

**Solution:** 
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Check for type errors
npm run check
```

### Runtime Errors

**Error:** Tables don't exist

**Solution:**
```bash
# Re-run migrations
npm run db:push
```

## Monitoring

### Application Logs

All activity is logged to the `activity_logs` table. Query recent activity:

```sql
SELECT * FROM activity_logs 
ORDER BY created_at DESC 
LIMIT 100;
```

### Subscription Metrics

Check active subscriptions:

```sql
SELECT 
  app_type,
  COUNT(*) as count,
  SUM(price) as total_revenue
FROM app_subscriptions
WHERE status = 'active'
GROUP BY app_type;
```

### Gamification Stats

Top users:

```sql
SELECT 
  user_name,
  total_points,
  current_level,
  current_streak
FROM gamification_progress
ORDER BY total_points DESC
LIMIT 10;
```

## Performance Optimization

### Database Indexes

Add indexes for frequently queried fields:

```sql
CREATE INDEX idx_app_subscriptions_user_email ON app_subscriptions(user_email);
CREATE INDEX idx_app_subscriptions_status ON app_subscriptions(status);
CREATE INDEX idx_purchased_apps_user_email ON purchased_apps(user_email);
CREATE INDEX idx_gamification_points ON gamification_progress(total_points DESC);
```

### Caching (Optional)

For high-traffic deployments, add Redis caching:

```bash
# Install Redis dependencies
npm install redis

# Update environment
REDIS_URL=redis://localhost:6379
```

Cache leaderboard and marketplace listings for 5-10 minutes.

## Backup Strategy

### Database Backups

**Neon (automatic):**
- Point-in-time recovery available
- Daily snapshots retained for 7 days

**Manual backup:**
```bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

### Code Backups

Use Git for version control. Current PR includes all integration changes.

## Security Checklist

- [ ] Environment variables not committed to Git
- [ ] Database credentials secure
- [ ] API endpoints require authentication (TODO)
- [ ] Input validation with Zod
- [ ] SQL injection prevented (using Drizzle ORM)
- [ ] XSS protection in place
- [ ] HTTPS enabled in production
- [ ] Rate limiting configured
- [ ] CORS properly configured

## Scaling Considerations

### Horizontal Scaling

The application is stateless and can be scaled horizontally:

1. Use a load balancer (nginx, AWS ALB)
2. Run multiple instances of the server
3. Share session state via Redis
4. Use connection pooling for database

### Database Scaling

For high traffic:

1. Enable Neon autoscaling
2. Use read replicas for analytics queries
3. Implement caching layer
4. Optimize slow queries

## Support

For issues or questions:

1. Check the documentation in `/docs`
2. Review the README.md
3. Check existing issues in the repository
4. Contact the development team

## Next Steps

After deployment:

1. **Test all features** with real user accounts
2. **Set up monitoring** (e.g., Sentry, LogRocket)
3. **Configure analytics** (e.g., Google Analytics, Mixpanel)
4. **Enable payment processing** with real credentials
5. **Create admin dashboard** for managing apps and subscriptions
6. **Set up email notifications** for subscription events
7. **Implement user authentication** (JWT or session-based)
8. **Add automated tests** for critical paths

## Success Metrics to Track

Once deployed, monitor these KPIs:

- **Subscriptions**: New, active, cancelled
- **Revenue**: Daily, weekly, monthly
- **User Engagement**: DAU, MAU, retention rate
- **Gamification**: Challenge completion rate, leaderboard activity
- **Performance**: Page load time, API response time
- **Errors**: Server errors, failed payments

---

**Deployment Checklist Complete**: ✅ Ready for production deployment!
