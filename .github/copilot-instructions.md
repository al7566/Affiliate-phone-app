# GitHub Copilot Instructions

This repository contains Privately - a dual-purpose Android Security Dashboard and Affiliate Marketing Management application.

## Project Overview

Privately is a full-stack web application featuring:
- **Privacy & Security Dashboard**: Identity management, network monitoring, app permission auditing, encrypted vault storage
- **Affiliate Marketing System**: ClickBank integration, automated product discovery, real-time sales tracking, AI-powered optimization

## Build and Test Commands

### Development
```bash
# Install dependencies
npm install

# Run development server (starts both client and server)
npm run dev

# Run client only (Vite dev server on port 5000)
npm run dev:client

# Type checking
npm run check
```

### Build
```bash
# Build for production (builds both client and server)
npm run build

# Start production server
npm start
```

### Database
```bash
# Push database schema changes
npm run db:push
```

### Testing
The project has a CI/CD workflow (`.github/workflows/webpack.yml`) that tests on Node.js versions 18.x, 20.x, and 22.x. Note: The workflow currently runs `npx webpack` but the project uses Vite for building. To run tests locally, use `npm run build` to verify the build works correctly.

## Technology Stack

### Frontend
- **React 19** with TypeScript
- **Vite 7** for build tooling and HMR
- **Wouter** for client-side routing
- **TanStack Query v5** for server state management
- **shadcn/ui** (new-york variant) with Radix UI primitives
- **Tailwind CSS v4** with custom cyberpunk/dark theme
- **Framer Motion** for animations

### Backend
- **Express.js** with TypeScript
- **Node.js** HTTP server
- **PostgreSQL** via Neon serverless database
- **Drizzle ORM** for type-safe database queries
- **Passport.js** for authentication

### Build System
- **esbuild** for server bundling
- **Vite** for client bundling
- ESM module system throughout

## Project Structure

```
/client          - Frontend React application
  /src           - React components and pages
/server          - Express backend API
/shared          - Shared types and utilities
/script          - Build scripts
/resale_app      - Additional documentation
/attached_assets - Static assets (images, logos)
.github          - GitHub workflows and configurations
```

## Coding Conventions

### TypeScript
- Strict mode enabled
- Use TypeScript for all new files
- Path aliases: `@/*` for client, `@shared/*` for shared code
- ESM imports (`.js` extensions in imports)

### React
- Functional components with hooks
- No class components
- Use TanStack Query for server state (no Redux/Zustand)
- Component-level state with React hooks

### Styling
- Use Tailwind CSS classes
- Follow the cyberpunk theme with neon cyan primary color (hsl(180 100% 50%))
- Glass-morphism UI patterns with backdrop blur
- Custom fonts: Space Grotesk (display), Inter (sans), JetBrains Mono (mono)

### Database
- Use Drizzle ORM for all database operations
- Schema-first approach with TypeScript types
- Use Zod for runtime validation
- Use drizzle-zod for schema generation

### API Design
- RESTful endpoints with resource-oriented patterns
- Consistent error handling with HTTP status codes
- JSON request/response format

## Environment Variables

Required environment variables:
- `DATABASE_URL` - PostgreSQL connection string
- `SESSION_SECRET` - Session encryption key
- `NODE_ENV` - `development` or `production`

Optional for ClickBank integration:
- `CLICKBANK_API_KEY`
- `CLICKBANK_CLERK_KEY`
- `CLICKBANK_ACCOUNT_ID`

## Development Workflow

1. Make code changes
2. Test locally with `npm run dev`
3. Run type checking with `npm run check`
4. Build with `npm run build` to verify production build works
5. Push to GitHub for CI testing (note: CI workflow may need updating to use `npm run build` instead of `npx webpack`)

## Deployment

The application is designed for Replit deployment but can be deployed anywhere that supports Node.js:
- Uses environment detection for Replit-specific URLs
- Serves static files in production mode from `dist/public`
- Database migrations via `npm run db:push`

## Common Tasks

### Adding a new page
1. Create component in `/client/src/pages/`
2. Add route in `/client/src/App.tsx` using Wouter
3. Follow existing page patterns for layout and styling

### Adding a new API endpoint
1. Add route in `/server/routes.ts`
2. Create handler in appropriate location
3. Use Drizzle ORM for database operations
4. Return JSON responses with proper status codes

### Adding a new database table
1. Define schema in `/shared/db/schema.ts` using Drizzle
2. Run `npm run db:push` to apply changes
3. Create Zod schemas for validation using drizzle-zod

### Updating dependencies
- Use `npm install <package>` for runtime dependencies
- Use `npm install -D <package>` for dev dependencies
- Maintain compatibility with Node.js 18.x, 20.x, 22.x

## Security Considerations

- Never commit API keys or secrets
- Use environment variables for sensitive data
- Follow password hashing best practices
- Validate all user inputs with Zod schemas
- Use Passport.js for authentication flows

## User Preferences

- **Communication style**: Simple, everyday language
- **Goal**: Enable efficient coding, testing, and deployment workflow
