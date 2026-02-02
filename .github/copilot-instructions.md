# Privately - Copilot Instructions

## Project Overview

Privately is a full-stack web application featuring:
1. **Android Security Dashboard** - Advanced privacy management and security monitoring for Android devices with real-time network tracking, app permission auditing, and secure file storage
2. **Affiliate Marketing Management System** - AI-powered affiliate marketing platform for tracking earnings across multiple networks (ClickBank, ShareASale, CJ Affiliate) with automated content generation and social media posting

The application features a cyberpunk-themed UI with real-time security monitoring, encrypted vault storage, comprehensive activity logging, and hands-free affiliate automation.

## Technology Stack

### Frontend
- **React 19** with TypeScript for type-safe component development
- **Vite 7** as the build tool and development server with hot module replacement (HMR)
- **Wouter** for lightweight client-side routing (not React Router)
- **TanStack Query v5** for server state management with infinite stale time by default
- **shadcn/ui** component library using the "new-york" style variant
- **Radix UI** primitives for accessible, unstyled UI components
- **Tailwind CSS v4** with custom cyberpunk/dark theme using CSS variables
- **Framer Motion** for animations and transitions
- **Recharts** for data visualization

### Backend
- **Node.js** with **Express.js** REST API
- **TypeScript** with ESM module system throughout
- **PostgreSQL** via Neon serverless database with WebSocket-based connection pooling
- **Drizzle ORM** for type-safe database queries and schema management
- **Zod** for runtime validation with drizzle-zod for automatic schema generation

### External Integrations
- **ClickBank API** (REST API v1.3 with HTTP Basic Auth)
- **Ayrshare** for social media posting automation
- Planned support for ShareASale, CJ Affiliate, Impact, Rakuten, Awin

## Architecture Patterns

### Frontend Patterns
- **No global state management library** - use React hooks for component-level state
- **Server state through TanStack Query** - all API data fetching and caching
- **Component composition** - prefer composition over inheritance
- **Custom hooks** for reusable logic (useIsMobile, useToast)
- **Glass-morphism UI** patterns with backdrop blur effects
- **Responsive design** with mobile-specific navigation

### Backend Patterns
- **RESTful API design** - resource-oriented endpoints with proper HTTP methods
- **Middleware architecture** - custom middleware for logging, error handling
- **Repository pattern** - storage layer abstraction in `server/storage.ts`
- **Environment-based configuration** - different behavior for development vs production
- **Async/await** - always use async/await, never callbacks

### Database Patterns
- **Schema-first approach** - TypeScript types generated from Drizzle schema
- **UUID primary keys** - using PostgreSQL's `gen_random_uuid()`
- **Timestamps on all tables** - `createdAt` fields with `defaultNow()`
- **Foreign key references** - proper relationships between tables
- **Decimal types for money** - use `decimal(10, 2)` for amounts and commissions

## Coding Conventions

### TypeScript
- Use **strict mode** enabled in tsconfig.json
- Always define types explicitly for function parameters and return values
- Use **type inference** for variables when type is obvious
- Prefer **interfaces** for object shapes, **types** for unions/intersections
- Use **z.infer** to derive TypeScript types from Zod schemas
- **No `any` type** - use `unknown` if type is truly unknown

### React Components
- Use **functional components** with hooks, never class components
- **Named exports** for components (not default exports)
- Component file names use **PascalCase.tsx**
- Props interfaces named `[ComponentName]Props`
- Destructure props in function signature
- Use **React 19** features (new hooks, improved error boundaries)

### Styling
- **Tailwind CSS utility-first** approach
- Use **CSS variables** for theming (defined in index.css)
- Custom colors: neon cyan primary `hsl(180 100% 50%)`, dark backgrounds
- **shadcn/ui components** - import from `@/components/ui/`
- **Responsive classes** - mobile-first with `sm:`, `md:`, `lg:` breakpoints
- **Dark theme only** - cyberpunk aesthetic throughout

### API Routes
- **RESTful conventions**: GET (read), POST (create), PATCH (update), DELETE (remove)
- **Plural resource names**: `/api/networks`, `/api/products`, `/api/earnings`
- **Proper status codes**: 200 (success), 201 (created), 400 (bad request), 404 (not found), 500 (server error)
- **Error handling**: Always wrap in try-catch, return JSON error objects
- **Validation**: Use Zod schemas with `.safeParse()` for all request bodies
- **Logging**: Use `console.log` for success, `console.error` for errors

### Security
- **Never log sensitive data** - API keys, passwords, access tokens
- **Encrypt sensitive database fields** - use crypto module for API keys
- **Sanitize user input** - validate and sanitize all user-provided data
- **SQL injection prevention** - use Drizzle ORM parameterized queries (never string concatenation)
- **XSS prevention** - escape HTML in user-generated content
- **HTTPS only** in production
- **Environment variables** for all secrets (never hardcode)

### Error Handling
- **Always use try-catch** in async functions
- **Return meaningful error messages** to client
- **Log errors server-side** with context
- **Graceful degradation** - don't crash the entire app on errors
- **User-friendly messages** - technical details only in development

## Build & Development Commands

```bash
# Development
npm run dev:client    # Start Vite dev server on port 5000
npm run dev          # Start Express server with tsx watch mode

# Build
npm run build        # Custom build script (client + server)
npm run check        # TypeScript type checking

# Database
npm run db:push      # Push schema changes to database
```

## Project Structure

```
/client              # Frontend React application
  /src
    /components      # React components
    /hooks          # Custom React hooks
    /lib            # Utility functions
/server             # Backend Express application
  index.ts          # Server entry point
  routes.ts         # API route definitions
  storage.ts        # Database operations
  db.ts            # Drizzle database connection
/shared             # Shared code between client and server
  schema.ts         # Drizzle database schema
/attached_assets    # Static assets (images, logos)
/resale_app         # Downloadable app package for customers
```

## Key Features to Understand

### Affiliate Network Management
- Networks stored with encrypted credentials
- Auto-sync functionality for ClickBank
- Safe API endpoints mask credentials from frontend
- Background sync triggered after network creation

### Content Generation
- Automated blog post generation for SEO
- Platform-specific social media content templates
- AI-powered support ticket auto-responses
- Content queue for bulk generation

### Security Features
- Digital footprint scanner with mock data
- Secure vault for sensitive items (encrypted)
- Activity logging for audit trails
- Real-time security monitoring dashboard

### Automation Engine
- Product discovery from affiliate networks
- Auto-posting to social media via Ayrshare
- Scheduled content queue processing
- Self-healing system with health checks

## Testing & Validation

### Before Committing
- Run `npm run check` to validate TypeScript
- Test API endpoints with actual requests
- Verify database schema changes with `db:push`
- Check responsive design on mobile viewport

### No Formal Test Suite
- Manual testing is current approach
- Always test new features in browser
- Use test endpoints in `/api/test/*` for simulation
- Validate with real API calls when possible

## Common Patterns

### Creating a New API Endpoint
```typescript
// In server/routes.ts
app.get("/api/resource", async (req, res) => {
  try {
    const data = await storage.getResource();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch resource" });
  }
});
```

### Creating a New Database Table
```typescript
// In shared/schema.ts
export const tableName = pgTable("table_name", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTableSchema = createInsertSchema(tableName).omit({
  id: true,
  createdAt: true,
});

export type InsertTable = z.infer<typeof insertTableSchema>;
export type Table = typeof tableName.$inferSelect;
```

### Using TanStack Query
```typescript
// In React component
const { data, isLoading, error } = useQuery({
  queryKey: ['/api/resource'],
  queryFn: async () => {
    const response = await fetch('/api/resource');
    if (!response.ok) throw new Error('Failed to fetch');
    return response.json();
  },
});
```

### Using shadcn/ui Components
```typescript
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

// Use with Tailwind classes
<Button variant="default" size="lg" className="bg-primary">
  Click Me
</Button>
```

## Important Notes

- **Simple, everyday language** - User prefers plain language over technical jargon in communications
- **Cyberpunk aesthetic** - Maintain neon cyan, dark theme, glowing effects throughout
- **Mobile-first** - Always consider mobile UX
- **Performance** - Vite HMR for instant feedback, minimize bundle size
- **Type safety** - Leverage TypeScript and Zod for runtime safety
- **Replit-specific** - Configured for Replit deployment with custom plugins

## External Resources

- [Drizzle ORM Docs](https://orm.drizzle.team/)
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [Tailwind CSS Docs](https://tailwindcss.com/)
- [ClickBank API Docs](https://api.clickbank.com/)
- [Ayrshare API Docs](https://docs.ayrshare.com/)

## When Working on This Repository

1. **Always preserve the cyberpunk theme** - neon cyan accents, dark backgrounds, glowing effects
2. **Maintain type safety** - use Zod schemas for validation, TypeScript for compile-time checks
3. **Follow RESTful conventions** - proper HTTP methods and status codes
4. **Encrypt sensitive data** - API keys, passwords must be encrypted in database
5. **Use the storage layer** - never write raw SQL, always use `storage.*` methods
6. **Test with real APIs** - use ClickBank test credentials when available
7. **Log important actions** - create activity logs for significant events
8. **Keep it modular** - separate concerns, single responsibility principle
9. **Document complex logic** - add comments for non-obvious code
10. **Mobile responsive** - test on small screens, use mobile-friendly UI patterns
