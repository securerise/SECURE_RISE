import { ObjectId } from 'mongodb';

export interface CryptoAddress {
  id: string;
  crypto: {
    name: string;
    symbol: string;
    icon: string;
  };
  address: string;
}

export interface LinkedAccount {
  id: string;
  email: string;
  fullName?: string;
  username?: string;
  profileImage?: string;
  isActive: boolean;
  addedAt: string;
}

export interface User {
  _id?: ObjectId;
  username: string;
  email: string;
  password: string;
  accountBalance: number;
  demoTradingBalance: number;
  liveTradingBalance: number;
  welcomeBonus: number;
  totalProfits: number;
  totalWithdrawal: number;
  totalDeposit: number;
  giftPercents: number;
  role: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  profileImage?: string;
  coverImage?: string;
  fullName?: string;
  phone?: string;
  country?: string;
  cryptoAddresses?: CryptoAddress[];
  linkedAccounts?: LinkedAccount[];
  referrals?: ObjectId[]; // IDs of users who registered via this user's referral link
}

export const createDefaultUser = (userData: {
  username: string;
  email: string;
  password: string;
}): Omit<User, '_id' | 'createdAt' | 'updatedAt'> => {
  return {
    username: userData.username,
    email: userData.email,
    password: userData.password,
    accountBalance: 20, // Welcome bonus
    demoTradingBalance: 10000,
    liveTradingBalance: 0,
    welcomeBonus: 20,
    totalProfits: 0,
    totalWithdrawal: 0,
    totalDeposit: 0,
    giftPercents: 0,
    role: ['user'],
    isActive: true,
    profileImage: '/favicon.ico',
    coverImage: `/BANNER_IMG/banner${1 + Math.floor(Math.random() * 8)}.jfif`,
  };
};
