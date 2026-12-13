import { ObjectId } from 'mongodb';

export type NotificationType =
  | 'deposit'
  | 'withdrawal'
  | 'roi'
  | 'investment'
  | 'system'
  | 'gift'
  | 'gift_card'
  | 'redeem_xp'
  | 'other_withdrawal';

export interface AppNotification {
  _id?: ObjectId;
  userId: ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
  isRead: boolean;
  createdAt: Date;
}

export const createNotification = (notificationData: {
  userId: ObjectId;
  type: NotificationType;
  title: string;
  message: string;
  data?: Record<string, any>;
}): Omit<AppNotification, '_id' | 'isRead' | 'createdAt'> => {
  return {
    userId: notificationData.userId,
    type: notificationData.type,
    title: notificationData.title,
    message: notificationData.message,
    data: notificationData.data,
  };
};
