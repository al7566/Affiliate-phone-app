# Privately - Affiliate & Security Dashboard

A full-stack web application for managing affiliate marketing campaigns with an Android security dashboard. Features cyberpunk-themed UI, real-time tracking, and integrations with ClickBank, Ayrshare, and other affiliate networks.

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (comes with Node.js)
- **PostgreSQL database** (we recommend [Neon](https://neon.tech) for free serverless PostgreSQL)

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

**Copy the example environment file:**

```bash
cp .env.example .env
```

**Edit the `.env` file and add your configuration:**

- **Required**: `DATABASE_URL` - PostgreSQL connection string (get one free at [neon.tech](https://neon.tech))
- **Recommended**: `ENCRYPTION_SECRET` and `SESSION_SECRET` - for security
- **Optional**: API keys for ClickBank, Ayrshare, and other integrations

📖 **For detailed setup instructions, see [API_KEYS_SETUP.md](./API_KEYS_SETUP.md)**

### 3. Initialize Database

```bash
npm run db:push
```

### 4. Run the Application

**Development mode:**
```bash
npm run dev
```

The app will be available at `http://localhost:5000`

**Production mode:**
```bash
npm run build
npm start
```

## 📚 Documentation

- **[API Keys Setup Guide](./API_KEYS_SETUP.md)** - Complete guide on where to put API keys and how to get them
- **[Architecture Overview](./replit.md)** - Detailed technical documentation

## 🔑 Environment Variables

All API keys and secrets go in a `.env` file in the root directory. See `.env.example` for a template.

### Required
- `DATABASE_URL` - PostgreSQL database connection string

### Recommended
- `ENCRYPTION_SECRET` - Secret for encrypting sensitive data
- `SESSION_SECRET` - Secret for session management

### Optional Integrations
- `CLICKBANK_API_KEY` - ClickBank affiliate tracking
- `CLICKBANK_CLERK_KEY` - ClickBank API access
- `CLICKBANK_SECRET_KEY` - ClickBank webhook verification
- `CLICKBANK_ACCOUNT_ID` - Your ClickBank account nickname
- `AYRSHARE_API_KEY` - Social media automation
- `AYRSHARE_PROFILE_KEY` - Multi-brand management (optional)

## 🛠️ Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build client and server for production
- `npm start` - Start production server
- `npm run check` - Type-check TypeScript
- `npm run db:push` - Push database schema changes to PostgreSQL

## 🏗️ Tech Stack

### Frontend
- React 18 + TypeScript
- Vite (build tool)
- Tailwind CSS v4
- shadcn/ui components
- TanStack Query (data fetching)

### Backend
- Node.js + Express
- PostgreSQL (via Neon)
- Drizzle ORM
- WebSocket support

### Integrations
- ClickBank API (affiliate tracking)
- Ayrshare (social media automation)

## 📁 Project Structure

```
.
├── client/          # React frontend application
├── server/          # Express backend API
├── shared/          # Shared types and schemas
├── script/          # Build scripts
├── .env.example     # Environment variables template
└── API_KEYS_SETUP.md # Detailed setup guide
```

## 🔒 Security

- All API keys are stored in `.env` (never committed to git)
- Sensitive data is encrypted using AES-256-GCM
- Session-based authentication
- SQL injection protection via Drizzle ORM

## 🐛 Troubleshooting

### "DATABASE_URL environment variable is required"

Make sure you have:
1. Created a `.env` file in the root directory
2. Added `DATABASE_URL=your-database-url` to it
3. Restarted the development server

### API integrations not working

1. Verify your API keys are correct in `.env`
2. Restart the server after changing `.env`
3. Check the console for specific error messages
4. See [API_KEYS_SETUP.md](./API_KEYS_SETUP.md) for detailed troubleshooting

## 📝 License

MIT

## 🤝 Contributing

Contributions are welcome! Please ensure all environment variables are documented in `.env.example` when adding new integrations.

---

**Need help?** Check the [API Keys Setup Guide](./API_KEYS_SETUP.md) for detailed instructions.
