# Overview

This is a KYC (Know Your Customer) address verification application designed for Nigerian banks to onboard customers. The system allows bank agents to send unique verification links to customers, who can then complete the verification process by capturing selfies, residence photos, and utility bills. The app includes OCR functionality to extract meter numbers from utility bills and integrates with the Chota Meter Address API for verification.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React.js with TypeScript for type safety and better developer experience
- **Styling**: Tailwind CSS with shadcn/ui component library for consistent, accessible UI components
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query for server state management and React hooks for local state
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript throughout the entire stack for consistency
- **Database ORM**: Drizzle ORM for type-safe database operations
- **File Storage**: AWS S3 for temporary image storage with base64 fallback for demonstration
- **Authentication**: Token-based authentication using unique verification links (no traditional login system)

## Database Design
- **Database**: PostgreSQL with Neon serverless for scalability
- **Schema Structure**:
  - `users` table for bank agents
  - `verification_tokens` table for unique customer verification links
  - `verifications` table for storing customer verification data and results
- **Data Retention**: Images stored temporarily for compliance with NDPR regulations

## Core Features
- **Camera Integration**: Browser-based camera access with support for both front-facing (selfie) and rear-facing (documents) cameras
- **OCR Processing**: Client-side OCR using Tesseract.js for extracting meter numbers from utility bills
- **Geolocation**: Browser Geolocation API for capturing customer location data
- **Responsive Design**: Mobile-first approach optimized for smartphone usage
- **Progress Tracking**: Step-by-step workflow with visual progress indicators

## Security and Compliance
- **NDPR Compliance**: Nigeria Data Protection Regulation compliance with explicit consent mechanisms
- **Data Minimization**: Temporary storage with automatic deletion after 24 hours
- **HTTPS Enforcement**: All communications encrypted in transit
- **Token Security**: Single-use verification tokens with expiration

## Workflow Architecture
1. **Agent Initiation**: Bank agents generate unique verification links for customers
2. **Customer Access**: Customers access the verification interface via unique links
3. **Data Capture**: Sequential capture of selfie, residence photo, and utility bill
4. **Processing**: OCR extraction of meter numbers and geolocation capture
5. **Verification**: Integration with Chota API for utility bill validation
6. **Results**: Real-time feedback and storage of verification results for agent review

# External Dependencies

## Core Infrastructure
- **Database**: Neon Serverless PostgreSQL for scalable database hosting
- **File Storage**: AWS S3 for temporary image storage with AES-256 encryption
- **Build & Deployment**: Vite for development and production builds

## Third-Party APIs
- **Chota Meter Address API**: Primary integration for utility bill verification
  - Base URL: `https://metercheck.anadata.co/api`
  - Authentication: AES-256-CBC encrypted tokens with 30-second expiry
  - Rate Limits: 100 requests/minute (production), 1000 requests/minute (sandbox)
  - Endpoints: Token generation and meter information validation

## Frontend Libraries
- **UI Components**: Radix UI primitives with shadcn/ui for accessible component library
- **Image Processing**: Tesseract.js for client-side OCR functionality
- **HTTP Client**: TanStack Query for API state management and caching
- **Routing**: Wouter for lightweight routing solution

## Development Tools
- **TypeScript**: For type safety across the entire application
- **Drizzle Kit**: For database migrations and schema management
- **ESBuild**: For server-side bundling and optimization
- **PostCSS**: For CSS processing and optimization