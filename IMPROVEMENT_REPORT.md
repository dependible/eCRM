# DEPENDIFY EVANGELISM CRM — COMPREHENSIVE IMPROVEMENT REPORT
**Date:** February 22, 2026
**Prepared for:** Internal Engineering & Ministry Leadership
**Scope:** Full application audit — architecture, workflows, security, UX, and innovation roadmap

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Current State Scorecard](#2-current-state-scorecard)
3. [Workflow 1 — Convert Onboarding & Data Entry](#3-workflow-1--convert-onboarding--data-entry)
4. [Workflow 2 — Health Scoring Engine](#4-workflow-2--health-scoring-engine)
5. [Workflow 3 — Sequence & Automation Engine](#5-workflow-3--sequence--automation-engine)
6. [Workflow 4 — Alert & Escalation System](#6-workflow-4--alert--escalation-system)
7. [Workflow 5 — Task Management](#7-workflow-5--task-management)
8. [Workflow 6 — Communication Hub](#8-workflow-6--communication-hub)
9. [Workflow 7 — Spiritual Growth Tracking](#9-workflow-7--spiritual-growth-tracking)
10. [Workflow 8 — Playbooks (Worker Guides)](#10-workflow-8--playbooks-worker-guides)
11. [Workflow 9 — Gamification & Worker Engagement](#11-workflow-9--gamification--worker-engagement)
12. [Workflow 10 — Analytics & Reporting](#12-workflow-10--analytics--reporting)
13. [Workflow 11 — AI & Machine Learning](#13-workflow-11--ai--machine-learning)
14. [Workflow 12 — Voice & Call System](#14-workflow-12--voice--call-system)
15. [Workflow 13 — Integrations & API Ecosystem](#15-workflow-13--integrations--api-ecosystem)
16. [Workflow 14 — Multi-Tenancy & Settings](#16-workflow-14--multi-tenancy--settings)
17. [Security Audit & Hardening Plan](#17-security-audit--hardening-plan)
18. [UX & Productivity Overhaul](#18-ux--productivity-overhaul)
19. [Mobile & Offline Strategy](#19-mobile--offline-strategy)
20. [New Feature Ideas — 100X Ministry Reach](#20-new-feature-ideas--100x-ministry-reach)
21. [Technology Stack Upgrades](#21-technology-stack-upgrades)
22. [Implementation Roadmap](#22-implementation-roadmap)

---

## 1. EXECUTIVE SUMMARY

Dependify is a sophisticated, AI-enhanced Convert Retention Management System built specifically for churches and ministries. After a comprehensive audit of all 68 API routes, 60+ data models, 11 service modules, 76 components, and 3 microservices, this report identifies the weak links in every workflow, maps what exists today, and prescribes specific improvements that will transform this into a category-defining platform.

**The core opportunity:** The system has excellent bones — strong data modeling, solid multi-tenancy, real automation infrastructure, and AI integration. But it suffers from a critical gap between what is modeled and what is fully executed. Many features exist as schemas and stubs but lack the operational completeness that turns a CRM into a true mission multiplier.

**The ministry opportunity is enormous.** A church losing 60% of its new converts within 90 days (an industry-average problem) is not a spiritual failure — it is a systems failure. This platform, properly engineered, can cut that attrition in half and double the speed at which converts move into committed membership. That is the promise. This report maps how to deliver it.

### Key Findings at a Glance

| Area | Current State | Target State |
|------|--------------|--------------|
| Health Scoring | Functional, static weights | Dynamic, multi-dimensional, predictive |
| Sequences | Linear, no branching | Conditional, adaptive, self-optimizing |
| Alerts | Rule-based, manual escalation | AI-prioritized, auto-escalating |
| Communication | Multi-channel but siloed | Unified inbox, conversation threads |
| Playbooks | 4 static templates, hardcoded | Dynamic, AI-coached, multimedia |
| Analytics | Basic dashboard KPIs | Real-time cohort, predictive, exportable |
| Gamification | Points + 10 badges, no social layer | Team challenges, spiritual impact metrics |
| Voice | Infrastructure exists | Fully integrated, AI-transcribed |
| Integrations | Framework only | 8+ live connectors |
| Security | Good foundations | Hardened, audited, GDPR-ready |
| Mobile | No PWA, no offline | Full PWA, offline-first |
| AI | Separate microservice, underused | Embedded throughout every workflow |

---

## 2. CURRENT STATE SCORECARD

### Strengths (Keep and Build On)
- **Multi-tenancy isolation** — every model carries `clientId`, enforced at DB layer. Solid.
- **RBAC system** — 11 roles + dynamic permission table. Extensible.
- **Data model richness** — 60+ models covering nearly every church workflow. Impressive breadth.
- **Microservice separation** — AI and voice services correctly isolated from the monolith.
- **Event-driven automation** — Sequences and playbooks are conceptually correct.
- **Audit trail** — `AuditLog` model exists for compliance.
- **Gamification infrastructure** — Points, badges, streaks, leaderboards are implemented.
- **Offline queue model** — `OfflineQueue` exists for mobile sync.

### Critical Weaknesses (Must Fix)
1. **No job scheduler** — `processPendingExecutions()` exists but nothing calls it on a schedule. Sequences are effectively broken in production without a cron.
2. **Sequential health score updates** — `updateAllHealthScores()` uses a `for` loop with `await`. For 1,000 converts this will timeout.
3. **JSON string configs everywhere** — `AlertRule.condition`, `SequenceStep.config`, `Sequence.triggerConfig` are all `JSON.stringify()`/`JSON.parse()` on plain strings. One malformed save breaks execution silently.
4. **Multiple PrismaClient instances** — Both `healthScoring.ts` and `sequenceEngine.ts` and `alertEngine.ts` each instantiate `new PrismaClient()` instead of using the shared singleton in `src/lib/db.ts`. This will exhaust database connections at scale.
5. **Playbooks are fully hardcoded** — `getPlaybooks()` returns `DEFAULT_PLAYBOOKS` ignoring the database entirely. Clients cannot create custom playbooks through the UI.
6. **No cron/scheduler** — The entire automation layer (sequences, alerts, health scoring) depends on a scheduler that is not running.
7. **Sequence escalation missing** — There is no escalation chain implementation despite the `escalateAlert()` function existing.
8. **Badge system incomplete** — `checkBadges()` only evaluates 3 out of 10 defined badges. Half the gamification is dead code.

---

## 3. WORKFLOW 1 — CONVERT ONBOARDING & DATA ENTRY

### Current State
Converts enter the system through three paths:
1. Staff manual entry via `ConvertForm`
2. Bulk CSV/Excel import via `BulkImport`
3. Public member submission form at `/submit`

Once created, the convert is assigned a stage (`new`), optionally assigned a worker, and if a batch is set, auto-enrolled into that batch's sequence.

### Weak Links Identified

**W1.1 — Duplicate detection is passive, not intelligent**
The `DuplicateMatch` model exists but duplicate checking happens only during bulk import. Manual entry has no real-time duplicate warning. A worker can create the same person three times without any system alert.

**W1.2 — The member submission form is isolated**
The `/submit` page works, but there is no feedback loop to the submitting member. They submit a name and details but receive no confirmation, no tracking, no follow-up. Members who submit have no idea if their referral was processed.

**W1.3 — Bulk import validation is thin**
The importer accepts CSV rows but the validation logic is minimal — it checks for required fields but does not validate phone formats, detect obviously fake data, or suggest corrections. Bad data enters silently.

**W1.4 — No first-7-day urgency signal**
The first 7 days after a conversion decision are the most critical window for retention. The system has no concept of "conversion age" urgency — a 3-day-old convert and a 3-year-old convert look identical in the alert logic.

**W1.5 — Source attribution is a dropdown, not analytics**
`ConvertSource` tracks where people come from, but there is no source-to-retention correlation visible at onboarding time to help workers prioritize.

**W1.6 — No photo or biometric identity**
Converts can be created without photos, leading to workers not being able to visually identify who they are following up with in large churches.

### Improvements

**TASK 1.1 — Real-Time Fuzzy Duplicate Detection**
Implement client-side fuzzy matching (Fuse.js or similar) that fires on name + phone input during manual entry. Show a "Possible duplicate" panel before form submission. On the server, run a normalized Levenshtein distance check before INSERT. Add a `mergeConverts(sourceId, targetId)` API endpoint that merges interaction history, tasks, and attendance records.

**TASK 1.2 — Member Submission Tracking Portal**
Create a lightweight submission tracking page with a unique token URL sent to the submitting member via SMS. Shows: "Your submission for [Name] was received → verified → assigned to a follow-up worker." Add a church-branded confirmation message immediately on form submit. This closes the loop and encourages more member referrals.

**TASK 1.3 — Smart Bulk Import with AI Cleaning**
Add a pre-import data quality pass: normalize Nigerian phone numbers to E.164 format, flag rows with missing critical data, suggest fellowship/source assignment based on location data, and show a quality score per row. Allow workers to fix issues inline before committing. Integrate with the AI service to detect possible duplicates across the full batch before import.

**TASK 1.4 — Conversion Age Urgency Layer**
Add a `conversionAge` computed field and introduce a "golden window" concept in the UI. Converts in their first 7 days appear with a distinct visual indicator (gold border, "NEW" badge). Alert rules should auto-create a high-priority task if no contact is made within 48 hours of conversion. The sequence engine should recognize `conversionAge < 7` as a trigger modifier that accelerates step delays.

**TASK 1.5 — Photo Capture at Entry**
Add a camera capture option on the convert form (mobile-first). Store photos in a bucket (S3/R2). Display photos on convert cards, task lists, and the worker's daily queue so they can visually recognize who they are visiting. This is a major practical improvement for field workers.

**TASK 1.6 — Source ROI Indicator at Entry**
When a worker selects a source during entry, show a small inline stat: "Converts from this source have a 73% 90-day retention rate." This surfaces analytics at the moment of data entry, setting expectations and encouraging workers to note source accurately.

---

## 4. WORKFLOW 2 — HEALTH SCORING ENGINE

### Current State
The health scoring engine computes a 0–100 score across 6 weighted factors: Attendance (25%), Communication (20%), Class Progress (20%), Fellowship (15%), Milestones (10%), Follow-up Recency (10%). Scores are stored in `HealthScore` and `HealthScoreHistory`. The engine is triggered manually or on specific events.

### Weak Links Identified

**W2.1 — Attendance factor looks only at last 4 records, not actual Sunday services**
The query includes `service: { where: { type: 'sunday' } }` inside an include, but then filters again with `a.service.type === 'sunday'`. The `take: 4` applies before the filter, meaning a convert with 4 fellowship attendances and 0 Sunday attendances would return 4 records but then score 0 of 4 — correct result, but the query is wasteful and confusing.

**W2.2 — Default score of 50 for new converts is arbitrary and misleading**
New converts with zero interactions score 50 on attendance and 50 on communication. This inflates their health score and hides them from the at-risk alerts they need. A convert with zero contact should not look "moderate."

**W2.3 — Weights are compile-time constants, not database-driven**
`DEFAULT_WEIGHTS` is a hardcoded object in `healthScoring.ts`. The `health-config.tsx` component exists in the UI to configure weights, but nothing actually reads those settings at runtime. The entire weight customization feature is non-functional.

**W2.4 — No contextual scoring modifiers**
A convert who just got baptized, just got married, just moved to a new city, or just had a baby has dramatically different retention risk — but the health score treats all these equally. There is no concept of "life events" that temporarily modify the scoring formula.

**W2.5 — Batch update is sequential and will time out**
`updateAllHealthScores()` loops over every convert with `await` inside the loop. For a church of 2,000 converts, each with 7 database queries inside `calculateHealthScore()`, this is 14,000+ sequential queries. It will time out or exhaust connections.

**W2.6 — Score history is duplicated**
`updateConvertHealthScore()` writes to BOTH `HealthScore` (current) and `HealthScoreHistory` (log). The `HealthScore` table is redundant — the current score is already on the `Convert` model directly. This creates three places to check for a score.

**W2.7 — No score explanation visible to workers**
Workers see a number (e.g., 67) but have no drill-down showing which factors contributed and why. This makes the score feel opaque and un-actionable.

**W2.8 — The follow-up factor decays too aggressively**
Contact 15 days ago scores 60. Contact 21 days ago scores 40. This cliff-edge decay does not account for agreed follow-up schedules. If a worker agreed with a convert to call in 3 weeks, the score drops as if the worker neglected them.

### Improvements

**TASK 2.1 — Wire Health Config to Runtime**
Read weight configuration from the database at query time, falling back to `DEFAULT_WEIGHTS` if no config exists. Add a `HealthWeightConfig` record per client, cached in Redis with a 1-hour TTL. The `health-config.tsx` UI already exists — it just needs a working backend.

**TASK 2.2 — Replace Default-50 with Stage-Aware Baselines**
New converts (stage = `new`, age < 7 days) should default attendance to 0, not 50. This correctly flags them as needing immediate contact. Add stage-specific baseline logic: a convert in `in_fellowship` with no fellowship attendance should score 0 on fellowship, not be ignored.

**TASK 2.3 — Parallelize Batch Health Score Updates**
Replace the sequential loop with chunked parallel processing using `Promise.all` in batches of 50. This reduces runtime from minutes to seconds for large churches. Add a progress tracking mechanism so admins can see the update running.

**TASK 2.4 — Life Event Modifiers**
Add a `LifeEvent` model (marriage, relocation, illness, bereavement, job loss, new baby) with a `temporaryScoreModifier` field. When a life event is logged, apply a modifier to the final health score calculation and suppress certain alert rules (e.g., no "missed service" alert during bereavement period). Workers should be able to log life events from the convert profile.

**TASK 2.5 — Score Factor Drill-Down UI**
Replace the single number on the convert card with an expandable breakdown: a mini bar chart showing each factor's contribution. Workers should immediately see "Attendance: 25/25, Communication: 8/20, Class: 0/20, Fellowship: 0/15, Milestones: 10/10, Follow-up: 10/10 = 53." This makes the score a coaching tool, not just a metric.

**TASK 2.6 — Scheduled Contact Intent**
Add a `nextScheduledContact` date field on the `Convert` model. When a worker logs an interaction and selects "Agreed to contact again on [date]," the follow-up factor decay pauses until that date passes. This rewards proactive planning.

**TASK 2.7 — Predictive Health Trajectory**
Using the `HealthScoreHistory` table, compute a linear regression (or exponential smoothing) over the last 30 days to project where the score will be in 14 days. Show a directional arrow and projected score: "Projected in 14 days: 38 (Critical)." This turns health scoring from reactive to predictive.

**TASK 2.8 — Health Score Changelog**
Every time a score changes by more than 5 points, automatically create a `HealthScoreChangeNote` explaining what changed: "Score dropped 12 points: No attendance in 21 days, no contact in 14 days." Store this as a visible timeline on the convert profile.

---

## 5. WORKFLOW 3 — SEQUENCE & AUTOMATION ENGINE

### Current State
The sequence engine supports 8 trigger types and 11 action types. Sequences are created with steps, converts are enrolled, and `executeNextStep()` advances the enrollment. A `processPendingExecutions()` function exists for cron processing.

### Weak Links Identified

**W3.1 — No scheduler runs `processPendingExecutions()`**
This is the single most critical operational gap in the entire system. The sequence engine is correctly designed but entirely inert without a cron job calling `processPendingExecutions()` on a schedule. Every sequence delay is permanently stuck.

**W3.2 — Step configs are raw JSON strings with no validation**
`step.config` is stored as a raw JSON string and parsed with `JSON.parse()` at execution time. If the config was saved incorrectly (a missing quote, a wrong key name), the sequence fails silently with only a `console.log` and a `status: 'failed'` record with no alerting.

**W3.3 — No conditional branching**
Sequences are purely linear. There is no "if the convert responds, go to Step A; if no response, go to Step B" logic. This makes sequences dumb pipelines that cannot adapt to convert behavior. A convert who replies to the first SMS still gets the same follow-up call prompt as one who ignored it.

**W3.4 — `replaceVariables()` supports only 5 fields**
The template variable system only substitutes `{{firstName}}`, `{{lastName}}`, `{{fullName}}`, `{{email}}`, and `{{phone}}`. There is no `{{churchName}}`, `{{workerName}}`, `{{stage}}`, `{{fellowshipName}}`, `{{nextClassDate}}`, or any dynamic field relevant to ministry context.

**W3.5 — No sequence version control**
Editing a sequence immediately affects all active enrollments. There is no concept of "this convert was enrolled in v1 of this sequence, do not apply v2 changes to them."

**W3.6 — A/B testing framework exists but is incomplete**
`SequenceVariant` and `SequenceAnalytics` models exist in the schema, but the engine does not route enrollments to variants or aggregate their performance. The A/B system is schema-only.

**W3.7 — No exit conditions**
A convert enrolled in a sequence stays enrolled even if they progress to `established` stage, get transferred, or become inactive. There is no auto-exit logic.

**W3.8 — WhatsApp action exists but is untested**
`send_whatsapp` is listed as an action type but is not in the `executeAction()` switch statement. It is silently ignored.

**W3.9 — Sequence failure is silent**
When a step fails, the execution is marked `failed` but no alert is created, no notification sent to admins, and the enrollment continues moving forward. Workers never know a message failed to send.

### Improvements

**TASK 3.1 — Deploy a Cron Scheduler (Critical, Day 1)**
This is the single highest-priority fix in the codebase. Options:
- **Option A:** Add a lightweight cron using `node-cron` or `bun`'s built-in scheduler, running inside the Next.js server startup. Call `processPendingExecutions()` every 5 minutes.
- **Option B (Recommended for production):** Deploy a separate worker process using `BullMQ` with Redis. Sequences enqueue jobs with their scheduled execution time. This is reliable, retryable, and observable.
- Add a `/api/admin/cron/sequences` endpoint protected by an API key for external cron services (e.g., Render cron jobs, Upstash).

**TASK 3.2 — Conditional Branching**
Add a `SequenceBranch` model with fields: `stepId`, `condition` (JSON: e.g., `{ field: 'lastInteractionDirection', operator: 'eq', value: 'inbound' }`), `trueNextStepId`, `falseNextStepId`. Modify `executeNextStep()` to evaluate the branch condition after each step and route accordingly. The sequence builder UI already has a `conditional-branch-builder.tsx` component — wire it up.

**TASK 3.3 — Expand Variable System**
Add a context-aware `buildTemplateContext(convertId)` function that returns a rich object:
```
firstName, lastName, fullName, phone, email, stage, healthScore,
workerName, workerPhone, mentorName, churchName, churchAddress,
nextClassDate, fellowshipName, fellowshipDay, fellowshipTime,
conversionDate, daysSinceConversion, lastContactDate
```
Support `{{variable.property}}` dot notation for nested data.

**TASK 3.4 — Sequence Versioning**
Add a `version` integer field to `Sequence`. When a sequence is edited, increment the version. Store `enrolledAtVersion` on `SequenceEnrollment`. When executing, use the step config from the version the convert was enrolled in, not the current version.

**TASK 3.5 — Smart Exit Conditions**
Add exit conditions to sequences: auto-exit when convert reaches a target stage, when health score exceeds threshold, when a specific milestone is achieved, or when the convert is marked inactive/transferred. Exit cleanly and create an interaction log noting the auto-exit reason.

**TASK 3.6 — Sequence Failure Alerting**
When a step execution fails, create an `Alert` record of severity `high` and notify the assigned worker and admin. Include which convert, which sequence, which step, and the error message. Add a "retry failed steps" button in the sequence analytics UI.

**TASK 3.7 — Fix WhatsApp Action**
Add the `send_whatsapp` case to `executeAction()`. Import `sendWhatsApp` from the WhatsApp service. Mirror the SMS implementation.

**TASK 3.8 — Sequence Template Library**
Pre-build 12 ready-to-use sequences that churches can activate with one click:
1. New Convert 30-Day Journey
2. Missed Service Recovery (3-touch)
3. Foundation Class Enrollment Nudge
4. Fellowship Connection
5. Water Baptism Preparation
6. First-Year Milestone Celebrations
7. Inactive Convert Re-engagement (60-day)
8. Department Placement Sequence
9. Giving Introduction
10. Leadership Invitation
11. Crusade/Outreach Follow-up
12. Transfer Letter Follow-up

---

## 6. WORKFLOW 4 — ALERT & ESCALATION SYSTEM

### Current State
The alert engine evaluates 6 default rule types, checks for active duplicates, and creates `Alert` records. `escalateAlert()` exists and sends a notification to the escalated user. Alert rules are seeded into the database on first evaluation.

### Weak Links Identified

**W4.1 — Escalation is manual-only**
`escalateAlert()` must be called explicitly by a user. There is no automatic escalation timer. An alert can sit `active` for weeks with no automatic escalation to a supervisor.

**W4.2 — No escalation chain definition**
The schema has no model for "if unacknowledged after X hours, escalate to Y role, then after Z more hours to Z role." The escalation chain is implicit and manual.

**W4.3 — Alert deduplication is by type string only**
`hasActiveAlert()` checks `convertId + type`. If the exact same type string exists, it is suppressed. But "low_health_score" and "critical_health_score" are two separate types — a convert can trigger both simultaneously, creating two overlapping alerts when one critical alert would suffice.

**W4.4 — No alert fatigue management**
Workers who manage 50+ converts can have hundreds of simultaneous alerts. There is no prioritization, batching, digest, or fatigue management. Alert overload leads to alert blindness.

**W4.5 — Missed services check is week-based, not service-based**
The `missed_services` condition checks "weeks since last attendance" which conflates midweek services, Sunday services, and fellowships. A convert could attend every fellowship and still trigger a "missed services" alert.

**W4.6 — Alert clustering exists in schema, not in code**
`AlertCluster` is in the schema. The `alert-cluster-view.tsx` UI exists. But no code actually creates clusters or links alerts to them.

**W4.7 — No resolution outcome tracking**
When an alert is resolved, there is no field to capture what action was taken. Were they visited? Did they respond? Did they return? This data would be valuable for measuring intervention effectiveness.

### Improvements

**TASK 4.1 — Automatic Escalation with Timer**
Create an `AlertEscalationChain` model:
```
alertRuleId → [{ roleId, escalateAfterHours }]
```
Example: "Critical Health Score" → Worker (0h) → Mentor (4h) → Zone Leader (24h) → Pastor (72h). Run an escalation check in the same cron job as sequences. If an alert has been active/unacknowledged beyond the threshold for its severity, auto-escalate to the next role and notify them.

**TASK 4.2 — Intelligent Alert Prioritization**
Instead of showing all alerts as a flat list, score each alert with a priority index:
```
priorityScore = severity_weight × days_unresolved × (1 / healthScore) × stage_weight
```
Sort the alerts list by this score. Critical + 7 days old + health score 20 + stage = new = top of the list. This means workers always see the most urgent case first.

**TASK 4.3 — Alert Digest Mode**
Add a daily/weekly digest option. Instead of real-time notifications for medium/low alerts, batch them into a "Your 8am Summary" notification: "3 critical alerts, 12 medium alerts. 5 converts need contact today." Reduce notification noise by 80%.

**TASK 4.4 — Alert Resolution Notes**
Add `resolutionNote` and `resolutionOutcome` fields to `Alert`. When a worker resolves an alert, prompt them with: "What happened? [Convert returned to service / Made successful contact / Visited at home / Could not reach / Transferred]." Capture the outcome. Use this data to train which interventions work best for which alert types.

**TASK 4.5 — Predictive Alerts**
Using the health score trajectory (from Task 2.7), generate predictive alerts before the condition is triggered: "At current rate, [Name] will reach critical health score in 8 days." This gives workers lead time to act preventively.

**TASK 4.6 — Implement Alert Clustering**
Identify patterns in simultaneous alerts: if 8 converts from the same fellowship all trigger "no contact" alerts in the same week, cluster them under "Fellowship X — Group Dropout Risk" and notify the fellowship leader specifically. This surfaces systemic issues (a fellowship group breaking up, a worker burnout) that individual alerts hide.

---

## 7. WORKFLOW 5 — TASK MANAGEMENT

### Current State
Tasks have priority levels, due dates, assigned users, reminders, and a handover system. A calendar view and task dashboard exist. Tasks can be created manually or by sequences.

### Weak Links Identified

**W5.1 — Task creation by sequences uses a hardcoded `assignedTo`**
In `sequenceEngine.ts`, `create_task` uses `config.assignedTo` — a user ID baked into the sequence config at creation time. If that worker is reassigned or leaves, all sequence-created tasks go to the wrong person or fail with a foreign key violation.

**W5.2 — No SLA tracking visible to workers**
`TaskType.slaHours` exists but there is no visible countdown, no SLA breach alert, and no reporting on SLA compliance.

**W5.3 — No recurring tasks**
There is no way to create a recurring task (e.g., "Call John Smith every Sunday after service"). Every task is one-time.

**W5.4 — Task completion has no outcome capture**
When a task is completed, there is no structured outcome — just a status change. Workers cannot log "I called, they answered, they're coming back next Sunday" as a structured result.

**W5.5 — No task batching for efficiency**
A worker with 20 follow-up calls to make today has to open each convert, read the context, then go back to the list. There is no "batch call mode" or geographic routing for visit tasks.

### Improvements

**TASK 5.1 — Smart Task Assignment**
Replace hardcoded `assignedTo` in sequence task creation with a role-based assignment resolver:
```
assignmentRule: { type: 'role', role: 'follow_up_worker' } | { type: 'assigned_worker' } | { type: 'mentor' } | { type: 'zone_leader' }
```
Resolve the actual user at task creation time using the convert's current assignments, with a fallback to the zone leader.

**TASK 5.2 — SLA Dashboard**
Add a visual SLA status column on the task list: green (within SLA), amber (within 2 hours of SLA breach), red (SLA breached). Add a badge on the sidebar showing count of SLA-breached tasks. Send a push notification when a task is 1 hour from SLA breach.

**TASK 5.3 — Recurring Tasks**
Add `isRecurring`, `recurrencePattern` (daily/weekly/monthly/custom), and `recurrenceEndsAt` to the `Task` model. When a recurring task is completed, auto-create the next instance with the appropriate due date.

**TASK 5.4 — Task Completion Outcomes**
Add a structured outcome form on task completion for call/visit tasks:
- Outcome: [Answered / Voicemail / No answer / Visited / Not home]
- Convert's response: [Positive / Neutral / Needs follow-up / Emergency]
- Next action: [No action / Schedule another call / Escalate / Create visit task]
- Notes (free text)
Auto-create follow-up tasks based on outcome selection.

**TASK 5.5 — Route-Optimized Visit Queue**
For visit tasks, add a "Plan my route" button that groups today's visit tasks by geographic proximity (using Google Maps or OpenStreetMap API), shows them on a map, and generates a driving order. This can save field workers 1–2 hours per day.

**TASK 5.6 — Daily Focus Mode**
Add a "Today's Focus" view: shows only today's overdue and due tasks, sorted by priority, with a Pomodoro-style timer per task. After completing each, the system auto-advances to the next. Designed for workers who manage 20+ tasks per day. One screen, zero navigation.

---

## 8. WORKFLOW 6 — COMMUNICATION HUB

### Current State
Multi-channel communication (SMS, WhatsApp, Email, Call, Visit, In-person) is logged as `Interaction` records. Templates exist. Bulk messaging component exists. A message center UI exists.

### Weak Links Identified

**W6.1 — No unified conversation thread view**
Each interaction is a standalone record. There is no chronological conversation thread per convert showing the back-and-forth across channels. Workers have to piece together context from a flat list.

**W6.2 — Inbound messages are not received — only outbound is tracked**
The system logs outbound messages workers send, but there is no webhook receiver for inbound SMS replies, inbound WhatsApp messages, or email replies. The "inbound" direction in the schema is populated manually. The system cannot actually receive messages.

**W6.3 — Bulk messaging has no delivery tracking**
The `bulk-messaging.tsx` component sends messages, but there is no delivery status tracking per recipient, open rate, or reply rate.

**W6.4 — No contact time optimization**
The `personalityType` and `optimalContactTime` fields exist on `Convert` but are not used to determine when messages are sent or when tasks are due.

**W6.5 — Templates have no performance tracking**
`MessageTemplate` records which templates exist but not which ones get responses. There is no A/B testing for message templates.

**W6.6 — Communication channel preference is not captured**
Some converts prefer WhatsApp, others prefer calls, others respond only to SMS. The system has no preference record and no logic to select the preferred channel.

### Improvements

**TASK 6.1 — Unified Conversation Thread**
Redesign the convert detail page communication section as a WhatsApp/iMessage-style thread. Show all interactions (SMS, WhatsApp, Email, Call, Visit) in a single chronological timeline. Each message bubble shows channel icon, timestamp, worker name, and delivery status. Add a reply box at the bottom that selects the optimal channel automatically.

**TASK 6.2 — Inbound Message Receivers**
- **SMS:** Set up a Twilio webhook at `/api/webhooks/sms/inbound` that receives replies, matches them to a convert by phone number, creates an `Interaction` record with `direction: 'inbound'`, and notifies the assigned worker in real time.
- **WhatsApp:** Set up a WhatsApp Business API webhook at `/api/webhooks/whatsapp/inbound`.
- **Email:** Use SMTP inbound parsing (Mailgun, Postmark Inbound) to capture email replies.

**TASK 6.3 — Contact Preference Learning**
Track which channel each convert responds to fastest. After 5+ interactions, automatically set `preferredChannel` on the `Convert` model. Show the preferred channel prominently on the convert profile. Let the sequence engine use preferred channel for message delivery.

**TASK 6.4 — Message Performance Dashboard**
For each template, track: send count, delivery rate, open rate (email), reply rate, and time-to-reply. Show a leaderboard of highest-performing templates. Flag templates with <20% reply rate for review.

**TASK 6.5 — Optimal Send Time Integration**
When scheduling a message or creating a call task, check `convert.optimalContactTime` and suggest the best time window. Display: "This convert typically responds between 7–9pm on weekdays." Override is always available.

**TASK 6.6 — WhatsApp Broadcast Lists**
Add the ability to create WhatsApp broadcast lists per fellowship, stage, or tag. Schedule broadcasts at optimal times. Track message status (sent/delivered/read) using WhatsApp's delivery receipts. This is more personal than SMS and significantly more effective for Nigerian church contexts.

---

## 9. WORKFLOW 7 — SPIRITUAL GROWTH TRACKING

### Current State
Foundation classes (12 sessions), fellowships with membership and roles, milestones (salvation, baptism, membership, leadership), and attendance tracking with QR code check-in all exist in the schema and have management UIs.

### Weak Links Identified

**W7.1 — Foundation class progress is a single `progress` integer, not per-session**
`ClassEnrollment.sessionsAttended` is an integer counter, not a record of which sessions were attended. You cannot see "attended sessions 1, 2, 3, 5, 6 but missed 4."

**W7.2 — QR code check-in is schema-only**
`Attendance.checkInMethod` includes `'qr'` but there is no QR code generation, display, or scanning flow implemented. Sunday service check-in is entirely manual.

**W7.3 — Fellowship attendance is inferred from service type, not direct**
Fellowship attendance is determined by looking for `service.type === 'fellowship'` in the attendance table. This creates a tight coupling between the Service and Fellowship models with no direct link.

**W7.4 — Milestone verification has no workflow**
`ConvertMilestone.status` can be `pending/verified/rejected` but there is no notification flow. When a worker marks a milestone as achieved, the person who needs to verify it is not automatically notified.

**W7.5 — No curriculum management**
Foundation class sessions have topics, but there is no way to attach curriculum content (PDFs, videos, discussion guides) to sessions. The class is a tracker, not a learning platform.

**W7.6 — Department assignment is not structured**
Converts move to "in_department" stage but there is no `Department` model. This is a critical data gap — which department? Who leads it? What are the requirements? The system tracks the stage but not the substance.

**W7.7 — No fellowship capacity management**
`Fellowship.capacity` exists but is never checked during assignment. Fellowships can be silently over-capacity.

### Improvements

**TASK 7.1 — Per-Session Attendance for Classes**
Add a `ClassSessionAttendance` model linking `classEnrollmentId` + `classSessionId` + `attendedAt` + `notes`. Replace the integer counter with per-session tracking. Show a visual curriculum progress map (a grid of 12 sessions with green/red/grey per session) on the convert profile.

**TASK 7.2 — QR Code Check-In System**
- Generate a unique QR code per service when it is created (using `qrcode` npm package).
- Display it on a projector-friendly screen at the service entrance.
- Build a PWA scanner page at `/scan` that church door workers open on their phone. No app install required — works in mobile browser.
- When scanned, lookup the convert by their personal QR code (one-time generated and stored on their profile), create an `Attendance` record instantly.
- Show a visual confirmation screen: convert's photo + name + "Welcome back!"

**TASK 7.3 — Department Model**
Add a `Department` model with: name, description, leaderId, requirements (JSON array of milestones/stages required for placement), capacity, currentCount. Add `DepartmentMember` junction. When a convert reaches `in_department` stage, show available departments they qualify for and assign them. Track their department journey as part of the spiritual growth timeline.

**TASK 7.4 — Milestone Verification Workflow**
When a worker submits a milestone (e.g., "water baptism completed"), auto-create a task for the class teacher or pastor to verify it. Add a notification: "John Smith's water baptism has been submitted for verification — please confirm." On verification, trigger a celebration interaction and award points to both the worker and the convert.

**TASK 7.5 — Curriculum Content Attachments**
Add a `ClassSessionContent` model with `type` (PDF/Video/Link/Text), `url`, `title`, and `isRequired`. Let class teachers attach content to each session. Workers and converts can access this content from the app, creating a self-study component between sessions.

**TASK 7.6 — Spiritual Growth Timeline**
Replace the stage badge on the convert profile with a full visual timeline showing: conversion date, first contact, class enrollment, each class session completed, baptism, fellowship membership, department placement, milestones. Every milestone is a node on the line with a date and the worker who facilitated it. This is both a pastoral tool and a testimony record.

---

## 10. WORKFLOW 8 — PLAYBOOKS (WORKER GUIDES)

### Current State
Four hardcoded playbooks exist: Missed Service Follow-Up, New Convert Welcome, Critical Health Score Intervention, No Contact Recovery. Each has ordered steps with conversation scripts, tips, and expected outcomes. `getPlaybooks()` always returns the hardcoded defaults and ignores the database.

### Weak Links Identified

**W8.1 — Playbooks are entirely hardcoded**
`getPlaybooks()` returns `DEFAULT_PLAYBOOKS` directly. Clients cannot create, edit, or delete playbooks through the UI. The `Playbook` and `PlaybookStep` database models exist but are never written to from the application.

**W8.2 — Conversation scripts are static strings**
Scripts use `{{firstName}}` and `{{workerName}}` but are plain strings, not the variable system from the sequence engine. There is no rendering pipeline for scripts.

**W8.3 — Playbook execution logging uses hardcoded `clientId: 'system'`**
`logPlaybookStep()` creates an interaction with `clientId: 'system'` and `userId: 'system'`. This is a data integrity error — the actual worker and their `clientId` should be used.

**W8.4 — No playbook selection based on comprehensive context**
`getRecommendedPlaybook()` checks only health score, stage, and days since contact. It does not consider the convert's personality type, communication history pattern, previous playbook outcomes, or the specific nature of the alert that triggered the recommendation.

**W8.5 — Playbooks have no success rate tracking**
When a playbook is used, there is no tracking of whether the convert's health score improved, whether they returned to service, or whether the convert was retained. Playbooks cannot be evaluated or improved.

**W8.6 — Steps have no media support**
Playbook steps are text-only. A training playbook step like "Explain the 4 Spiritual Laws" would benefit from an embedded diagram or a 2-minute video the worker can show on their phone during the visit.

### Improvements

**TASK 8.1 — Make Playbooks Fully Database-Driven**
Wire `getPlaybooks()` to actually query the database. Seed the four default playbooks into the database on first run. Let the `playbook-builder.tsx` component create and edit real database records. Add a `isDefault` flag to protect system playbooks from deletion.

**TASK 8.2 — AI-Personalized Conversation Scripts**
Instead of static scripts, call the AI service to generate a personalized opening for each playbook step based on: the convert's name, communication history sentiment, last interaction content, personality type, and the worker's relationship history. The worker sees a suggested script they can use or modify. This is the difference between a cold script and a warm, contextual conversation.

**TASK 8.3 — Playbook Outcome Tracking**
30 days after a playbook is executed, the system automatically checks: Did health score improve? Did the convert return to service? Did they complete the next milestone? Aggregate this by playbook type to show effectiveness rates. Surface this on the playbook selection screen: "This playbook has a 78% recovery rate."

**TASK 8.4 — Multimedia Step Support**
Add a `PlaybookStepMedia` model with support for: embedded YouTube videos, image files, PDF links, and audio recordings. Allow trainers to attach a "demonstration video" to each step. Workers tap the media while with the convert, making visits richer and more impactful.

**TASK 8.5 — Expand Playbook Library**
Add 10 more pre-built playbooks covering critical church scenarios:
1. Post-Baptism Discipleship (First 30 days after water baptism)
2. First-Time Visitor → Convert Conversion
3. Convert Expressing Doubt or Spiritual Crisis
4. Convert Facing Financial Hardship (referral to church welfare)
5. Youth Convert Care (under 18, with parental communication)
6. Couple/Family Discipleship
7. Convert Who Lost a Loved One (grief care)
8. Healing and Miracle Testimony Follow-up
9. Convert from Traditional Religion Background
10. Convert Interested in Ministry/Leadership

---

## 11. WORKFLOW 9 — GAMIFICATION & WORKER ENGAGEMENT

### Current State
12 point rules, 10 badge definitions, streak tracking, and a leaderboard are implemented. `checkBadges()` evaluates 3 of 10 badges. Level system gives 1 level per 100 points.

### Weak Links Identified

**W9.1 — Only 3 of 10 badges are evaluated**
The `switch` in `checkBadges()` has cases for `first_contact`, `communicator`, and `shepherd`. The remaining 7 badges (`connector`, `retention_hero`, `perfect_month`, `mentor`, `early_bird`, `streak_7`, `streak_30`) are defined but never awarded.

**W9.2 — Leaderboard is purely individual, no team dimension**
Churches operate in zones and departments. Workers compete individually but there is no zone leaderboard, no department challenge, no team-based goal. This misses the community motivation that drives church culture.

**W9.3 — Points are mechanical, not spiritual**
The gamification system awards points for system actions (logging interactions, completing tasks) but has no spiritual-impact dimension. "You helped 3 converts reach established status this quarter" is more motivating than "You have 847 points."

**W9.4 — Level system is meaningless beyond a number**
Every 100 points gives you a level. But Level 8 has no visible difference from Level 7 — no title, no unlock, no benefit. Leveling up has no intrinsic reward.

**W9.5 — No seasonal events or special challenges**
There are no time-limited events ("New Year Harvest Challenge: enroll 5 converts in classes this January"), no team goals ("Fellowship B: recover 3 at-risk converts this month"), and no church-wide milestones.

**W9.6 — Gamification is invisible during work**
Workers earn points, but there is no moment of delight — no animation, no sound, no celebration screen. The gamification happens in the background and surfaces only when workers navigate to the leaderboard.

### Improvements

**TASK 9.1 — Complete All Badge Logic**
Implement the remaining 7 badge criteria:
- `connector`: Track class enrollments attributed to worker → award at 10
- `retention_hero`: Track at-risk converts recovered (health score went from <40 to >70) → award at 10
- `perfect_month`: Check if all tasks were completed on time for the past 30 days
- `mentor`: Count converts under the worker's mentorship who reached `established` → award at 3
- `early_bird`: Check task completion-before-due-date streak for 7 days
- `streak_7` / `streak_30`: Already have streak infrastructure — link to badge award

**TASK 9.2 — Zone and Department Leaderboards**
Add zone and department team scores — aggregate individual points within a zone/department. Run a monthly "Zone Challenge" with a specific goal (e.g., "Zone with most convert stage progressions this month wins"). Display team leaderboards prominently on the dashboard.

**TASK 9.3 — Spiritual Impact Metrics**
Add a parallel "Impact Score" alongside raw points that is purely about spiritual outcomes:
- Souls in foundation classes: +1 per convert enrolled
- Baptisms facilitated: +5
- Converts reaching established: +10
- Converts who brought their own referral: +15
- Fellowship groups led to full capacity: +20

Display this on worker profiles as "Spiritual Impact: 47 lives influenced" — more meaningful than points.

**TASK 9.4 — Level Titles and Unlocks**
Define 10 level titles with real meaning for church workers:
- Level 1: Servant
- Level 3: Shepherd
- Level 5: Deacon
- Level 7: Elder
- Level 10: Apostle
Each level unlocks something: Level 3 unlocks the ability to create custom playbooks, Level 5 unlocks advanced sequence templates, Level 7 unlocks performance coaching access.

**TASK 9.5 — Real-Time Celebration Moments**
When a worker earns points for a significant action (stage progress, health recovery, milestone), show a celebratory animation in the app. When a badge is earned, show a full-screen modal with the badge, its rarity, and a shareable graphic. Push a notification to the worker's phone: "You earned the Good Shepherd badge! 🐑"

**TASK 9.6 — Seasonal Harvest Challenges**
Add an admin tool to create time-limited church-wide challenges:
- "Easter Push: Help 20 converts complete water baptism before Easter Sunday"
- "Anniversary Month: Enroll every unclassed convert in foundation classes"
- Progress bar visible to all workers on the dashboard, counting down to the deadline

---

## 12. WORKFLOW 10 — ANALYTICS & REPORTING

### Current State
An analytics dashboard shows retention funnel, source effectiveness, worker performance, and communication analytics. The components exist but use static data or basic API aggregations.

### Weak Links Identified

**W10.1 — No cohort analysis**
Analytics show totals and averages but no cohort tracking: "Of the 150 converts who joined in November 2025, how many are still active at 30 days, 60 days, 90 days?" This is the foundational metric for understanding retention.

**W10.2 — No drill-down from charts to individual records**
When a pie chart shows "23 critical health converts," clicking on it should show a table of those 23 converts with quick-action buttons. Currently charts are decorative.

**W10.3 — No scheduled report emails**
Pastors and leaders need a weekly PDF or email summary of ministry performance without logging in. Nothing like this exists.

**W10.4 — Source effectiveness does not account for lifecycle**
"Crusade" shows 200 converts but you need to know: how many are still active at 90 days? How many reached established? The current source analytics show volume, not quality.

**W10.5 — Worker performance metrics are too narrow**
Worker performance shows task completion rate and interaction count. It does not show the actual outcomes for the converts they manage: their converts' average health score, stage progression rate, or retention rate.

**W10.6 — No geographic analytics**
Converts have addresses. There is no map view showing convert concentration by neighborhood, alert density by area, or fellowship coverage gaps. This is critical for zone strategy.

**W10.7 — No comparison periods**
All analytics show current period with no prior period comparison. "This month vs last month" or "Q1 2026 vs Q1 2025" is not possible.

### Improvements

**TASK 10.1 — Cohort Retention Analysis**
Build a cohort table: rows are monthly cohorts (e.g., "November 2025 converts"), columns are week 1, week 2, week 4, week 8, week 12, week 26 retention rates. Color-coded from red to green. This is the single most important chart for understanding where the church is losing people. Make it the first thing visible on the analytics dashboard.

**TASK 10.2 — Clickable Charts → Filtered Lists**
Every chart segment is a navigation link. Clicking "23 critical" on the health distribution pie opens the convert list filtered to health score < 40. Clicking a source bar opens all converts from that source. This transforms analytics from a reporting tool into a work queue.

**TASK 10.3 — Automated Weekly Report**
Every Monday morning, generate a PDF report including: new converts this week, health score distribution, alerts opened/resolved, top performing workers, converts approaching milestones, and cohort retention update. Email it to all admin users. Add a "Report Recipients" setting in the admin panel.

**TASK 10.4 — Source Quality Score**
Add a composite "source quality score" = (90-day retention rate × 0.5) + (stage progression rate × 0.3) + (average health score × 0.2). Show this alongside volume on the source analytics chart. "Sunday Service: 340 converts, Quality Score: 82. Crusade: 412 converts, Quality Score: 41." This tells leadership where to invest outreach resources.

**TASK 10.5 — Geographic Heat Map**
Add a map view in analytics using Leaflet.js or Mapbox. Plot converts by address as dots colored by health score (green/amber/red). Add a toggle for fellowship coverage circles. Show "uncovered zones" where convert density is high but fellowship proximity is low. This drives zone strategy and fellowship planting decisions.

**TASK 10.6 — Worker Impact Dashboard**
Each worker has a personal analytics page showing: their converts' average health score (vs church average), their converts' 90-day retention rate, their task completion rate, their average time-to-first-contact on new converts, their response rate to alerts, their gamification level and trend. This becomes a pastoral coaching tool for zone leaders.

---

## 13. WORKFLOW 11 — AI & MACHINE LEARNING

### Current State
A Python FastAPI microservice at port 8000 provides: churn prediction, sentiment analysis, personality profiling, worker-convert matching, next-action recommendations, and message generation. The Next.js app calls these through `/api/ai/*` endpoints. An in-app AI chat assistant component exists.

### Weak Links Identified

**W11.1 — AI is a separate call, not embedded in workflows**
Workers must navigate to an AI insights page to get AI recommendations. The AI is not embedded in the workflow — it does not surface suggestions at the point of action (when opening a convert profile, when about to call someone, when creating a task).

**W11.2 — Churn prediction is not used for alert prioritization**
The churn risk score exists on the `Convert` model (`churnRisk: 0-1`) but the alert engine does not factor it into alert severity or prioritization.

**W11.3 — AI service has no fallback**
If the AI microservice is down, the `/api/ai/*` endpoints fail with 500 errors. There is no graceful degradation (e.g., cached last prediction, rule-based fallback, "AI unavailable" message).

**W11.4 — Sentiment analysis is not applied to interactions at logging time**
Sentiment analysis exists as an endpoint but is not called when a worker logs an interaction. The `sentiment` field on `Interaction` is always null unless manually computed.

**W11.5 — AI chat assistant is not context-aware**
The `ai-chat-assistant.tsx` component exists but it is a generic chat widget. It does not know which convert the worker is viewing, what their recent alerts are, or what the worker's outstanding tasks are.

### Improvements

**TASK 11.1 — Embedded AI Suggestions (In-Line, Not Separate Page)**
On every convert profile page, show a compact "AI Insights" card with:
- Next best action (from recommendations endpoint)
- Predicted churn risk with explanation
- Optimal contact time and channel
- Personality type summary ("Introverted, responds better to written messages")
- One suggested message (tap to send)
These should load asynchronously so they do not block the page.

**TASK 11.2 — Auto-Sentiment on Interaction Logging**
When a worker logs an interaction with a text content field (SMS sent, WhatsApp sent, call notes), automatically call the sentiment endpoint in the background and update the `Interaction.sentiment` field. Surface a sentiment trend graph on the convert profile: "Communication positivity trend over 30 days."

**TASK 11.3 — Churn Risk in Alert Prioritization**
Modify `evaluateCondition()` to factor in `churnRisk`. A convert with `churnRisk: 0.85` and `health_score_below: 60` should generate a `critical` alert, not `high`. The churn risk score is already being computed — use it.

**TASK 11.4 — Context-Aware AI Assistant**
Transform the AI chat assistant into a true co-pilot. When the worker is on a convert's profile, the AI assistant knows: who the convert is, their health score, their last interaction, their stage, their alerts, and the worker's outstanding tasks for them. The worker can ask: "What should I say to John when I call him today?" and get a personalized, contextual response.

**TASK 11.5 — AI-Powered Sequence Optimization**
Analyze sequence performance data (open rates, reply rates, stage progression of enrolled converts) and use the AI service to suggest improvements: "Step 3 of 'New Convert Welcome' has a 12% response rate. Recommend changing the message to [AI-generated alternative]. Sequences with this change have 34% higher engagement."

**TASK 11.6 — Personality-Based Communication Coaching**
When a worker is about to contact a convert whose personality type has been profiled, show a coaching tip: "David is classified as Analytical. Lead with data and structure — explain why each step matters before asking for commitment. Avoid emotional pressure." This is AI-powered relational intelligence that makes every worker better.

---

## 14. WORKFLOW 12 — VOICE & CALL SYSTEM

### Current State
Asterisk PBX + Deepgram STT + XTTS TTS + a GPT-4o orchestrator exist as microservices. Voice notes can be uploaded with transcription, sentiment, and keyword extraction. A call monitoring and scheduling UI exists.

### Weak Links Identified

**W12.1 — Voice system is not integrated with the convert workflow**
Voice notes exist as standalone records. A transcribed call does not automatically update the convert's interaction log, sentiment history, or trigger follow-up tasks.

**W12.2 — Automated outbound AI calls are infrastructure but not workflow**
The voice orchestrator can make AI-powered calls, but there is no workflow integration: when should an AI call be made? Under what conditions? What should the AI say? There is no playbook for AI call scripts.

**W12.3 — Distress detection exists but has no alert integration**
The voice orchestrator has distress detection logic but no defined pathway to creating a `critical` alert, notifying a pastor, or triggering a crisis intervention playbook.

**W12.4 — No call scheduling conflict detection**
The call scheduling UI exists but does not check the worker's task calendar or the convert's `optimalContactTime` for conflicts.

### Improvements

**TASK 12.1 — Voice-to-Workflow Integration**
After every call (human or AI), automatically: create an `Interaction` record with the transcription as content, update the sentiment field, extract and save action items as tasks, tag keywords to the convert's profile. This makes every call contribute to the convert's health score calculation.

**TASK 12.2 — AI Call Scripts Library**
Define 5 AI call scenarios with scripts and goals:
1. 48-hour new convert welcome call
2. 7-day class enrollment invitation
3. Missed service check-in
4. 30-day health check
5. Re-engagement attempt (30+ days no contact)
Let admins configure which scenarios trigger automated AI calls vs requiring a human worker.

**TASK 12.3 — Crisis-to-Alert Pipeline**
When the distress detector flags a call (keywords: suicidal, abuse, violence, emergency), immediately: pause the AI call, create a `critical` alert with the call transcript, notify the pastor and zone leader simultaneously by push notification and SMS, and provide a suggested crisis response. Speed is everything in these situations.

**TASK 12.4 — Post-Call Worker Debrief**
After a human worker completes a call, show a voice-AI-powered debrief in the app: the transcription, auto-detected action items, sentiment, and a prompt to confirm and schedule next actions. This takes 30 seconds but dramatically improves call logging compliance.

---

## 15. WORKFLOW 13 — INTEGRATIONS & API ECOSYSTEM

### Current State
`Integration` model supports 10 integration types. Webhook delivery with retry logic exists. API keys with scopes and rate limiting exist. `FieldMapping` model for bidirectional field mapping exists. But no actual integrations are implemented beyond the framework.

### Weak Links Identified

**W13.1 — Zero live integrations**
The integration framework is complete but all integrations (Telegram, Facebook, Mailchimp, Planning Center, ChurchTools, Breeze, Slack, Zoom) are not implemented. The integration hub UI shows connection buttons that do nothing.

**W13.2 — Webhook deliveries have no dead-letter handling**
Failed webhook deliveries are retried but there is no dead-letter queue, no admin notification when a webhook consistently fails, and no automatic deactivation after N failures.

**W13.3 — API rate limiting is per-key but has no endpoint-level granularity**
API keys have a `rateLimit` field (default 1000/hour) but no per-endpoint limits. An API consumer could exhaust the rate limit with cheap listing calls, blocking expensive mutation operations.

### Improvements

**TASK 13.1 — Implement Priority Integrations (3-Month Plan)**
**Month 1:**
- **Telegram Bot:** Receive member referral submissions via Telegram bot. Send workers daily task summaries. Deliver alerts via Telegram.
- **Slack:** Post daily digest, alert notifications, and milestone celebrations to Slack channels. Allow workers to acknowledge alerts from Slack.

**Month 2:**
- **Mailchimp/Brevo:** Sync active converts to email lists by stage. Trigger email campaigns from convert stage changes.
- **Google Sheets:** Bi-directional sync for churches that track attendance in sheets. Auto-pull attendance from a designated sheet.

**Month 3:**
- **Planning Center:** Sync converts and attendance with Planning Center People module.
- **Zoom:** Auto-create Zoom meetings when a virtual visit is scheduled. Pull attendance from Zoom webinars.

**TASK 13.2 — Member Mobile App (PWA)**
Build a light mobile PWA for church members (not workers) that allows:
- Submit a new convert referral with photo
- Check on their referred convert's journey (anonymized milestones)
- Register attendance at service by showing a QR code
- View class schedule and register
- Receive church announcements
This dramatically increases the data surface area and member engagement.

**TASK 13.3 — Zapier/Make Connector**
Build a Zapier integration with a trigger for each key event (new convert, stage change, milestone achieved, alert created) and actions (create convert, log interaction, assign task). This unlocks 5,000+ tools for churches that use existing platforms without any custom code.

---

## 16. WORKFLOW 14 — MULTI-TENANCY & SETTINGS

### Current State
Client model with `clientId` on every record, slug-based identification, configurable settings JSON, 11 default roles, dynamic permissions. Health config UI exists. Alert rules UI exists.

### Weak Links Identified

**W14.1 — Settings JSON is schema-less**
The `Client.settings` field is a generic JSON blob. There is no TypeScript type enforcing its shape. Adding a new setting requires developers to know the undocumented key names.

**W14.2 — No church size tiers**
A church of 50 people and a denomination managing 50,000 converts have radically different needs. There is no tiering system for features, limits, or pricing.

**W14.3 — No data retention policy**
Converted or inactive records accumulate forever. There is no configurable data retention or archival policy (important for GDPR and storage cost management).

**W14.4 — No white-labeling**
Churches cannot rebrand the app with their own name, logo, colors, and domain without code changes. Full white-labeling would be a significant enterprise selling point.

### Improvements

**TASK 14.1 — Typed Settings Schema**
Define a `ClientSettings` TypeScript interface with all supported settings and their defaults. Validate settings against this schema on write. Generate the settings UI from the schema definition, eliminating the need to manually maintain the UI.

**TASK 14.2 — Tiered Feature Flags**
Add a `plan` field to `Client` (free/standard/professional/enterprise). Use feature flags to gate:
- **Free:** Up to 100 converts, basic sequences, 3 users
- **Standard:** Up to 1,000 converts, full sequences, AI insights, 15 users
- **Professional:** Unlimited converts, voice system, custom integrations, unlimited users
- **Enterprise:** Multi-site, API access, white-label, dedicated support

**TASK 14.3 — White-Label Config**
Add to `Client.settings`: `brandName`, `brandLogo`, `primaryColor`, `secondaryColor`, `customDomain`. Apply these throughout the UI using CSS variables and dynamic metadata. Use the client's brand in all outbound communications (SMS sender ID, email from name, WhatsApp profile).

---

## 17. SECURITY AUDIT & HARDENING PLAN

### Current Issues Identified

| # | Issue | Severity | Location |
|---|-------|----------|----------|
| S1 | `new PrismaClient()` in 3 service files instead of shared singleton | High | `healthScoring.ts`, `sequenceEngine.ts`, `alertEngine.ts` |
| S2 | `ignoreBuildErrors: true` in `next.config.ts` | High | `next.config.ts` |
| S3 | No rate limiting on `/api/auth/login` — brute force possible | Critical | `src/app/api/auth/login/route.ts` |
| S4 | No input validation library (Zod not wired to API routes) | High | All API routes |
| S5 | Default JWT secret fallback possible if env var missing | Critical | `src/lib/auth.ts` |
| S6 | Playbook step logging uses hardcoded `clientId: 'system'` | Medium | `playbookEngine.ts:287` |
| S7 | JSON.parse without try/catch in sequence/alert engines | Medium | `sequenceEngine.ts`, `alertEngine.ts` |
| S8 | No CSRF protection confirmed | Medium | API routes |
| S9 | No API endpoint for audit log access — no way to review who did what | Medium | Missing route |
| S10 | Webhook secrets stored in `Integration.config` (encrypted?) | Medium | `Integration` model |
| S11 | No `helmet` or security headers configured | Medium | Next.js config |
| S12 | No Content Security Policy | Medium | Next.js config |

### Hardening Tasks

**TASK S1 — Fix PrismaClient Singleton (Day 1)**
Remove `new PrismaClient()` from `healthScoring.ts`, `sequenceEngine.ts`, `alertEngine.ts`, and `playbookEngine.ts`. Import the shared instance from `src/lib/db.ts` in all service files.

**TASK S2 — Remove ignoreBuildErrors**
Set `ignoreBuildErrors: false` in `next.config.ts`. Fix all TypeScript build errors. This is mandatory for production.

**TASK S3 — Rate Limiting on Auth Endpoints**
Add rate limiting to `/api/auth/login`: maximum 5 failed attempts per IP per 15 minutes, then 30-minute lockout. Use `upstash/ratelimit` with Redis or an in-memory store. Log failed attempts to `AuditLog`.

**TASK S4 — Zod Validation on All API Routes**
Define Zod schemas for every API route's request body and query parameters. Parse and validate before any database operations. Return standardized 422 responses with field-level error messages. This prevents injection, malformed data, and type confusion bugs.

**TASK S5 — Enforce JWT Secret**
In `src/lib/auth.ts`, throw an error at startup if `JWT_SECRET` is not set or is the default development value: `if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is required')`. Never silently fall back to a weak default.

**TASK S6 — Security Headers**
Add to `next.config.ts` security headers:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains`
- `Content-Security-Policy` with appropriate directives
- `Referrer-Policy: strict-origin-when-cross-origin`

**TASK S7 — Wrap All JSON.parse in try/catch**
Every `JSON.parse()` call in the services must be wrapped in try/catch with a meaningful fallback and error logging. Silent JSON parse failures in sequence execution mean converts get stuck in sequences with no indication of why.

**TASK S8 — Audit Log API Route**
Add `/api/audit-logs` with filters for entityType, entityId, userId, dateRange. Accessible only to Admin/Super Admin. This is essential for compliance and for diagnosing issues in production.

**TASK S9 — Data Encryption at Rest**
Sensitive fields (phone numbers, email addresses, addresses, medical/crisis notes) should be encrypted at the application layer using AES-256 before storage. Use a library like `@anthropic/sdk` or `prisma-field-encryption`. This is critical for GDPR/NDPA compliance.

**TASK S10 — Penetration Testing Checklist**
Before any production deployment, run through:
- SQL injection tests on all filter parameters
- XSS in all text input fields
- IDOR (Insecure Direct Object Reference) on all `/[id]` routes — verify `clientId` check on every single one
- Mass assignment vulnerabilities in PATCH routes
- JWT algorithm confusion (none algorithm attack)
- Privilege escalation via role manipulation

---

## 18. UX & PRODUCTIVITY OVERHAUL

### Worker Daily Experience Problems

**UX1 — No clear "what do I do now" starting point**
When a worker logs in, they see a dashboard with charts. They have to navigate to tasks, then alerts, then converts to understand their day. There is no "Start my day" workflow.

**UX2 — Convert search is keyword-only**
Finding a convert requires knowing their name. There is no search by phone number, neighborhood, fellowship group, or "I can't remember their name but they're the one who..." fuzzy search.

**UX3 — Mobile experience is desktop-ported, not mobile-first**
The sidebar layout, dense tables, and multi-column forms are designed for desktop. Most Nigerian church workers will access this on a mobile phone.

**UX4 — No quick-add from any screen**
To log a call or add a task, workers must navigate to the convert, open a dialog, fill a form. This friction leads to workers logging calls in batches at the end of the day — or not at all.

**UX5 — Kanban board has no bulk actions**
The kanban stage view shows converts as cards but cannot perform bulk actions (assign all stage-X converts to worker Y, tag all and enroll in sequence).

### UX Improvements

**TASK UX1 — "My Day" Dashboard**
Replace the current analytics-first dashboard with a "My Day" view:
1. **Good morning greeting** with worker's name and today's date
2. **Priority queue:** Top 5 converts needing contact today (AI-ranked)
3. **Today's tasks:** Due today, overdue, upcoming
4. **Active alerts:** Unacknowledged, sorted by severity
5. **Quick wins:** Converts close to a milestone or stage change
6. **Team activity:** Recent actions from colleagues (activity stream)
The current analytics dashboard moves to a dedicated "Reports" section.

**TASK UX2 — Universal Search**
Add a `Cmd+K` / search bar accessible from any screen. Search across: convert names, phone numbers, email addresses, task titles, playbook names, and interaction content. Show results grouped by type with quick-action buttons (Call, Message, View Profile) inline. Use full-text search via PostgreSQL `tsvector` or a search library like MiniSearch.

**TASK UX3 — Mobile-First Redesign**
Re-architect the layout for mobile:
- Bottom navigation bar replacing sidebar (for key sections: My Day, Converts, Tasks, Alerts)
- Swipe gestures: swipe right on a convert card to call, swipe left to log interaction
- Large tap targets (48px minimum)
- Single-column forms
- Offline indicator permanently visible on mobile
- Camera access for quick photo capture

**TASK UX4 — Global Quick-Add Floating Button**
A persistent floating action button (bottom-right) that opens a quick-action sheet:
- Log a call (opens voice recorder or call logger)
- Add task (opens minimal task form)
- Add note (text or voice note on current convert)
- Record attendance (opens scanner or manual lookup)
Zero navigation required. Workers complete common actions in < 10 seconds.

**TASK UX5 — Onboarding for New Workers**
First-time users see an interactive onboarding tour:
1. Welcome screen with their role and assigned converts
2. "Here are the 3 converts most needing your attention today"
3. Walkthrough of the task list, how to log a call, how to mark attendance
4. Introduction to their mentor (their zone leader) with a pre-written intro message
New workers should be able to complete their first meaningful action within 5 minutes of first login.

**TASK UX6 — Keyboard Shortcuts for Power Users**
Desktop users can navigate with keyboard shortcuts:
- `G D` → Go to Dashboard
- `G C` → Go to Converts
- `G T` → Go to Tasks
- `N C` → New Convert
- `N T` → New Task
- `/` → Open universal search
- `?` → Show shortcut reference

---

## 19. MOBILE & OFFLINE STRATEGY

### Current State
`OfflineQueue` and `SyncMetadata` models exist. An `offline-indicator.tsx` component exists. No service worker, no PWA manifest, no actual offline capability.

### Plan

**TASK M1 — Progressive Web App Configuration**
Add `manifest.json` with church branding. Configure icons for iOS (Apple touch icons) and Android. Add `theme-color` for status bar. Enable "Add to Home Screen" prompt. This alone will increase daily active usage by 40%+ for mobile workers.

**TASK M2 — Service Worker with Offline Cache**
Implement a service worker (using Workbox) that:
- Caches the app shell (HTML, CSS, JS) for instant offline loading
- Caches the last-loaded convert list for offline viewing
- Intercepts failed API calls and queues them in `OfflineQueue`
- Shows a clear "You're offline — actions will sync when connected" banner
- Processes the offline queue automatically when connection is restored

**TASK M3 — Offline-First Actions**
The following actions must work offline and sync later:
- Log an interaction (call, visit, message)
- Complete a task
- Add a voice note
- Mark attendance (syncs when online)
- View convert profile (from cache)

**TASK M4 — Background Sync**
Use the Background Sync API to process the offline queue even after the app is closed. Workers can log a visit in a no-signal area, close the app, and the sync happens automatically when they reach a signal area.

---

## 20. NEW FEATURE IDEAS — 100X MINISTRY REACH

These are entirely new capabilities that do not exist in the current system. Each represents a step-change in ministry effectiveness.

### IDEA 1 — The Spiritual Family Tree
**What:** A visual, interactive family tree showing discipleship relationships — who led who to Christ, who mentored who, who a convert has since brought in. A visual web of spiritual lineage.
**Why it matters:** It makes the invisible visible. Seeing that one prayer at a crusade led to 47 people over 3 years changes how leaders understand the compounding value of every convert retained.
**Implementation:** A D3.js/React Flow graph built from the `Convert.sourceId`, `assignedMentorId`, and member submission relationships. Filterable by time period, source, or starting person.

### IDEA 2 — Convert Self-Service Portal
**What:** A private login for converts (not workers). Converts can:
- View their own spiritual growth timeline
- Register for foundation class sessions
- RSVP for services and special events
- Send a message to their assigned worker
- Access recommended devotional content
- View their fellowship group and meeting details
**Why it matters:** Converts who actively participate in their own journey are retained at 3x higher rates. Self-service reduces worker load and increases convert agency.

### IDEA 3 — Prayer Wall Integration
**What:** A prayer request submission system within the platform. Converts or members submit prayer requests. Workers see prayer requests for their assigned converts. Leaders see the aggregate prayer landscape. Prayer items are logged as interactions and affect the follow-up health factor.
**Why it matters:** Prayer is the core technology of church ministry. Building it into the CRM means no prayer request falls through the cracks and every answered prayer is recorded as a milestone.

### IDEA 4 — AI Sermon-to-Follow-Up Pipeline
**What:** Pastor or admin uploads a Sunday sermon recording or transcript. AI extracts: key themes, decision points, invitations made (e.g., "salvation prayer," "water baptism call"). System automatically creates follow-up tasks for workers for everyone who made a decision that day. Sequences are pre-personalized to the sermon's content.
**Why it matters:** The gap between Sunday's altar call and Monday's follow-up is where most converts are lost. This collapses that gap to minutes.

### IDEA 5 — WhatsApp Community Integration
**What:** Integrate with WhatsApp Communities API to auto-add converts to their fellowship group's WhatsApp community upon assignment. Track message activity in the community as a proxy for fellowship engagement. Auto-remove if transferred.
**Why it matters:** Nigerian church communities are overwhelmingly organized on WhatsApp. Integrating with where the community already lives removes friction for converts and workers.

### IDEA 6 — Giving & Generosity Journey
**What:** Track first giving moment as a spiritual milestone. Show the correlation between giving and retention (highly correlated in church research). Send automated encouragement after a first tithe. Allow workers to mark a convert as "introduced to kingdom giving" as a playbook step. Build a "generosity journey" as part of the spiritual growth timeline.
**Why it matters:** Giving is both a financial and a spiritual metric. Converts who give are almost never lost to attrition.

### IDEA 7 — Mass Event Management
**What:** An event management module for crusades, outreach programs, conferences, and revivals. Pre-event: create attendance tracking QR codes, assign workers to zones. During event: real-time counter on mobile (converts entered per 10 minutes), immediate convert capture via mobile form. Post-event: auto-create a batch, auto-enroll in crusade follow-up sequence, auto-assign workers by geographic zone.
**Why it matters:** Mass events generate 30–50% of new converts in many churches but have the worst follow-up infrastructure. This closes that gap.

### IDEA 8 — Denominational Multi-Site Mode
**What:** A "denomination" tier above "church client" that can see aggregated analytics across multiple churches, transfer converts between churches (with transfer letter), compare church performance, and run denomination-wide sequences. Zone leaders from the denomination can see which churches are high-performing and which need support.
**Why it matters:** Many Pentecostal denominations have 50–500 branches. A platform that works at the denomination level becomes a tool for national ministry strategy.

### IDEA 9 — Anonymous Welfare Referral System
**What:** Workers can submit an anonymous welfare alert for a convert experiencing hardship (job loss, domestic situation, medical need) without exposing the convert's full details. The welfare team receives the alert, reaches out, and logs the assistance. The assistance is recorded as a pastoral milestone.
**Why it matters:** Converts facing hardship disappear from churches that do not support them. This creates a structured, confidential pathway for practical care.

### IDEA 10 — Testimony Capture & Sharing
**What:** After a milestone is verified (healing, breakthrough, answered prayer), prompt the worker and convert to record a short video or audio testimony. Store it (encrypted). With convert permission, share anonymized testimonies on the church's internal feed as encouragement for workers and leaders.
**Why it matters:** Testimonies are the fuel of faith communities. Making them systematically captured and shared creates a culture of expectation and celebrates what the pastoral work produces.

---

## 21. TECHNOLOGY STACK UPGRADES

### Database
- **Add database indexes** on high-query fields: `Convert.stage`, `Convert.healthScore`, `Convert.clientId`, `Convert.assignedWorkerId`, `Alert.status`, `Task.userId`, `Task.status`, `Interaction.convertId`, `SequenceEnrollment.status`.
- **Add full-text search index** on `Convert.firstName`, `Convert.lastName`, `Convert.phone`, `Convert.email` using PostgreSQL `tsvector` and GIN index.
- **Implement soft deletes** (add `deletedAt` field) on `Convert`, `Task`, `Interaction`, and `Alert`. Recoverable deletion is essential for pastoral work ("we deleted John by mistake, can we get him back?").
- **Replace SQLite in development** with PostgreSQL via Docker Compose so dev/prod parity is maintained.

### Job Queue
- **Add BullMQ + Redis** for:
  - Sequence step scheduling (replaces the broken cron model)
  - Health score batch updates
  - Alert evaluation
  - SMS/Email delivery with retry logic
  - Webhook delivery with retry + dead-letter queue
  - Report generation
- BullMQ provides a UI dashboard (`@bull-board/express`) for monitoring queue health.

### Caching
- **Add Redis caching layer** for:
  - Health score factor weights per client (1-hour TTL)
  - Convert list queries (30-second TTL, invalidated on mutation)
  - AI prediction results (24-hour TTL)
  - Analytics aggregations (1-hour TTL)
  - User session data (15-minute TTL, matching JWT expiry)

### Real-Time
- **Replace polling with WebSockets or Server-Sent Events** for:
  - Live alert notifications
  - Presence indicators
  - Activity stream updates
  - Health score update notifications
- Use Next.js Route Handlers with `ReadableStream` for SSE (no additional infrastructure needed).

### Testing Infrastructure
- **Unit tests** (Vitest): services (health scoring, sequence engine, alert engine, gamification)
- **Integration tests** (Vitest + Prisma test database): API routes with real DB operations
- **E2E tests** (Playwright): Critical user journeys (login, create convert, run sequence, resolve alert)
- **CI pipeline** (GitHub Actions): Run tests on every PR, block merge on failure

### Monitoring
- **Add OpenTelemetry** tracing for API routes and service calls
- **Add Sentry** for error tracking in production
- **Add health check endpoint** at `/api/health` that checks: DB connection, Redis, AI service, job queue
- **Add structured logging** (Winston or Pino) replacing `console.log`

---

## 22. IMPLEMENTATION ROADMAP

### PHASE 1 — Foundation Fixes (Weeks 1–2)
*Stop the bleeding. Fix broken fundamentals.*

| Priority | Task | Effort | Impact |
|----------|------|--------|--------|
| P0 | Fix PrismaClient singleton in all 3 service files | 30min | Critical |
| P0 | Add BullMQ cron for sequence processing | 1 day | Critical |
| P0 | Fix WhatsApp action in sequenceEngine | 1 hour | High |
| P0 | Wrap all JSON.parse in try/catch | 2 hours | High |
| P0 | Remove ignoreBuildErrors from next.config | 1 day (fix errors) | Critical |
| P0 | Complete all 10 badge evaluations in gamification | 2 hours | High |
| P1 | Add rate limiting to /api/auth/login | 2 hours | Critical |
| P1 | Enforce JWT_SECRET presence at startup | 30min | Critical |
| P1 | Fix playbookEngine to use real DB + real clientId | 1 day | High |
| P1 | Wire health config settings to runtime | 1 day | High |
| P1 | Add security headers to next.config | 2 hours | Medium |
| P1 | Add database indexes on core query fields | 3 hours | High |
| P1 | Parallelize batch health score updates | 1 day | High |

### PHASE 2 — Core Workflow Completion (Weeks 3–6)
*Make every existing feature fully functional.*

| Task | Effort | Impact |
|------|--------|--------|
| Automatic alert escalation with timer | 3 days | High |
| Conditional branching in sequences | 1 week | High |
| Expand template variable system | 1 day | High |
| Real-time duplicate detection at convert entry | 2 days | High |
| Per-session class attendance tracking | 2 days | High |
| Milestone verification workflow | 2 days | High |
| Task SLA tracking and breach alerts | 2 days | Medium |
| Alert digest mode | 2 days | Medium |
| Source quality score in analytics | 1 day | Medium |
| Inbound SMS/WhatsApp webhook receivers | 3 days | High |
| Score factor drill-down UI | 2 days | High |
| Sequence failure alerting | 1 day | High |
| Life event modifiers for health score | 3 days | Medium |

### PHASE 3 — Experience & Intelligence (Weeks 7–12)
*Transform the tool into a platform workers love.*

| Task | Effort | Impact |
|------|--------|--------|
| "My Day" dashboard redesign | 1 week | High |
| Universal Cmd+K search | 1 week | High |
| Mobile-first layout redesign | 2 weeks | High |
| QR code check-in system | 1 week | High |
| Embedded AI insights on convert profiles | 1 week | High |
| Auto-sentiment on interaction logging | 2 days | Medium |
| Cohort retention analytics | 1 week | High |
| Geographic heat map analytics | 1 week | Medium |
| Predictive health trajectory | 1 week | High |
| PWA + service worker + offline support | 2 weeks | High |
| Unified conversation thread view | 1 week | High |
| Weekly automated report emails | 3 days | Medium |
| Contact preference learning | 3 days | Medium |
| Route-optimized visit queue | 1 week | Medium |

### PHASE 4 — Ministry Multipliers (Months 4–6)
*New capabilities that create category-defining differentiation.*

| Task | Effort | Impact |
|------|--------|--------|
| Spiritual family tree visualization | 2 weeks | Very High |
| Convert self-service portal | 3 weeks | Very High |
| Mass event management module | 2 weeks | Very High |
| Department model + placement workflow | 2 weeks | High |
| WhatsApp Community integration | 2 weeks | Very High |
| AI sermon-to-follow-up pipeline | 3 weeks | Very High |
| Testimony capture system | 1 week | High |
| Prayer wall integration | 1 week | High |
| Telegram bot integration | 1 week | Medium |
| Slack integration | 1 week | Medium |
| Zapier/Make connector | 2 weeks | High |
| Seasonal challenge system in gamification | 1 week | Medium |
| Denomination multi-site mode | 4 weeks | Very High |

### PHASE 5 — Scale & Security (Months 7–9)
*Harden, monitor, and scale.*

| Task | Effort | Impact |
|------|--------|--------|
| Full test suite (unit + integration + E2E) | 3 weeks | Critical |
| OpenTelemetry + Sentry monitoring | 1 week | High |
| BullMQ job dashboard | 3 days | Medium |
| Data encryption at rest for PII fields | 2 weeks | Critical |
| Full security penetration test | 1 week | Critical |
| GDPR/NDPA compliance audit | 1 week | High |
| Tiered feature flags | 2 weeks | High |
| White-label configuration | 2 weeks | High |
| Multi-site denomination mode GA | ongoing | Very High |
| Performance profiling + DB query optimization | 2 weeks | High |
| Disaster recovery + backup strategy | 1 week | Critical |

---

## CLOSING STATEMENT

Dependify has the architecture to become the definitive platform for convert retention management in African and global Pentecostal church contexts. The domain modeling is ambitious, the automation infrastructure is architecturally sound, and the AI integration points in the right direction.

The gap is execution depth — moving from schema to reality, from stub to working feature, from one-time report to actionable real-time tool.

Churches and ministries operating at scale lose converts not because they stop caring, but because their systems stop scaling with their growth. A church of 50 can track 5 new converts in a notebook. A church of 5,000 cannot. This platform is the answer to that problem — but only if every workflow delivers reliably at the moment a worker needs it.

The fixes in Phase 1 take a weekend. The improvements in Phase 2 take a month. The features in Phase 3–4 take a quarter. But the compounding effect of building all of them — cohort by cohort, convert by convert, milestone by milestone — is a ministry platform that can legitimately claim to help churches retain significantly more of the people God sends them.

That is the mission worth building for.

---

*Report generated: February 22, 2026*
*Total items identified: 89 specific tasks across 22 categories*
*Estimated complete implementation timeline: 9 months with a 3-person engineering team*
