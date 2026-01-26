# ClaimBot AI - Insurance Claims Processing Chatbot

## Overview

ClaimBot AI is a WhatsApp-style insurance claims processing application that allows users to submit claims via text, voice, or image. The system uses AI (OpenAI GPT models) to analyze claim descriptions, extract entities (date, location, asset), assess risk, and provide intelligent responses. The UI mimics a mobile chat interface with a modern, responsive design.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **Build Tool**: Vite with React plugin

The frontend follows a component-based architecture with:
- Pages in `client/src/pages/`
- Reusable UI components in `client/src/components/ui/`
- Custom hooks in `client/src/hooks/`
- Shared route/schema definitions imported from `@shared/`

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Runtime**: Node.js with tsx for TypeScript execution
- **API Pattern**: REST endpoints defined in `shared/routes.ts` with Zod validation
- **File Uploads**: Multer for handling multipart form data (voice/image uploads)

Key backend files:
- `server/index.ts` - Express app setup and middleware
- `server/routes.ts` - API route handlers for claims processing
- `server/storage.ts` - Data storage interface (currently in-memory)
- `server/db.ts` - Drizzle ORM database connection

### Data Storage
- **ORM**: Drizzle ORM with PostgreSQL dialect
- **Schema**: Defined in `shared/schema.ts` using Drizzle's pgTable
- **Current Storage**: In-memory storage (`MemStorage` class) with interface for database migration
- **Session Storage**: connect-pg-simple for PostgreSQL session storage (available)

The storage layer uses an interface pattern (`IStorage`) allowing easy switching between in-memory and database implementations.

### AI Integration
- **Provider**: OpenAI API via Replit AI Integrations
- **Models Used**: 
  - GPT-4o-mini for text analysis
  - Speech-to-text for voice transcription
  - Vision models for image analysis
- **Configuration**: Environment variables `AI_INTEGRATIONS_OPENAI_API_KEY` and `AI_INTEGRATIONS_OPENAI_BASE_URL`

Pre-built AI utilities available in `server/replit_integrations/`:
- `audio/` - Voice recording, playback, and speech-to-text
- `chat/` - Conversation management with streaming
- `image/` - Image generation and editing
- `batch/` - Rate-limited batch processing

### API Structure

Claims API endpoints:
- `GET /api/claims` - List all claims
- `POST /api/claims/text` - Process text-based claim
- `POST /api/claims/voice` - Process voice recording claim
- `POST /api/claims/image` - Process image-based claim

All endpoints use Zod schemas from `shared/routes.ts` for input validation and type safety.

### Build System
- **Development**: `npm run dev` - Uses tsx to run TypeScript directly with Vite dev server
- **Production Build**: `npm run build` - Vite builds frontend, esbuild bundles server
- **Database Migrations**: `npm run db:push` - Drizzle Kit pushes schema to database

## External Dependencies

### AI Services
- **OpenAI API**: Text analysis, speech-to-text, image analysis via Replit AI Integrations proxy

### Database
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe database queries and migrations

### Key NPM Packages
- `@tanstack/react-query` - Server state management
- `drizzle-orm` / `drizzle-zod` - Database ORM with Zod integration
- `express` - Web server framework
- `multer` - File upload handling
- `openai` - OpenAI SDK
- `zod` - Schema validation
- `wouter` - React routing
- Radix UI primitives - Accessible UI components

### Environment Variables Required
- `DATABASE_URL` - PostgreSQL connection string
- `AI_INTEGRATIONS_OPENAI_API_KEY` - OpenAI API key
- `AI_INTEGRATIONS_OPENAI_BASE_URL` - OpenAI API base URL (Replit proxy)