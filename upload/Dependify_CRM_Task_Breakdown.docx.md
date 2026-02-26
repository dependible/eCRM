  
**DEPENDIFY EVANGELISM CRM**

**Implementation Task Breakdown**

Frontend & Backend Tasks by Phase

Dependify LLC  |  February 2026  |  v1.0

**5 Phases  |  14 Sprints  |  28 Weeks**

# **Task ID Legend & Overview**

This document contains **every implementation task** organized by phase, sprint, and role (frontend vs backend).

| ID Format | Meaning | Example |
| :---- | :---- | :---- |
| **F{phase}.{seq}** | Frontend task (React, Next.js, React Native UI) | F1.1 \= Phase 1, Frontend task 1 |
| **B{phase}.{seq}** | Backend task (Node.js API, PostgreSQL, Redis, services) | B1.1 \= Phase 1, Backend task 1 |

**Summary:** 77 Frontend tasks \+ 86 Backend tasks \= 163 total tasks across 5 phases and 14 sprints.

# **PHASE 1: FOUNDATION & CORE INFRASTRUCTURE**

**Weeks 1-6 | Sprints 1-3**

Project setup, authentication, multi-tenancy, convert management, health scoring, and alert systems.

## **Sprint 1: Project Setup, Auth & Multi-Tenancy (Weeks 1-2)**

| BACKEND TASKS (9 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B1.1** | Initialize Node.js \+ Express \+ TypeScript project | Set up monorepo structure (apps/api, apps/web, packages/shared) Configure ESLint, Prettier, Husky, lint-staged Set up environment variables (.env) with dotenv |
| **B1.2** | Set up PostgreSQL 16 with pgvector extension | Create database with UUID, pgcrypto, pgvector extensions Configure connection pooling with PgBouncer Set up Prisma ORM or Drizzle ORM with migrations |
| **B1.3** | Implement multi-tenant architecture | Create clients table with tenant config (JSONB) Implement PostgreSQL Row-Level Security (RLS) policies Build tenant resolution middleware (extract client\_id from JWT) Add tenant-scoped database queries helper |
| **B1.4** | Build authentication system (JWT RS256) | Create users, sessions, refresh\_tokens tables Implement register, login, logout, refresh-token endpoints JWT access token (15min) \+ refresh token (7d) flow Password hashing with bcrypt (12 rounds) |
| **B1.5** | Implement RBAC authorization system | Create roles, permissions, role\_permissions tables Build 11 default roles (Super Admin to Viewer) Create authorization middleware with permission checking Implement resource-level permission guards |
| **B1.6** | Set up Redis 7 \+ BullMQ job queue | Configure Redis for caching and session store Set up BullMQ with named queues (email, sms, notifications, ai) Build job processor framework with retry logic Add dead letter queue handling |
| **B1.7** | Set up API error handling & logging | Global error handler middleware with typed errors Request/response logging with Winston \+ correlation IDs Input validation middleware with Zod schemas Rate limiting per tenant and per user via Redis |
| **B1.8** | Create audit logging system | Create audit\_logs table (user, action, resource, before/after JSONB) Build audit middleware that auto-logs all mutations Add IP address and device fingerprint tracking Implement 2-year retention policy with archival |
| **B1.9** | Set up Docker \+ CI/CD pipeline | Create Dockerfile and docker-compose.yml (api, db, redis) Set up GitHub Actions for lint, test, build, deploy Configure staging and production environments Add health check endpoint (/api/health) |

| FRONTEND TASKS (7 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F1.1** | Initialize Next.js 15 \+ TypeScript \+ Tailwind CSS project | Set up Next.js 15 App Router with TypeScript strict mode Configure Tailwind CSS \+ shadcn/ui component library Set up project folder structure (features, components, lib, hooks) Configure path aliases and environment variables |
| **F1.2** | Build authentication pages | Login page with email/password form \+ validation Forgot password page with email verification flow Password reset page with token validation MFA setup page (TOTP with QR code) |
| **F1.3** | Implement auth state management | JWT token storage (httpOnly cookies or secure storage) Auth context provider with user state Protected route wrapper component Auto token refresh on 401 responses via Axios interceptor |
| **F1.4** | Build app shell and navigation layout | Responsive sidebar with collapsible navigation Top bar with user profile, notifications bell, search Breadcrumb navigation component Role-based menu visibility (hide items by permission) |
| **F1.5** | Create shared UI component library | Data table component with sort, filter, pagination Form components (input, select, textarea, date picker, toggle) Modal, drawer, and toast notification components Loading skeletons and empty state components |
| **F1.6** | Build API client and data fetching layer | Axios instance with base URL, auth headers, tenant header React Query (TanStack Query) setup with query keys Global error handling with toast notifications Optimistic updates helper for mutations |
| **F1.7** | Build user & role management pages (Super Admin) | User list page with invite, edit, deactivate actions Role management page with permission matrix editor User profile/settings page Tenant settings page (church name, logo, config) |

## **Sprint 2: Convert Management Module (Weeks 3-4)**

| BACKEND TASKS (7 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B2.1** | Create convert database schema | converts table with all fields (UUID, name, contact, source, stage, health\_score, churn\_risk, custom\_fields JSONB, embedding vector) convert\_sources, convert\_tags, convert\_custom\_field\_definitions tables convert\_stage\_history table for lifecycle tracking Indexes on client\_id, stage, health\_score, source\_id, assigned\_worker\_id |
| **B2.2** | Build Convert CRUD API endpoints | POST /converts (create with validation) GET /converts (list with filters: stage, source, tag, health, worker, date range) GET /converts/:id (full profile with relations) PUT /converts/:id (update with audit trail) DELETE /converts/:id (soft delete) |
| **B2.3** | Implement convert search & filtering | Full-text search on name, phone, email, notes Advanced filters: stage, source, tag, health range, date range, worker Saved filter presets per user Pagination with cursor-based approach for large datasets |
| **B2.4** | Build convert assignment system | create assignments table (convert\_id, worker\_id, mentor\_id, type) Auto-assignment rules engine (round-robin, load-balanced, zone-based) Assignment history tracking Worker capacity limits and availability settings |
| **B2.5** | Implement bulk operations API | Bulk import from CSV/Excel with field mapping Bulk stage change, tag, assign operations Duplicate detection (fuzzy match on name \+ phone) Import validation with error reporting |
| **B2.6** | Build convert source & tag management | CRUD for sources (Sunday Service, Crusade, Online, Referral, etc.) CRUD for tags with color coding Source analytics aggregation queries Tag-based filtering and batch operations |
| **B2.7** | Build family linking system | convert\_families table with family\_id grouping Link/unlink family members API Family view endpoint returning all linked converts Auto-suggest family links based on surname \+ address |

| FRONTEND TASKS (7 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F2.1** | Build convert list page with Kanban view | Table view with sortable columns and inline actions Kanban board view (drag-drop across 8 stages) using @dnd-kit Toggle between table/Kanban views Quick action buttons (call, message, assign, change stage) |
| **F2.2** | Build convert detail/profile page | Profile header with photo, name, contact, stage badge, health score Tabbed layout: Overview, Timeline, Interactions, Tasks, Growth, Notes Timeline view showing all activities chronologically Quick edit fields (inline editing for key fields) |
| **F2.3** | Build add/edit convert forms | Multi-step form: Personal Info \> Contact \> Source \> Assignment Dynamic custom fields based on church config Phone number validation (Nigerian format) Auto-save draft functionality |
| **F2.4** | Build convert search & filter panel | Search bar with typeahead/autocomplete Advanced filter drawer with multi-select dropdowns Saved filter presets UI Active filter chips with clear-all option |
| **F2.5** | Build bulk import wizard | File upload (CSV/Excel) with drag-and-drop zone Column mapping interface (source column to system field) Preview & validation step showing errors/warnings Import progress bar with result summary |
| **F2.6** | Build source & tag management pages | Source list with create/edit/delete \+ color picker Tag management with bulk apply/remove Source analytics mini-dashboard (converts per source chart) Drag-and-drop tag ordering |
| **F2.7** | Build assignment management UI | Worker assignment dropdown with availability indicators Mentor assignment with search Assignment history timeline in convert profile Bulk assignment tool for selected converts |

## **Sprint 3: Health Scoring & Alert System (Weeks 5-6)**

| BACKEND TASKS (7 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B3.1** | Build health scoring engine | health\_scores table (convert\_id, score, factors JSONB, computed\_at) health\_score\_configs per tenant (factor weights, thresholds) Score computation service with 6 weighted factors Scheduled job: recompute all scores every 6 hours via BullMQ cron |
| **B3.2** | Implement score factor calculators | Attendance factor: % of last 4 Sunday services attended (25%) Communication factor: response rate across channels (20%) Class progress factor: enrollment, attendance, completion (20%) Fellowship factor: house fellowship participation (15%) Milestone factor: salvation, baptism, membership stages (10%) Follow-up recency factor: days since last meaningful contact (10%) |
| **B3.3** | Build health score history & trends | health\_score\_history table (convert\_id, score, factors, timestamp) Score trend calculation (improving, stable, declining) Score change event triggers for alert system API: GET /converts/:id/health-history with chart data format |
| **B3.4** | Create alert rules engine | alert\_rules table (tenant config: condition, severity, actions) Default rules: score drops below 40/60, no contact 14/30 days, missed 3 services Custom rule builder: IF condition THEN action Alert deduplication (don't re-alert same condition within window) |
| **B3.5** | Build alert generation & dispatch system | alerts table (convert\_id, type, severity, status, assigned\_to) Alert creation triggered by score changes and rule matches Multi-channel dispatch: in-app, push, SMS, email Escalation chains: worker (1h) \> mentor (4h) \> leader (24h) \> pastor (48h) |
| **B3.6** | Build notification infrastructure | notifications table (user\_id, type, title, body, read\_at) WebSocket server (Socket.io) for real-time in-app notifications Push notification service (Firebase Cloud Messaging) Email notification templates (SendGrid/SES) Notification preferences per user (channels, quiet hours) |
| **B3.7** | Build alert API endpoints | GET /alerts (list with filters: severity, status, date range, worker) PUT /alerts/:id/acknowledge, /resolve, /escalate GET /alerts/summary (counts by severity and status) POST /alerts/:id/intervention (log intervention action taken) |

| FRONTEND TASKS (7 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F3.1** | Build health score dashboard widgets | Score distribution donut chart (healthy/attention/at-risk/critical) Score trend sparklines in convert list Top declining converts list widget Health score gauge component for convert profile |
| **F3.2** | Build health score detail view in convert profile | Factor breakdown visualization (radar/spider chart) Score history line chart (30/60/90 day views) Factor-by-factor improvement suggestions Compare with congregation average overlay |
| **F3.3** | Build health score configuration page (Admin) | Weight slider controls for each of 6 factors (must sum to 100%) Threshold configuration for score brackets Preview: show sample score calculations with current weights Save/reset to defaults |
| **F3.4** | Build alert management dashboard | Alert list with severity color coding and filters Alert detail drawer with convert context and suggested actions Acknowledge, resolve, escalate action buttons Batch acknowledge/resolve for multiple alerts |
| **F3.5** | Build alert rule configuration page (Admin) | Rule list with enable/disable toggles Visual rule builder: IF \[condition\] THEN \[action\] with dropdowns Escalation chain configuration Test rule: show which converts would trigger |
| **F3.6** | Build notification center | Notification bell icon with unread count badge Dropdown panel showing recent notifications Full notification list page with mark-read, filters Real-time updates via WebSocket (new notifications appear instantly) |
| **F3.7** | Build executive overview dashboard (Home page) | Total converts counter with trend arrow Retention funnel visualization (stages breakdown) Active alerts summary by severity Worker performance snapshot cards Recent activity feed |

# **PHASE 2: ENGAGEMENT & COMMUNICATION ENGINE**

**Weeks 7-12 | Sprints 4-6**

Multi-channel communication, automation sequences, task management, and workflow engine.

## **Sprint 4: Communication Hub (Weeks 7-8)**

| BACKEND TASKS (7 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B4.1** | Build SMS integration (Africa's Talking / Twilio) | Provider abstraction layer (swap AT/Twilio via config) Send SMS endpoint with template support Delivery status webhook handler SMS log table with status tracking (sent, delivered, failed) |
| **B4.2** | Build WhatsApp Business API integration | Meta Cloud API client with template message support Inbound message webhook handler Media message support (images, documents) WhatsApp session management (24h window tracking) |
| **B4.3** | Build email integration (SendGrid / AWS SES) | Email send service with HTML template rendering Transactional and bulk email support Email tracking (opens, clicks) webhook handler Bounce and complaint handling |
| **B4.4** | Build interaction logging system | interactions table (convert\_id, channel, direction, content, sentiment, metadata) Auto-log all outbound messages across channels Inbound message capture and routing Interaction timeline API for convert profile |
| **B4.5** | Build message template system | templates table (name, channel, body with {{variables}}, category) Variable substitution engine (convert name, worker name, church name, etc.) Template versioning and A/B variant support Template usage analytics tracking |
| **B4.6** | Build bulk messaging system | Bulk message job with recipient filtering (by stage, tag, source, score) Throttled sending via BullMQ (respect provider rate limits) Delivery tracking dashboard data Opt-out/unsubscribe management |
| **B4.7** | Build communication API endpoints | POST /messages/send (single, any channel) POST /messages/bulk (filtered recipients) GET /converts/:id/interactions (timeline) GET /messages/analytics (delivery rates, response rates by channel) |

| FRONTEND TASKS (5 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F4.1** | Build interaction log in convert profile | Timeline view showing all messages (SMS, WhatsApp, email, calls) Direction indicators (inbound/outbound) with channel icons Quick reply input at top of timeline Expand/collapse message content |
| **F4.2** | Build message compose interface | Channel selector (SMS, WhatsApp, Email) with availability status Rich text editor for email, plain text for SMS/WhatsApp Template picker with preview and variable fill Character count / SMS segment calculator |
| **F4.3** | Build template management page | Template list with search and channel filter Template editor with variable insertion toolbar Preview panel showing rendered template Template category management |
| **F4.4** | Build bulk messaging page | Recipient filter builder (stage, tag, source, score range) Recipient preview count and sample list Message compose with template selection Send confirmation with estimated cost display |
| **F4.5** | Build communication analytics dashboard | Message volume chart by channel (daily/weekly/monthly) Delivery rate, open rate, response rate metrics Channel effectiveness comparison Failed message alerts and retry interface |

## **Sprint 5: Automation & Sequence Builder (Weeks 9-10)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B5.1** | Build automation sequence data model | sequences table (name, trigger\_type, status, steps JSONB) sequence\_steps table (type, config, delay, conditions) sequence\_enrollments table (convert\_id, current\_step, status) sequence\_executions table (enrollment\_id, step\_id, result, executed\_at) |
| **B5.2** | Implement sequence trigger engine | 8 trigger types: New Convert, Stage Change, Score Drop, Tag Added, Date-based, Form Submitted, Manual, Event Registered Event listener system for trigger detection Enrollment validation (prevent duplicate enrollment) Trigger condition evaluation engine |
| **B5.3** | Build sequence step executor | 11 action types: Send SMS, Send WhatsApp, Send Email, Create Task, Assign Worker, Change Stage, Add Tag, Wait, Voice AI Call, Add to Group, Update Custom Field Conditional branching (IF/ELSE based on convert data) Wait step scheduler (delay by hours/days/specific time) Step execution retry with exponential backoff |
| **B5.4** | Implement sequence orchestrator (BullMQ) | Sequence processing queue with priority levels Step-by-step execution with state persistence Pause, resume, cancel enrollment operations Sequence performance metrics collection |
| **B5.5** | Build pre-built sequence templates | New Convert 90-Day Journey (14 steps: welcome \> classes \> fellowship) Missed Service Follow-Up (3-step: reminder \> check-in \> alert) Class Dropout Recovery (5-step: nudge \> call \> visit \> escalate) Critical Score Intervention (immediate alert \+ task \+ call) Baptism Preparation (8-step: invite \> register \> class \> ceremony) Re-Engagement Campaign (7-step: multi-channel outreach) Crusade Convert Fast-Track (intensive 7-day follow-up) |
| **B5.6** | Build retention playbook system | playbooks table (name, trigger\_condition, steps, conversation\_scripts) Playbook assignment to alerts and interventions Step completion tracking per worker Playbook effectiveness metrics |

| FRONTEND TASKS (5 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F5.1** | Build visual sequence builder (drag-and-drop) | Canvas-based flow editor using React Flow or similar library Draggable nodes for each action type (11 types) \+ trigger \+ condition Connection lines between steps with delay labels Step configuration panel (slide-out drawer for each node) |
| **F5.2** | Build sequence management page | Sequence list with status (active/paused/draft), trigger type, enrollment count Duplicate, archive, export sequence actions Template library with one-click deploy Sequence performance metrics (completion rate, drop-off points) |
| **F5.3** | Build enrollment management view | Active enrollments list per sequence Convert progress visualization (which step they are on) Manual enroll/unenroll actions Enrollment filtering by status (active, completed, failed, paused) |
| **F5.4** | Build sequence analytics page | Funnel visualization showing drop-off at each step Step-by-step performance metrics (delivery, response, completion) A/B comparison between sequence variants Time-to-completion distribution chart |
| **F5.5** | Build playbook management page | Playbook list with category and trigger condition Step-by-step playbook editor with conversation script fields Playbook assignment rules configuration Worker playbook progress tracking dashboard |

## **Sprint 6: Task & Workflow Engine (Weeks 11-12)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B6.1** | Build task management data model | tasks table (title, type, priority, status, convert\_id, assigned\_to, due\_date, completed\_at) task\_types table (10 types: Welcome Call, Follow-Up Visit, Class Enrollment, etc.) task\_reminders table (task\_id, remind\_at, channel, sent) task\_completions table (task\_id, notes, outcome, duration) |
| **B6.2** | Build task CRUD and assignment API | POST/GET/PUT/DELETE /tasks endpoints with full validation Auto-task creation from sequences, alerts, and rules Task assignment with workload balancing logic Bulk task operations (assign, reschedule, close) |
| **B6.3** | Implement task reminder system | Scheduled reminder processor (BullMQ cron job) Multi-channel reminders: push, SMS, in-app, email Configurable reminder timing: 1 day before, 2 hours before, at due time Snooze and dismiss functionality |
| **B6.4** | Build task escalation engine | Overdue task detection job (runs every hour) Escalation rules: 24h \> reassign, 48h \> alert leader, 72h \> alert pastor Automatic reassignment for persistently overdue tasks Escalation notification chain |
| **B6.5** | Build task handover system | task\_handovers table (from\_user, to\_user, reason, context JSONB) Context transfer: auto-include recent interactions, notes, score Handover notification to receiving worker Handover history tracking |
| **B6.6** | Build task analytics API | Completion rate by worker, type, and time period Average completion time by task type Overdue rate trends Worker productivity leaderboard data |

| FRONTEND TASKS (4 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F6.1** | Build task list page | Task list with filters: status, type, priority, assigned worker, due date Grouped views: By Status, By Priority, By Due Date Quick action buttons: complete, reassign, snooze Calendar view showing tasks by due date |
| **F6.2** | Build task detail and completion form | Task detail drawer with convert context card Completion form: outcome (completed, deferred, escalated), notes, follow-up Call/visit logging integrated into completion Linked interaction creation on completion |
| **F6.3** | Build my tasks dashboard (Worker home) | Today's tasks prominently displayed Overdue tasks alert section (red highlight) Upcoming tasks for next 7 days Task completion streak counter |
| **F6.4** | Build task configuration page (Admin) | Task type management with default priority and SLA Reminder timing configuration Escalation rule configuration Auto-task rule builder (IF event THEN create task) |

# **PHASE 3: INTELLIGENCE & MOBILE**

**Weeks 13-18 | Sprints 7-9**

AI/ML engine, mobile application, spiritual growth tracking, and discipleship modules.

## **Sprint 7: AI/ML Engine (Weeks 13-14)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B7.1** | Set up Python FastAPI AI microservice | FastAPI project with uvicorn, async support Redis connection for job queue consumption PostgreSQL connection for model data access Health check and model version endpoints Docker container with Python 3.11 \+ ML dependencies |
| **B7.2** | Build churn prediction model | Feature engineering: attendance pattern, communication frequency, score trend, days since last interaction, class progress, fellowship attendance XGBoost \+ survival analysis model training pipeline Output: churn probability (0-1), time-to-churn estimate, contributing factors Monthly automated retraining with performance monitoring |
| **B7.3** | Build sentiment analysis pipeline | BERT-based sentiment classifier fine-tuned on religious text GPT-4o fallback for complex message analysis Process all inbound messages and call transcripts Output: sentiment score (-1 to \+1), emotion tags, urgency flags Store in sentiment\_logs table linked to interactions |
| **B7.4** | Build optimal contact timing model | Random forest model trained on response patterns Features: day of week, time of day, channel, past response times Output: ranked contact windows with confidence scores Per-convert optimal timing stored in converts table (JSONB) Weekly retraining schedule |
| **B7.5** | Build recommendation engine API | POST /ai/churn-predict (batch or single convert) POST /ai/sentiment-analyze (message text) GET /ai/optimal-timing/:convertId GET /ai/recommendations/:convertId (next best action) POST /ai/generate-message (personalized message draft) |
| **B7.6** | Build AI-Node.js integration layer | BullMQ consumer in Python for async AI jobs REST API gateway in Node.js proxying to FastAPI Caching layer for AI predictions (Redis, 6h TTL) Fallback to rule-based logic when AI service unavailable |

| FRONTEND TASKS (4 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F7.1** | Build AI insights panel in convert profile | Churn risk indicator with probability badge and trend arrow Contributing factors breakdown (feature importance chart) Sentiment trend graph from recent interactions AI-recommended next actions list |
| **F7.2** | Build churn prediction dashboard | At-risk converts list sorted by churn probability Churn risk distribution chart Time-to-churn timeline visualization Intervention effectiveness tracking |
| **F7.3** | Build AI message assistant | AI message draft generation button in compose interface Tone selector (warm, professional, urgent, pastoral) Edit and approve before sending AI-generated conversation scripts for workers |
| **F7.4** | Build optimal timing display | Best contact time badges on convert cards Channel recommendation indicators Schedule send feature using AI timing Timing effectiveness feedback loop |

## **Sprint 8: Mobile Application (Weeks 15-16)**

| BACKEND TASKS (3 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B8.1** | Build mobile-optimized API endpoints | Lightweight list endpoints with field selection Push notification registration (FCM token management) Offline sync endpoints: GET /sync/changes?since=timestamp Batch operation endpoints for queued offline actions Biometric auth token endpoint |
| **B8.2** | Build push notification service | Firebase Cloud Messaging integration push\_tokens table (user\_id, device\_id, fcm\_token, platform) Notification types: alert, task, message, reminder, achievement Topic-based subscriptions (per department, per zone) |
| **B8.3** | Build offline sync engine (server-side) | Change tracking with updated\_at timestamps \+ version counters Conflict resolution: last-write-wins with server priority Delta sync: only return records changed since last sync Sync status endpoint for mobile to poll |

| FRONTEND TASKS (8 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F8.1** | Initialize React Native \+ Expo project | Set up Expo managed workflow with TypeScript Configure navigation (React Navigation 6 with tabs \+ stack) Set up state management (Zustand or Redux Toolkit) Configure theme with church branding support |
| **F8.2** | Build mobile authentication screens | Login screen with email/password Biometric authentication (fingerprint/face ID) via expo-local-authentication Session management with secure token storage (expo-secure-store) Auto-login on app launch if token valid |
| **F8.3** | Build mobile home dashboard | Today's tasks count with tap-to-expand Active alerts summary cards Quick stats: new converts this week, pending follow-ups Recent activity feed Quick action buttons: Add Convert, Log Interaction, Mark Attendance |
| **F8.4** | Build mobile convert list and detail | Searchable convert list with pull-to-refresh Convert detail screen: profile, health score, timeline Quick actions: call, SMS, WhatsApp (deep link to native apps) Add/edit convert form (simplified mobile version) |
| **F8.5** | Build mobile task management | Task list grouped by: Today, Overdue, Upcoming Task completion with quick-log form (outcome \+ notes) Swipe actions: complete, snooze, reassign Push notification tap opens relevant task |
| **F8.6** | Build mobile interaction logging | Quick log: call (auto-detect duration), visit, message Voice note recording for interaction notes Photo capture for visit documentation Interaction history per convert |
| **F8.7** | Build mobile offline support | SQLite local database (WatermelonDB or Realm) Offline convert viewing and search Queue actions when offline (create, update, log interactions) Background sync every 15 minutes when online Sync status indicator in app header |
| **F8.8** | Build mobile notification handling | Push notification permission request flow In-app notification list screen Deep linking from notifications to relevant screens Badge count management on app icon |

## **Sprint 9: Spiritual Growth & Discipleship (Weeks 17-18)**

| BACKEND TASKS (5 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B9.1** | Build service & attendance management | services table (date, type, expected\_attendance) attendance table (convert\_id, service\_id, check\_in\_method, checked\_in\_at) QR code generation service (unique per service) Manual check-in API for ushers Attendance analytics aggregation queries |
| **B9.2** | Build foundation class management | classes table (name, type, total\_sessions, schedule) class\_sessions table (class\_id, session\_number, date, topic) class\_enrollments table (convert\_id, class\_id, status, enrolled\_at) class\_attendance table (enrollment\_id, session\_id, present) Class completion certificate generation trigger |
| **B9.3** | Build house fellowship management | fellowships table (name, zone, location, leader\_id, meeting\_day, meeting\_time) fellowship\_members table (convert\_id, fellowship\_id, role, joined\_at) fellowship\_attendance table (member\_id, date, present) AI auto-assignment endpoint: match convert to nearest fellowship by location/demographics |
| **B9.4** | Build milestone tracking system | milestones table (name, category, sequence\_order, requirements) convert\_milestones table (convert\_id, milestone\_id, achieved\_at, verified\_by) Default milestones: Salvation, Water Baptism, Holy Spirit Baptism, Foundation Class, House Fellowship, Department Placement, First Service (Worker), Leadership Training Milestone achievement triggers for sequences and celebrations |
| **B9.5** | Build spiritual journey API | GET /converts/:id/journey (complete spiritual timeline) GET /converts/:id/growth-report (AI-generated narrative summary) GET /classes/:id/progress (class completion metrics) GET /fellowships/:id/stats (attendance, growth trends) |

| FRONTEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F9.1** | Build service management page | Service calendar with create/edit QR code display for check-in (full screen projection mode) Live attendance counter during service Attendance history table with export |
| **F9.2** | Build attendance check-in interfaces | QR code scanner (web camera) for self check-in Usher manual check-in: convert search \+ one-tap check Bulk check-in for fellowships/classes Mobile: QR scan \+ manual search check-in |
| **F9.3** | Build class management pages | Class list with enrollment counts and completion rates Class detail: session schedule, enrolled converts, attendance tracker Enroll convert in class (from convert profile or class page) Class progress visualization (sessions attended vs total) |
| **F9.4** | Build fellowship management pages | Fellowship list with map view (location pins) Fellowship detail: members, attendance, meeting schedule Member assignment tool with AI recommendation badge Fellowship analytics: attendance trends, growth chart |
| **F9.5** | Build milestone tracking UI | Milestone checklist in convert profile (visual progress bar) Milestone achievement modal with celebration animation Milestone overview dashboard (congregation-wide progress) Milestone verification workflow (leader approval) |
| **F9.6** | Build spiritual journey timeline | Visual timeline showing all milestones, classes, fellowships, attendance AI-generated narrative summary card Export spiritual journey report as PDF Share journey with convert (WhatsApp/Email) |

# **PHASE 4: ADVANCED FEATURES**

**Weeks 19-24 | Sprints 10-12**

Voice AI, analytics dashboards, gamification, and advanced AI capabilities.

## **Sprint 10: Voice AI System (Weeks 19-20)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B10.1** | Set up Asterisk PBX server | Install and configure Asterisk with SIP trunking Africa's Talking SIP integration for Nigerian numbers Call routing dialplan configuration Call recording and storage (S3/R2) |
| **B10.2** | Integrate Deepgram speech-to-text | Real-time streaming STT via WebSocket Nigerian English language model configuration Utterance detection with endpointing Transcript storage linked to interactions table |
| **B10.3** | Set up Chatterbox TTS with Nigerian accent | Self-hosted Chatterbox TTS Docker container Voice cloning with Nigerian accent reference audio SSML support for natural speech patterns Audio caching for common phrases |
| **B10.4** | Build Voice AI conversation engine | GPT-4o integration for real-time conversation brain Context injection: convert profile, history, playbook script Conversation state machine (greeting \> purpose \> dialogue \> closing) Real-time sentiment detection during calls Auto-escalation trigger when distress detected |
| **B10.5** | Build call scheduling and management | call\_schedules table (convert\_id, scheduled\_at, purpose, script\_id) Automated call initiation via BullMQ scheduler Call outcome logging (answered, voicemail, no answer, busy) Retry logic: try 3 times over 48 hours Call analytics API (duration, outcomes, sentiment) |
| **B10.6** | Build Voice AI API endpoints | POST /voice/schedule-call (manual or from sequence) POST /voice/initiate-call (immediate call) GET /voice/calls (list with status, duration, transcript link) GET /voice/calls/:id/transcript (full transcript with timestamps) POST /voice/calls/:id/feedback (quality rating) |

| FRONTEND TASKS (3 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F10.1** | Build call scheduling interface | Schedule call form: convert, date/time, purpose, script selection Calendar view of scheduled calls Batch call scheduling for filtered convert groups Call queue management dashboard |
| **F10.2** | Build call monitoring dashboard | Active calls list with live status indicators Call transcript viewer with timestamps and sentiment highlights Call outcome summary cards Audio playback for recorded calls |
| **F10.3** | Build Voice AI configuration page (Admin) | Voice profile settings (accent, speed, tone) Script template management for AI calls Conversation guardrails configuration Call scheduling rules (quiet hours, max attempts) |

## **Sprint 11: Analytics & Gamification (Weeks 21-22)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B11.1** | Build analytics aggregation engine | Materialized views for retention funnel data Source effectiveness aggregation (converts, retention by source) Worker performance metrics computation Communication channel analytics (volume, delivery, response rates) Scheduled aggregation jobs (daily \+ on-demand refresh) |
| **B11.2** | Build analytics API endpoints | GET /analytics/overview (executive summary KPIs) GET /analytics/retention-funnel (stage progression data) GET /analytics/sources (source effectiveness ranking) GET /analytics/workers (worker performance metrics) GET /analytics/communication (channel metrics) GET /analytics/churn (churn prediction aggregate data) All endpoints support date range and comparison periods |
| **B11.3** | Build AI weekly briefing generator | GPT-4o generates executive summary from week's metrics Highlights: top wins, areas of concern, recommendations Automated email delivery to pastors/leaders every Monday Configurable briefing recipients and depth |
| **B11.4** | Build gamification engine | points table (user\_id, action, points, earned\_at) badges table (name, criteria, icon, rarity) user\_badges table (user\_id, badge\_id, awarded\_at) leaderboards view (department, zone, church-wide) streaks table (user\_id, type, current\_count, best\_count, last\_activity) |
| **B11.5** | Implement gamification point rules | Welcome Call: 10 pts, Follow-Up Visit: 25 pts, Stage Progress: 50 pts Class Enrollment: 30 pts, Health Recovery (40-\>60+): 75 pts Perfect Week (all tasks done): 100 pts, Mentor Champion: 200 pts Point multipliers for streaks (1.5x after 7 days, 2x after 30 days) Anti-gaming checks (max points per day, action cooldowns) |
| **B11.6** | Build gamification API endpoints | GET /gamification/points (my points \+ history) GET /gamification/leaderboard (department/zone/church scope) GET /gamification/badges (available \+ earned) GET /gamification/streaks (active streaks) POST /gamification/claim-badge (if criteria met) |

| FRONTEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F11.1** | Build retention funnel dashboard | Interactive funnel visualization (8 stages with counts \+ %) Click-through to convert list filtered by stage Stage transition heatmap (where converts move between stages) Time-in-stage analysis chart |
| **F11.2** | Build source effectiveness dashboard | Source ranking table with converts, retention rate, cost columns Source performance trend lines over time ROI comparison chart across sources Source-to-stage progression breakdown |
| **F11.3** | Build worker performance dashboard | Worker ranking table: task completion, response time, converts assigned, health improvements Individual worker profile page with detailed metrics Workload distribution visualization Performance trend charts (30/60/90 day) |
| **F11.4** | Build communication analytics dashboard | Volume chart by channel (SMS, WhatsApp, Email, Voice) Delivery and response rate gauges Best performing message templates table Channel comparison radar chart |
| **F11.5** | Build gamification UI components | Points balance display in sidebar/header Achievement popup notifications (badge earned, streak milestone) Leaderboard page with department/zone/church tabs Badge collection page with earned/locked states Streak counter display with daily progress |
| **F11.6** | Build data export and reporting | Export button on all dashboard pages (CSV, PDF) Custom report builder: select metrics, date range, group by Scheduled report delivery (weekly/monthly email) Print-optimized report layouts |

## **Sprint 12: Advanced AI Capabilities (Weeks 23-24)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B12.1** | Build personality profiling model | K-means clustering on interaction and behavioral data 4 personality clusters: Relational, Analytical, Action-Oriented, Reflective Communication style preferences per cluster personality\_type field auto-populated in converts table Quarterly retraining with new data |
| **B12.2** | Build smart worker matching engine | Cosine similarity on convert \+ worker embedding vectors Match factors: location, personality compatibility, age, language, availability Output: ranked worker recommendations with match scores POST /ai/match-worker/:convertId endpoint |
| **B12.3** | Build anomaly detection system | Isolation forest model for unusual behavior changes Detect: sudden attendance drop, communication silence, negative sentiment spike Early warning flags before health score actually drops Anomaly alerts integrated into alert system |
| **B12.4** | Build AI chatbot backend | GPT-4o with RAG (pgvector similarity search on church data) Intent detection: data query, task action, guidance request, system config Tool calling: query database, create task, log interaction, generate report Conversation history management per user session POST /ai/chatbot/message endpoint |
| **B12.5** | Build AI worker coaching system | Performance analysis pipeline per worker Strength/weakness identification from task outcomes and metrics Personalized coaching tip generation via GPT-4o Burnout detection (activity pattern analysis) GET /ai/coaching/:workerId endpoint |
| **B12.6** | Build AI-powered content generation | Message draft generation with convert context (name, history, personality) Prayer point generation based on interaction history and milestones Playbook conversation script generation Celebration message generation for milestones POST /ai/generate endpoint with type parameter |

| FRONTEND TASKS (5 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F12.1** | Build AI chatbot interface (Dashboard) | Floating chat widget (bottom-right corner) Chat interface: message input, message bubbles, typing indicator Quick action suggestions (clickable chips) Inline data visualization when chatbot returns charts/tables Conversation history sidebar |
| **F12.2** | Build AI chatbot (Mobile) | Chat screen in mobile app bottom tab Voice input for hands-free operation Quick action cards from AI suggestions Deep links from chatbot responses to app screens |
| **F12.3** | Build worker coaching dashboard | Personal coaching insights card on worker home Strength/growth area visualization AI-suggested improvement actions Burnout risk indicator with recommendations |
| **F12.4** | Build smart matching UI | AI recommendation badge on assignment dropdowns Match score display with factor breakdown tooltip Accept/override AI recommendation with feedback Matching effectiveness tracking over time |
| **F12.5** | Build AI content generation panel | Generate message button in compose interface AI draft preview with edit capability Tone/style adjustment controls Prayer point generator in convert profile Script generator in playbook editor |

# **PHASE 5: POLISH, SCALE & LAUNCH**

**Weeks 25-28 | Sprints 13-14**

Performance optimization, security hardening, onboarding wizard, billing, and production launch.

## **Sprint 13: Performance, Security & Testing (Weeks 25-26)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B13.1** | Performance optimization | Database query optimization (EXPLAIN ANALYZE on slow queries) Add database indexes for common query patterns Implement Redis caching for frequently accessed data Connection pooling tuning (PgBouncer settings) API response compression (gzip/brotli) |
| **B13.2** | Load testing and scaling | k6/Artillery load test scripts for all critical endpoints Target: 100 concurrent users/tenant, \<200ms p95 response Auto-scaling configuration (CPU/memory triggers) Database read replica setup for analytics queries CDN configuration for static assets (Cloudflare) |
| **B13.3** | Security audit and hardening | OWASP ZAP automated security scan Dependency vulnerability scan (Snyk/npm audit) SQL injection testing on all endpoints XSS prevention validation CORS configuration review |
| **B13.4** | GDPR/NDPR compliance implementation | Data export endpoint (all convert data as JSON/CSV) Right-to-deletion endpoint with cascading soft delete Consent management: record and track data processing consent Data retention policies with automated cleanup jobs Privacy policy and terms of service API |
| **B13.5** | Backup and disaster recovery | Automated daily PostgreSQL backups to S3 Point-in-time recovery testing Cross-region backup replication Disaster recovery runbook documentation Backup restoration drill (monthly scheduled) |
| **B13.6** | Comprehensive API testing | Unit tests: 80%+ coverage with Jest Integration tests: all 320+ endpoints with Supertest E2E test scenarios for critical workflows AI model tests: churn F1 \>0.75, sentiment accuracy \>85% Generate API documentation (Swagger/OpenAPI) |

| FRONTEND TASKS (4 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F13.1** | Frontend performance optimization | Bundle size analysis and code splitting optimization Image optimization (next/image, WebP, lazy loading) React component memoization audit Lighthouse score target: \>90 performance Virtual scrolling for large convert lists |
| **F13.2** | Frontend testing | Unit tests for critical components (Jest \+ React Testing Library) E2E tests for user journeys (Playwright) Mobile E2E tests (Detox) Cross-browser testing (Chrome, Firefox, Safari, Edge) Accessibility audit (WCAG 2.1 AA compliance) |
| **F13.3** | Error handling and monitoring | Global error boundary with friendly error pages Sentry integration for error tracking (web \+ mobile) User feedback widget for bug reporting Performance monitoring dashboard (web vitals) |
| **F13.4** | UI/UX polish pass | Loading state audit (all pages have skeleton loaders) Empty state designs for all list pages Micro-interactions and transitions (Framer Motion) Responsive design audit (mobile, tablet, desktop) Dark mode support (optional) |

## **Sprint 14: Onboarding, Billing & Launch (Weeks 27-28)**

| BACKEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **B14.1** | Build self-service onboarding wizard API | Multi-step church setup: profile \> config \> import \> training Church profile creation (name, denomination, size, location, timezone) Default configuration templates by church size (small/medium/large) Data import pipeline with progress tracking Onboarding completion tracking and checklist |
| **B14.2** | Build billing and subscription system | Paystack integration for Nigerian payments Stripe integration for international payments Subscription plans table (Free, Starter, Growth, Enterprise) Usage metering (converts, messages, AI calls per month) Invoice generation and payment webhook handlers |
| **B14.3** | Build tenant management APIs (Super Admin) | Church CRUD for Dependify admin panel Usage dashboard per tenant Tenant feature flags (enable/disable modules) Tenant-level configuration overrides Impersonation endpoint for support |
| **B14.4** | Build API documentation and developer portal | Auto-generated Swagger/OpenAPI documentation API key management for external integrations Webhook configuration (events, URL, secret) Rate limit documentation per plan tier |
| **B14.5** | Production deployment setup | Production environment provisioning (AWS/Hetzner) SSL certificate setup and auto-renewal Domain and DNS configuration Monitoring setup: Datadog/Grafana \+ PagerDuty alerts Log aggregation: CloudWatch/Loki Database migration script for production rollout |
| **B14.6** | Build system health monitoring | Uptime monitoring for all services Database performance metrics dashboard Queue depth and processing time monitors AI service latency and accuracy monitors Automated alerting for degraded performance |

| FRONTEND TASKS (6 tasks) |  |  |
| :---- | :---- | :---- |
| **ID** | **Task** | **Details / Acceptance Criteria** |
| **F14.1** | Build self-service onboarding wizard (Web) | Step 1: Church profile setup (name, logo, contact, denomination) Step 2: Configuration (health weights, alert rules, preferred channels) Step 3: Data import (CSV upload with mapping, duplicate review) Step 4: Team setup (invite workers, assign roles) Step 5: Quick training (interactive walkthrough of key features) Progress bar and skip/come-back-later support |
| **F14.2** | Build billing and subscription pages | Pricing page with plan comparison table Subscription management (upgrade, downgrade, cancel) Payment method management (Paystack card on file) Invoice history with download Usage meter dashboard (converts, messages, AI calls vs limits) |
| **F14.3** | Build in-app help and onboarding tooltips | Interactive product tour (first-time user guide) Contextual help tooltips on complex features Knowledge base / FAQ page Help chat widget (link to support) Video tutorial embeds for key workflows |
| **F14.4** | Build Dependify super-admin panel | Tenant list with status, plan, usage metrics Tenant detail: config, users, usage charts System health overview dashboard Feature flag management UI Support impersonation launcher |
| **F14.5** | Mobile app store preparation | App icon and splash screen design Screenshot captures for App Store and Play Store App Store description and metadata TestFlight / Internal Testing track setup OTA update configuration (Expo Updates) |
| **F14.6** | Final QA and launch checklist | Full regression testing of all features Cross-device testing (iOS, Android, Web browsers) Data migration dry-run with real church data Launch day monitoring plan Rollback procedures documented and tested |

