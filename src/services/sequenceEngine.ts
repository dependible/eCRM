/**
 * Sequence Engine
 * Automation workflow engine for triggers, actions, and conditional logic
 */

import { db as prisma } from '@/lib/db'
import type { ConvertStage } from '@prisma/client'
import { sendSMS } from './sms'
import { sendEmail, renderEmailTemplate } from './email'
import { sendWhatsApp } from './whatsapp'
import { createNotification } from './notificationService'

// Trigger types
export type TriggerType = 
  | 'new_convert'
  | 'stage_change'
  | 'score_drop'
  | 'tag_added'
  | 'date_based'
  | 'manual'
  | 'milestone_reached'
  | 'no_contact_days'

// Action types
export type ActionType =
  | 'send_sms'
  | 'send_email'
  | 'send_whatsapp'
  | 'create_task'
  | 'change_stage'
  | 'add_tag'
  | 'remove_tag'
  | 'assign_worker'
  | 'wait'
  | 'notify_user'
  | 'webhook'

export interface SequenceTrigger {
  type: TriggerType
  config: Record<string, unknown>
}

export interface SequenceAction {
  type: ActionType
  config: Record<string, unknown>
  delayHours?: number
}

/**
 * Create a new sequence
 */
export async function createSequence(
  clientId: string,
  name: string,
  triggerType: TriggerType,
  triggerConfig: Record<string, unknown>,
  steps: Array<{ type: ActionType; config: Record<string, unknown>; delayHours: number }>
): Promise<string> {
  const sequence = await prisma.sequence.create({
    data: {
      clientId,
      name,
      triggerType,
      triggerConfig: JSON.stringify(triggerConfig),
      isActive: true
    }
  })

  // Create steps
  for (let i = 0; i < steps.length; i++) {
    await prisma.sequenceStep.create({
      data: {
        sequenceId: sequence.id,
        order: i + 1,
        type: steps[i].type,
        config: JSON.stringify(steps[i].config),
        delayHours: steps[i].delayHours
      }
    })
  }

  return sequence.id
}

/**
 * Enroll a convert in a sequence
 */
export async function enrollConvert(
  sequenceId: string,
  convertId: string
): Promise<string> {
  // Check if already enrolled
  const existing = await prisma.sequenceEnrollment.findFirst({
    where: {
      sequenceId,
      convertId,
      status: 'active'
    }
  })

  if (existing) {
    return existing.id
  }

  const enrollment = await prisma.sequenceEnrollment.create({
    data: {
      sequenceId,
      convertId,
      status: 'active',
      currentStep: 0
    }
  })

  // Start executing the sequence
  await executeNextStep(enrollment.id)

  return enrollment.id
}

/**
 * Execute the next step in a sequence enrollment
 */
export async function executeNextStep(enrollmentId: string): Promise<void> {
  const enrollment = await prisma.sequenceEnrollment.findUnique({
    where: { id: enrollmentId },
    include: {
      sequence: {
        include: { steps: { orderBy: { order: 'asc' } } },
      },
      convert: {
        select: {
          id:              true,
          clientId:        true,
          firstName:       true,
          lastName:        true,
          email:           true,
          phone:           true,
          whatsapp:        true,
          stage:           true,
        },
      },
    },
  })

  if (!enrollment || !enrollment.convert || enrollment.status !== 'active') {
    return
  }

  const convert = enrollment.convert

  // ── Smart exit: auto-cancel for inactive / transferred converts ───────────
  if (convert.stage === 'inactive' || convert.stage === 'transferred') {
    await prisma.sequenceEnrollment.update({
      where: { id: enrollmentId },
      data: { status: 'cancelled', completedAt: new Date() },
    })
    console.log(
      `[SequenceEngine] Enrollment ${enrollmentId} auto-cancelled — convert ${convert.id} is ${convert.stage}`
    )
    return
  }

  const steps = enrollment.sequence.steps
  const nextStepIndex = enrollment.currentStep

  // Check if sequence is complete
  if (nextStepIndex >= steps.length) {
    await prisma.sequenceEnrollment.update({
      where: { id: enrollmentId },
      data: { status: 'completed', completedAt: new Date() },
    })
    return
  }

  const step = steps[nextStepIndex]

  // Check if delay has passed
  if (step.delayHours > 0) {
    const lastExecution = await prisma.sequenceExecution.findFirst({
      where: { enrollmentId },
      orderBy: { executedAt: 'desc' },
    })

    if (lastExecution) {
      const nextExecutionTime = new Date(lastExecution.executedAt || 0)
      nextExecutionTime.setHours(nextExecutionTime.getHours() + step.delayHours)

      if (new Date() < nextExecutionTime) {
        // Not yet time to execute
        return
      }
    }
  }

  // Build rich template context once — shared across all variable replacements
  const templateContext = await buildTemplateContext(convert.id, convert.clientId)

  // Create execution record
  const execution = await prisma.sequenceExecution.create({
    data: {
      enrollmentId,
      stepId: step.id,
      status: 'running',
    },
  })

  try {
    // Execute the action
    let config: Record<string, unknown> = {}
    try { config = JSON.parse(step.config) } catch { config = {} }
    await executeAction(step.type as ActionType, config, convert, templateContext)

    // Mark execution as complete
    await prisma.sequenceExecution.update({
      where: { id: execution.id },
      data: { status: 'completed', executedAt: new Date() },
    })

    // Move to next step
    await prisma.sequenceEnrollment.update({
      where: { id: enrollmentId },
      data: { currentStep: nextStepIndex + 1 },
    })

    // Execute next step immediately if it has no delay
    if (nextStepIndex + 1 < steps.length && steps[nextStepIndex + 1].delayHours === 0) {
      await executeNextStep(enrollmentId)
    }
  } catch (error) {
    const errorMsg = String(error)

    await prisma.sequenceExecution.update({
      where: { id: execution.id },
      data: { status: 'failed', error: errorMsg },
    })

    // ── Failure alerting: notify an admin when a step fails ───────────────
    try {
      const admin = await prisma.user.findFirst({
        where: { clientId: convert.clientId, isActive: true, role: 'admin' },
        select: { id: true },
      })

      if (admin) {
        await createNotification({
          userId:  admin.id,
          type:    'system',
          title:   'Sequence Step Failed',
          message: `Sequence "${enrollment.sequence.name}" step ${nextStepIndex + 1} failed for ${convert.firstName} ${convert.lastName}: ${errorMsg.slice(0, 200)}`,
          data:    {
            enrollmentId,
            convertId:  convert.id,
            stepOrder:  nextStepIndex + 1,
            sequenceId: enrollment.sequence.id,
          },
        })
      }
    } catch (notifyErr) {
      console.error('[SequenceEngine] Failed to send failure notification:', notifyErr)
    }
  }
}

/**
 * Execute a specific action.
 * @param context - Rich template variable map built by buildTemplateContext()
 * @param convert - Minimal convert row needed for DB writes (id, clientId, email, phone)
 */
async function executeAction(
  actionType: ActionType,
  config: Record<string, unknown>,
  convert: { id: string; clientId: string; email?: string | null; phone?: string | null; whatsapp?: string | null },
  context: Record<string, string>
): Promise<void> {
  switch (actionType) {
    case 'send_sms': {
      const to = convert.phone
      if (to) {
        const message = replaceVariables(config.message as string, context)
        await sendSMS(convert.clientId, { to, message })
      }
      break
    }

    case 'send_email': {
      const to = convert.email
      if (to) {
        const subject = replaceVariables(config.subject as string, context)
        const body = replaceVariables(config.body as string, context)
        await sendEmail(convert.clientId, { to, subject, text: body })
      }
      break
    }

    case 'send_whatsapp': {
      const to = convert.whatsapp ?? convert.phone
      if (to) {
        const waMessage = replaceVariables(config.message as string, context)
        await sendWhatsApp(convert.clientId, {
          to,
          type: 'text',
          text: waMessage,
        })
      }
      break
    }

    case 'create_task':
      await prisma.task.create({
        data: {
          clientId:    convert.clientId,
          convertId:   convert.id,
          userId:      config.assignedTo as string,
          title:       replaceVariables(config.title as string, context),
          description: replaceVariables((config.description as string) || '', context),
          priority:    (config.priority as string) || 'medium',
          dueDate:     config.dueDate ? new Date(config.dueDate as string) : undefined,
        },
      })
      break

    case 'change_stage':
      await prisma.convert.update({
        where: { id: convert.id },
        data: { stage: config.stage as ConvertStage },
      })
      await prisma.convertStageHistory.create({
        data: {
          convertId: convert.id,
          toStage:   config.stage as ConvertStage,
          reason:    'Automated sequence action',
        },
      })
      break

    case 'add_tag': {
      const tagToAdd = await prisma.convertTag.findFirst({
        where: { clientId: convert.clientId, name: config.tagName as string },
      })
      if (tagToAdd) {
        await prisma.convertTagAssignment.create({
          data: { convertId: convert.id, tagId: tagToAdd.id },
        })
      }
      break
    }

    case 'remove_tag': {
      const tagToRemove = await prisma.convertTag.findFirst({
        where: { clientId: convert.clientId, name: config.tagName as string },
      })
      if (tagToRemove) {
        await prisma.convertTagAssignment.deleteMany({
          where: { convertId: convert.id, tagId: tagToRemove.id },
        })
      }
      break
    }

    case 'assign_worker':
      await prisma.convert.update({
        where: { id: convert.id },
        data: { assignedWorkerId: config.workerId as string },
      })
      break

    case 'notify_user':
      await createNotification({
        userId:  config.userId as string,
        type:    'system',
        title:   replaceVariables(config.title as string, context),
        message: replaceVariables(config.message as string, context),
        data:    { convertId: convert.id },
      })
      break

    case 'wait':
      // Delay is enforced via the delayHours field — nothing to execute here
      break

    default:
      console.log(`[SequenceEngine] Unknown action type: ${actionType}`)
  }
}

// ─── Template Context ──────────────────────────────────────────────────────────

/**
 * Build a rich template variable context by fetching related data in parallel.
 * All expensive lookups happen once per sequence execution rather than per field.
 */
export async function buildTemplateContext(
  convertId: string,
  clientId: string
): Promise<Record<string, string>> {
  const [convert, client] = await Promise.all([
    prisma.convert.findUnique({
      where: { id: convertId },
      select: {
        firstName:        true,
        lastName:         true,
        email:            true,
        phone:            true,
        whatsapp:         true,
        stage:            true,
        healthScore:      true,
        createdAt:        true,
        assignedWorkerId: true,
        assignedMentorId: true,
        fellowshipMembers: {
          select: { fellowship: { select: { name: true } } },
          take: 1,
        },
        interactions: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { createdAt: true },
        },
      },
    }),
    prisma.client.findUnique({
      where: { id: clientId },
      select: { name: true },
    }),
  ])

  if (!convert) return {}

  // Fetch worker and mentor in parallel only when IDs exist
  const [worker, mentor] = await Promise.all([
    convert.assignedWorkerId
      ? prisma.user.findUnique({
          where: { id: convert.assignedWorkerId },
          select: { name: true, phone: true, email: true },
        })
      : Promise.resolve(null),
    convert.assignedMentorId
      ? prisma.user.findUnique({
          where: { id: convert.assignedMentorId },
          select: { name: true, phone: true },
        })
      : Promise.resolve(null),
  ])

  const now = Date.now()
  const createdAt = new Date(convert.createdAt)
  const daysSinceConversion = Math.floor((now - createdAt.getTime()) / (1000 * 60 * 60 * 24))

  const lastContact = convert.interactions[0]?.createdAt
  const daysSinceContact = lastContact
    ? Math.floor((now - new Date(lastContact).getTime()) / (1000 * 60 * 60 * 24))
    : null

  const fellowshipName = convert.fellowshipMembers[0]?.fellowship?.name ?? ''

  // Humanise stage label  e.g. "in_follow_up" → "In Follow-up"
  const stageLabel = (convert.stage as string)
    .split('_')
    .map((w: string) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')

  return {
    // Convert core
    firstName:           convert.firstName,
    lastName:            convert.lastName,
    fullName:            `${convert.firstName} ${convert.lastName}`,
    email:               convert.email ?? '',
    phone:               convert.phone ?? '',
    whatsapp:            convert.whatsapp ?? convert.phone ?? '',
    // Stage / health
    stage:               stageLabel,
    healthScore:         String(convert.healthScore),
    // Dates
    conversionDate:      createdAt.toLocaleDateString(),
    daysSinceConversion: String(daysSinceConversion),
    lastContactDate:     lastContact ? new Date(lastContact).toLocaleDateString() : 'N/A',
    daysSinceContact:    daysSinceContact !== null ? String(daysSinceContact) : 'N/A',
    // Church
    churchName:          client?.name ?? '',
    // Worker
    workerName:          worker?.name ?? '',
    workerPhone:         worker?.phone ?? '',
    workerEmail:         worker?.email ?? '',
    // Mentor
    mentorName:          mentor?.name ?? '',
    mentorPhone:         mentor?.phone ?? '',
    // Fellowship
    fellowshipName,
  }
}

/**
 * Replace {{variable}} placeholders in a template string using a pre-built context map.
 * Falls back gracefully — unknown variables are left as-is.
 */
function replaceVariables(template: string, context: Record<string, string>): string {
  if (!template) return ''
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(context, key) ? context[key] : match
  )
}

/**
 * Process triggers for a convert
 */
export async function processTriggers(
  clientId: string,
  convertId: string,
  triggerType: TriggerType,
  triggerData?: Record<string, unknown>
): Promise<void> {
  const sequences = await prisma.sequence.findMany({
    where: { clientId, triggerType, isActive: true }
  })

  for (const sequence of sequences) {
    let triggerConfig: Record<string, unknown> = {}
    try { triggerConfig = JSON.parse(sequence.triggerConfig || '{}') } catch { triggerConfig = {} }
    
    // Check if trigger conditions match
    if (shouldTrigger(triggerType, triggerConfig, triggerData)) {
      await enrollConvert(sequence.id, convertId)
    }
  }
}

/**
 * Check if trigger conditions are met
 */
function shouldTrigger(
  triggerType: TriggerType,
  config: Record<string, unknown>,
  data?: Record<string, unknown>
): boolean {
  switch (triggerType) {
    case 'new_convert':
      return true // Always trigger for new converts

    case 'stage_change':
      if (config.fromStage && data?.fromStage !== config.fromStage) return false
      if (config.toStage && data?.toStage !== config.toStage) return false
      return true

    case 'score_drop':
      if (config.threshold && typeof data?.dropAmount === 'number') {
        return data.dropAmount >= (config.threshold as number)
      }
      return false

    case 'tag_added':
      return config.tagName ? data?.tagName === config.tagName : true

    case 'milestone_reached':
      return config.milestoneId ? data?.milestoneId === config.milestoneId : true

    default:
      return false
  }
}

/**
 * Pause an enrollment
 */
export async function pauseEnrollment(enrollmentId: string): Promise<void> {
  await prisma.sequenceEnrollment.update({
    where: { id: enrollmentId },
    data: { status: 'paused' }
  })
}

/**
 * Resume a paused enrollment
 */
export async function resumeEnrollment(enrollmentId: string): Promise<void> {
  await prisma.sequenceEnrollment.update({
    where: { id: enrollmentId },
    data: { status: 'active' }
  })
}

/**
 * Cancel an enrollment
 */
export async function cancelEnrollment(enrollmentId: string): Promise<void> {
  await prisma.sequenceEnrollment.update({
    where: { id: enrollmentId },
    data: { status: 'cancelled' }
  })
}

/**
 * Get sequence statistics
 */
export async function getSequenceStats(sequenceId: string) {
  const [enrollments, executions] = await Promise.all([
    prisma.sequenceEnrollment.groupBy({
      by: ['status'],
      where: { sequenceId },
      _count: { id: true }
    }),
    prisma.sequenceExecution.groupBy({
      by: ['status'],
      where: { enrollment: { sequenceId } },
      _count: { id: true }
    })
  ])

  return {
    enrollments: Object.fromEntries(enrollments.map(e => [e.status, e._count.id])),
    executions: Object.fromEntries(executions.map(e => [e.status, e._count.id]))
  }
}

/**
 * Process pending sequence executions (for cron job)
 */
export async function processPendingExecutions(): Promise<number> {
  // Find enrollments that need to move to next step
  const pendingEnrollments = await prisma.sequenceEnrollment.findMany({
    where: { status: 'active' },
    include: {
      sequence: {
        include: { steps: { orderBy: { order: 'asc' } } }
      }
    }
  })

  let processed = 0
  for (const enrollment of pendingEnrollments) {
    const currentStep = enrollment.sequence.steps[enrollment.currentStep]
    if (!currentStep) continue

    // Check if delay has passed
    const lastExecution = await prisma.sequenceExecution.findFirst({
      where: { enrollmentId: enrollment.id },
      orderBy: { executedAt: 'desc' }
    })

    if (lastExecution && currentStep.delayHours > 0) {
      const nextTime = new Date(lastExecution.executedAt || 0)
      nextTime.setHours(nextTime.getHours() + currentStep.delayHours)

      if (new Date() >= nextTime) {
        await executeNextStep(enrollment.id)
        processed++
      }
    }
  }

  return processed
}
