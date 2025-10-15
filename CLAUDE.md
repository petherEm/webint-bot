# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

WebInt-Bot is an AI-powered chat application built with Next.js 15, featuring real-time streaming conversations, artifact creation (documents, code, images, spreadsheets), and PostgreSQL persistence via Drizzle ORM.

## Initial Setup

1. **Install dependencies:**
   ```bash
   npm install --legacy-peer-deps
   ```

2. **Configure environment variables:**
   Create `.env.local` with:
   ```
   POSTGRES_URL=your_neon_postgres_url
   AUTH_SECRET=your_random_secret
   OPENAI_API_KEY=your_openai_key
   ```

3. **Setup database:**
   ```bash
   npm run db:push      # Quick push schema to database (recommended for dev)
   # OR
   npm run db:generate  # Generate migration files
   npm run db:migrate   # Apply migrations
   ```

4. **Test database connection:**
   ```bash
   npx tsx test-db.ts   # Verify connection and list tables
   ```

5. **Start development server:**
   ```bash
   npm run dev          # Runs on http://localhost:3000
   ```

## Common Commands

### Development
```bash
npm run dev          # Start dev server with Turbopack at http://localhost:3000
npm run build        # Build for production with Turbopack
npm start            # Start production server
npm run lint         # Run ESLint
```

### Database
```bash
npm run db:push      # Push schema directly to database (no migrations)
npm run db:generate  # Generate migrations from schema
npm run db:migrate   # Run migrations programmatically
npm run db:studio    # Open Drizzle Studio visual editor
npm run db:pull      # Pull schema from database
npm run db:check     # Check for schema issues
```

### Testing
- Playwright tests expect `/ping` endpoint to return 200 status before starting
- `test-db.ts` - Utility script to verify database connection

## Architecture

### Application Structure

**Route Groups:**
- `(auth)` - Authentication routes (`/login`, `/register`) with guest support
- `(chat)` - Main chat interface (`/chat`, `/chat/[id]`)
- Root page redirects to chat

**Database Schema (Drizzle ORM):**
- `user` - User accounts with email/password (supports guest users with pattern `guest-{timestamp}`)
- `chat` - Chat sessions with visibility (public/private) and lastContext for usage tracking
- `message` (v2) - Messages with parts and attachments (deprecated v1 exists)
- `vote` (v2) - Message upvotes/downvotes (deprecated v1 exists)
- `document` - Artifacts (text, code, image, sheet) with versioning via composite PK (id, createdAt)
- `suggestion` - Edit suggestions for documents
- `stream` - Stream tracking for chat sessions

Schema location: `src/lib/db/schema.ts`
Query functions: `src/lib/db/queries.ts` (all DB operations go through here)

### Authentication System

- NextAuth v5 (beta) with Credentials provider
- Two auth flows:
  1. Regular users: email/password with bcrypt hashing
  2. Guest users: auto-generated via `/api/auth/guest` endpoint
- Middleware (`middleware.ts`) protects all routes except `/api/auth`
- Guest detection via regex: `/^guest-\d+$/`
- User types: `"guest" | "regular"` stored in JWT/session

**Auth config:** `src/app/(auth)/auth.ts` and `src/app/(auth)/auth.config.ts`

**Provider Setup:**
- `src/components/providers.tsx` wraps app with `<SessionProvider>` (required for `useSession()` hook)
- Also includes `<ThemeProvider>` for dark mode and `<Toaster>` for notifications
- Imported in root layout: `src/app/layout.tsx`

### AI Integration

**Supported Providers:**
- **OpenAI**: GPT-4o, GPT-4o mini, o1, o1-mini, o1-preview
- **Anthropic**: Claude Sonnet 4.5, Claude 3.5 Sonnet, Claude 3.5 Haiku, Claude 3 Opus

**Architecture:**
- Vercel AI SDK (`ai` package) with unified provider interface
- `@ai-sdk/openai` - OpenAI models
- `@ai-sdk/anthropic` - Anthropic Claude models
- Custom transport with error handling via `fetchWithErrorHandlers`
- Model selection stored in cookies per-user

**Model Assignment:**
- **Chat**: User-selected model (based on entitlements)
- **Artifacts**: Claude Sonnet 4.5 (best for long-form generation)
- **Titles**: GPT-4o mini (fast and cheap)
- **Default**: GPT-4o

**Model-Specific Constraints:**
- **o1 models**: No system prompts, no tools/function-calling (handled automatically)
- **Reasoning models**: Special middleware for chain-of-thought display

**AI Tools (defined in `src/lib/ai/tools/`):**
- `getWeather` - Example weather tool
- `createDocument` - Creates new artifacts
- `updateDocument` - Updates artifact content
- `requestSuggestions` - Generates edit suggestions

**Custom Data Streaming:**
- Custom data types in `CustomUIDataTypes` (textDelta, imageDelta, codeDelta, etc.)
- `DataStreamProvider` context manages streaming data
- Usage tracking via `AppUsage` type (merges AI SDK usage with TokenLens)

**User Entitlements:**
- **Guest users**: Access to fast models (GPT-4o mini, Claude 3.5 Haiku)
- **Regular users**: Access to all standard models
- **Premium** (future): Access to advanced models (o1, GPT-5 when available)

### Artifact System

**Artifact Types** (defined in `src/components/artifact.tsx`):
- Text (`textArtifact`) - Rich text documents
- Code (`codeArtifact`) - Code editor with syntax highlighting
- Image (`imageArtifact`) - Image generation/editing
- Sheet (`sheetArtifact`) - Spreadsheet data

**Artifact Workflow:**
1. AI creates artifact via tool call → triggers `createDocument`
2. Document saved to DB with composite PK (id, createdAt)
3. Artifact rendered in overlay with version history
4. Edits auto-save with 2s debounce → creates new version (new createdAt)
5. User can navigate versions or request AI suggestions

Artifact state managed via Zustand store (`use-artifact` hook)
Artifact definitions: Look for artifact directories with client/server splits

### Key Components

**Chat System:**
- `Chat` - Main chat container with useChat hook
- `Messages` - Message list with auto-scroll
- `MultimodalInput` - Input with file attachments
- `Artifact` - Full-screen artifact overlay with animation
- `Toolbar` - Quick actions for artifacts

**Sidebar:**
- Uses shadcn/ui `Sidebar` component
- `AppSidebar` - Main navigation
- `SidebarHistory` - Chat history with infinite scroll (SWR pagination)

### Data Fetching

- **SWR** for client-side data fetching and caching
- Pagination helper: `getChatHistoryPaginationKey`
- Custom fetcher with error handling: `fetcher`, `fetchWithErrorHandlers`
- Mutations handled via `useSWRConfig().mutate`

### Error Handling

- Custom `ChatSDKError` class (`src/lib/errors.ts`)
- Format: `"error_type:context"` (e.g., `"bad_request:database"`)
- All DB queries wrapped in try/catch → throw ChatSDKError
- Client displays errors via toast notifications (Sonner)

### Styling

- Tailwind CSS v4 with custom config
- Dark mode via `next-themes`
- shadcn/ui components in `src/components/ui/`
- Component variants via `class-variance-authority`
- Animations via `framer-motion`

## Environment Variables

Required in `.env.local`:
- `POSTGRES_URL` - Neon/PostgreSQL connection string
- `AUTH_SECRET` - NextAuth secret for JWT signing
- `OPENAI_API_KEY` - OpenAI API key
- `ANTHROPIC_API_KEY` - Anthropic API key
- `AI_GATEWAY_API_KEY` - (Optional) Vercel AI Gateway key
- `BLOB_READ_WRITE_TOKEN` - (Optional) Vercel Blob storage
- `REDIS_URL` - (Optional) Redis for resumable streams

## Important Patterns

**Message Format:**
Messages use parts-based structure (AI SDK v4+):
```typescript
{
  role: "user" | "assistant" | "system",
  parts: [{ type: "text", text: "..." }],
  attachments: [...],
  metadata: { createdAt: string }
}
```

**Database Transactions:**
All queries in `src/lib/db/queries.ts` are server-only (`"server-only"` import guard). No direct DB access from client components.

**Middleware Protection:**
`middleware.ts` handles:
- Auth verification via `getToken`
- Guest user creation redirect
- Authenticated user redirect from login/register
- Ping endpoint bypass for Playwright

**Version Management:**
Documents use composite primary key (id, createdAt) for versioning. To get latest version, order by `createdAt DESC` and take first result.

## Type Safety

- Strict TypeScript enabled
- Zod schemas for runtime validation (see `messageMetadataSchema`)
- Drizzle ORM provides type inference (`InferSelectModel`)
- Custom types in `src/lib/types.ts` for AI SDK integration

## Migration Notes

Schema includes deprecated tables (`Message`, `Vote`) vs new versions (`Message_v2`, `Vote_v2`). The codebase references v2 tables. Migration guide: https://chat-sdk.dev/docs/migration-guides/message-parts

## Common Setup Issues & Fixes

### Database Path Configuration
All Drizzle paths point to `src/lib/db/`:
- `drizzle.config.ts`: `schema: "./src/lib/db/schema.ts"`, `out: "./src/lib/db/migrations"`
- `src/lib/db/migrate.ts`: `migrationsFolder: "./src/lib/db/migrations"`
- `package.json` scripts: `npm run db:migrate` → `npx tsx src/lib/db/migrate.ts`

### NextAuth SessionProvider
Must wrap app with `<SessionProvider>` for client-side hooks:
- Client components using `useSession()` require this
- Setup in `src/components/providers.tsx`
- Included in root layout

### react-data-grid v7 Import
Version 7 (beta) uses **named exports only**:
```typescript
// ❌ Wrong (v6 style)
import DataGrid, { textEditor } from "react-data-grid";

// ✅ Correct (v7 style)
import { DataGrid, textEditor } from "react-data-grid";
```

### ProseMirror Dependencies
Text editor requires these packages:
- `prosemirror-example-setup`
- `prosemirror-inputrules`
- `prosemirror-markdown`
- `prosemirror-model`
- `prosemirror-schema-basic`
- `prosemirror-schema-list`
- `prosemirror-state`
- `prosemirror-view`

Install with `--legacy-peer-deps` flag if needed.

### Python Code Execution
Code artifacts use Pyodide (loaded via CDN in chat layout):
```typescript
<Script
  src="https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.js"
  strategy="beforeInteractive"
/>
```
Runs Python in browser with matplotlib support for plots.
