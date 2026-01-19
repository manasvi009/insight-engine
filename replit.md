# SmartAnalytix

## Overview

SmartAnalytix is an AI-powered data analytics platform that allows users to upload CSV/Excel files and receive automated insights, visualizations, and natural language analysis. Users authenticate via Replit Auth, upload datasets, and interact with their data through an AI chat interface that generates charts and summaries.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **Routing**: Wouter for client-side routing with protected routes
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style)
- **Charts**: Recharts for data visualization (bar, line, pie charts)
- **Animations**: Framer Motion for smooth transitions
- **File Upload**: react-dropzone for drag-and-drop file handling

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Pattern**: RESTful API with typed route contracts in `shared/routes.ts`
- **File Handling**: Multer for file uploads (10MB limit), stored in `uploads/` directory
- **AI Integration**: OpenAI API via Replit AI Integrations for data analysis
- **Build**: esbuild for server bundling, Vite for client

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM
- **Schema Location**: `shared/schema.ts` with models split into `shared/models/`
- **Key Tables**:
  - `users` - User accounts (required for Replit Auth)
  - `sessions` - Session storage (required for Replit Auth)
  - `datasets` - Uploaded files with metadata and summaries
  - `insights` - AI-generated analysis results per dataset
  - `conversations` / `messages` - Chat history for AI interactions

### Authentication
- **Method**: Replit Auth using OpenID Connect
- **Session**: PostgreSQL-backed sessions via connect-pg-simple
- **Implementation**: Located in `server/replit_integrations/auth/`
- **Protected Routes**: Use `isAuthenticated` middleware on API endpoints

### API Structure
Routes are defined as typed contracts in `shared/routes.ts`:
- `GET /api/datasets` - List user's datasets
- `POST /api/datasets` - Upload new dataset (multipart/form-data)
- `GET /api/datasets/:id` - Get dataset details
- `DELETE /api/datasets/:id` - Remove dataset
- `POST /api/datasets/:id/analyze` - AI analysis with natural language query
- `GET /api/datasets/:id/insights` - Retrieve generated insights

## External Dependencies

### AI Services
- **OpenAI API**: Accessed through Replit AI Integrations
  - Environment: `AI_INTEGRATIONS_OPENAI_API_KEY`, `AI_INTEGRATIONS_OPENAI_BASE_URL`
  - Used for: Dataset analysis, natural language queries, insight generation
  - Audio/voice capabilities available in `server/replit_integrations/audio/`

### Database
- **PostgreSQL**: Primary database
  - Environment: `DATABASE_URL`
  - ORM: Drizzle with `drizzle-kit` for migrations
  - Push schema: `npm run db:push`

### File Processing
- **csv-parse**: CSV file parsing
- **Multer**: File upload handling

### Session Management
- **express-session**: Session middleware
- **connect-pg-simple**: PostgreSQL session store
- Environment: `SESSION_SECRET`