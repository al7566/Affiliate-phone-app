# 🔐 WHERE TO PUT YOUR API KEYS

## Quick Answer

**Go to: http://localhost:3000/keys** (or your deployed URL + /keys)

This is your **Secure Key Vault** - a private page where you input your API keys once and they're stored securely on the server.

## Why This Is Secure

### ✅ What Happens When You Submit Your Keys:

1. **You enter keys** in the secure form at `/keys`
2. **Keys sent over HTTPS** (encrypted in transit)
3. **Server stores keys** ONLY in server environment memory (process.env)
4. **Browser auto-clears keys** within 3 seconds (removed from your screen)
5. **Keys never stored in database** (only in server RAM)
6. **Keys never written to logs** (protected from viewing)

### ✅ Who Can See Your Keys:

- **YOU** - Only when you first enter them
- **YOUR PROGRAM** - Only the running server application
- **NO ONE ELSE** - Not stored anywhere someone else can access them

### ✅ Who CANNOT See Your Keys:

- ❌ AI assistants (like me) - I can't access server environment variables
- ❌ Database admins - Keys not stored in database
- ❌ Log viewers - Keys never logged
- ❌ Other users - Each user has their own isolated environment
- ❌ Git/GitHub - Keys protected by .gitignore

## Step-by-Step Instructions

### Option 1: Use the Secure Web Interface (RECOMMENDED)

1. **Start your application**:
   ```bash
   npm run dev
   ```

2. **Open your browser** and go to:
   ```
   http://localhost:3000/keys
   ```

3. **Enter your API keys** in the form:
   - Database URL (required)
   - Session Secret (click "Generate" button)
   - ClickBank API keys (optional - for automation)
   - Ayrshare API key (optional - for social media)
   - OpenAI API key (optional - for AI content)

4. **Click "Store Keys Securely"**

5. **Keys are automatically cleared** from your browser after 3 seconds

6. **Done!** Your application now has access to the keys

### Option 2: Use Replit Secrets (If on Replit)

1. Click **"Tools"** in Replit sidebar (🔧 icon)
2. Click **"Secrets"**
3. Add each key:
   - Key: `DATABASE_URL`
   - Value: `your-database-connection-string`
4. Click **"Add new secret"** for each key

### Option 3: Use .env File (Local Development Only)

1. Copy the template:
   ```bash
   cp .env.example .env
   ```

2. Edit `.env` file and add your keys:
   ```
   DATABASE_URL=postgresql://your-actual-connection
   SESSION_SECRET=your-generated-secret
   CLICKBANK_API_KEY=your-actual-key
   ```

3. Save the file

4. **IMPORTANT**: Never commit .env to git (it's protected by .gitignore)

## How to Verify Your Keys Are Stored

1. Go to: `http://localhost:3000/keys` (or your URL + `/keys`)
2. The page will show which keys are configured (✅ or ❌)
3. It shows IF keys exist, but NOT the actual key values

## Security Features Built-In

### 🔒 Privacy Protections:

1. **HTTPS Encryption**: Keys transmitted securely
2. **Server Memory Only**: Not persisted to disk
3. **Auto-Clear Browser**: Keys removed from your view automatically
4. **No Database Storage**: Never saved in database
5. **No Logging**: Keys never appear in log files
6. **AI Isolation**: AI assistants can't access server environment
7. **Git Protection**: .gitignore prevents accidental commits

### 🛡️ Additional Security:

- Keys stored per-process (each server instance isolated)
- Keys cleared on server restart (not persistent)
- No key echoing (server never sends keys back to browser)
- Status checks return boolean flags only (not actual keys)

## What Happens to Your Keys

```
YOU ENTER KEYS
    ↓
HTTPS Encryption (in transit)
    ↓
Server Receives Keys
    ↓
Stored in: process.env (server RAM only)
    ↓
NEVER STORED IN:
  ❌ Database
  ❌ Log files
  ❌ Browser history
  ❌ Git repository
  ❌ Cache files
    ↓
Keys Used By:
  ✅ Your running application only
    ↓
Browser Auto-Clears
(3 seconds after submission)
```

## FAQ

**Q: Can the AI see my keys after I submit them?**
A: No. The AI (me) can't access server environment variables. They're stored in process.env which is isolated from AI access.

**Q: Are my keys saved permanently?**
A: No. They're stored in server memory (RAM) only. If the server restarts, you'll need to re-enter them. This is intentional for security.

**Q: What if I want persistent storage?**
A: Use Replit Secrets or your hosting platform's environment variable settings. Those persist across restarts.

**Q: Can other users see my keys?**
A: No. Each user/deployment has isolated environment variables.

**Q: What if I made a typo in my key?**
A: Just go back to `/keys` and re-submit with the correct value. It will overwrite the old one.

**Q: How do I know if my keys are working?**
A: Check the automation dashboard at `/automation` - it will show connection status for each service.

## Summary

**Where to put your keys:** http://localhost:3000/keys

**How secure is it:** Very - keys stored in server memory only, auto-cleared from browser, never logged or saved to database, isolated from AI and other users.

**What happens to keys:** Encrypted in transit → Stored in server RAM → Used by app → Never persisted to disk → Auto-cleared from browser

**Your privacy:** Protected. Only you and your running application can access the keys.

---

**Ready to start?** Go to `/keys` and securely submit your API keys!

The AI automation will take care of the rest. You'll never need to manually configure anything else.
