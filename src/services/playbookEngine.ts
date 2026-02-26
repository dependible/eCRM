/**
 * Playbook System
 * Retention playbooks with step-by-step guidance for workers
 */

import { db as prisma } from '@/lib/db'

export interface PlaybookStep {
  order: number
  title: string
  description: string
  conversationScript?: string
  expectedOutcome?: string
  estimatedMinutes?: number
  tips?: string[]
}

export interface Playbook {
  id: string
  name: string
  description: string
  triggerCondition: string
  category: string
  steps: PlaybookStep[]
}

// Default playbooks
export const DEFAULT_PLAYBOOKS: Playbook[] = [
  {
    id: 'missed-service',
    name: 'Missed Service Follow-Up',
    description: 'Guide for reaching out to converts who missed a service',
    triggerCondition: 'missed_service',
    category: 'follow-up',
    steps: [
      {
        order: 1,
        title: 'Send Check-In Message',
        description: 'Send a warm, non-judgmental message asking how they are doing',
        conversationScript: `Hi {{firstName}}, I hope you're doing well! I noticed we missed you at service today and just wanted to check in on you. Is everything okay? We'd love to see you next time!`,
        expectedOutcome: 'Convert responds and shares their situation',
        estimatedMinutes: 5,
        tips: [
          'Keep the tone warm and caring, not accusatory',
          'Send within 24 hours of the missed service',
          'Personalize with their name and any relevant details'
        ]
      },
      {
        order: 2,
        title: 'Follow-Up Call',
        description: 'If no response to message, make a personal call',
        conversationScript: `Hi {{firstName}}, this is {{workerName}} from {{churchName}}. I sent a message earlier but wanted to hear your voice. How are you doing? Is there anything we can help with?`,
        expectedOutcome: 'Convert answers and you understand their situation',
        estimatedMinutes: 10,
        tips: [
          'Call at optimal contact time if known',
          'Be prepared to listen more than talk',
          'Have prayer points ready'
        ]
      },
      {
        order: 3,
        title: 'Arrange Visit (If Needed)',
        description: 'For ongoing concerns, arrange a home visit',
        conversationScript: `{{firstName}}, I'd love to come visit you and pray with you in person. Would {{day}} at {{time}} work for you?`,
        expectedOutcome: 'Visit scheduled or convert agrees to return to service',
        estimatedMinutes: 15,
        tips: [
          'Bring a small gift if appropriate',
          'Coordinate with their assigned mentor if they have one',
          'Follow up after the visit'
        ]
      }
    ]
  },
  {
    id: 'new-convert',
    name: 'New Convert Welcome',
    description: 'First 30 days journey for new converts',
    triggerCondition: 'new_convert',
    category: 'onboarding',
    steps: [
      {
        order: 1,
        title: 'Welcome Call (Day 1)',
        description: 'Call within 24 hours of their decision',
        conversationScript: `Hi {{firstName}}, this is {{workerName}} from {{churchName}}! I wanted to personally welcome you to our family. Your decision means so much to us. Do you have a moment to chat?`,
        expectedOutcome: 'Welcome the convert and answer initial questions',
        estimatedMinutes: 15,
        tips: [
          'Express genuine joy for their decision',
          'Ask about their story - how did they come to this decision?',
          'Answer any immediate questions they have'
        ]
      },
      {
        order: 2,
        title: 'Share Next Steps (Day 2-3)',
        description: 'Inform about foundation classes and fellowship',
        conversationScript: `{{firstName}}, I wanted to share some next steps to help you grow in your new faith. We have foundation classes that explain the basics, and house fellowships where you can connect with others. Would you like me to tell you more?`,
        expectedOutcome: 'Convert enrolls in foundation class and joins a fellowship',
        estimatedMinutes: 10
      },
      {
        order: 3,
        title: 'Assign Mentor (Day 7)',
        description: 'Connect convert with a spiritual mentor',
        conversationScript: `{{firstName}}, I'd like to introduce you to {{mentorName}}, who will be walking alongside you in your journey. They're a wonderful person who has helped many new believers grow.`,
        expectedOutcome: 'Mentor relationship established',
        estimatedMinutes: 10
      },
      {
        order: 4,
        title: 'Check-In Call (Day 14)',
        description: 'Two-week check-in on their journey',
        conversationScript: `Hi {{firstName}}! It's been two weeks since you joined us. How has your journey been? Have you started the foundation classes? Any questions or challenges?`,
        expectedOutcome: 'Understand their progress and address any concerns',
        estimatedMinutes: 15
      },
      {
        order: 5,
        title: 'First Month Review (Day 30)',
        description: 'Celebrate one month and review progress',
        conversationScript: `{{firstName}}, can you believe it's been a month! I'm so glad you're part of our family. Let's review how things are going - classes, fellowship, any challenges?`,
        expectedOutcome: 'Convert feels supported and continues engagement',
        estimatedMinutes: 20
      }
    ]
  },
  {
    id: 'low-health-score',
    name: 'Critical Health Score Intervention',
    description: 'Intervention for converts with health score below 40',
    triggerCondition: 'health_score_critical',
    category: 'intervention',
    steps: [
      {
        order: 1,
        title: 'Immediate Review',
        description: 'Review convert profile and understand the factors',
        conversationScript: null,
        expectedOutcome: 'Understand why health score is low',
        estimatedMinutes: 10,
        tips: [
          'Check last contact date',
          'Review attendance pattern',
          'Check for any major life events',
          'Review class enrollment status'
        ]
      },
      {
        order: 2,
        title: 'Urgent Contact Attempt',
        description: 'Make immediate contact via phone',
        conversationScript: `Hi {{firstName}}, I'm calling to check on you. We've noticed we haven't connected in a while and wanted to make sure you're okay. Is now a good time to talk?`,
        expectedOutcome: 'Reach the convert and understand their situation',
        estimatedMinutes: 15
      },
      {
        order: 3,
        title: 'Escalate to Leader',
        description: 'If unable to reach, escalate to zone leader',
        conversationScript: null,
        expectedOutcome: 'Leader is aware and can assist',
        estimatedMinutes: 5
      },
      {
        order: 4,
        title: 'Schedule Home Visit',
        description: 'For critical cases, arrange a home visit',
        conversationScript: `{{firstName}}, we'd love to come visit you. We care about you and want to make sure you're okay. Can we come by this week?`,
        expectedOutcome: 'Visit scheduled',
        estimatedMinutes: 10
      }
    ]
  },
  {
    id: 'no-contact',
    name: 'No Contact Recovery',
    description: 'Re-engagement for converts with no contact in 14+ days',
    triggerCondition: 'no_contact_days',
    category: 'follow-up',
    steps: [
      {
        order: 1,
        title: 'Send Personal Message',
        description: 'Reach out with a personal, caring message',
        conversationScript: `Hi {{firstName}}, I've been thinking about you and wanted to reach out. It's been a while since we connected. How are you doing? Is everything okay?`,
        expectedOutcome: 'Convert responds',
        estimatedMinutes: 5
      },
      {
        order: 2,
        title: 'Make Phone Call',
        description: 'If no response to message, call directly',
        conversationScript: `Hi {{firstName}}, this is {{workerName}}. I sent a message earlier but wanted to hear your voice. How are things going?`,
        expectedOutcome: 'Convert answers the phone',
        estimatedMinutes: 10
      },
      {
        order: 3,
        title: 'Alternative Contact',
        description: 'Try alternative contact methods or family members',
        conversationScript: null,
        expectedOutcome: 'Get a response through alternative means',
        estimatedMinutes: 15,
        tips: [
          'Try WhatsApp if SMS failed',
          'Contact family members if available',
          'Check with fellowship leader'
        ]
      }
    ]
  }
]

/**
 * Map a DB Playbook row (with steps) to the Playbook interface.
 */
function mapDbPlaybook(dbPlaybook: {
  id: string
  name: string
  description: string | null
  category: string
  targetStages: string | null
  steps: {
    order: number
    title: string
    description: string
    instructions: string
    actionType: string | null
    actionConfig: string | null
    estimatedTime: number | null
  }[]
}): Playbook {
  return {
    id: dbPlaybook.id,
    name: dbPlaybook.name,
    description: dbPlaybook.description ?? '',
    triggerCondition: dbPlaybook.category,
    category: dbPlaybook.category,
    steps: dbPlaybook.steps
      .sort((a, b) => a.order - b.order)
      .map(s => ({
        order: s.order,
        title: s.title,
        description: s.description,
        conversationScript: s.instructions,
        estimatedMinutes: s.estimatedTime ?? undefined,
      })),
  }
}

/**
 * Get playbooks for a client.
 * Returns client-specific playbooks from the DB when available,
 * otherwise falls back to the built-in DEFAULT_PLAYBOOKS.
 */
export async function getPlaybooks(clientId: string): Promise<Playbook[]> {
  try {
    const dbPlaybooks = await prisma.playbook.findMany({
      where: { clientId, isActive: true },
      include: {
        steps: {
          select: {
            order: true,
            title: true,
            description: true,
            instructions: true,
            actionType: true,
            actionConfig: true,
            estimatedTime: true,
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    })
    if (dbPlaybooks.length > 0) {
      return dbPlaybooks.map(mapDbPlaybook)
    }
  } catch (err) {
    console.error('[PlaybookEngine] Failed to fetch playbooks from DB, using defaults:', err)
  }
  return DEFAULT_PLAYBOOKS
}

/**
 * Get a specific playbook by trigger condition
 */
export async function getPlaybookByTrigger(triggerCondition: string): Promise<Playbook | undefined> {
  return DEFAULT_PLAYBOOKS.find(p => p.triggerCondition === triggerCondition)
}

/**
 * Get recommended playbook for a convert based on their status
 */
export async function getRecommendedPlaybook(convertId: string): Promise<Playbook | null> {
  const convert = await prisma.convert.findUnique({
    where: { id: convertId },
    include: {
      interactions: { orderBy: { createdAt: 'desc' }, take: 1 }
    }
  })

  if (!convert) return null

  // Check conditions in priority order
  if (convert.healthScore < 40) {
    return getPlaybookByTrigger('health_score_critical')
  }

  if (convert.stage === 'new') {
    return getPlaybookByTrigger('new_convert')
  }

  if (convert.interactions[0]) {
    const daysSinceContact = Math.floor(
      (Date.now() - new Date(convert.interactions[0].createdAt).getTime()) / (1000 * 60 * 60 * 24)
    )
    if (daysSinceContact >= 14) {
      return getPlaybookByTrigger('no_contact_days')
    }
  }

  return null
}

/**
 * Log playbook step completion as an interaction.
 * Accepts the worker's userId and the convert's clientId so the record
 * is properly attributed instead of using the placeholder 'system' values.
 */
export async function logPlaybookStep(
  convertId: string,
  playbookId: string,
  stepOrder: number,
  notes?: string,
  userId?: string,
  clientId?: string
): Promise<void> {
  // Resolve clientId from the convert if not provided
  let resolvedClientId = clientId
  if (!resolvedClientId) {
    const convert = await prisma.convert.findUnique({
      where: { id: convertId },
      select: { clientId: true }
    })
    resolvedClientId = convert?.clientId ?? 'unknown'
  }

  await prisma.interaction.create({
    data: {
      clientId: resolvedClientId,
      convertId,
      userId: userId ?? null,
      channel: 'in_person',
      direction: 'outbound',
      content: `Playbook "${playbookId}" — Step ${stepOrder} completed.${notes ? ` ${notes}` : ''}`,
      metadata: JSON.stringify({ playbookId, stepOrder, type: 'playbook_step' })
    }
  })
}
