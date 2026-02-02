# Privately - Android Security & Affiliate Marketing Dashboard

A powerful full-stack application combining privacy management with automated affiliate marketing capabilities.

![License](https://img.shields.io/badge/license-Proprietary-red)
![Node Version](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6.3-blue)

## 🚀 Quick Start

### Prerequisites

- Node.js 20.x or higher
- PostgreSQL database (we recommend [Neon](https://neon.tech) for free serverless PostgreSQL)

### Installation

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd Affiliateandsecurityapp

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your actual values (see SETUP.md for detailed instructions)

# 4. Run database migrations
npm run db:push

# 5. Start the development server
npm run dev
```

Visit `http://localhost:5000` to see your app running!

## 📖 Documentation

- **[Complete Setup Guide](SETUP.md)** - Detailed instructions for configuring all API keys and environment variables
- **[ClickBank Vendor Setup](resale_app/CLICKBANK_VENDOR_SETUP.md)** - How to sell this app on ClickBank
- **[Architecture Overview](replit.md)** - System architecture and technical details

## 🔑 Required Environment Variables

At minimum, you need to configure:

- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Random secret for session encryption

**See [SETUP.md](SETUP.md) for complete setup instructions.**

## ✨ Features

### Privacy & Security Dashboard
- 🔐 Identity compartmentalization
- 🌐 Network connection monitoring
- 📱 App permission auditing
- 🚨 Data breach alerts
- 🔒 Encrypted vault storage
- 📊 Activity logging

### Affiliate Marketing System
- 💰 ClickBank API integration
- 🔍 Automated product discovery
- 📈 Real-time sales tracking
- 🤖 AI-powered campaign optimization
- 🔄 Self-healing error recovery
- ✍️ Automated content generation

### Social Media Automation
- 📱 Multi-platform posting (Facebook, Twitter, Instagram, LinkedIn, TikTok)
- ⏰ Scheduled content
- #️⃣ Auto-hashtag generation
- 📊 Engagement analytics
- 💬 Direct messaging support

## 🛠 Technology Stack

### Frontend
- **React 19** with TypeScript
- **Tailwind CSS v4** with custom cyberpunk theme
- **shadcn/ui** component library
- **Vite** for blazing fast development
- **TanStack Query** for data fetching
- **Wouter** for routing

### Backend
- **Express.js** REST API
- **Node.js** HTTP server
- **PostgreSQL** with **Drizzle ORM**
- **Neon** serverless database
- **WebSocket** for real-time updates

### Integrations
- **ClickBank** - Affiliate marketing
- **Ayrshare** - Social media automation
- **Passport.js** - Authentication

## 📦 Available Scripts

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm start            # Start production server
npm run check        # Type-check TypeScript
npm run db:push      # Push database schema changes
```

## 🚀 Deployment

### On Replit

1. Import this repository
2. Add environment variables in the Secrets tab (🔒)
3. Click Run

### On Other Platforms

See [SETUP.md](SETUP.md) for deployment instructions for:
- Vercel
- Netlify
- Railway
- Traditional hosting (VPS)

## 🔐 Security

This application includes enterprise-grade security features:

- Encrypted vault storage for sensitive data
- Session-based authentication
- API key encryption
- HTTPS/TLS support
- Secure webhook verification
- Environment variable isolation

**Never commit `.env` files to version control!**

## 📝 License

Proprietary software. All rights reserved.

## 🆘 Support

- [Setup Guide](SETUP.md) - Complete configuration instructions
- [ClickBank Support](https://support.clickbank.com/)
- [Ayrshare Documentation](https://docs.ayrshare.com/)
- [Neon Documentation](https://neon.tech/docs)

## 🎯 What's Next?

1. ✅ Complete setup by configuring environment variables
2. ✅ Connect your database
3. ✅ Set up ClickBank integration (optional)
4. ✅ Configure Ayrshare for social media (optional)
5. ✅ Deploy to production
6. ✅ Start tracking sales and automating marketing!

---

**Ready to get started?** Check out the [Complete Setup Guide](SETUP.md) for step-by-step instructions!
