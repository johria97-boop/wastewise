/**
 * notificationService.ts — Notification creation and dispatch
 */
import { query, isDatabaseAvailable } from "../config/database.js";
import type { NotificationType, NotificationSeverity } from "../models/index.js";

export interface CreateNotificationInput {
  type: NotificationType;
  title: string;
  body: string;
  severity: NotificationSeverity;
  targetRole?: string;
  targetUserId?: string;
}

export async function createNotification(input: CreateNotificationInput): Promise<boolean> {
  if (!isDatabaseAvailable()) {
    console.log(`[NOTIFICATION] ${input.severity.toUpperCase()}: ${input.title}`);
    return false;
  }

  const result = await query(
    `INSERT INTO notifications (type, title, body, severity, target_role, target_user_id, read, created_at)
     VALUES ($1, $2, $3, $4, $5, $6, false, NOW())`,
    [
      input.type,
      input.title,
      input.body,
      input.severity,
      input.targetRole ?? null,
      input.targetUserId ?? null,
    ],
  );

  return result !== null;
}

export async function markRead(notificationId: string): Promise<boolean> {
  if (!isDatabaseAvailable()) return false;
  const result = await query(
    `UPDATE notifications SET read = true WHERE id = $1`,
    [notificationId],
  );
  return result !== null;
}
