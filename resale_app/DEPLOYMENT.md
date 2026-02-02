# Deployment Guide for Privately - Affiliate & Security Dashboard

This guide covers multiple deployment options for the Privately application including ClickBank marketplace, web hosting, and mobile platforms.

## Table of Contents

1. [Web Deployment (Replit, Vercel, Netlify)](#web-deployment)
2. [ClickBank Marketplace](#clickbank-marketplace)
3. [Progressive Web App (PWA) - Mobile Ready](#pwa-deployment)
4. [Desktop Application (Electron)](#desktop-deployment)
5. [Google Play Store (via PWA or Cordova)](#google-play-deployment)
6. [Environment Configuration](#environment-configuration)

---

## Web Deployment

### Option 1: Replit (Easiest)

The application is already configured for Replit deployment:

1. **Push to Replit**:
   ```bash
   git push
   ```

2. **Set Environment Variables** in Replit Secrets:
   - `DATABASE_URL` - PostgreSQL connection string
   - `SESSION_SECRET` - Random secret for session encryption
   - `CLICKBANK_API_KEY` - (Optional) Your ClickBank API key
   - `CLICKBANK_CLERK_KEY` - (Optional) Your clerk API key
   - `CLICKBANK_ACCOUNT_ID` - (Optional) Your ClickBank account nickname

3. **Run Database Migrations**:
   ```bash
   npm run db:push
   ```

4. **Start the Application**:
   ```bash
   npm run dev
   ```

Your app will be available at `https://your-repl-name.your-username.repl.co`

### Option 2: Vercel

1. **Install Vercel CLI**:
   ```bash
   npm i -g vercel
   ```

2. **Build the Application**:
   ```bash
   npm run build
   ```

3. **Deploy**:
   ```bash
   vercel
   ```

4. **Set Environment Variables**:
   ```bash
   vercel env add DATABASE_URL
   vercel env add SESSION_SECRET
   ```

5. **Deploy to Production**:
   ```bash
   vercel --prod
   ```

### Option 3: Netlify

1. **Build the Application**:
   ```bash
   npm run build
   ```

2. **Install Netlify CLI**:
   ```bash
   npm i -g netlify-cli
   ```

3. **Deploy**:
   ```bash
   netlify deploy --prod
   ```

4. **Configure Environment Variables** in Netlify dashboard

---

## ClickBank Marketplace

### Step 1: Create ClickBank Vendor Account

1. Go to https://accounts.clickbank.com/signup/
2. Choose "I want to SELL products" (Vendor account)
3. Complete registration with your business information
4. Note your vendor nickname (you'll need this)

### Step 2: Add Your Product

1. Log into ClickBank
2. Go to **Vendor Settings** > **My Products**
3. Click **"Add New Product"**
4. Fill in product details:
   - **Product Name**: Privately - Privacy & Affiliate Dashboard
   - **Product Type**: Digital Product / Software
   - **Category**: Software & Services > Business Software
   - **Price**: $47.00 - $197.00 (recommended range)
   - **Commission**: 50-75% (attracts more affiliates)
   - **Recurring**: Optional monthly subscription

### Step 3: Configure Sales Funnel

1. **Pitch Page URL**: Your deployed app URL + `/buy`
   - Example: `https://your-app.replit.app/buy`

2. **Thank You Page**: Your app URL + `/thank-you`
   - Example: `https://your-app.replit.app/thank-you`

3. **Download Page**: Where customers get access
   - Example: `https://your-app.replit.app/download`

### Step 4: Update Buy Button

Edit the sales page in your application to use your ClickBank vendor ID:

```javascript
// In your sales page component
const handleBuyNow = () => {
  window.open("https://YOUR-VENDOR-ID.pay.clickbank.net", "_blank");
};
```

Replace `YOUR-VENDOR-ID` with your actual ClickBank vendor nickname.

### Step 5: Set Up Payment Processing

1. In ClickBank Vendor Settings, add your payment method:
   - Direct deposit (fastest)
   - Wire transfer
   - Check

2. Set payment threshold (minimum $10)

### Step 6: Product Delivery

**Option A: Instant Access (Recommended)**

Create a webhook endpoint in your app:

```javascript
app.post("/api/clickbank/webhook", async (req, res) => {
  // Verify ClickBank IPN
  const { cbreceipt, ccustname, ccustemail } = req.body;
  
  // Create user account or grant access
  await createUserAccount({
    email: ccustemail,
    name: ccustname,
    receipt: cbreceipt,
  });
  
  // Send welcome email with login credentials
  await sendWelcomeEmail(ccustemail);
  
  res.status(200).send("OK");
});
```

**Option B: Manual Delivery**

1. Download order reports from ClickBank
2. Manually create user accounts
3. Send access credentials via email

### Step 7: Launch Your Product

1. Test the complete purchase flow
2. Verify product delivery works
3. Submit product for ClickBank approval
4. Wait 1-3 business days for approval
5. Once approved, your product goes live in the ClickBank Marketplace

### Marketing Your ClickBank Product

1. **Affiliate Recruitment**:
   - Offer 50%+ commission
   - Create affiliate resources (banners, email swipes)
   - Join affiliate networks to find promoters

2. **JV (Joint Venture) Partnerships**:
   - Contact top ClickBank affiliates
   - Offer higher commission for proven promoters

3. **Create Sales Materials**:
   - Professional sales video
   - Compelling sales copy
   - Testimonials and case studies
   - Money-back guarantee (builds trust)

---

## PWA Deployment

### Make Your App Mobile-Ready

1. **Add Web App Manifest** (`client/public/manifest.json`):

```json
{
  "name": "Privately - Security & Affiliate Dashboard",
  "short_name": "Privately",
  "description": "Advanced privacy management and affiliate marketing platform",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#0a0a0a",
  "theme_color": "#00ffff",
  "orientation": "portrait",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any maskable"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any maskable"
    }
  ]
}
```

2. **Add Service Worker** for offline support

3. **Update HTML** to reference manifest:

```html
<link rel="manifest" href="/manifest.json">
<meta name="theme-color" content="#00ffff">
<meta name="mobile-web-app-capable" content="yes">
```

4. **Deploy as PWA** - Users can "Add to Home Screen" on mobile devices

---

## Desktop Deployment

### Package as Electron App

1. **Install Electron**:

```bash
npm install --save-dev electron electron-builder
```

2. **Create** `electron/main.js`:

```javascript
const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  // Load your app
  win.loadURL('https://your-app-url.replit.app');
  
  // Or load local files in production
  // win.loadFile(path.join(__dirname, '../dist/index.html'));
}

app.whenReady().then(createWindow);
```

3. **Add Build Scripts** to `package.json`:

```json
{
  "scripts": {
    "electron:build": "electron-builder",
    "electron:start": "electron electron/main.js"
  },
  "build": {
    "appId": "com.privately.app",
    "productName": "Privately",
    "directories": {
      "output": "dist-electron"
    },
    "files": [
      "dist/**/*",
      "electron/**/*"
    ],
    "win": {
      "target": "nsis",
      "icon": "build/icon.ico"
    },
    "mac": {
      "target": "dmg",
      "icon": "build/icon.icns"
    },
    "linux": {
      "target": "AppImage",
      "icon": "build/icon.png"
    }
  }
}
```

4. **Build Desktop App**:

```bash
npm run electron:build
```

This creates installers for Windows (.exe), Mac (.dmg), and Linux (.AppImage)

---

## Google Play Deployment

### Method 1: Trusted Web Activity (TWA) - Easiest

1. **Install Bubblewrap**:

```bash
npm install -g @bubblewrap/cli
```

2. **Initialize PWA Wrapper**:

```bash
bubblewrap init --manifest https://your-app-url.replit.app/manifest.json
```

3. **Build Android APK**:

```bash
bubblewrap build
```

4. **Upload to Google Play Console**:
   - Create developer account ($25 one-time fee)
   - Upload APK
   - Fill in store listing details
   - Submit for review

### Method 2: Cordova/Capacitor - More Control

1. **Install Capacitor**:

```bash
npm install @capacitor/core @capacitor/cli
npm install @capacitor/android
```

2. **Initialize Capacitor**:

```bash
npx cap init "Privately" "com.privately.app"
```

3. **Build Web Assets**:

```bash
npm run build
```

4. **Add Android Platform**:

```bash
npx cap add android
```

5. **Sync Files**:

```bash
npx cap sync
```

6. **Open in Android Studio**:

```bash
npx cap open android
```

7. **Build APK/AAB** in Android Studio

8. **Upload to Google Play Console**

---

## Environment Configuration

### Required Environment Variables

Create a `.env` file or configure in your hosting platform:

```bash
# Database
DATABASE_URL=postgresql://user:password@host:5432/database

# Security
SESSION_SECRET=your-random-secret-key-here

# ClickBank (Optional)
CLICKBANK_API_KEY=your-api-key
CLICKBANK_CLERK_KEY=your-clerk-key
CLICKBANK_ACCOUNT_ID=your-vendor-nickname

# Social Media (Optional)
AYRSHARE_API_KEY=your-ayrshare-key

# Node Environment
NODE_ENV=production
PORT=3000
```

### Generate Secure SESSION_SECRET

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

## Post-Deployment Checklist

- [ ] Database migrations applied (`npm run db:push`)
- [ ] Environment variables configured
- [ ] SSL/HTTPS enabled
- [ ] Domain name configured (optional)
- [ ] ClickBank product approved and live
- [ ] Payment processing tested
- [ ] User registration working
- [ ] Affiliate networks connected
- [ ] Email delivery configured
- [ ] Backup strategy in place
- [ ] Monitoring/error tracking setup
- [ ] Analytics configured

---

## Support & Resources

- **ClickBank Support**: https://support.clickbank.com/
- **Replit Docs**: https://docs.replit.com/
- **Vercel Docs**: https://vercel.com/docs
- **Google Play Console**: https://play.google.com/console
- **PWA Documentation**: https://web.dev/progressive-web-apps/

---

## Troubleshooting

### ClickBank Integration Issues

**Problem**: Webhook not receiving payments

**Solution**: 
1. Check ClickBank IPN settings
2. Verify webhook URL is correct
3. Ensure endpoint returns 200 OK
4. Check server logs for errors

### Database Connection Errors

**Problem**: Can't connect to database

**Solution**:
1. Verify DATABASE_URL is correct
2. Check if database is accessible from your hosting
3. Ensure IP whitelist includes your server
4. Test connection with: `psql $DATABASE_URL`

### Build Failures

**Problem**: Build fails with module errors

**Solution**:
```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

## License & Legal

- Ensure you have rights to sell the software
- Include proper license terms in user agreements
- Follow platform-specific guidelines (ClickBank TOS, Google Play policies)
- Consider adding refund policy (ClickBank requires this)
- Include privacy policy and terms of service

---

For additional support or custom deployment assistance, refer to the platform-specific documentation or contact technical support.
