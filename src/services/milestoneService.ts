/**
 * Milestone Verification Service
 *
 * Handles the full lifecycle of convert milestone submissions:
 *   submit  → create ConvertMilestone (pending) + verification Task + Notification
 *   verify  → update status, award points, notify submitter
 *   reject  → update status, notify submitter with reason
 */

import { db as prisma } from '@/lib/db'
import { createNotification } from './notificationService'
import { GamificationService } from './gamification'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SubmitMilestoneInput {
  convertId:   string
  milestoneId: string
  submittedBy: string  // userId of the worker submitting
  notes?:      string
}

export interface VerifyMilestoneInput {
  achievementId: string
  verifiedBy:    string   // userId of the verifier
  status:        'verified' | 'rejected'
  notes?:        string
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Find the best verifier for a milestone.
 * - Foundation class milestones → class_teacher first, then pastor
 * - All others → pastor first, then admin
 */
async function findVerifier(
  clientId: string,
  milestoneCategory: string | null
): Promise<string | null> {
  const roleChain =
    milestoneCategory === 'foundation_class'
      ? ['class_teacher', 'pastor', 'admin']
      : ['pastor', 'admin']

  for (const roleName of roleChain) {
    const role = await prisma.role.findFirst({
      where: { clientId, name: roleName },
    })
    if (!role) continue

    const userRole = await prisma.userRole.findFirst({
      where:   { clientId, roleId: role.id },
      include: { user: { select: { id: true, isActive: true } } },
    })
    if (userRole?.user?.isActive) return userRole.user.id
  }

  return null
}

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Submit a milestone achievement for verification.
 *
 * Creates a ConvertMilestone with status='pending', then auto-creates a
 * verification Task and Notification for the appropriate verifier.
 */
export async function submitMilestone(
  input: SubmitMilestoneInput
): Promise<{ achievementId: string; verifierUserId: string | null }> {
  const { convertId, milestoneId, submittedBy, notes } = input

  // Fetch convert + milestone in parallel
  const [convert, milestone] = await Promise.all([
    prisma.convert.findUnique({
      where:  { id: convertId },
      select: { id: true, clientId: true, firstName: true, lastName: true },
    }),
    prisma.milestone.findUnique({
      where:  { id: milestoneId },
      select: { id: true, name: true, category: true },
    }),
  ])

  if (!convert || !milestone) {
    throw new Error('Convert or Milestone not found')
  }

  // Prevent duplicate pending submissions
  const existing = await prisma.convertMilestone.findFirst({
    where: {
      convertId,
      milestoneId,
      status: { in: ['pending', 'verified'] },
    },
  })
  if (existing) {
    return { achievementId: existing.id, verifierUserId: null }
  }

  // Create the ConvertMilestone record
  const achievement = await prisma.convertMilestone.create({
    data: {
      convertId,
      milestoneId,
      achievedAt: new Date(),
      verifiedBy: null,
      notes:      notes ?? null,
      status:     'pending',
    },
  })

  // Find appropriate verifier
  const verifierUserId = await findVerifier(convert.clientId, milestone.category ?? null)

  const convertName  = `${convert.firstName} ${convert.lastName}`
  const milestoneName = milestone.name

  if (verifierUserId) {
    // Create a verification Task for the verifier
    const dueDate = new Date()
    dueDate.setDate(dueDate.getDate() + 3) // Due in 3 days

    await prisma.task.create({
      data: {
        clientId:    convert.clientId,
        convertId,
        userId:      verifierUserId,
        title:       `Verify milestone: "${milestoneName}" for ${convertName}`,
        description: notes
          ? `Submitted notes: ${notes}\n\nPlease verify whether ${convertName} has truly achieved this milestone.`
          : `Please verify whether ${convertName} has truly achieved the "${milestoneName}" milestone.`,
        priority:    'high',
        dueDate,
        metadata:    JSON.stringify({ type: 'milestone_verification', achievementId: achievement.id }),
      },
    })

    // Notify the verifier
    await createNotification({
      userId:  verifierUserId,
      type:    'task',
      title:   `Milestone verification needed: ${milestoneName}`,
      message: `${convertName} has been submitted for the "${milestoneName}" milestone. Please review and verify.`,
      data:    { achievementId: achievement.id, convertId, milestoneId },
    })
  }

  return { achievementId: achievement.id, verifierUserId }
}

/**
 * Verify or reject a pending milestone achievement.
 *
 * On verification: awards gamification points to the submitting worker and
 * notifies them of the approval. On rejection: notifies them with the reason.
 */
export async function verifyMilestone(input: VerifyMilestoneInput): Promise<void> {
  const { achievementId, verifiedBy, status, notes } = input

  const achievement = await prisma.convertMilestone.findUnique({
    where:   { id: achievementId },
    include: {
      convert:   { select: { id: true, clientId: true, firstName: true, lastName: true } },
      milestone: { select: { name: true } },
    },
  })

  if (!achievement) throw new Error('Achievement not found')
  if (achievement.status !== 'pending') {
    throw new Error(`Achievement is already ${achievement.status}`)
  }

  // Update the ConvertMilestone record
  await prisma.convertMilestone.update({
    where: { id: achievementId },
    data:  {
      status:     status,
      verifiedBy: verifiedBy,
      notes:      notes ? `${achievement.notes ?? ''}\nVerifier: ${notes}`.trim() : achievement.notes,
    },
  })

  const convertName   = `${achievement.convert.firstName} ${achievement.convert.lastName}`
  const milestoneName = achievement.milestone?.name ?? 'Milestone'

  if (status === 'verified') {
    // Find the worker who submitted (via Task lookup)
    const task = await prisma.task.findFirst({
      where: {
        metadata: { contains: achievementId },
        status:   { not: 'completed' },
      },
      select: { id: true },
    })
    if (task) {
      await prisma.task.update({
        where: { id: task.id },
        data:  { status: 'completed', completedAt: new Date() },
      })
    }

    // Award gamification points to the convert's assigned worker
    const convert = await prisma.convert.findUnique({
      where:  { id: achievement.convertId },
      select: { assignedWorkerId: true, clientId: true },
    })

    if (convert?.assignedWorkerId) {
      await GamificationService.awardPoints(
        convert.assignedWorkerId,
        convert.clientId,
        'milestone_achieved',
        achievementId
      )

      await createNotification({
        userId:  convert.assignedWorkerId,
        type:    'achievement',
        title:   `Milestone verified: ${milestoneName}`,
        message: `The "${milestoneName}" milestone for ${convertName} has been verified! You've earned points.`,
        data:    { achievementId, convertId: achievement.convertId },
      })
    }
  } else {
    // Rejected — notify assigned worker
    const convert = await prisma.convert.findUnique({
      where:  { id: achievement.convertId },
      select: { assignedWorkerId: true },
    })

    if (convert?.assignedWorkerId) {
      await createNotification({
        userId:  convert.assignedWorkerId,
        type:    'system',
        title:   `Milestone rejected: ${milestoneName}`,
        message: notes
          ? `The "${milestoneName}" milestone for ${convertName} was not verified. Reason: ${notes}`
          : `The "${milestoneName}" milestone for ${convertName} was not verified.`,
        data: { achievementId, convertId: achievement.convertId },
      })
    }
  }
}
