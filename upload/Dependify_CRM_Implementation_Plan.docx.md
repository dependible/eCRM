

**DEPENDIFY EVANGELISM CRM**

**COMPREHENSIVE IMPLEMENTATION PLAN**

*AI-Enhanced Convert Retention Management System*

Version 1.0  |  February 2026  |  Confidential

**Prepared by Dependify LLC**

# **TABLE OF CONTENTS**

1. 1\. Executive Overview & System Vision

2. 2\. Technical Architecture & Infrastructure

3. 3\. Database Schema & Data Models

4. 4\. Core Platform Modules (Detailed Breakdown)

5. 5\. AI & Machine Learning Engine

6. 6\. Mobile Application Architecture

7. 7\. Integration Layer & Communication Channels

8. 8\. Security, Multi-Tenancy & Compliance

9. 9\. API Design (320+ Endpoints)

10. 10\. Admin Dashboard (32 Pages)

11. 11\. Phased Development Roadmap

12. 12\. Testing, QA & Deployment Strategy

13. 13\. AI-Enhanced Features (Research-Driven Improvements)

14. 14\. Cost Estimation & Resource Plan

15. 15\. Risk Mitigation & Contingency

16. 16\. Post-Launch Operations & Growth

# **1\. EXECUTIVE OVERVIEW & SYSTEM VISION**

The Dependify Evangelism CRM is a purpose-built Convert Retention Management System engineered to solve the universal church retention crisis where 85-95% of first-time visitors never return. This implementation plan details the complete technical blueprint for building the platform as a production-grade SaaS application with deep AI integration throughout every workflow.

## **1.1 Core System Pillars**

| *The four-stage retention engine: DETECT disengagement early through health scoring → ALERT the right people at the right time → ACT through automated and human interventions → RETAIN through sustained discipleship pathways.* |
| :---- |

## **1.2 AI-First Philosophy**

Unlike traditional church management software that bolts on AI as an afterthought, Dependify embeds artificial intelligence into every layer of the platform. AI is not a feature; it is the intelligence backbone that powers health scoring, churn prediction, communication optimization, worker coaching, and strategic recommendations.

## **1.3 Target Metrics**

| Metric | Current State (No System) | Target (6 Months) | Target (12 Months) |
| :---- | :---- | :---- | :---- |
| Visitor Retention Rate | 5-15% | 25-35% | 40-50% |
| Time to First Contact | 3-7 days | Under 4 hours | Under 1 hour |
| Follow-Up Consistency | \~30% | 85% | 95%+ |
| Worker Capacity | 20 converts/worker | 50 converts/worker | 80+ converts/worker |
| At-Risk Visibility | 0% (invisible) | 100% (tracked) | 100% (AI-optimized) |
| Churn Prediction Accuracy | N/A | 70% | 85%+ |
| Staff Hours on Follow-Up | 100+ hrs/wk (reactive) | 40 hrs/wk | 20 hrs/wk (proactive) |

# **2\. TECHNICAL ARCHITECTURE & INFRASTRUCTURE**

## **2.1 Technology Stack**

| Layer | Technology | Rationale |
| :---- | :---- | :---- |
| Frontend (Admin) | Next.js 15 \+ TypeScript \+ Tailwind CSS \+ shadcn/ui | Server-side rendering, type safety, rapid UI development with accessible components |
| Frontend (Mobile) | React Native \+ Expo | Cross-platform (iOS/Android) from single codebase, offline-first with SQLite |
| Backend API | Node.js \+ Express.js \+ TypeScript | High performance, real-time WebSocket support, large ecosystem |
| Database | PostgreSQL 16 \+ pgvector extension | ACID compliance, JSONB for flexible schemas, vector search for AI embeddings |
| Cache & Queues | Redis 7 \+ BullMQ | Session management, real-time pub/sub, background job processing |
| AI/ML Engine | Python FastAPI \+ scikit-learn \+ XGBoost \+ OpenAI API | ML model serving, churn prediction, NLP sentiment analysis |
| Voice AI | Asterisk PBX \+ Deepgram STT \+ Chatterbox TTS \+ OpenAI GPT-4o | Self-hosted telephony, Nigerian accent voice cloning, conversational AI |
| Search | Elasticsearch / Meilisearch | Full-text search across converts, interactions, and notes |
| File Storage | AWS S3 / Cloudflare R2 | Scalable object storage for documents, call recordings, exports |
| Hosting | AWS (ECS/EKS) or Hetzner \+ Docker | Auto-scaling containers, cost-effective for African market |
| CI/CD | GitHub Actions \+ Docker \+ Terraform | Automated testing, deployment, infrastructure as code |
| Monitoring | Prometheus \+ Grafana \+ Sentry | Performance monitoring, error tracking, alerting |
| Real-time | Socket.io / WebSocket | Live dashboard updates, push notifications, presence indicators |

## **2.2 System Architecture Diagram (Conceptual)**

The platform follows a microservices-inspired modular monolith architecture, allowing individual modules to be extracted into independent services as scale demands. The key architectural layers are:

* API Gateway Layer: Rate limiting, JWT validation, tenant resolution, request routing

* Core Services Layer: Convert management, task engine, sequence engine, health scoring, communication dispatcher

* AI Services Layer (Python): Churn prediction model, sentiment analyzer, recommendation engine, personality profiler, optimal timing predictor

* Integration Layer: SMS gateway (Africa's Talking/Twilio), WhatsApp Business API, Email (SendGrid/SES), Voice AI pipeline

* Event Bus: Redis Streams for inter-service communication, event sourcing for audit trails

* Data Layer: PostgreSQL (primary), Redis (cache/sessions), Elasticsearch (search), S3 (files), pgvector (embeddings)

## **2.3 Multi-Tenant Architecture**

Every church operates in complete data isolation using a shared-database, separate-schema approach with Row-Level Security (RLS) enforced at the PostgreSQL level. Each request is tenant-scoped via a client\_id extracted from the JWT token, ensuring zero data leakage between churches.

| Concern | Implementation |
| :---- | :---- |
| Tenant Identification | client\_id in JWT claims, resolved from subdomain or API key |
| Data Isolation | PostgreSQL Row-Level Security (RLS) policies on every table |
| Schema Migrations | Shared schema with tenant\_id column; migrations applied globally |
| Resource Limits | Per-tenant rate limiting, SMS quotas, storage caps via Redis counters |
| Custom Branding | Tenant-specific logos, colors, and email templates stored in config table |
| Billing Isolation | Separate Paystack/Stripe subscription per tenant |

# **3\. DATABASE SCHEMA & DATA MODELS**

The database is designed around 45+ tables organized into logical domains. Below are the critical entity groups with their relationships and key fields.

## **3.1 Core Entity Groups**

| Domain | Tables | Purpose |
| :---- | :---- | :---- |
| Tenant & Auth | clients, users, roles, permissions, role\_permissions, user\_sessions, api\_keys | Multi-tenant isolation, RBAC with 11 roles, 30+ permissions, session management |
| Convert Management | converts, convert\_sources, convert\_stages, convert\_tags, convert\_custom\_fields, convert\_field\_values | Full lifecycle tracking, flexible custom fields, tagging system |
| Relationships | convert\_assignments (worker), convert\_mentors, convert\_departments, convert\_fellowships | Many-to-many relationships between converts and team members |
| Health & Scoring | health\_scores, health\_score\_history, health\_score\_configs, health\_factors | Real-time scoring engine, historical trends, configurable weights per tenant |
| Alerts & Notifications | alerts, alert\_rules, alert\_escalations, notifications, push\_tokens | Multi-level alert system with escalation chains and delivery tracking |
| Communication | interactions, interaction\_templates, bulk\_messages, sms\_logs, email\_logs, whatsapp\_logs, voice\_call\_logs | Omni-channel interaction logging with delivery status tracking |
| Automation | sequences, sequence\_steps, sequence\_enrollments, sequence\_executions, playbooks, playbook\_steps | Visual workflow engine with conditional logic and execution tracking |
| Tasks | tasks, task\_types, task\_reminders, task\_completions, handovers | Task assignment, reminders, completion logging, inter-church transfers |
| Spiritual Growth | services, service\_templates, attendance\_records, classes, class\_sessions, class\_enrollments, fellowships, fellowship\_attendance, milestones | Complete discipleship journey tracking |
| AI & Analytics | churn\_predictions, sentiment\_logs, ai\_recommendations, conversion\_funnels, source\_analytics, worker\_performance\_metrics | ML model outputs, analytics aggregations |
| Gamification | points, badges, badge\_awards, leaderboards, achievements | Worker motivation system with points, badges, and rankings |
| Audit | audit\_logs, data\_exports, data\_deletions | Complete audit trail for compliance |

## **3.2 Convert Entity (Core Fields)**

| Field | Type | Description |
| :---- | :---- | :---- |
| id | UUID (PK) | Unique identifier |
| client\_id | UUID (FK) | Tenant isolation |
| first\_name, last\_name | VARCHAR(100) | Required name fields |
| phone, email | VARCHAR | Primary contact channels |
| gender | ENUM | Male/Female/Other |
| date\_of\_birth | DATE | Age-group segmentation |
| address, city, state, country | VARCHAR | Location data for fellowship assignment |
| source\_id | UUID (FK) | How they came (crusade, Sunday service, online, referral) |
| stage | ENUM | new, in\_follow\_up, in\_classes, in\_department, in\_fellowship, established, inactive, transferred |
| health\_score | INTEGER (0-100) | Real-time engagement score |
| churn\_risk | FLOAT (0-1) | AI-predicted probability of disengagement |
| assigned\_worker\_id | UUID (FK) | Primary follow-up worker |
| assigned\_mentor\_id | UUID (FK) | Spiritual mentor |
| personality\_type | VARCHAR | AI-analyzed communication preference |
| optimal\_contact\_time | JSONB | AI-predicted best times to reach this convert |
| decision\_type | ENUM | salvation, rededication, first\_timer, transfer |
| custom\_fields | JSONB | Tenant-specific custom data |
| created\_at, updated\_at | TIMESTAMPTZ | Audit timestamps |
| embedding | vector(1536) | Semantic embedding for AI similarity search |

# **4\. CORE PLATFORM MODULES (DETAILED BREAKDOWN)**

The platform comprises 9 major modules, each with its own API surface, business logic, and UI components. Below is a detailed functional specification for each.

## **4.1 Convert Management Module**

The heart of the system. Manages the full lifecycle of every person from first contact through established membership.

| Feature | Description | AI Enhancement |
| :---- | :---- | :---- |
| Convert Profile | Comprehensive profile with photo, contact info, spiritual journey timeline, interaction history, custom fields, tags | AI auto-suggests tags based on interaction patterns and demographics |
| Lifecycle Stage Tracking | 8 stages: New → In Follow-Up → In Classes → In Department → In Fellowship → Established → Inactive → Transferred | AI predicts time-to-next-stage and recommends acceleration actions |
| Kanban Board View | Drag-and-drop visual board showing converts by stage with quick actions | AI highlights cards with declining health scores with visual indicators |
| Source Analytics | Track how each convert arrived (Sunday service, crusade, online, referral, etc.) | AI identifies highest-retaining sources and recommends resource allocation |
| Worker Assignment | Auto-assign or manual assign based on geography, capacity, language, and specialization | AI smart-matching: assigns workers with highest historical success rate for similar convert profiles |
| Mentor Assignment | Pair converts with spiritual mentors based on compatibility | AI personality matching using embeddings to find compatible mentor-mentee pairs |
| Bulk Operations | Import, export, stage changes, reassignment, tagging for groups of converts | AI duplicate detection using fuzzy matching on names and phone numbers |
| Quick Registration | Tablet-friendly rapid data entry form for service-day registration | AI auto-complete for returning visitors, smart field suggestions |
| Family Linking | Connect family members for household-level insights | AI auto-suggests family links from shared addresses or phone numbers |
| Convert Timeline | Chronological view of every interaction, milestone, attendance, and stage change | AI-generated narrative summaries of convert journey progress |

## **4.2 Retention Engine (Health Scoring)**

The predictive core that calculates real-time engagement scores for every convert and triggers appropriate interventions.

| Factor | Default Weight | Data Source | AI Enhancement |
| :---- | :---- | :---- | :---- |
| Service Attendance | 25% | Check-in records (last 4 weeks) | AI adjusts weight based on what predicts retention best for each church |
| Communication Response | 20% | Response rate to calls, SMS, WhatsApp | NLP sentiment analysis on responses to detect quality, not just quantity |
| Foundation Class Progress | 20% | Enrollment, attendance, completion rate | AI predicts class dropout risk and triggers preemptive interventions |
| House Fellowship Engagement | 15% | Fellowship attendance and participation | AI recommends optimal fellowship center based on location and personality |
| Milestone Completion | 10% | Salvation, baptism, membership stages | AI tracks velocity and flags converts stuck at milestones longer than peers |
| Follow-Up Recency | 10% | Time since last meaningful worker contact | AI schedules optimal follow-up timing per convert based on response patterns |

| *AI IMPROVEMENT: Adaptive Weight Optimization — The system uses gradient boosting to learn which factors best predict retention for each specific church, then recommends weight adjustments. A church with strong midweek attendance may benefit from higher fellowship weighting, while a church with robust online engagement may need digital interaction weighting added.* |
| :---- |

## **4.3 Smart Alert System**

| Alert Level | Trigger | Notification Recipients | AI-Powered Actions |
| :---- | :---- | :---- | :---- |
| Low (Blue) | Score drops 10+ points in a week | Assigned worker only | AI generates suggested conversation starters based on convert profile |
| Medium (Yellow) | 2 consecutive service absences | Worker \+ Mentor | AI auto-sends personalized check-in message via preferred channel |
| High (Orange) | Score below 50 OR churn risk \> 60% | Team leader \+ Worker | AI creates intervention plan with prioritized action steps |
| Critical (Red) | Score below 40 OR churn risk \> 80% | Pastor \+ Leadership \+ Worker | AI schedules home visit, adds to prayer list, generates pastoral briefing |

| *AI IMPROVEMENT: Predictive Alerts — Instead of only reacting to score drops, the AI proactively alerts when it predicts a score will drop within the next 7 days based on behavioral patterns (e.g., decreasing call answer rates, shorter interaction times, missed midweek services that historically precede Sunday dropoff).* |
| :---- |

## **4.4 Engagement Automation Engine**

A visual workflow builder that allows church admins to create automated multi-step sequences triggered by events. This is the operational backbone that ensures no convert falls through the cracks.

### **4.4.1 Visual Sequence Builder**

| Component | Function | AI Enhancement |
| :---- | :---- | :---- |
| Triggers | Stage entered, source added, health score drop, alert created, milestone reached, no-response days, manual start, time-based (cron) | AI suggests optimal trigger timing based on historical conversion data |
| Actions | Send SMS, Send WhatsApp, Send Email, Create Task, Assign Worker, Change Stage, Add Tag, Wait/Delay, Voice AI Call, Add to Group, Update Custom Field | AI selects optimal channel per convert based on past response patterns |
| Conditions (IF/ELSE) | Check health score, check stage, check response status, check tag, check custom field, check time since last contact | AI adds dynamic conditions: if churn\_risk \> threshold, escalate path |
| Wait Steps | Wait X hours/days, Wait until specific time, Wait until event occurs | AI calculates optimal wait duration per convert based on engagement patterns |
| Exit Conditions | Stage changed, goal achieved, manual removal, sequence completed, convert inactive | AI recommends when to exit failing sequences and switch strategies |

### **4.4.2 Pre-Built Sequence Templates**

| Sequence Template | Trigger | Steps (Summary) | Expected Outcome |
| :---- | :---- | :---- | :---- |
| New Convert 90-Day Journey | Convert added with stage \= New | Welcome SMS → 4hr: Voice AI call → 24hr: Service details → 48hr: Class invite → Week 1-12: Progressive engagement | Full integration within 3 months |
| Missed Service Follow-Up | Absence detected | 2hr: SMS → 24hr: WhatsApp → 48hr: Worker call task → 7 days: Leader visit | 65% return rate for contacted absentees |
| Class Dropout Recovery | Foundation class missed | Immediate: SMS → 24hr: Worker call → 48hr: Offer alternative schedule → 7 days: Mentor intervention | 58% re-enrollment within 48 hours |
| Critical Score Intervention | Health score below 40 | Immediate: Worker alert → 2hr: Call task → 24hr: Leader notification → 48hr: Home visit → Prayer list | 45% recovery rate |
| Baptism Preparation | Milestone approaching | Enrollment confirmation → Weekly reminders → Prep class invite → Baptism day details → Post-baptism follow-up | 89% completion rate |
| Re-Engagement Campaign | Inactive for 30+ days | Personalized return invitation → Special event invite → Peer testimony share → Pastor welcome message | 25% re-engagement rate |
| Crusade Convert Fast-Track | Source \= Crusade/Event | Immediate: SMS → 1hr: Voice AI call → Same day: Church location \+ transport offer → Next service: Greeter assignment | 3x retention vs. uncontacted crusade converts |

### **4.4.3 Retention Playbooks**

Playbooks are step-by-step guides for workers handling specific scenarios. Unlike automated sequences, playbooks guide human actions with suggested scripts, timing, and escalation paths.

| *AI IMPROVEMENT: AI Playbook Coach — When a worker opens a playbook step, the AI provides real-time guidance: personalized conversation scripts based on the convert profile, suggested topics from recent interactions, cultural sensitivity notes, and prayer point suggestions. The AI also learns which playbook paths lead to the best outcomes and recommends adjustments.* |
| :---- |

## **4.5 Communication Hub**

| Channel | Provider Options | Features | AI Enhancement |
| :---- | :---- | :---- | :---- |
| SMS | Africa's Talking, Twilio, Termii | Bulk send, templates, delivery reports, auto-reply, sender ID | AI personalizes message content per recipient; optimizes send time |
| WhatsApp | WhatsApp Business API (Meta) | Template messages, rich media, buttons, list messages, quick replies | AI generates context-aware template suggestions; auto-responds to simple queries |
| Email | SendGrid, AWS SES, Mailgun | Templates, HTML emails, tracking, scheduling, drip campaigns | AI subject line optimization; A/B testing recommendations |
| Voice AI | Asterisk \+ Deepgram \+ Chatterbox TTS \+ OpenAI | Automated pastoral calls, Nigerian accent voice, call recording, transcript logging | Full conversational AI: understands responses, asks follow-ups, escalates complex issues |
| Push Notifications | Firebase Cloud Messaging (FCM) | Urgent alerts, task reminders, daily devotionals, event reminders | AI determines notification priority and optimal delivery timing |
| In-App Messages | WebSocket (Socket.io) | Real-time alerts on dashboard and mobile, presence indicators | AI contextual tips and recommendations based on current screen |

### **4.5.1 AI Voice Agent (Detailed Architecture)**

The Voice AI Agent is one of the most differentiating features. It makes personalized pastoral calls on behalf of the church, handling routine follow-ups at scale while maintaining a warm, culturally authentic tone.

| Component | Technology | Function |
| :---- | :---- | :---- |
| Telephony | Asterisk PBX \+ Africa's Talking SIP | Initiates and receives calls via Nigerian phone networks |
| Speech-to-Text | Deepgram Nova-2 | Real-time transcription with Nigerian English accent support |
| Conversation Brain | OpenAI GPT-4o with church-specific system prompts | Manages conversation flow, understands intent, generates responses |
| Text-to-Speech | Chatterbox TTS (self-hosted) | Nigerian accent voice cloning for culturally authentic delivery |
| Call Management | Custom Node.js orchestrator | Queues calls, manages retries, respects calling hours, logs outcomes |
| Escalation | Rule-based \+ AI sentiment detection | Transfers to human worker when distress, confusion, or complex needs detected |
| *AI IMPROVEMENT: Emotional Intelligence in Voice Calls — The AI voice agent uses real-time sentiment analysis during calls to detect emotional cues (sadness, frustration, excitement). When distress is detected, it immediately shifts to empathetic language, offers prayer, and flags the call for human pastoral follow-up within 2 hours. Post-call sentiment scores feed into the health scoring engine.* |  |  |

## **4.6 Spiritual Growth & Discipleship Tracking**

| Feature | Description | AI Enhancement |
| :---- | :---- | :---- |
| Service Management | Create recurring service templates with day, time, location, type. Track attendance via check-in (QR code, manual, or NFC) | AI predicts attendance trends and suggests optimal service times |
| Attendance Tracking | Per-service attendance records with check-in timestamp, late tracking, multi-service support | AI identifies attendance decay patterns 3 weeks before dropout |
| Foundation Classes | Multi-session classes with enrollment, session tracking, completion criteria, certificates | AI recommends class pace adjustments based on cohort engagement |
| House Fellowships | Center management with location, leader, capacity, coverage area, meeting schedules | AI auto-assigns converts to nearest fellowship with compatible demographics |
| Department Placement | Track when converts join service departments (choir, ushering, media, etc.) | AI suggests department fit based on convert interests and personality analysis |
| Milestone Tracking | Salvation, baptism, class completion, department join, leadership roles | AI generates personalized celebration messages at each milestone |
| Spiritual Journey Timeline | Complete chronological view of every event in a convert's journey | AI generates narrative progress summaries for pastoral review |
| Event Management | Special events, crusades, conferences with registration and follow-up integration | AI predicts optimal event timing and capacity based on historical data |

## **4.7 Task & Workflow Engine**

| Feature | Description | AI Enhancement |
| :---- | :---- | :---- |
| Task Types | Call, Visit, SMS, WhatsApp, Email, Prayer, Follow-Up, Review, Handover, Custom | AI prioritizes daily task lists by urgency and predicted impact |
| Auto-Assignment | Tasks created by sequences, alerts, or playbooks auto-assign to appropriate worker | AI load-balances across workers considering capacity, location, and past performance |
| Reminders | SMS, email, and push notification reminders at configurable intervals before due date | AI adjusts reminder aggressiveness based on worker response history |
| Completion Logging | Workers log outcomes: completed, attempted (no answer), rescheduled, escalated | AI suggests next best action based on completion outcome |
| Overdue Escalation | Overdue tasks auto-escalate to team leader, then to admin if still unresolved | AI predicts task completion likelihood and proactively reassigns at-risk tasks |
| Handover Management | Structured transfer of converts between workers, departments, or churches | AI ensures handover context is complete with auto-generated briefing documents |
| Intervention Tracking | Log critical interventions (home visits, counseling sessions) with outcomes | AI measures intervention effectiveness and recommends successful patterns |

## **4.8 Intelligence & Analytics Dashboard**

| Dashboard | Key Metrics | AI Enhancement |
| :---- | :---- | :---- |
| Executive Overview | Total converts, retention rate, health distribution, active sequences, alerts summary | AI-generated weekly executive briefing with key insights and recommendations |
| Retention Funnel | Stage-by-stage conversion rates, drop-off points, average time in each stage | AI identifies bottleneck stages and recommends process improvements |
| Source Effectiveness | Converts by source, retention rate per source, cost per retained convert | AI recommends resource allocation across evangelism channels |
| Worker Performance | Calls made, visits completed, converts progressed, response time, average health delta | AI coaching suggestions per worker based on performance patterns |
| Communication Analytics | Messages sent/delivered/read, response rates by channel, optimal timing heatmaps | AI A/B tests message variants and surfaces winning templates |
| Churn Dashboard | At-risk converts, predicted churn timeline, intervention success rates | AI churn prediction with explainable factors for each at-risk convert |
| Class & Fellowship | Enrollment rates, completion rates, attendance trends, capacity utilization | AI predicts class demand and suggests scheduling adjustments |
| Gamification Leaderboard | Worker points, badges, streaks, department rankings | AI personalizes achievement goals to maintain motivation without burnout |

## **4.9 Worker Gamification System**

| Element | Description | Points |
| :---- | :---- | :---- |
| Welcome Call Completed | Successfully made first contact call | 10 pts |
| Follow-Up Visit | Completed a home/in-person visit | 25 pts |
| Convert Progressed Stage | Convert moved to next lifecycle stage | 50 pts |
| Class Enrollment | Convert enrolled in foundation class | 30 pts |
| Health Score Recovered | At-risk convert returned to healthy score | 75 pts |
| Perfect Week | All assigned tasks completed on time | 100 pts |
| Mentor Champion | 3 mentees reached established status | 200 pts |
| *AI IMPROVEMENT: Adaptive Gamification — The AI adjusts point values and challenge difficulty per worker to maintain engagement. New workers get easier early wins; experienced workers get stretch goals. The AI also detects gamification fatigue and introduces fresh challenge types based on what motivates each individual worker.* |  |  |

# **5\. AI & MACHINE LEARNING ENGINE**

The AI engine is the strategic brain of the platform. It runs as a separate Python FastAPI microservice that communicates with the main Node.js backend via REST API and Redis message queues.

## **5.1 AI Models & Capabilities**

| AI Capability | Model/Approach | Input Data | Output | Retraining Frequency |
| :---- | :---- | :---- | :---- | :---- |
| Churn Prediction | XGBoost ensemble \+ survival analysis | Attendance patterns, response rates, health score trends, engagement velocity, demographic features | Probability (0-1) of disengagement within 30 days \+ top contributing factors | Monthly (auto-retrain on new data) |
| Sentiment Analysis | BERT fine-tuned on church communication corpus \+ GPT-4o for nuance | SMS responses, WhatsApp messages, call transcripts, interaction notes | Sentiment score (-1 to \+1), emotion tags (joyful, anxious, frustrated, indifferent), urgency flag | Quarterly fine-tuning |
| Personality Profiling | K-means clustering on behavioral features | Communication preferences, response patterns, engagement timing, content interaction | Personality cluster (relational, analytical, action-oriented, reflective) for communication tailoring | Bi-annual |
| Optimal Contact Timing | Random forest regression on response data | Historical answer rates by hour/day, time zones, work patterns, service attendance | Ranked list of best contact windows per convert with confidence scores | Weekly |
| Smart Worker Matching | Cosine similarity on worker-convert embeddings | Worker success history, convert demographics, location, language, personality | Ranked worker recommendations for each new convert with match score | Monthly |
| Message Generation | GPT-4o with church-specific fine-tuning \+ RAG | Convert profile, interaction history, current stage, recent events, church tone guidelines | Personalized message drafts, conversation scripts, prayer points, celebration messages | Continuous (RAG updated daily) |
| Source Effectiveness | Bayesian analysis on conversion funnels | Source attribution, retention rates, time-to-established, cost data | ROI ranking per source, budget allocation recommendations | Monthly |
| Anomaly Detection | Isolation forest on engagement time series | Health score trends, attendance patterns, communication frequency | Early warning flags for unusual behavior changes before score drops | Weekly |

## **5.2 AI Recommendation Engine (New Feature)**

A research-driven enhancement not in the original proposal. The AI Recommendation Engine provides contextual, actionable suggestions throughout the platform.

| Context | AI Recommendation Example |
| :---- | :---- |
| Worker opens convert profile | "Sarah has missed 2 consecutive services. Her best contact time is Tuesday 2-4pm. She responds best to WhatsApp. Suggested message: \[AI-generated draft\]" |
| Admin views retention funnel | "Your biggest drop-off is In Follow-Up to In Classes (62% loss). Churches with similar profiles saw 40% improvement by sending class invites within 48 hours of first visit." |
| Leader reviews weekly report | "3 converts in Zone A are predicted to disengage this week. Recommending immediate home visits for Samuel (churn risk: 87%) and WhatsApp check-ins for Grace and Emmanuel." |
| Worker completes a call | "Based on the conversation sentiment (positive, score: 0.82), recommend inviting John to this Sunday's service and enrolling in Foundation Class starting next week." |
| System detects pattern | "Converts from your Instagram outreach have 3x higher retention than Facebook. Consider reallocating 30% of your Facebook budget to Instagram." |
| Pastor opens dashboard | "This week: 12 new converts added, 8 at-risk converts recovered, 3 reached established status. Key concern: Worker response time increased by 40% — consider adding 2 workers to Zone B." |

## **5.3 AI-Powered Chatbot Assistant (New Feature)**

An embedded AI assistant accessible from both the admin dashboard and mobile app that helps workers and leaders interact with the system using natural language.

| Use Case | Example Interaction |
| :---- | :---- |
| Data Query | Worker: "How many new converts did we get this week?" → AI: "You received 23 new converts this week, up 15% from last week. 18 came from Sunday services and 5 from the midweek outreach." |
| Task Management | Worker: "Show me my overdue tasks" → AI: "You have 4 overdue tasks: Call back John (2 days overdue), Visit Sarah (1 day), Send class details to Emmanuel (3 days), WhatsApp check-in with Grace (1 day). Shall I prioritize them?" |
| Report Generation | Leader: "Generate a report on Zone A retention this month" → AI generates and downloads a formatted PDF report |
| Playbook Guidance | Worker: "How should I approach a convert who has been inactive for 3 weeks?" → AI provides step-by-step guidance from the Re-Engagement playbook with personalized adaptations |
| System Configuration | Admin: "Set up a new sequence for post-baptism follow-up" → AI walks through sequence builder with suggested steps based on best practices |
| Quick Actions | Worker: "Log a call with John, he said he will come on Sunday" → AI logs the interaction, updates the timeline, and sets a Sunday attendance expectation alert |

# **6\. MOBILE APPLICATION ARCHITECTURE**

## **6.1 Screen Inventory (30+ Screens)**

| Screen Group | Screens | Key Features |
| :---- | :---- | :---- |
| Authentication | Login, Forgot Password, Biometric Setup | JWT auth, fingerprint/Face ID, remember me |
| Dashboard | Home Dashboard, Quick Stats, Notifications Center | Assigned converts count, pending tasks, health alerts, daily verse |
| Convert Management | Convert List, Convert Detail, Add Convert, Edit Convert, Convert Timeline, Search | Offline-capable list, full profile view, rapid add form with voice input |
| Task Management | Task List, Task Detail, Complete Task, Create Task | Filterable by type/status/due, one-tap completion with outcome logging |
| Communication | Interaction Log, Send Message (SMS/WhatsApp), Call Log, Message Templates | Pre-filled templates, click-to-call, auto-log conversations |
| Health & Alerts | Health Score View, Alert List, Alert Detail, Intervention Form | Color-coded scores, swipe to acknowledge alerts, intervention logging |
| Spiritual Growth | Attendance Marking, Class Progress, Fellowship Info, Milestone View | QR code check-in, class session checklist, milestone celebration screens |
| Gamification | My Points, Leaderboard, Badges, Achievements | Animated point gains, team rankings, badge showcase |
| Settings | Profile, Notifications, Offline Data, Help, About | Push notification preferences, data sync controls, FAQ |

## **6.2 Offline-First Architecture**

Critical for African markets with intermittent connectivity. The mobile app uses SQLite for local storage with background sync.

| Concern | Implementation |
| :---- | :---- |
| Local Database | SQLite (via WatermelonDB or Realm) with full convert and task data cached locally |
| Sync Strategy | Bi-directional sync with conflict resolution (last-write-wins with server priority) |
| Offline Actions | Queue actions (log interaction, complete task, add convert) locally; auto-sync when online |
| Data Freshness | Background sync every 15 minutes when connected; full sync on app launch |
| Conflict Resolution | Server-side merge with client notification for manual resolution when conflicts detected |
| Storage Management | Auto-purge old interaction logs (\> 90 days) to manage device storage |

# **7\. INTEGRATION LAYER & COMMUNICATION CHANNELS**

| Integration | Provider | API Type | Features Enabled |
| :---- | :---- | :---- | :---- |
| SMS (Nigeria) | Africa's Talking | REST API | Bulk SMS, delivery reports, sender ID, auto-reply, balance monitoring |
| SMS (International) | Twilio | REST API | Global SMS delivery, programmable messaging, two-way SMS |
| WhatsApp | Meta Cloud API | Webhook \+ REST | Template messages, interactive buttons, media sharing, read receipts |
| Email | SendGrid / AWS SES | REST API \+ SMTP | Transactional email, templates, tracking, bounce handling |
| Voice (Nigeria) | Africa's Talking \+ Asterisk | SIP \+ REST | Outbound calls, IVR, call recording, DTMF handling |
| Voice AI | Deepgram \+ OpenAI \+ Chatterbox | WebSocket \+ REST | Real-time STT, conversational AI, Nigerian accent TTS |
| Push Notifications | Firebase Cloud Messaging | REST API | Android \+ iOS push, topic-based, scheduled delivery |
| Payment | Paystack / Stripe | REST API \+ Webhook | Subscription billing, invoice generation, payment tracking |
| Calendar | Google Calendar API | REST API \+ OAuth | Service schedule sync, event reminders, availability checking |
| Analytics | Custom \+ Mixpanel (optional) | REST API | Event tracking, funnel analysis, cohort analysis |

# **8\. SECURITY, MULTI-TENANCY & COMPLIANCE**

| Security Layer | Implementation |
| :---- | :---- |
| Authentication | JWT (RS256) with refresh tokens, multi-factor authentication (TOTP), biometric (mobile), session management with device tracking |
| Authorization | Role-Based Access Control (RBAC) with 11 roles and 30+ granular permissions, resource-level permissions, API key scoping |
| Encryption at Rest | AES-256 for database encryption, encrypted S3 buckets, encrypted Redis, pgcrypto for sensitive fields (phone numbers, addresses) |
| Encryption in Transit | TLS 1.3 for all connections, certificate pinning on mobile, encrypted WebSocket (WSS) |
| Data Isolation | PostgreSQL Row-Level Security per tenant, separate encryption keys per church, isolated backup schedules |
| Audit Logging | Every create, update, delete action logged with user, timestamp, IP, device. Immutable audit log table with 2-year retention |
| GDPR / NDPR Compliance | Data export (JSON/CSV), right-to-deletion, consent management, data retention policies, privacy settings per convert |
| Input Validation | Server-side validation with Zod/Joi, SQL injection prevention (parameterized queries), XSS protection, CSRF tokens |
| Rate Limiting | Per-tenant and per-user rate limiting via Redis, DDoS protection via Cloudflare, API abuse detection |
| Backup & Recovery | Daily automated backups with point-in-time recovery, cross-region backup replication, 99.9% uptime SLA |
| Vulnerability Management | Automated dependency scanning (Snyk), regular penetration testing, responsible disclosure policy |

# **9\. API DESIGN (320+ ENDPOINTS)**

The RESTful API follows OpenAPI 3.0 specification with consistent patterns: authentication via Bearer JWT, tenant isolation via middleware, pagination via cursor-based tokens, and standardized error responses.

| API Group | Endpoint Count | Key Endpoints (Examples) |
| :---- | :---- | :---- |
| Auth & Users | 25 | POST /auth/login, POST /auth/register, GET /users, PUT /users/:id/role, POST /auth/refresh |
| Converts | 45 | GET /converts, POST /converts, GET /converts/:id, PUT /converts/:id/stage, GET /converts/:id/timeline, POST /converts/bulk-import |
| Health Scores | 20 | GET /converts/:id/health-score, GET /health-scores/distribution, PUT /health-scores/config, GET /health-scores/trends |
| Alerts | 25 | GET /alerts, PUT /alerts/:id/acknowledge, POST /alert-rules, GET /alerts/escalations |
| Communication | 40 | POST /sms/send, POST /sms/bulk, POST /whatsapp/send, POST /email/send, GET /interactions, POST /voice-calls/initiate |
| Sequences | 30 | GET /sequences, POST /sequences, PUT /sequences/:id/steps, POST /sequences/:id/enroll, GET /sequences/:id/executions |
| Playbooks | 15 | GET /playbooks, POST /playbooks, PUT /playbooks/:id/steps, GET /playbooks/:id/usage-stats |
| Tasks | 25 | GET /tasks, POST /tasks, PUT /tasks/:id/complete, GET /tasks/overdue, POST /tasks/:id/escalate |
| Services & Attendance | 30 | GET /services, POST /services, POST /attendance/check-in, GET /attendance/reports, GET /services/:id/stats |
| Classes & Fellowships | 25 | GET /classes, POST /class-enrollments, GET /fellowships, POST /fellowship-attendance |
| Analytics & AI | 35 | GET /analytics/retention-funnel, GET /analytics/source-effectiveness, GET /ai/churn-predictions, POST /ai/recommendations |
| Gamification | 15 | GET /leaderboard, GET /badges, GET /points/history, POST /achievements/check |
| Admin & Config | 20 | GET /config, PUT /config/health-weights, GET /audit-logs, POST /data-export, DELETE /data/convert/:id |

# **10\. ADMIN DASHBOARD (32 PAGES)**

| Page Group | Pages | Key Components |
| :---- | :---- | :---- |
| Dashboard | Executive Overview, Real-time Activity Feed | KPI cards, health distribution chart, active alerts, recent converts, quick actions |
| Converts | Convert List, Convert Detail, Kanban Board, Bulk Import, Convert Search | Advanced filters, inline editing, drag-drop stage changes, CSV/Excel import wizard |
| Health & Retention | Health Score Dashboard, Alert Management, Churn Predictions, Intervention Log | Score distribution charts, alert queue, risk heatmap, intervention success tracking |
| Communication | Interaction Log, Bulk Messaging, Template Manager, Voice Call Log, WhatsApp Dashboard | Channel-specific views, template editor with variables, call recording playback |
| Automation | Sequence Builder (Visual), Sequence List, Playbook Manager, Playbook Editor | Drag-drop flow builder, execution analytics, A/B variant support |
| Spiritual Growth | Service Manager, Attendance Reports, Class Manager, Fellowship Manager, Milestone Tracker | Calendar views, attendance heatmaps, enrollment funnels, milestone timelines |
| Tasks | Task Dashboard, Overdue Tasks, Handover Manager | Kanban task board, overdue escalation queue, handover workflow wizard |
| Team | User Management, Worker Performance, Leaderboard, Role Configuration | User CRUD, performance scorecards, badge management, permission matrix |
| Analytics | Retention Funnel, Source Analysis, Worker Analytics, Communication Analytics, AI Insights | Interactive charts (Recharts), date range filters, export to PDF/CSV |
| Settings | Church Profile, Branding, Health Score Config, Alert Rules, Integration Settings, Billing | Multi-step configuration wizards, live preview, API key management |

# **11\. PHASED DEVELOPMENT ROADMAP**

The build is organized into 5 phases over approximately 6-7 months, with each phase delivering a usable increment. This follows an agile delivery model with 2-week sprints.

## **Phase 1: Foundation (Weeks 1-6)**

| *Goal: Core platform with convert management, basic health scoring, and team management operational.* |  |  |
| :---- | :---- | :---- |
| **Sprint** | **Deliverables** | **Details** |
| Sprint 1 (Wk 1-2) | Project setup \+ Auth \+ Multi-tenancy | Next.js \+ Express.js project scaffolding, PostgreSQL schema with RLS, JWT authentication, user registration, role-based middleware, multi-tenant middleware |
| Sprint 2 (Wk 3-4) | Convert Management Core | Convert CRUD, profile pages, lifecycle stages, source tracking, worker/mentor assignment, Kanban board, search, bulk import (CSV) |
| Sprint 3 (Wk 5-6) | Health Scoring \+ Alert System | Health score calculation engine, configurable weights, score history, alert rules engine, notification dispatch (email \+ push), alert escalation chains |

## **Phase 2: Engagement Engine (Weeks 7-12)**

| *Goal: Automated sequences, communication channels, and task management operational.* |  |  |
| :---- | :---- | :---- |
| **Sprint** | **Deliverables** | **Details** |
| Sprint 4 (Wk 7-8) | Communication Hub | SMS integration (Africa's Talking \+ Twilio), WhatsApp Business API, email sending (SendGrid), interaction logging, message templates, bulk messaging |
| Sprint 5 (Wk 9-10) | Sequence Builder \+ Automation | Visual drag-drop sequence builder, trigger system, action executors (SMS, task, stage change), wait steps, conditional logic, enrollment management |
| Sprint 6 (Wk 11-12) | Task Engine \+ Playbooks | Task CRUD, auto-creation from sequences/alerts, reminder system, completion logging, escalation rules, playbook manager with step-by-step guides |

## **Phase 3: Intelligence Layer (Weeks 13-18)**

| *Goal: AI models deployed, mobile app launched, spiritual growth tracking operational.* |  |  |
| :---- | :---- | :---- |
| **Sprint** | **Deliverables** | **Details** |
| Sprint 7 (Wk 13-14) | AI Engine V1 | Python FastAPI microservice, churn prediction model (XGBoost), sentiment analysis pipeline (BERT \+ GPT-4o), optimal contact timing, AI recommendations endpoint |
| Sprint 8 (Wk 15-16) | Mobile App V1 | React Native app: login, dashboard, convert list/detail, task management, interaction logging, push notifications, offline support (SQLite) |
| Sprint 9 (Wk 17-18) | Spiritual Growth Tracking | Service management, attendance check-in (QR \+ manual), foundation class management, fellowship centers, milestone tracking, convert timeline |

## **Phase 4: Advanced Features (Weeks 19-24)**

| *Goal: Voice AI, analytics dashboards, gamification, and advanced AI features operational.* |  |  |
| :---- | :---- | :---- |
| **Sprint** | **Deliverables** | **Details** |
| Sprint 10 (Wk 19-20) | Voice AI Agent | Asterisk PBX setup, Deepgram STT integration, Chatterbox TTS with Nigerian voice, OpenAI conversation flow, call scheduling, auto-logging |
| Sprint 11 (Wk 21-22) | Analytics \+ Gamification | Retention funnel dashboard, source effectiveness, worker performance, communication analytics, points system, badges, leaderboards |
| Sprint 12 (Wk 23-24) | AI Engine V2 \+ Chatbot | Personality profiling, smart worker matching, anomaly detection, AI chatbot assistant (dashboard \+ mobile), playbook coach, message generation |

## **Phase 5: Polish & Scale (Weeks 25-28)**

| *Goal: Production hardening, performance optimization, onboarding automation, and launch readiness.* |  |  |
| :---- | :---- | :---- |
| **Sprint** | **Deliverables** | **Details** |
| Sprint 13 (Wk 25-26) | Production Hardening | Load testing, performance optimization, security audit, penetration testing, GDPR/NDPR compliance tools, data export/deletion, backup automation |
| Sprint 14 (Wk 27-28) | Onboarding \+ Launch | Self-service church onboarding wizard, configuration templates, training module (in-app tutorials), documentation, API docs (Swagger), billing integration (Paystack) |

# **12\. TESTING, QA & DEPLOYMENT STRATEGY**

| Testing Layer | Tools | Coverage Target |
| :---- | :---- | :---- |
| Unit Tests | Jest (Node.js), Pytest (Python) | 80%+ code coverage for business logic |
| Integration Tests | Supertest (API), Testcontainers (DB) | All API endpoints with happy \+ error paths |
| End-to-End Tests | Playwright (Web), Detox (Mobile) | Critical user journeys: convert lifecycle, sequence execution, health scoring |
| AI Model Testing | Custom evaluation harness | Churn prediction: F1 \> 0.75, Sentiment: accuracy \> 85%, Timing: MAE \< 2 hours |
| Load Testing | k6 / Artillery | Handle 100 concurrent users per tenant, 10,000 converts per church, sub-200ms API response |
| Security Testing | OWASP ZAP, Snyk, manual pen test | Zero critical/high vulnerabilities, OWASP Top 10 coverage |
| Accessibility | axe-core, manual WCAG audit | WCAG 2.1 AA compliance for admin dashboard |

## **12.1 Deployment Architecture**

| Component | Deployment | Scaling Strategy |
| :---- | :---- | :---- |
| API Servers | Docker containers on AWS ECS / Hetzner VPS | Horizontal auto-scaling based on CPU/memory, min 2 instances |
| AI Service | Separate Python container with GPU access for model inference | Queue-based processing with BullMQ, scale workers based on queue depth |
| Database | AWS RDS PostgreSQL / managed PostgreSQL on Hetzner | Read replicas for analytics queries, connection pooling via PgBouncer |
| Redis | AWS ElastiCache / self-managed Redis cluster | Redis Sentinel for high availability |
| Voice AI | Dedicated Asterisk server with WebRTC bridge | Scale by adding PBX instances behind load balancer |
| Mobile App | App Store (iOS) \+ Play Store (Android) | OTA updates via Expo for non-native changes |
| CDN | Cloudflare | Static asset caching, DDoS protection, edge caching |

# **13\. AI-ENHANCED FEATURES (RESEARCH-DRIVEN IMPROVEMENTS)**

Based on comprehensive research into modern CRM AI capabilities, churn prediction best practices, and church-specific needs, the following enhancements go beyond the original proposal to create a truly AI-native platform.

## **13.1 Predictive Engagement Scoring (Beyond Health Scores)**

While the Health Score measures current engagement state, the Predictive Engagement Score forecasts future engagement trajectory. This uses survival analysis models to answer not just "will they churn?" but "when will they churn?" enabling time-sensitive interventions.

| Feature | Description |
| :---- | :---- |
| Time-to-Churn Prediction | Estimates the number of days until a convert is likely to fully disengage, enabling prioritized intervention scheduling |
| Engagement Velocity | Tracks the rate of change in engagement (accelerating, stable, decelerating) as an early warning signal |
| Peer Comparison | Compares a convert's trajectory against successful retention patterns to identify deviation points |
| What-If Scenarios | Simulates the impact of different interventions on predicted outcomes to guide decision-making |
| Cohort Survival Curves | Visualizes retention probability over time for different convert groups (by source, age, location) |

## **13.2 NLP-Powered Communication Intelligence**

| Feature | Description |
| :---- | :---- |
| Real-Time Sentiment Analysis | Analyzes every incoming message (SMS, WhatsApp, email, call transcript) for emotional tone and flags concerning patterns |
| Intent Detection | Identifies convert intent from messages: seeking help, expressing doubt, requesting information, showing enthusiasm |
| Automated Response Drafting | AI generates response suggestions for workers based on message content, convert history, and best-practice scripts |
| Communication Quality Scoring | Rates worker communication quality on empathy, clarity, and effectiveness using NLP analysis |
| Conversation Summary Generation | Auto-generates concise summaries of long interaction histories for quick pastoral review |
| Language Detection & Translation | Detects message language and offers translation for multi-lingual congregations |
| Spiritual Concern Flagging | NLP identifies messages indicating spiritual crisis, doubt, or temptation for immediate pastoral attention |

## **13.3 AI-Powered Onboarding Optimization**

A new module that uses AI to optimize the church onboarding configuration process itself, making the system easier to set up and immediately effective.

| Feature | Description |
| :---- | :---- |
| Smart Configuration Wizard | AI asks targeted questions about church size, structure, and goals, then auto-configures health score weights, alert rules, and sequence templates |
| Template Recommendation | Based on church profile (denomination, size, location), AI recommends the most effective pre-built sequences and playbooks from anonymized cross-church performance data |
| Benchmark Comparison | Shows how the church's current retention metrics compare against anonymized benchmarks from similar churches |
| Progressive Optimization | After 30 days of data collection, AI recommends specific configuration changes to improve retention outcomes |
| Data Quality Assistant | During data migration, AI identifies duplicate records, validates phone numbers, standardizes names, and suggests data corrections |

## **13.4 AI Worker Coaching System**

A proactive coaching system that helps follow-up workers improve their effectiveness through personalized guidance.

| Feature | Description |
| :---- | :---- |
| Performance Insights | AI identifies each worker's strengths and growth areas based on outcome data (converts retained, response rates, task completion) |
| Real-Time Guidance | During calls or visits, the AI surfaces contextual tips: convert's preferred topics, recent life events, and effective approaches for their personality type |
| Script Suggestions | AI generates personalized conversation scripts for difficult scenarios (inactive converts, those expressing doubt, crisis situations) |
| Skill Development Paths | AI recommends specific training modules based on individual worker performance gaps |
| Peer Learning | AI identifies workers with complementary strengths and suggests mentoring pairings |
| Burnout Detection | AI monitors worker activity patterns and flags signs of overload or declining engagement for leadership attention |

## **13.5 AI Event & Crusade Optimizer**

| Feature | Description |
| :---- | :---- |
| Pre-Event Planning | AI predicts expected convert volume based on historical event data, suggests optimal worker staffing levels |
| Real-Time Event Dashboard | During crusades/events, live dashboard showing registrations, immediate follow-up status, worker assignments |
| Post-Event Fast-Track | AI creates urgency-aware sequences for event converts with shorter follow-up windows (first contact within 1 hour) |
| Source Attribution | Tracks which events produce the highest-retaining converts over time to inform event strategy |
| Transport & Fellowship Matching | AI auto-matches event converts to nearest fellowship centers and arranges group transport for first service visit |

# **14\. COST ESTIMATION & RESOURCE PLAN**

## **14.1 Development Team**

| Role | Count | Duration | Responsibility |
| :---- | :---- | :---- | :---- |
| Technical Lead / Architect | 1 | 28 weeks | System architecture, code reviews, technical decisions, AI pipeline design |
| Senior Full-Stack Developer | 2 | 28 weeks | Backend API, admin dashboard, database design, integration layer |
| Mobile Developer (React Native) | 1 | 16 weeks (Phase 3-5) | Mobile app development, offline sync, push notifications |
| AI/ML Engineer (Python) | 1 | 16 weeks (Phase 3-5) | Churn prediction model, sentiment analysis, recommendation engine, voice AI |
| UI/UX Designer | 1 | 12 weeks (Phase 1-3) | Admin dashboard design, mobile app design, user research, design system |
| DevOps Engineer | 1 (part-time) | 28 weeks | CI/CD, infrastructure, monitoring, deployment, security |
| QA Engineer | 1 | 20 weeks (Phase 2-5) | Test automation, manual testing, performance testing, security testing |

## **14.2 Infrastructure Costs (Monthly, Post-Launch)**

| Service | Estimated Monthly Cost | Notes |
| :---- | :---- | :---- |
| Hosting (API \+ DB \+ Redis) | $200-500 | Hetzner for cost optimization or AWS for managed services |
| AI Inference (OpenAI API) | $100-300 | GPT-4o for voice AI, recommendations, message generation |
| SMS (Africa's Talking) | Variable | NGN 4-5 per SMS, budgeted per church subscription |
| WhatsApp Business API | $50-100 \+ per-message | Meta conversation-based pricing |
| Voice Telephony | $50-100 | Africa's Talking SIP trunking |
| File Storage (S3/R2) | $20-50 | Call recordings, exports, documents |
| Monitoring (Sentry \+ Grafana) | $30-50 | Error tracking and performance monitoring |
| CDN (Cloudflare) | Free-$20 | DDoS protection and static asset caching |
| Email (SendGrid) | $15-50 | Transactional email delivery |
| Total Estimated | $465-1,170/month | Scales with number of active churches |

# **15\. RISK MITIGATION & CONTINGENCY**

| Risk | Probability | Impact | Mitigation Strategy |
| :---- | :---- | :---- | :---- |
| Low tech adoption by workers | High | Critical | Extreme UI simplicity, 1-hour training, gamification incentives, in-app tutorials, AI chatbot for help |
| Poor network connectivity (Nigeria) | High | High | Offline-first mobile architecture, SMS fallback for all features, low-bandwidth optimization, progressive loading |
| AI model accuracy below target | Medium | High | Start with rule-based fallbacks, collect data for 90 days before full ML deployment, human-in-the-loop validation |
| SMS/WhatsApp delivery failures | Medium | High | Multi-provider failover (Africa's Talking \+ Twilio), delivery status monitoring, retry logic, channel fallback |
| Data privacy concerns | Medium | Critical | NDPR compliance from day 1, church-by-church consent management, encrypted data, regular security audits |
| Voice AI quality issues | Medium | Medium | Nigerian accent training data, call quality monitoring, easy escalation to human, A/B test AI vs. human calls |
| Scope creep | High | Medium | Strict sprint planning, feature flagging, MVP-first approach, weekly stakeholder demos |
| Integration API changes | Low | Medium | Abstraction layer for all integrations, version-pinned APIs, monitoring for deprecation notices |

# **16\. POST-LAUNCH OPERATIONS & GROWTH**

## **16.1 Church Onboarding Process**

| Week | Activities | AI Assistance |
| :---- | :---- | :---- |
| Week 1-2 | Church profile creation, team setup, communication channel integration, data preparation | AI configuration wizard auto-suggests settings based on church profile |
| Week 3-4 | Health score calibration, alert rules, sequences built, playbooks customized | AI recommends optimal weights and templates from cross-church benchmarks |
| Week 5-6 | Training sessions (admin 4hrs, leaders 2hrs, workers 1hr per group), mobile app deployment | AI-powered interactive training with practice scenarios |
| Week 7-12 | Parallel run, analytics review, performance tuning, advanced feature activation | AI provides weekly optimization recommendations based on early data |

## **16.2 Growth Roadmap (Post-Launch)**

| Timeline | Feature Expansion |
| :---- | :---- |
| Month 1-3 | Stabilization, performance optimization, user feedback incorporation, AI model training with real church data |
| Month 4-6 | Multi-language support (Yoruba, Igbo, Hausa UI), advanced reporting exports, inter-church transfer protocol, giving/donation tracking module |
| Month 7-9 | Volunteer management module, sermon notes/content library, member directory, children's ministry module |
| Month 10-12 | Church-to-church network (denominational dashboard), API marketplace for third-party integrations, white-label option |
| Year 2 | International expansion (East Africa, South Africa, UK diaspora), AI model marketplace, predictive growth planning for church leadership |

## **16.3 Success Metrics & KPIs**

| KPI Category | Metric | Target |
| :---- | :---- | :---- |
| Platform | System uptime | 99.9% |
| Platform | API response time (p95) | \< 200ms |
| Platform | Mobile app crash rate | \< 0.5% |
| Retention Impact | Average church retention improvement | 3-5x within 12 months |
| Retention Impact | Time to first contact (average) | \< 1 hour |
| AI Accuracy | Churn prediction F1 score | \> 0.80 |
| AI Accuracy | Sentiment analysis accuracy | \> 85% |
| User Adoption | Worker daily active rate | \> 70% |
| User Adoption | Task completion rate | \> 85% |
| Business | Church onboarding time | \< 6 weeks |
| Business | Monthly recurring revenue growth | 15% MoM |
| Business | Church NPS score | \> 50 |

| *"And the Lord added to their number daily those who were being saved." — Acts 2:47. This implementation plan ensures that every soul who walks through your doors has the systematic support needed to stay, grow, and thrive in their faith journey. Let's build it.* |
| :---- |

**END OF IMPLEMENTATION PLAN**

Prepared by Dependify LLC  |  February 2026  |  Confidential