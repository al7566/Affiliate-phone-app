# API Keys Setup Guide

This guide will help you configure API keys and environment variables for the Privately - Affiliate & Security App.

## Quick Start

1. **Copy the example file**:
   ```bash
   cp .env.example .env
   ```

2. **Edit the `.env` file** and add your API keys

3. **Restart the application** to load the new configuration

## Where to Put API Keys

All API keys and configuration should be placed in a `.env` file in the **root directory** of the project (same location as `package.json`).

### ⚠️ Important Security Notes

- **NEVER commit the `.env` file** to version control (it's already in `.gitignore`)
- The `.env.example` file is safe to commit (it contains no real keys)
- Keep your API keys secure and don't share them publicly

## Required Configuration

### 1. Database URL (REQUIRED)

The application requires a PostgreSQL database. We recommend using [Neon](https://neon.tech) for serverless PostgreSQL.

**How to get it:**
1. Sign up at [neon.tech](https://neon.tech)
2. Create a new project
3. Copy the connection string from the dashboard
4. Add to your `.env` file:

```env
DATABASE_URL=postgresql://username:password@ep-xxx.us-east-2.aws.neon.tech/neondb?sslmode=require
```

### 2. Encryption & Session Secrets (RECOMMENDED)

These are used for securing user data and sessions.

**Generate secure random strings:**

```bash
# On Linux/Mac:
openssl rand -base64 32

# Or use Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Add to `.env`:
```env
ENCRYPTION_SECRET=your-generated-secret-here
SESSION_SECRET=your-generated-secret-here
```

## Optional Integrations

### 3. ClickBank API (OPTIONAL)

ClickBank integration allows you to track affiliate earnings and manage products.

**How to get your keys:**

1. Log in to [ClickBank](https://accounts.clickbank.com/)
2. Go to **Settings** → **API Settings**
3. Create API keys (API Key, Clerk Key, and Secret Key)
4. Note your ClickBank Account ID (your nickname)

Add to `.env`:
```env
CLICKBANK_API_KEY=your-clickbank-api-key
CLICKBANK_CLERK_KEY=your-clickbank-clerk-key
CLICKBANK_SECRET_KEY=your-clickbank-secret-key
CLICKBANK_ACCOUNT_ID=your-account-nickname
```

**Documentation:**
- [ClickBank API Documentation](https://api.clickbank.com/)
- [API Key Setup Guide](https://support.clickbank.com/hc/en-us/articles/10535395-how-to-create-clickbank-api-keys)

### 4. Ayrshare Social Media API (OPTIONAL)

Ayrshare enables automated posting to multiple social media platforms.

**How to get your API key:**

1. Sign up at [Ayrshare](https://www.ayrshare.com/)
2. Go to your dashboard
3. Navigate to **API Settings**
4. Generate an API key

Add to `.env`:
```env
AYRSHARE_API_KEY=your-ayrshare-api-key
```

**For multi-brand management**, you can also add:
```env
AYRSHARE_PROFILE_KEY=your-profile-key
```

**Documentation:**
- [Ayrshare API Documentation](https://docs.ayrshare.com/)
- [Ayrshare Dashboard](https://app.ayrshare.com/)

## Server Configuration

### Port Configuration

By default, the app runs on port 5000. To change it:

```env
PORT=3000
```

### Environment Mode

Set the environment mode:

```env
NODE_ENV=development  # or 'production'
```

## Complete Example

Here's what a complete `.env` file might look like:

```env
# Database (REQUIRED)
DATABASE_URL=postgresql://myuser:mypass@ep-cool-voice-123456.us-east-2.aws.neon.tech/neondb?sslmode=require

# Security (RECOMMENDED)
ENCRYPTION_SECRET=8kF3jD9mP2nQ7rT1vW5xZ0bC4eG6hJ8k
SESSION_SECRET=L3mN5oP7qR9sT1uV3wX5yZ7aB9cD1eF3

# ClickBank (OPTIONAL)
CLICKBANK_API_KEY=ABC123DEF456
CLICKBANK_CLERK_KEY=GHI789JKL012
CLICKBANK_SECRET_KEY=MNO345PQR678
CLICKBANK_ACCOUNT_ID=myaccount

# Ayrshare (OPTIONAL)
AYRSHARE_API_KEY=ayr_key_1234567890abcdef

# Server
PORT=5000
NODE_ENV=development
```

## Verifying Your Setup

### 1. Database Connection

After adding `DATABASE_URL`, push the database schema:

```bash
npm run db:push
```

If successful, your database is configured correctly.

### 2. Starting the Application

Start the development server:

```bash
npm run dev
```

The app should start without errors on `http://localhost:5000`

### 3. Testing API Integrations

- **ClickBank**: Add a network in the app's UI to test the connection
- **Ayrshare**: Try posting to social media from the app

## Troubleshooting

### "DATABASE_URL environment variable is required"

- Make sure `.env` file exists in the root directory
- Check that `DATABASE_URL` is set in the `.env` file
- Restart the application after adding the variable

### API Integration Not Working

- Verify your API keys are correct (no extra spaces)
- Check that the keys have proper permissions
- Review the API provider's documentation for any restrictions
- Check the application logs for specific error messages

### Changes Not Taking Effect

- Restart the development server after modifying `.env`
- Make sure you're editing the `.env` file in the root directory (not `.env.example`)

## Additional Resources

- [Neon Database Documentation](https://neon.tech/docs)
- [ClickBank API Reference](https://api.clickbank.com/rest/1.3/)
- [Ayrshare API Docs](https://docs.ayrshare.com/)

## Need Help?

If you're still having trouble:
1. Check the application logs for detailed error messages
2. Verify all required environment variables are set
3. Make sure your API keys are active and have proper permissions
4. Review the provider's documentation for any account-specific setup

---

**Remember**: Keep your `.env` file secure and never share your API keys publicly!
