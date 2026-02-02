# GitHub Copilot - Project Instructions

## Project Overview

Privately is a full-stack web application that serves as an advanced privacy management and security dashboard for Android devices, featuring a cyberpunk-themed UI. The application provides capabilities for monitoring identities, tracking network connections, auditing app permissions, and managing secure file storage. It also includes an affiliate marketing management system with AI-powered optimization for tracking earnings across multiple affiliate networks like ClickBank, ShareASale, and CJ Affiliate.

The application is built as a modern single-page application (SPA) with a REST API backend, featuring real-time security monitoring, encrypted vault storage, and comprehensive activity logging.

## Tech Stack

### Frontend
- **React 19** with TypeScript for type-safe component development
- **Vite 7** as the build tool and development server with hot module replacement (HMR)
- **Wouter** for lightweight client-side routing (not React Router)
- **TanStack Query v5** for server state management, data fetching, and caching
- **shadcn/ui** component library using the "new-york" style variant
- **Radix UI** primitives for accessible UI components
- **Tailwind CSS v4** with custom cyberpunk/dark theme
- **Framer Motion** for animations and transitions
- **Recharts** for data visualization

### Backend
- **Node.js** with **Express.js** and TypeScript
- **PostgreSQL** via Neon serverless database
- **Drizzle ORM** for type-safe database queries
- **Passport.js** with local strategy for authentication
- **Express Session** with connect-pg-simple for session storage

### Build & Development Tools
- **TypeScript 5.6.3** with strict mode
- **ESM** module system throughout
- **tsx** for running TypeScript files in development
- **esbuild** for server bundling in production

## Project Structure

```
/client        - Frontend React application
  /src
    /components - Reusable UI components
    /pages     - Page components
    /hooks     - Custom React hooks
    /lib       - Utility functions
/server        - Backend Express application
/shared        - Shared types and schemas (Drizzle + Zod)
  schema.ts    - Database schema definitions
```

## Coding Standards

### TypeScript
- Use strict TypeScript mode - all types must be explicit
- Use TypeScript path aliases: `@/*` for client code, `@shared/*` for shared code
- Prefer `interface` over `type` for object shapes
- Use Zod schemas for runtime validation
- Generate TypeScript types from Drizzle schemas using `drizzle-zod`

### Code Style
- Use double quotes for strings
- Use semicolons to end statements
- Use ES6+ features (arrow functions, destructuring, async/await)
- Prefer `const` over `let`, avoid `var`
- Use meaningful variable names - avoid abbreviations unless widely known
- Keep functions small and focused on a single responsibility

### Imports
- Use ESM import/export syntax (`import`/`export`, not `require`)
- Group imports: external libraries first, then internal imports
- Use absolute imports with path aliases when available

## Architecture Patterns

### State Management
- **Server state**: Managed through TanStack Query with custom query client configuration
- **No global client state library** (no Redux/Zustand)
- Use component-level state with React hooks
- Use custom hooks for reusable logic (e.g., `useIsMobile`, `useToast`)

### API Design
- RESTful endpoints following resource-oriented patterns
- Routes organized by domain (networks, products, earnings, clicks, payouts)
- Use consistent error handling with appropriate HTTP status codes
- CRUD operations for all major entities

### Database
- Schema-first approach with Drizzle ORM
- All tables defined in `/shared/schema.ts`
- Use `createInsertSchema` from drizzle-zod for validation schemas
- Use prepared statements and parameterized queries to prevent SQL injection
- WebSocket-based connection pooling for Neon serverless

## Security Best Practices

### Authentication & Authorization
- Use Passport.js local strategy for username/password authentication
- Hash passwords before storing (never store plain text passwords)
- Use session-based authentication with secure session storage
- Store sensitive API keys and secrets in environment variables

### Input Validation
- Always validate user input using Zod schemas
- Sanitize data before database operations
- Use parameterized queries with Drizzle ORM (never concatenate SQL)

### API Security
- Validate all request bodies against Zod schemas
- Return appropriate error messages without exposing sensitive details
- Use secure session cookies with `httpOnly`, `secure`, and `sameSite` flags

## UI/UX Guidelines

### Design System
- Use **shadcn/ui** components as the foundation - don't reinvent common components
- Follow the cyberpunk aesthetic with neon cyan primary color `hsl(180 100% 50%)`
- Use custom fonts: Space Grotesk (display), Inter (sans-serif), JetBrains Mono (monospace)
- Apply glass-morphism patterns with backdrop blur effects
- Maintain mobile-responsive design with custom breakpoints

### Component Patterns
- Use Radix UI primitives for accessible, unstyled components
- Compose components from shadcn/ui library located in `@/components/ui`
- Use Framer Motion for smooth animations and transitions
- Keep components small and reusable
- Use compound component pattern for complex UI elements

### Styling
- Use Tailwind CSS utility classes for styling
- Use CSS variables for theming (defined in `index.css`)
- Prefer Tailwind utilities over custom CSS when possible
- Use `cn()` utility from `@/lib/utils` for conditional class names

## Internal Libraries & Patterns

### Database Operations
- Import database instance from `server/db.ts`
- Use Drizzle ORM query methods - avoid raw SQL
- Define all schemas in `shared/schema.ts`
- Use `createInsertSchema` for type-safe inserts

### API Client
- Use TanStack Query hooks (`useQuery`, `useMutation`) for API calls
- Configure infinite stale time by default in query client
- Handle loading and error states consistently

### Custom Hooks
- `useIsMobile` - Detect mobile viewport
- `useToast` - Display toast notifications
- Follow the custom hook naming convention (`use*`)

## Development Workflow

### Running the Application
```bash
npm run dev           # Start development server (backend + Vite middleware)
npm run dev:client    # Start Vite dev server only (port 5000)
npm run build         # Build for production (client + server)
npm start             # Start production server
npm run check         # TypeScript type checking
npm run db:push       # Push database schema changes
```

### Environment Setup
- Development mode uses Vite middleware for HMR
- Production mode serves pre-built static assets from `dist/public`
- Use `NODE_ENV` for environment-based configuration

### Database Migrations
- Use Drizzle Kit for schema migrations
- Development workflow: modify schema in `shared/schema.ts`, then run `npm run db:push`
- Migrations stored in `/migrations` directory

## Testing

- No test infrastructure currently exists in the repository
- When adding tests in the future, use a framework consistent with the TypeScript/Node.js ecosystem (e.g., Vitest, Jest)
- Write tests for critical business logic and API endpoints
- Test database operations with a test database instance

## External Integrations

### Affiliate Networks
- ClickBank API integration with HTTP Basic Auth
- Custom API wrapper classes for each network in `/server`
- Store API credentials securely in database with encryption

### WebSockets
- WebSocket support for real-time updates
- Server-side WebSocket handling in `server/websocket.ts`

## Documentation

- Add JSDoc comments for public functions and complex logic
- Document API endpoints with clear descriptions
- Keep README files up to date with setup instructions
- Use inline comments sparingly - prefer self-documenting code

## Preferred Communication Style

Use simple, everyday language when explaining code or technical concepts. Avoid unnecessary jargon.
