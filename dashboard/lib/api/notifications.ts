import { apiClient } from './client';

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'appointment' | 'consultation' | 'prescription' | 'diagnosis' | 'lab_result' | 'message' | 'system';
  href?: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationsResponse {
  notifications: AppNotification[];
  unreadCount: number;
  total: number;
}

/**
 * Fetch notifications for the current user
 * @param limit - Maximum number of notifications to fetch (default: 20)
 */
export async function fetchNotifications(limit = 20): Promise<NotificationsResponse> {
  try {
    const response = await apiClient<NotificationsResponse>('/notifications', {
      method: 'GET',
      params: { limit: limit.toString() },
    });
    return response;
  } catch (error) {
    console.error('Failed to fetch notifications:', error);
    return { notifications: [], unreadCount: 0, total: 0 };
  }
}

/**
 * Mark a specific notification as read
 * @param notificationId - ID of the notification to mark as read
 */
export async function markNotificationRead(notificationId: string): Promise<void> {
  try {
    await apiClient(`/notifications/${notificationId}/read`, {
      method: 'PATCH',
    });
  } catch (error) {
    console.error('Failed to mark notification as read:', error);
    throw error;
  }
}

/**
 * Mark all notifications as read for the current user
 */
export async function markAllNotificationsRead(): Promise<void> {
  try {
    await apiClient('/notifications/read-all', {
      method: 'PATCH',
    });
  } catch (error) {
    console.error('Failed to mark all notifications as read:', error);
    throw error;
  }
}

/**
 * Create a new notification (typically for testing or admin use)
 * @param data - Notification data
 */
export async function createNotification(data: {
  userId: string;
  title: string;
  message: string;
  type: AppNotification['type'];
  href?: string;
}): Promise<AppNotification> {
  try {
    const response = await apiClient<AppNotification>('/notifications', {
      method: 'POST',
      body: data,
    });
    return response;
  } catch (error) {
    console.error('Failed to create notification:', error);
    throw error;
  }
}

/**
 * Delete a notification
 * @param notificationId - ID of the notification to delete
 */
export async function deleteNotification(notificationId: string): Promise<void> {
  try {
    await apiClient(`/notifications/${notificationId}`, {
      method: 'DELETE',
    });
  } catch (error) {
    console.error('Failed to delete notification:', error);
    throw error;
  }
}
