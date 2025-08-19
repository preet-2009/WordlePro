# Overview

This is a TechWordle application - a modern, tech-themed word puzzle game similar to Wordle. Players guess words of varying lengths (5, 6, or 7 letters) within a limited number of attempts. The application features both unlimited play and daily challenge modes, with comprehensive statistics tracking and a sleek cyberpunk-inspired user interface.

# User Preferences

Preferred communication style: Simple, everyday language.

# Recent Changes (January 2025)

## UI/UX Improvements
- **Startup Animation**: Re-enabled PreetCRE startup transition with elegant fade effects
- **Emoji Removal**: Removed all emojis from interface for cleaner, professional appearance
- **Button Enhancement**: Improved button styling with hover effects, shimmer animations, and better spacing
- **Responsive Keyboard**: Virtual keyboard now only shows on mobile/tablet devices (hidden on desktop)
- **Cursor Styling**: Removed yellow cursor effects and implemented normal cursor behavior throughout the application
- **Layout Alignment**: Enhanced screen containers and card layouts for better responsive design
- **Letter Feedback Enhancement**: Added visual feedback for absent letters with grey coloring and row blinking animation
- **Hint System Improvement**: Enhanced hint system to provide different hints each time instead of repeating the same position

## Word Database Expansion
- **Comprehensive Word Database**: Integrated complete Indian English word list with 1,379 five-letter words, 1,504 six-letter words, and 1,468 seven-letter words
- **Enhanced Word Recognition**: All words from the comprehensive database are now valid for Wordle gameplay
- **Authentic Vocabulary**: Maintained dictionary authenticity while significantly expanding usable vocabulary
- **Better Gameplay**: Players can now use extensive vocabulary including Indian English terms and comprehensive word variations

## Technical Improvements
- **Mobile Optimization**: Virtual keyboard automatically hides on desktop screens (md:hidden)
- **Performance**: Optimized CSS transitions with cubic-bezier timing functions
- **Accessibility**: Better button sizing and touch targets for mobile devices
- **Visual Polish**: Enhanced card styling with improved shadows and hover effects
- **Interactive Fluid Cursor**: Implemented WebGL-powered SplashCursor with fluid simulation effects
- **Enhanced Background**: Added subtle light color accents (gold, purple, blue) to the dark theme background

# System Architecture

## Frontend Architecture

The client is built using **React 18** with **TypeScript** and follows a component-based architecture:

- **Build Tool**: Vite for fast development and optimized production builds
- **UI Framework**: Custom component library built on Radix UI primitives with shadcn/ui patterns
- **Styling**: Tailwind CSS with custom CSS variables for theming, featuring a dark cyberpunk aesthetic
- **State Management**: React hooks for local state, TanStack Query for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Font Stack**: Orbitron and Fira Code fonts for the tech aesthetic

Key design decisions:
- **Component Structure**: Modular components (GameBoard, VirtualKeyboard, GameStats, etc.) for maintainability
- **Theme System**: CSS custom properties enable consistent theming across components
- **Responsive Design**: Mobile-first approach with touch-friendly interfaces

## Backend Architecture

The server uses **Express.js** with **TypeScript** in an ESM module setup:

- **API Design**: RESTful endpoints for game statistics, daily words, and game sessions
- **Request Handling**: JSON middleware with comprehensive logging and error handling
- **Development Mode**: Vite integration for hot module replacement during development
- **Production**: Static file serving with pre-built client assets

Key architectural patterns:
- **Storage Interface**: Abstract IStorage interface allows switching between in-memory and database storage
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Logging**: Request/response logging with duration tracking for API endpoints

## Data Storage Solutions

**Database Setup**:
- **ORM**: Drizzle ORM with PostgreSQL dialect for type-safe database operations
- **Schema**: Centralized schema definitions in shared directory for client/server consistency
- **Validation**: Zod schemas for runtime validation integrated with Drizzle

**Data Models**:
- **Game Statistics**: User progress tracking (games played, win rate, streaks, guess distribution)
- **Daily Words**: Scheduled word sets for daily challenges across different word lengths
- **Game Sessions**: Individual game state tracking with attempts, hints, and completion status

**Storage Strategy**:
- **Development**: In-memory storage with pre-populated word databases
- **Production**: PostgreSQL with Neon Database integration via environment variables
- **Migrations**: Drizzle Kit handles schema migrations with version control

## External Dependencies

**Database Infrastructure**:
- **@neondatabase/serverless**: Serverless PostgreSQL connection for production deployment
- **connect-pg-simple**: PostgreSQL session storage for user persistence

**UI Component Libraries**:
- **@radix-ui/***: Accessible, unstyled UI primitives for complex components (dialogs, dropdowns, forms)
- **@tanstack/react-query**: Server state management with caching, background updates, and error handling
- **class-variance-authority**: Type-safe component variant system for consistent styling
- **cmdk**: Command palette component for enhanced user interactions

**Development Tools**:
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay integration
- **@replit/vite-plugin-cartographer**: Replit-specific development tools
- **drizzle-kit**: Database schema management and migration tools

**Form and Validation**:
- **@hookform/resolvers**: React Hook Form integration with Zod validation schemas
- **react-hook-form**: Performant form library with minimal re-renders

**Utility Libraries**:
- **date-fns**: Date manipulation for daily word scheduling and statistics
- **nanoid**: Secure unique ID generation for sessions and users
- **zod**: Schema validation for API requests and database operations