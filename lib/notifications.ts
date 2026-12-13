import { ObjectId } from 'mongodb';
import { connectToDatabase } from '@/lib/mongodb';
import { createNotification, NotificationType } from '@/lib/models/Notification';

/**
 * Inserts a notification document for a user.
 * Never throws — notification failures must not break the action that triggered them.
 */
export const notifyUser = async (
  userId: ObjectId | string,
  type: NotificationType,
  title: string,
  message: string,
  data?: Record<string, any>
): Promise<void> => {
  try {
    const db = await connectToDatabase();
    await db.collection('notifications').insertOne({
      ...createNotification({
        userId: typeof userId === 'string' ? new ObjectId(userId) : userId,
        type,
        title,
        message,
        data,
      }),
      isRead: false,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
};
