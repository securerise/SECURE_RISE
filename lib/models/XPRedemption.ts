import { ObjectId } from 'mongodb';

export type XPType = 'daily' | 'achievement' | 'prediction' | 'referral';

export const XP_TYPE_LABELS: Record<XPType, string> = {
  daily: 'Daily Streak',
  achievement: 'Achievement',
  prediction: 'Prediction',
  referral: 'Referral',
};

export interface XPRedemption {
  _id?: ObjectId;
  userId: ObjectId;
  xpType: XPType;
  xpAmount: number;
  usdtAmount: number;
  conversionRate: number; // e.g., 0.02 for 100 XP = $2
  transactionId: string;
  status: 'completed' | 'failed';
  createdAt: Date;
  updatedAt: Date;
}

export const createDefaultXPRedemption = (redemptionData: {
  userId: ObjectId;
  xpType: XPType;
  xpAmount: number;
  usdtAmount: number;
  conversionRate: number;
  transactionId: string;
}): Omit<XPRedemption, '_id' | 'createdAt' | 'updatedAt'> => {
  return {
    userId: redemptionData.userId,
    xpType: redemptionData.xpType,
    xpAmount: redemptionData.xpAmount,
    usdtAmount: redemptionData.usdtAmount,
    conversionRate: redemptionData.conversionRate,
    transactionId: redemptionData.transactionId,
    status: 'completed',
  };
};
