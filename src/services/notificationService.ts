/**
 * Notification Service
 * Handles in-app notifications, push notifications, and email alerts
 */

import { db as prisma } from '@/lib/db'

export interface NotificationPayload {
  userId: string
  type: 'alert' | 'task' | 'message' | 'system' | 'achievement'
  title: string
  message: string
  data?: Record<string, unknown>
}

/**
 * Create an in-app notification
 */
export async function createNotification(payload: NotificationPayload): Promise<void> {
  // Get user to find clientId
  const user = await prisma.user.findUnique({
    where: { id: payload.userId }
  })

  if (!user) return

  await prisma.notification.create({
    data: {
      clientId: user.clientId,
      userId: payload.userId,
      type: payload.type,
      title: payload.title,
      message: payload.message,
      data: payload.data ? JSON.stringify(payload.data) : null
    }
  })
}

/**
 * Create notifications for multiple users
 */
export async function createBulkNotifications(
  userIds: string[],
  payload: Omit<NotificationPayload, 'userId'>
): Promise<void> {
  for (const userId of userIds) {
    await createNotification({ ...payload, userId })
  }
}

/**
 * Get unread notifications for a user
 */
export async function getUnreadNotifications(userId: string, limit = 20) {
  return prisma.notification.findMany({
    where: { userId, readAt: null },
    orderBy: { createdAt: 'desc' },
    take: limit
  })
}

/**
 * Get all notifications for a user
 */
export async function getNotifications(userId: string, limit = 50) {
  return prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit
  })
}

/**
 * Mark notification as read
 */
export async function markNotificationRead(notificationId: string): Promise<void> {
  await prisma.notification.update({
    where: { id: notificationId },
    data: { readAt: new Date() }
  })
}

/**
 * Mark all notifications as read for a user
 */
export async function markAllNotificationsRead(userId: string): Promise<void> {
  await prisma.notification.updateMany({
    where: { userId, readAt: null },
    data: { readAt: new Date() }
  })
}

/**
 * Get unread count for a user
 */
export async function getUnreadCount(userId: string): Promise<number> {
  return prisma.notification.count({
    where: { userId, readAt: null }
  })
}

/**
 * Delete old notifications (cleanup)
 */
export async function deleteOldNotifications(daysOld = 90): Promise<number> {
  const cutoff = new Date()
  cutoff.setDate(cutoff.getDate() - daysOld)

  const result = await prisma.notification.deleteMany({
    where: { createdAt: { lt: cutoff } }
  })

  return result.count
}

// ============================================
// Push Notification Integration (Placeholder)
// ============================================

/**
 * Register a push token for a user
 */
export async function registerPushToken(
  clientId: string,
  userId: string,
  token: string,
  platform: 'ios' | 'android' | 'web',
  deviceId?: string
): Promise<void> {
  // Deactivate existing tokens for this device
  if (deviceId) {
    await prisma.pushToken.updateMany({
      where: { deviceId, isActive: true },
      data: { isActive: false }
    })
  }

  // Create or update token
  await prisma.pushToken.upsert({
    where: { token },
    create: {
      clientId,
      userId,
      token,
      platform,
      deviceId,
      isActive: true
    },
    update: {
      userId,
      platform,
      deviceId,
      isActive: true,
      updatedAt: new Date()
    }
  })
}

/**
 * Unregister a push token
 */
export async function unregisterPushToken(token: string): Promise<void> {
  await prisma.pushToken.update({
    where: { token },
    data: { isActive: false }
  })
}

/**
 * Send push notification (placeholder for FCM integration)
 */
export async function sendPushNotification(
  userId: string,
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<{ sent: number; failed: number }> {
  // Get active push tokens for user
  const tokens = await prisma.pushToken.findMany({
    where: { userId, isActive: true }
  })

  if (tokens.length === 0) {
    return { sent: 0, failed: 0 }
  }

  // TODO: Integrate with Firebase Cloud Messaging
  // For now, just log the notification
  console.log(`[Push Notification] User: ${userId}, Title: ${title}, Body: ${body}`)

  // Placeholder - in production, send via FCM
  // const message = {
  //   notification: { title, body },
  //   data: data || {},
  //   tokens: tokens.map(t => t.token)
  // }
  // const response = await admin.messaging().sendMulticast(message)

  return { sent: tokens.length, failed: 0 }
}

/**
 * Send push notification to all users in a client
 */
export async function broadcastPushNotification(
  clientId: string,
  title: string,
  body: string,
  data?: Record<string, unknown>
): Promise<{ sent: number; failed: number }> {
  const tokens = await prisma.pushToken.findMany({
    where: { clientId, isActive: true }
  })

  if (tokens.length === 0) {
    return { sent: 0, failed: 0 }
  }

  // TODO: Integrate with Firebase Cloud Messaging
  console.log(`[Broadcast] Client: ${clientId}, Title: ${title}, Body: ${body}`)

  return { sent: tokens.length, failed: 0 }
}

// ============================================
// Email Notification (Placeholder)
// ============================================

/**
 * Send email notification (placeholder for SendGrid/SES integration)
 */
export async function sendEmailNotification(
  to: string,
  subject: string,
  body: string,
  html?: string
): Promise<boolean> {
  // TODO: Integrate with SendGrid or AWS SES
  console.log(`[Email] To: ${to}, Subject: ${subject}`)
  
  // Placeholder - in production, send via email provider
  // const msg = {
  //   to,
  //   from: 'notifications@dependify.com',
  //   subject,
  //   text: body,
  //   html: html || body
  // }
  // await sgMail.send(msg)

  return true
}

/**
 * Send email notification to user
 */
export async function sendUserEmail(
  userId: string,
  subject: string,
  body: string,
  html?: string
): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId }
  })

  if (!user?.email) return false

  return sendEmailNotification(user.email, subject, body, html)
}
