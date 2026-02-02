#!/bin/bash

# ============================================
# Mobile App Builder - PWA & Android
# ============================================
# This script creates mobile-ready packages

set -e

echo "📱 Building Mobile Apps..."
echo ""

GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

# ============================================
# Step 1: Build PWA (Progressive Web App)
# ============================================
echo -e "${BLUE}📦 Step 1: Building PWA...${NC}"

# Create mobile packages directory
mkdir -p mobile-packages/pwa
mkdir -p mobile-packages/android

# Build the application
npm run build

# Copy PWA files
cp -r dist/* mobile-packages/pwa/
cp client/public/manifest.json mobile-packages/pwa/ 2>/dev/null || echo "Manifest will be generated"

# Create service worker for offline support
cat > mobile-packages/pwa/service-worker.js << 'EOF'
const CACHE_NAME = 'privately-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
  );
});
EOF

echo -e "${GREEN}✅ PWA package created${NC}"
echo ""

# ============================================
# Step 2: Create Android Package Setup
# ============================================
echo -e "${BLUE}📱 Step 2: Creating Android package configuration...${NC}"

# Create Capacitor config
cat > mobile-packages/android/capacitor.config.json << 'EOF'
{
  "appId": "com.privately.app",
  "appName": "Privately",
  "webDir": "dist",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https"
  },
  "plugins": {
    "SplashScreen": {
      "launchShowDuration": 2000,
      "backgroundColor": "#0a0a0a",
      "showSpinner": true,
      "spinnerColor": "#00ffff"
    }
  }
}
EOF

# Create build instructions for Android
cat > mobile-packages/android/BUILD_ANDROID.md << 'EOF'
# Build Android App

## Option 1: Using Capacitor (Recommended)

### Prerequisites
- Node.js 18+
- Android Studio
- Java JDK 11+

### Steps

1. **Install Capacitor**:
   ```bash
   npm install @capacitor/core @capacitor/cli
   npm install @capacitor/android
   ```

2. **Initialize Capacitor**:
   ```bash
   npx cap init "Privately" "com.privately.app"
   ```

3. **Add Android platform**:
   ```bash
   npx cap add android
   ```

4. **Copy web assets**:
   ```bash
   npm run build
   npx cap copy android
   ```

5. **Open in Android Studio**:
   ```bash
   npx cap open android
   ```

6. **Build APK**:
   - In Android Studio: Build → Build Bundle(s)/APK(s) → Build APK(s)
   - APK location: `android/app/build/outputs/apk/release/`

7. **Install on phone**:
   - Transfer APK to phone
   - Enable "Install from unknown sources"
   - Open APK file to install

## Option 2: Using Trusted Web Activity (TWA)

### Prerequisites
- Node.js 18+
- Java JDK 11+

### Steps

1. **Install Bubblewrap**:
   ```bash
   npm install -g @bubblewrap/cli
   ```

2. **Initialize TWA**:
   ```bash
   bubblewrap init --manifest https://your-deployed-url.com/manifest.json
   ```

3. **Build APK**:
   ```bash
   bubblewrap build
   ```

4. **Output**: APK file in current directory

5. **Install on phone**:
   - Transfer APK to phone via USB, email, or cloud
   - Enable "Install from unknown sources" in phone settings
   - Tap APK file to install

## Option 3: Upload to Google Play Store

1. **Build signed APK/AAB**:
   - Use Android Studio or Capacitor
   - Generate signing key
   - Build release APK or AAB

2. **Create Google Play Developer Account** ($25 one-time):
   - Go to https://play.google.com/console
   - Sign up as developer

3. **Upload app**:
   - Create new app in Play Console
   - Fill in store listing details
   - Upload APK/AAB
   - Submit for review

## Deploying for Self-Use

**Quick method for personal use**:

1. Deploy your web app to any hosting (Vercel, Netlify, etc.)

2. Get the deployed URL (e.g., `https://your-app.vercel.app`)

3. Use Bubblewrap to create APK:
   ```bash
   npm install -g @bubblewrap/cli
   bubblewrap init --manifest https://your-app.vercel.app/manifest.json
   bubblewrap build
   ```

4. Transfer APK to your phone:
   - Via USB cable
   - Via Google Drive/Dropbox
   - Via email attachment

5. Install on phone:
   - Enable "Unknown sources" in Settings → Security
   - Open APK file
   - Tap "Install"

**Done!** App runs on your phone accessing your deployed server.
EOF

echo -e "${GREEN}✅ Android configuration created${NC}"
echo ""

# ============================================
# Step 3: Create iOS/iPhone Instructions
# ============================================
echo -e "${BLUE}📱 Step 3: Creating iOS deployment guide...${NC}"

cat > mobile-packages/IOS_DEPLOYMENT.md << 'EOF'
# Deploy to iPhone/iOS

## Option 1: Progressive Web App (PWA) - Easiest

**No app store needed!** Install directly from Safari:

### Steps for User:

1. **Deploy your web app** to any hosting (Vercel, Netlify, etc.)
   - You'll get a URL like: `https://your-app.vercel.app`

2. **On iPhone**, open Safari and go to your deployed URL

3. **Add to Home Screen**:
   - Tap the Share button (square with arrow)
   - Scroll down and tap "Add to Home Screen"
   - Edit name if desired
   - Tap "Add"

4. **App icon appears** on home screen

5. **Launch like any app** - runs in fullscreen mode

**Advantages**:
- No App Store approval needed
- Instant updates (just deploy new version)
- Works on all iPhones with iOS 11.3+
- Uses device features (camera, storage, etc.)

## Option 2: Native iOS App (Capacitor)

### Prerequisites
- Mac computer (required for iOS development)
- Xcode (free from Mac App Store)
- Apple Developer account ($99/year)

### Steps

1. **Install Capacitor**:
   ```bash
   npm install @capacitor/core @capacitor/cli
   npm install @capacitor/ios
   ```

2. **Initialize and add iOS**:
   ```bash
   npx cap init "Privately" "com.privately.app"
   npx cap add ios
   ```

3. **Build and copy assets**:
   ```bash
   npm run build
   npx cap copy ios
   ```

4. **Open in Xcode**:
   ```bash
   npx cap open ios
   ```

5. **Configure in Xcode**:
   - Set development team (your Apple Developer account)
   - Set bundle identifier
   - Configure app icons and launch screen

6. **Build for device**:
   - Connect iPhone via USB
   - Select device in Xcode
   - Product → Archive
   - Distribute App → Ad Hoc (for personal use)

7. **Install on iPhone**:
   - Use Xcode to install directly
   - Or use TestFlight for testing

## Option 3: Submit to App Store

1. **Build release version** in Xcode

2. **Create App Store listing**:
   - Go to https://appstoreconnect.apple.com
   - Create new app
   - Fill in details

3. **Upload build**:
   - Product → Archive in Xcode
   - Distribute App → App Store Connect
   - Upload

4. **Submit for review** ($99/year developer account required)

## Recommended for Personal Use

**Use Option 1 (PWA)**:
- Free
- No developer account needed
- Works immediately
- Easy to update

Just deploy your app and add it to iPhone home screen!
EOF

echo -e "${GREEN}✅ iOS deployment guide created${NC}"
echo ""

# ============================================
# Step 4: Create Quick Deploy Script
# ============================================
echo -e "${BLUE}🚀 Step 4: Creating quick deployment scripts...${NC}"

cat > mobile-packages/QUICK_DEPLOY_TO_PHONE.md << 'EOF'
# Quick Deploy to Your Phone

## Fastest Method - PWA (Works on All Phones)

### Step 1: Deploy Your App

Pick ONE option:

**Option A: Vercel (Recommended)**
```bash
npm install -g vercel
cd /path/to/your/app
vercel --prod
```

**Option B: Netlify**
```bash
npm install -g netlify-cli
cd /path/to/your/app
npm run build
netlify deploy --prod
```

You'll get a URL like: `https://your-app.vercel.app`

### Step 2: Add API Keys

1. Go to your hosting dashboard
2. Add environment variables:
   - `DATABASE_URL`
   - `SESSION_SECRET`
   - Other keys as needed

3. Or use the `/keys` page after deployment

### Step 3: Install on Your Phone

**iPhone**:
1. Open Safari
2. Go to your deployed URL
3. Tap Share → Add to Home Screen
4. Done!

**Android**:
1. Open Chrome
2. Go to your deployed URL
3. Tap menu → Install app (or Add to Home Screen)
4. Done!

## APK Method (Android Only)

If you want a traditional APK file:

### Using Your Deployed URL

1. **Deploy app first** (see Step 1 above)

2. **Create APK from deployed URL**:
   ```bash
   npm install -g @bubblewrap/cli
   bubblewrap init --manifest https://your-app.vercel.app/manifest.json
   bubblewrap build
   ```

3. **Transfer APK to phone**:
   - USB cable
   - Google Drive/Dropbox
   - Email to yourself

4. **Install on phone**:
   - Settings → Security → Enable "Unknown sources"
   - Open APK file
   - Tap "Install"

## Which Method to Use?

**For personal use → PWA method (Step 3)**
- Fastest
- Works on all phones
- Free
- No app store needed

**For selling/distribution → APK + Google Play**
- Use Capacitor or TWA
- Submit to Play Store
- Professional distribution

Choose PWA for immediate use on your phone!
EOF

echo -e "${GREEN}✅ Quick deployment guide created${NC}"
echo ""

# ============================================
# Summary
# ============================================
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                                                    ║${NC}"
echo -e "${GREEN}║       ✅ MOBILE PACKAGES CREATED! ✅              ║${NC}"
echo -e "${GREEN}║                                                    ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📦 Mobile packages created in: ${YELLOW}mobile-packages/${NC}"
echo ""
echo "Available guides:"
echo "  📱 android/BUILD_ANDROID.md      - Android deployment"
echo "  📱 IOS_DEPLOYMENT.md             - iPhone deployment"
echo "  🚀 QUICK_DEPLOY_TO_PHONE.md      - Fastest method"
echo "  📁 pwa/                          - PWA package"
echo ""
echo -e "${YELLOW}To deploy to your phone:${NC}"
echo "  1. Read: mobile-packages/QUICK_DEPLOY_TO_PHONE.md"
echo "  2. Deploy app to Vercel/Netlify (1 command)"
echo "  3. Add to phone home screen (PWA method)"
echo ""
echo -e "${GREEN}📱 Ready to install on your phone!${NC}"
echo ""
