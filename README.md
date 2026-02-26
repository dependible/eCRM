# Dependify Evangelism CRM

**AI-Enhanced Convert Retention Management System for Churches**

Dependify is a comprehensive CRM platform designed specifically for churches to manage convert retention, spiritual growth tracking, and follow-up workflows. Built with modern technologies, it features AI-powered insights, multi-channel communication, voice AI capabilities, and gamification to enhance disciple-making efforts.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)
- [Contributing](#contributing)

---

## 🎯 Overview

Dependify Evangelism CRM helps churches:

- **Track Converts**: Manage new believers through 8 spiritual growth stages
- **Prevent Drop-off**: AI-powered churn prediction and early intervention
- **Automate Follow-up**: Smart sequences and task management
- **Communicate Effectively**: Multi-channel messaging (SMS, WhatsApp, Email, Voice AI)
- **Engage Workers**: Gamification and performance tracking for follow-up teams
- **Make Data-Driven Decisions**: Comprehensive analytics and reporting

---

## ✨ Features

### Phase 1: Foundation & Core Infrastructure ✅

#### Authentication & Multi-Tenancy
- JWT-based authentication with role-based access control (RBAC)
- 11 default roles: Super Admin, Admin, Pastor, Zone Leader, Department Head, Follow-up Worker, Mentor, Class Teacher, Fellowship Leader, Member, Viewer
- Multi-tenant architecture with tenant isolation
- Secure session management

#### Convert Management
- Convert profile management with 8 lifecycle stages (New → In Follow-up → In Classes → In Department → In Fellowship → Established → Inactive → Transferred)
- Kanban board and table views with drag-and-drop
- Bulk import from CSV/Excel with duplicate detection
- Family linking and relationship tracking
- Source tracking (Sunday Service, Crusade, Online, Referral, etc.)
- Tag system with color coding

#### Health Scoring System
- 6-factor health score calculation (0-100 scale):
  - Attendance (25%): Service attendance rate
  - Communication (20%): Response rate across channels
  - Class Progress (20%): Foundation class completion
  - Fellowship (15%): House fellowship participation
  - Milestones (10%): Spiritual milestone achievements
  - Follow-up Recency (10%): Days since last contact
- Configurable factor weights per tenant
- Health score history and trend analysis

#### Alert System
- Configurable alert rules with severity levels
- Multi-channel notifications (In-app, Push, SMS, Email)
- Escalation chains (Worker → Mentor → Leader → Pastor)
- Alert acknowledgment and resolution workflow

### Phase 2: Engagement & Communication Engine ✅

#### Communication Hub
- Multi-channel messaging: SMS, WhatsApp, Email
- Message templates with variable substitution
- Bulk messaging with recipient filtering
- Interaction timeline per convert
- Communication analytics

#### Automation Sequences
- Visual sequence builder with drag-and-drop
- 8 trigger types: New Convert, Stage Change, Score Drop, Tag Added, Date-based, Form Submitted, Manual, Event Registered
- 11 action types: Send SMS, Send WhatsApp, Send Email, Create Task, Assign Worker, Change Stage, Add Tag, Wait, Voice AI Call, Add to Group, Update Custom Field
- Pre-built templates:
  - New Convert 90-Day Journey
  - Missed Service Follow-Up
  - Class Dropout Recovery
  - Critical Score Intervention
  - Baptism Preparation
  - Re-Engagement Campaign

#### Task Management
- Task types: Welcome Call, Follow-Up Visit, Class Enrollment, Baptism Prep, etc.
- Multi-channel reminders (Push, SMS, Email, In-app)
- Task escalation engine
- Task handover system
- Task calendar view

### Phase 3: Intelligence & Mobile ✅

#### AI/ML Engine
- **Churn Prediction**: XGBoost-based model predicting disengagement probability
- **Sentiment Analysis**: NLP pipeline for message sentiment and urgency detection
- **Personality Profiling**: K-means clustering (Relational, Analytical, Action-Oriented, Reflective)
- **Worker Matching**: AI-powered worker-convert matching based on location, personality, availability
- **Optimal Timing**: Best time to contact each convert
- **Message Generation**: AI-generated personalized messages

#### Spiritual Growth Tracking
- Service attendance with QR check-in
- Foundation class management (enrollment, progress tracking)
- House fellowship management with location mapping
- Milestone tracking: Salvation, Water Baptism, Holy Spirit Baptism, Foundation Class, House Fellowship, Department Placement
- Spiritual journey timeline

### Phase 4: Advanced Features ✅

#### Voice AI System
- Asterisk PBX integration with Africa's Talking SIP trunking
- Deepgram speech-to-text with Nigerian English model
- Chatterbox TTS with Nigerian accent
- GPT-4o conversation engine
- Call scheduling and monitoring
- Real-time sentiment detection during calls
- Distress detection and auto-escalation

#### Analytics Dashboards
- Executive overview with KPIs
- Retention funnel visualization
- Source effectiveness analysis
- Worker performance metrics
- Communication analytics
- Custom report builder

#### Gamification
- Points system for worker activities
- Badge achievements
- Leaderboards (Department, Zone, Church-wide)
- Streak tracking
- Performance rewards

### Phase 5: Optimization & Integrations ✅

#### Performance Monitoring
- System health dashboard
- API response time tracking
- Database performance metrics
- Error rate monitoring
- Resource utilization

#### Internationalization (i18n)
- Multi-language support: English, Yoruba, Igbo, Hausa, French
- Language management interface
- Translation workflow

#### Integration Hub
- WhatsApp Business API
- Africa's Talking SMS
- SendGrid Email
- Webhook support
- Third-party integrations

---

## 🛠 Technology Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **Next.js 16** | React framework with App Router |
| **TypeScript 5** | Type-safe JavaScript |
| **Tailwind CSS 4** | Utility-first CSS |
| **shadcn/ui** | Accessible component library |
| **Recharts** | Data visualization |
| **TanStack Query** | Server state management |
| **Zustand** | Client state management |
| **Framer Motion** | Animations |

### Backend
| Technology | Purpose |
|------------|---------|
| **Next.js API Routes** | REST API endpoints |
| **Prisma ORM** | Database ORM |
| **SQLite** | Development database (PostgreSQL for production) |
| **BullMQ** | Job queue (production) |
| **Redis** | Caching & sessions (production) |

### AI Services
| Technology | Purpose |
|------------|---------|
| **Python FastAPI** | AI microservice framework |
| **XGBoost** | Churn prediction model |
| **Scikit-learn** | ML utilities |
| **OpenAI GPT-4o** | LLM for conversations & messages |
| **Deepgram** | Speech-to-text |
| **Chatterbox/XTTS** | Text-to-speech with Nigerian accent |

### Voice Infrastructure
| Technology | Purpose |
|------------|---------|
| **Asterisk PBX** | Telephony server |
| **Africa's Talking** | SIP trunking for Nigerian numbers |
| **Docker** | Containerization |

---

## 📁 Project Structure

```
dependify-crm/
├── src/
│   ├── app/                      # Next.js App Router
│   │   ├── api/                  # API Routes
│   │   │   ├── ai/               # AI service proxy endpoints
│   │   │   ├── auth/             # Authentication endpoints
│   │   │   ├── converts/         # Convert CRUD endpoints
│   │   │   ├── tasks/            # Task management endpoints
│   │   │   ├── alerts/           # Alert endpoints
│   │   │   ├── analytics/        # Analytics endpoints
│   │   │   ├── gamification/     # Gamification endpoints
│   │   │   └── ...
│   │   ├── login/                # Login page
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Home page
│   │   └── globals.css           # Global styles
│   │
│   ├── components/               # React components
│   │   ├── ui/                   # shadcn/ui components
│   │   ├── layout/               # Layout components (Sidebar, Header)
│   │   ├── converts/             # Convert management
│   │   ├── tasks/                # Task management
│   │   ├── alerts/               # Alert components
│   │   ├── communication/        # Messaging components
│   │   ├── sequences/            # Sequence builder
│   │   ├── analytics/            # Analytics dashboards
│   │   ├── voice/                # Voice AI components
│   │   ├── ai/                   # AI insights components
│   │   ├── growth/               # Spiritual growth
│   │   ├── gamification/         # Gamification UI
│   │   ├── settings/             # Settings pages
│   │   ├── optimization/         # Performance & i18n
│   │   ├── integrations/         # Integration hub
│   │   ├── reports/              # Report builder
│   │   └── health/               # Health scoring
│   │
│   ├── services/                 # Business logic services
│   │   ├── ai.ts                 # AI service client
│   │   ├── healthScoring.ts      # Health score calculation
│   │   ├── alertEngine.ts        # Alert generation
│   │   ├── sequenceEngine.ts     # Sequence execution
│   │   ├── analytics.ts          # Analytics aggregation
│   │   ├── gamification.ts       # Points & badges
│   │   └── ...
│   │
│   ├── lib/                      # Utilities
│   │   ├── utils.ts              # Helper functions
│   │   └── db.ts                 # Database client
│   │
│   ├── hooks/                    # Custom React hooks
│   │   ├── use-mobile.ts         # Mobile detection
│   │   └── use-toast.ts          # Toast notifications
│   │
│   ├── types/                    # TypeScript types
│   │   └── index.ts              # Type definitions
│   │
│   └── store/                    # Zustand stores
│       └── index.ts              # Global state
│
├── ai-service/                   # Python AI Microservice
│   ├── app/
│   │   ├── main.py               # FastAPI application
│   │   ├── config.py             # Configuration
│   │   ├── schemas.py            # Pydantic schemas
│   │   ├── routers/              # API routers
│   │   │   └── api.py            # All AI endpoints
│   │   └── models/               # ML models
│   │       ├── churn_model.py    # Churn prediction
│   │       ├── sentiment_model.py # Sentiment analysis
│   │       ├── personality_model.py # Personality profiling
│   │       ├── worker_matching.py  # Worker matching
│   │       └── recommendation_engine.py # Recommendations
│   ├── Dockerfile
│   ├── requirements.txt
│   └── README.md
│
├── voice-service/                # Voice AI Infrastructure
│   ├── asterisk/                 # Asterisk PBX config
│   │   ├── config/               # Asterisk configuration
│   │   ├── scripts/              # AGI scripts
│   │   └── Dockerfile
│   ├── deepgram/                 # Speech-to-text service
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   ├── tts/                      # Text-to-speech service
│   │   ├── main.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   ├── orchestrator/             # Voice conversation engine
│   │   ├── main.py
│   │   ├── conversation_engine.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   ├── docker-compose.yml
│   └── README.md
│
├── prisma/
│   ├── schema.prisma             # Database schema
│   └── seed.ts                   # Database seeding
│
├── public/                       # Static assets
├── download/                     # Generated files
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── docker-compose.yml            # Production Docker compose
├── Caddyfile                     # Reverse proxy config
└── README.md
```

---

## 🚀 Installation

### Prerequisites

- **Node.js** 18+ (or Bun)
- **Python** 3.11+ (for AI service)
- **Docker** & Docker Compose (for voice services)
- **PostgreSQL** 16 (production) or SQLite (development)

### Quick Start (Development)

```bash
# Clone the repository
git clone https://github.com/dependify/dependify-crm.git
cd dependify-crm

# Install dependencies
bun install

# Set up environment variables
cp .env.example .env

# Initialize database
bun run db:push
bun run db:generate

# Seed database with demo data
bun run prisma/seed.ts

# Start development server
bun run dev
```

The application will be available at `http://localhost:3000`

### Demo Login Credentials

- **Email**: admin@demo.church
- **Password**: admin123

### AI Service Setup

```bash
cd ai-service

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Set up environment
cp .env.example .env
# Edit .env with your OpenAI API key

# Run the service
uvicorn app.main:app --reload --port 8001
```

### Voice Services Setup

```bash
cd voice-service

# Copy environment file
cp .env.example .env
# Edit .env with your API keys:
# - DEEPGRAM_API_KEY
# - OPENAI_API_KEY
# - AFRICAS_TALKING_API_KEY

# Start all services
docker-compose up -d

# Verify services are running
curl http://localhost:8001/health  # AI Service
curl http://localhost:8002/health  # Deepgram STT
curl http://localhost:8003/health  # TTS Service
curl http://localhost:8004/health  # Orchestrator
```

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="file:./db/custom.db"  # SQLite (development)
# DATABASE_URL="postgresql://user:pass@localhost:5432/dependify"  # Production

# Authentication
NEXTAUTH_SECRET="your-super-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"

# AI Service
AI_SERVICE_URL="http://localhost:8001"
OPENAI_API_KEY="sk-your-openai-api-key"

# Communication Services
AFRICAS_TALKING_API_KEY="your-at-api-key"
AFRICAS_TALKING_USERNAME="your-username"
SENDGRID_API_KEY="your-sendgrid-key"
WHATSAPP_BUSINESS_TOKEN="your-whatsapp-token"

# Voice Services
DEEPGRAM_API_KEY="your-deepgram-key"

# Redis (Production)
REDIS_URL="redis://localhost:6379"
```

### Database Configuration

For production with PostgreSQL:

```env
DATABASE_URL="postgresql://dependify:password@localhost:5432/dependify?schema=public"
```

Enable required extensions:

```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pgvector";
```

### Health Score Configuration

Default factor weights (configurable per tenant):

| Factor | Default Weight | Description |
|--------|---------------|-------------|
| Attendance | 25% | Last 4 Sunday services |
| Communication | 20% | Response rate |
| Class Progress | 20% | Foundation class completion |
| Fellowship | 15% | House fellowship participation |
| Milestones | 10% | Spiritual milestones achieved |
| Follow-up Recency | 10% | Days since last contact |

---

## 🏗 Deployment

### Option 1: Docker Deployment (Recommended)

```bash
# Build and start all services
docker-compose -f docker-compose.yml up -d

# Run database migrations
docker-compose exec app bun run db:migrate

# Seed database (first time only)
docker-compose exec app bun run prisma/seed.ts
```

### Option 2: Manual Deployment

#### 1. Build the Application

```bash
# Install dependencies
bun install

# Build for production
bun run build
```

#### 2. Set Up Database

```bash
# Run migrations
bun run db:migrate

# Seed with initial data
bun run prisma/seed.ts
```

#### 3. Configure Reverse Proxy

Example Caddyfile:

```
yourdomain.com {
    reverse_proxy localhost:3000
}

ai.yourdomain.com {
    reverse_proxy localhost:8001
}
```

#### 4. Start Services

```bash
# Start Next.js application
bun start

# Start AI service (separate terminal)
cd ai-service
uvicorn app.main:app --host 0.0.0.0 --port 8001

# Start voice services (separate terminal)
cd voice-service
docker-compose up -d
```

### Option 3: Cloud Deployment (Vercel + Railway)

#### Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

Set environment variables in Vercel dashboard.

#### AI Service (Railway)

```bash
# Install Railway CLI
npm i -g @railway/cli

# Deploy
cd ai-service
railway init
railway up
```

#### Database (Railway/Neon)

```bash
# Create PostgreSQL database
railway add --plugin postgresql

# Or use Neon
# https://neon.tech
```

### Production Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Use PostgreSQL instead of SQLite
- [ ] Configure Redis for caching and sessions
- [ ] Set up SSL certificates (Let's Encrypt)
- [ ] Configure backup for database
- [ ] Set up monitoring and logging
- [ ] Configure email service (SendGrid/SES)
- [ ] Set up SMS gateway (Africa's Talking)
- [ ] Configure WhatsApp Business API
- [ ] Set up Voice services with Nigeria numbers
- [ ] Enable CDN for static assets

---

## 📚 API Reference

### Authentication

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@demo.church",
  "password": "admin123"
}
```

### Converts

```http
# List converts
GET /api/converts?stage=new&search=john

# Create convert
POST /api/converts
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+2348012345678",
  "sourceId": "source_id",
  "stage": "new"
}

# Update convert
PUT /api/converts/:id
{
  "stage": "in_follow_up",
  "assignedWorkerId": "worker_id"
}

# Bulk import
POST /api/bulk/converts
Content-Type: multipart/form-data
file: converts.csv
```

### Tasks

```http
# List tasks
GET /api/tasks?status=pending&userId=user_id

# Create task
POST /api/tasks
{
  "title": "Welcome Call",
  "convertId": "convert_id",
  "userId": "worker_id",
  "dueDate": "2024-01-15T10:00:00Z"
}

# Complete task
PUT /api/tasks/:id
{
  "status": "completed",
  "notes": "Called and prayed with convert"
}
```

### AI Endpoints

```http
# Churn prediction
POST /api/ai/churn-predict
{
  "convertId": "convert_id"
}

# Sentiment analysis
POST /api/ai/sentiment
{
  "text": "I'm grateful for the prayers and support"
}

# Generate message
POST /api/ai/generate-message
{
  "convertId": "convert_id",
  "tone": "warm",
  "purpose": "follow_up"
}

# Worker matching
POST /api/ai/matching
{
  "convertId": "convert_id"
}
```

### Analytics

```http
# Overview dashboard
GET /api/analytics?startDate=2024-01-01&endDate=2024-01-31

# Retention funnel
GET /api/analytics/retention-funnel

# Worker performance
GET /api/analytics/workers
```

---

## 📱 Screenshots

### Dashboard
Executive overview with KPIs, retention funnel, and recent activity.

### Convert Management
Kanban board with 8 stages, drag-and-drop functionality, and quick actions.

### Health Scoring
Factor breakdown visualization, score history, and improvement suggestions.

### Sequence Builder
Visual drag-and-drop automation builder with 11 action types.

### Voice AI
Call scheduling, real-time monitoring, and transcript viewer.

### Analytics
Comprehensive dashboards for retention, sources, workers, and communication.

---

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup

```bash
# Fork and clone
git clone https://github.com/YOUR_USERNAME/dependify-crm.git

# Create feature branch
git checkout -b feature/amazing-feature

# Make changes and commit
git commit -m "Add amazing feature"

# Push and create PR
git push origin feature/amazing-feature
```

### Code Style

- ESLint for JavaScript/TypeScript
- Prettier for formatting
- Conventional Commits for commit messages

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 📞 Support

- **Documentation**: [docs.dependify.com](https://docs.dependify.com)
- **Email**: support@dependify.com
- **Twitter**: [@dependify](https://twitter.com/dependify)

---

## 🙏 Acknowledgments

Built with love for the Church, by the Church.

Special thanks to:
- All contributors and testers
- Church partners for feedback
- Open source community

---

**Dependify LLC** | February 2026 | v1.0
