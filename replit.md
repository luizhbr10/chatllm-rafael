# Universal ChatLLM Application

## Overview

Este é um aplicativo Universal ChatLLM construído no Replit que fornece interações multimodais alimentadas por IA. A aplicação permite aos usuários gerar texto, imagens e código através de entradas em linguagem natural com seleção inteligente de LLM. É projetado como uma aplicação web full-stack com frontend React, backend Express e banco de dados PostgreSQL para persistência.

## User Preferences

Linguagem de comunicação preferida: Português brasileiro, linguagem simples e cotidiana.
Interface completamente em português brasileiro adaptada para usuários brasileiros.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, using Vite for build tooling
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **API Design**: RESTful API with structured error handling
- **Development**: Hot reloading with tsx in development mode

### Database Architecture
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM with TypeScript schema definitions
- **Connection**: Neon serverless connection pooling
- **Migrations**: Managed through Drizzle Kit

## Key Components

### Authentication System
- **Provider**: Replit's OpenID Connect (OIDC) authentication
- **Session Management**: Express sessions with PostgreSQL storage
- **User Management**: Automatic user creation/updates on login

### Chat System
- **Conversations**: Persistent chat conversations with titles
- **Messages**: Support for different message types (text, code, image)
- **Real-time Updates**: Query invalidation for live UI updates

### Multi-Modal AI Integration
- **Text Generation**: OpenAI GPT models for text responses
- **Code Generation**: Specialized code generation with execution capabilities
- **Image Generation**: Planned integration for image creation
- **Smart Routing**: Automatic LLM selection based on input analysis

### Code Execution
- **Environment**: Sandboxed Python code execution
- **Results Storage**: Execution results stored in database
- **UI Integration**: Inline code blocks with execution buttons

## Data Flow

1. **User Authentication**: Users authenticate via Replit OIDC
2. **Conversation Management**: Users create/select conversations
3. **Message Processing**: 
   - User input is analyzed for type (text/code/image)
   - Appropriate LLM is selected automatically
   - Response is generated and stored
4. **Code Execution**: Code snippets can be executed in sandboxed environment
5. **Persistence**: All interactions stored in PostgreSQL for history

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL connection for Neon
- **drizzle-orm**: TypeScript ORM for database operations
- **openai**: OpenAI API integration for LLM capabilities
- **express**: Web framework for API endpoints
- **passport**: Authentication middleware

### UI Dependencies
- **@radix-ui/***: Headless UI components for accessibility
- **@tanstack/react-query**: Server state management
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Lightweight routing library

### Development Dependencies
- **vite**: Build tool and development server
- **tsx**: TypeScript execution for development
- **drizzle-kit**: Database schema management

## Deployment Strategy

### Development Environment
- **Local Development**: Vite dev server with hot reloading
- **Database**: Neon PostgreSQL with development connection
- **Authentication**: Replit OIDC with development configuration

### Production Build
- **Frontend**: Vite production build to `dist/public`
- **Backend**: ESBuild bundle to `dist/index.js`
- **Deployment**: Single Node.js process serving both API and static files
- **Database**: Production Neon PostgreSQL instance

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string
- **OPENAI_API_KEY**: OpenAI API authentication
- **SESSION_SECRET**: Session encryption key
- **REPL_ID**: Replit environment identifier

The application follows a monorepo structure with shared TypeScript schemas between frontend and backend, ensuring type safety across the full stack. The architecture supports horizontal scaling and is optimized for the Replit environment with integrated development tools and authentication.