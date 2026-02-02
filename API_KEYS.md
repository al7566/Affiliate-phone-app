# API Keys Quick Reference

This is a quick reference for where to find and configure all API keys needed for the Privately app.

## Required Keys

### 1. Database Connection

| Variable | Where to Get | How to Set |
|----------|-------------|------------|
| `DATABASE_URL` | [Neon.tech](https://neon.tech), [Supabase](https://supabase.com), or any PostgreSQL provider | Copy connection string from provider dashboard |

**Example:**
```
postgresql://user:password@ep-cool-name-123456.us-east-2.aws.neon.tech:5432/mydb
```

### 2. Session Security

| Variable | Where to Get | How to Set |
|----------|-------------|------------|
| `SESSION_SECRET` | Generate yourself | Run: `openssl rand -base64 32` |

**Example:**
```
N2YwZGQyYTRjNGIzZjA5ZTQ3NWE4YmZhMTJlMzRkNTY=
```

---

## Optional Integrations

### 3. ClickBank (Affiliate Marketing)

| Variable | Where to Get | Documentation |
|----------|-------------|---------------|
| `CLICKBANK_API_KEY` | [ClickBank Developer API](https://accounts.clickbank.com/) → Settings → Developer API | [ClickBank API Docs](https://api.clickbank.com/) |
| `CLICKBANK_CLERK_KEY` | ClickBank → Settings → Clerk API Keys | [Clerk API Docs](https://support.clickbank.com/hc/en-us/articles/220374588) |
| `CLICKBANK_SECRET_KEY` | ClickBank → Settings → IPN/Webhooks → Secret Key | For webhook verification |
| `CLICKBANK_ACCOUNT_ID` | Your vendor nickname (chosen at signup) | Example: `mystore123` |

**Steps to get ClickBank keys:**
1. Log into [ClickBank](https://accounts.clickbank.com/)
2. Go to Settings → My Site → Advanced Tools
3. Enable Developer API → Copy API Key
4. Go to Clerk API Keys → Generate new key
5. Find Secret Key under IPN/Webhook settings

### 4. Ayrshare (Social Media Automation)

| Variable | Where to Get | Documentation |
|----------|-------------|---------------|
| `AYRSHARE_API_KEY` | [Ayrshare Dashboard](https://www.ayrshare.com/) → API Keys | [Ayrshare Docs](https://docs.ayrshare.com/) |
| `AYRSHARE_PROFILE_KEY` | Ayrshare → Profiles → Copy Profile Key | For multi-brand management |

**Steps to get Ayrshare keys:**
1. Sign up at [Ayrshare.com](https://www.ayrshare.com/)
2. Connect your social media accounts
3. Go to Settings or API section
4. Copy your API Key
5. (Optional) Create profiles for multiple brands

---

## Configuration Methods

### Method 1: Replit Secrets (Recommended for Replit)

1. Click the lock icon (🔒) in the left sidebar
2. Click "Add Secret"
3. Enter the variable name (e.g., `DATABASE_URL`)
4. Enter the value
5. Click "Add Secret"

### Method 2: .env File (For local development)

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` with your values:
   ```bash
   nano .env
   # or
   code .env
   ```

3. Save and restart your application

### Method 3: Platform-Specific (Vercel, Netlify, Railway, etc.)

Each platform has its own environment variables section:

- **Vercel**: Settings → Environment Variables
- **Netlify**: Site settings → Build & deploy → Environment
- **Railway**: Variables tab in project settings
- **Render**: Environment → Add environment variable

---

## Testing Your Configuration

### Quick Test

Run this command to check if your environment variables are set:

```bash
npm run check-env
```

Or manually check each:

```bash
# Check if DATABASE_URL is set
echo $DATABASE_URL

# Check if SESSION_SECRET is set  
echo $SESSION_SECRET
```

### Full Application Test

```bash
# Run migrations to test database connection
npm run db:push

# Start the app
npm run dev

# Check the logs for any errors
```

---

## Security Checklist

- [ ] Never commit `.env` files to Git (already in `.gitignore`)
- [ ] Use different secrets for development and production
- [ ] Rotate API keys every 90 days
- [ ] Use strong random secrets (32+ characters)
- [ ] Enable 2FA on all service accounts
- [ ] Store production secrets in platform secret management (not in code)
- [ ] Monitor API usage for unusual activity
- [ ] Restrict API key permissions when possible

---

## Common Issues

### "DATABASE_URL is required"
**Solution:** Set the `DATABASE_URL` environment variable

### "Cannot connect to database"
**Solution:** Check your connection string format and network access

### "Invalid ClickBank API key"
**Solution:** 
- Verify you've enabled API access in ClickBank settings
- Check you're using the correct key type (Developer vs Clerk)

### "Ayrshare authentication failed"
**Solution:**
- Verify your API key is correct
- Check your Ayrshare plan is active

---

## Need Help?

- [Complete Setup Guide](SETUP.md) - Detailed instructions
- [ClickBank Support](https://support.clickbank.com/)
- [Ayrshare Docs](https://docs.ayrshare.com/)
- [Neon Docs](https://neon.tech/docs)

---

## Summary: Minimum Setup

To get the app running, you **only** need:

1. `DATABASE_URL` - Get from Neon.tech (free)
2. `SESSION_SECRET` - Generate with: `openssl rand -base64 32`

Everything else is optional and can be added later!
