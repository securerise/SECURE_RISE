import { NextRequest, NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import clientPromise from '@/lib/mongodb';
import jwt from 'jsonwebtoken';
import { User } from '@/lib/models/User';
import { Target, CreditCard, TrendingUp, Zap } from 'lucide-react';

export async function GET(request: NextRequest) {
  try {
    // Get token from cookies
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'No auth token found' },
        { status: 401 }
      );
    }

    // Verify JWT token
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as any;
    } catch (error) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    if (!decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      );
    }

    // Connect to database
    const client = await clientPromise;
    const db = client.db('secure-rise');
    const usersCollection = db.collection('users');

    // Check if user is admin
    const user = await usersCollection.findOne({ _id: new ObjectId(decoded.userId) }) as User;
    
    if (!user || !user.role.includes('admin')) {
      return NextResponse.json(
        { success: false, message: 'Access denied' },
        { status: 403 }
      );
    }

    // Get dashboard statistics
    const totalUsers = await usersCollection.countDocuments({ role: 'user' });
    const activeUsers = await usersCollection.countDocuments({ role: 'user', isActive: true });
    const blockedUsers = await usersCollection.countDocuments({ role: 'user', isActive: false });

    // Calculate financial statistics
    const financialStats = await usersCollection.aggregate([
      { $match: { role: 'user' } },
      {
        $group: {
          _id: null,
          totalDeposit: { $sum: '$totalDeposit' },
          totalWithdrawal: { $sum: '$totalWithdrawal' },
          totalProfits: { $sum: '$totalProfits' },
          accountBalance: { $sum: '$accountBalance' }
        }
      }
    ]).toArray();

    const stats = financialStats[0] || {
      totalDeposit: 0,
      totalWithdrawal: 0,
      totalProfits: 0,
      accountBalance: 0
    };

    // Get real deposit transactions
    const depositsCollection = db.collection('deposits');
    const deposits = await depositsCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    // Calculate pending deposits amount
    const pendingDepositsData = await depositsCollection.find({ status: 'pending' }).toArray();
    const pendingDepositsTotal = pendingDepositsData.reduce((sum, deposit) => sum + deposit.amount, 0);
    const pendingDepositsCount = pendingDepositsData.length;

    // Get total deposits count
    const totalDepositsCount = await depositsCollection.countDocuments();

    // Get user information for deposits
    const userIds = deposits.map(d => d.userId);
    const users = await usersCollection.find({ _id: { $in: userIds } }).toArray();
    const userMap: { [key: string]: any } = {};
    users.forEach(user => {
      userMap[user._id.toString()] = user;
    });

    // Get withdrawal transactions
    const withdrawalsCollection = db.collection('withdrawals');
    const withdrawals = await withdrawalsCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    // Calculate pending withdrawals amount
    const pendingWithdrawalsData = await withdrawalsCollection.find({ status: 'pending' }).toArray();
    const pendingWithdrawalsTotal = pendingWithdrawalsData.reduce((sum, withdrawal) => sum + withdrawal.amount, 0);
    const pendingWithdrawalsCount = pendingWithdrawalsData.length;

    // Calculate total approved withdrawals (payouts)
    const approvedWithdrawalsData = await withdrawalsCollection.find({ status: 'approved' }).toArray();
    const totalPayout = approvedWithdrawalsData.reduce((sum, withdrawal) => sum + withdrawal.amount, 0);
    const totalPayoutCount = approvedWithdrawalsData.length;

    // Get total withdrawals count
    const totalWithdrawalsCount = await withdrawalsCollection.countDocuments();

    // Get user information for withdrawals
    const withdrawalUserIds = withdrawals.map(w => w.userId);
    const withdrawalUsers = await usersCollection.find({ _id: { $in: withdrawalUserIds } }).toArray();
    const withdrawalUserMap: { [key: string]: any } = {};
    withdrawalUsers.forEach(user => {
      withdrawalUserMap[user._id.toString()] = user;
    });

    // Format withdrawal transactions
    const withdrawalTransactions = withdrawals.map(withdrawal => {
      const user = withdrawalUserMap[withdrawal.userId.toString()];
      const method = withdrawal.crypto?.symbol || withdrawal.method || 'Unknown';
      return {
        id: withdrawal.withdrawalId || withdrawal._id.toString(),
        type: `Withdrawal - ${method}`,
        amount: withdrawal.amount,
        status: withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1),
        user: user?.fullName || user?.username || 'Unknown User',
        email: user?.email || 'unknown@example.com',
        paymentMethod: method,
        createdAt: withdrawal.createdAt
      };
    });

    // Format deposit transactions
    const depositTransactions = deposits.map(deposit => {
      const user = userMap[deposit.userId.toString()];
      const method = deposit.paymentMethod || 'Unknown';
      let transactionType = 'Deposit';
      
      // Determine specific type based on payment method
      if (method.toLowerCase().includes('crypto') || method.toLowerCase().includes('usdt') || method.toLowerCase().includes('btc') || method.toLowerCase().includes('eth')) {
        transactionType = 'Crypto Deposit';
      } else if (method.toLowerCase().includes('bank') || method.toLowerCase().includes('transfer')) {
        transactionType = 'Bank Transfer';
      } else {
        transactionType = `Deposit - ${method}`;
      }
      
      return {
        id: deposit.transactionId || deposit._id.toString(),
        type: transactionType,
        amount: deposit.amount,
        status: deposit.status.charAt(0).toUpperCase() + deposit.status.slice(1),
        user: user?.fullName || user?.username || 'Unknown User',
        email: user?.email || 'unknown@example.com',
        paymentMethod: method,
        createdAt: deposit.createdAt
      };
    });

    // Get investment plans count
    const investmentsCollection = db.collection('investments');
    const investmentPlansCount = await investmentsCollection.countDocuments();

    // Get KYC submissions count
    const kycCollection = db.collection('kyc');
    const totalKycSubmissions = await kycCollection.countDocuments();

    // Get total gifts count
    const giftsCollection = db.collection('gifts');
    const totalGifts = await giftsCollection.countDocuments();

    // Get gift cards statistics
    const giftCardsCollection = db.collection('giftcards');
    const pendingGiftCards = await giftCardsCollection.countDocuments({ status: 'pending_review' });
    const approvedGiftCards = await giftCardsCollection.countDocuments({ status: 'approved' });
    const rejectedGiftCards = await giftCardsCollection.countDocuments({ status: 'rejected' });
    const totalGiftCardsCount = await giftCardsCollection.countDocuments();

    // Calculate gift card amounts
    const pendingGiftCardsData = await giftCardsCollection.find({ status: 'pending_review' }).toArray();
    const pendingGiftCardsTotal = pendingGiftCardsData.reduce((sum, card) => sum + (card.amount || 0), 0);
    const approvedGiftCardsData = await giftCardsCollection.find({ status: 'approved' }).toArray();
    const approvedGiftCardsTotal = approvedGiftCardsData.reduce((sum, card) => sum + (card.amount || 0), 0);

    // Get recent gift cards transactions
    const recentGiftCards = await giftCardsCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    // Get user information for gift cards
    const giftCardUserIds = recentGiftCards.map(g => g.userId);
    const giftCardUsers = await usersCollection.find({ _id: { $in: giftCardUserIds } }).toArray();
    const giftCardUserMap: { [key: string]: any } = {};
    giftCardUsers.forEach(user => {
      giftCardUserMap[user._id.toString()] = user;
    });

    // Format gift card transactions
    const giftCardTransactions = recentGiftCards.map(giftCard => {
      const user = giftCardUserMap[giftCard.userId.toString()];
      return {
        id: giftCard.transactionId,
        type: `Gift Card - ${giftCard.cardType}`,
        amount: giftCard.amount,
        status: giftCard.status.charAt(0).toUpperCase() + giftCard.status.slice(1),
        user: user?.fullName || user?.username || 'Unknown User',
        email: user?.email || 'unknown@example.com',
        paymentMethod: `${giftCard.cardType} (${giftCard.country})`,
        createdAt: giftCard.createdAt
      };
    });

    // Get user achievements count
    const userAchievementsCollection = db.collection('userachievements');
    const totalUserAchievements = await userAchievementsCollection.countDocuments();

    // Get total user XP
    const userXpCollection = db.collection('userxp');
    const userXpStats = await userXpCollection.aggregate([
      {
        $group: {
          _id: null,
          totalXP: { $sum: '$totalXP' }
        }
      }
    ]).toArray();
    const totalUserXP = userXpStats[0]?.totalXP || 0;

    // Get XP redemption statistics
    const xpRedemptionCollection = db.collection('xpredemptions');
    
    // Total completed redemptions
    const totalRedeemed = await xpRedemptionCollection.countDocuments({ status: 'completed' });
    
    // Total USDT redeemed (sum of usdtAmount for completed redemptions)
    const usdtRedeemedStats = await xpRedemptionCollection.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          totalUSDT: { $sum: '$usdtAmount' }
        }
      }
    ]).toArray();
    const totalUSDTRedeemed = usdtRedeemedStats[0]?.totalUSDT || 0;
    
    // Total XP redeemed (sum of xpAmount for completed redemptions)
    const xpRedeemedStats = await xpRedemptionCollection.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          totalXP: { $sum: '$xpAmount' }
        }
      }
    ]).toArray();
    const totalXPRedeemed = xpRedeemedStats[0]?.totalXP || 0;
    
    // Total Daily XP (sum of xpAmount where xpType is 'daily')
    const dailyXPStats = await xpRedemptionCollection.aggregate([
      { $match: { status: 'completed', xpType: 'daily' } },
      {
        $group: {
          _id: null,
          totalDailyXP: { $sum: '$xpAmount' }
        }
      }
    ]).toArray();
    const totalDailyXP = dailyXPStats[0]?.totalDailyXP || 0;
    const totalDailyXPCount = await xpRedemptionCollection.countDocuments({ status: 'completed', xpType: 'daily' });
    
    // Total Achievements XP (sum of xpAmount where xpType is 'achievement')
    const achievementXPStats = await xpRedemptionCollection.aggregate([
      { $match: { status: 'completed', xpType: 'achievement' } },
      {
        $group: {
          _id: null,
          totalAchievementXP: { $sum: '$xpAmount' }
        }
      }
    ]).toArray();
    const totalAchievementXP = achievementXPStats[0]?.totalAchievementXP || 0;
    const totalAchievementXPCount = await xpRedemptionCollection.countDocuments({ status: 'completed', xpType: 'achievement' });

    // Get otherWithdrawals statistics
    const otherWithdrawalsCollection = db.collection('otherWithdrawals');
    const totalOtherWithdrawals = await otherWithdrawalsCollection.countDocuments();
    const pendingOtherWithdrawals = await otherWithdrawalsCollection.countDocuments({ status: 'pending' });
    const approvedOtherWithdrawals = await otherWithdrawalsCollection.countDocuments({ status: 'approved' });
    const rejectedOtherWithdrawals = await otherWithdrawalsCollection.countDocuments({ status: 'rejected' });

    // Get recent otherWithdrawals transactions
    const recentOtherWithdrawals = await otherWithdrawalsCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(20)
      .toArray();

    // Get user information for otherWithdrawals
    const otherWithdrawalUserIds = recentOtherWithdrawals.map(w => w.userId);
    const otherWithdrawalUsers = await usersCollection.find({ _id: { $in: otherWithdrawalUserIds } }).toArray();
    const otherWithdrawalUserMap: { [key: string]: any } = {};
    otherWithdrawalUsers.forEach(user => {
      otherWithdrawalUserMap[user._id.toString()] = user;
    });

    // Format otherWithdrawals transactions
    const otherWithdrawalTransactions = recentOtherWithdrawals.map(withdrawal => {
      const user = otherWithdrawalUserMap[withdrawal.userId.toString()];
      return {
        id: withdrawal.withdrawalId || withdrawal._id.toString(),
        type: `Other Withdrawal - ${withdrawal.method}`,
        amount: withdrawal.amount,
        status: withdrawal.status.charAt(0).toUpperCase() + withdrawal.status.slice(1),
        user: user?.fullName || user?.username || 'Unknown User',
        email: user?.email || 'unknown@example.com',
        paymentMethod: withdrawal.method,
        createdAt: withdrawal.createdAt
      };
    });


    // Format stats for frontend
    const formattedStats = [
      // User stats
      { label: "Total Users", value: totalUsers.toString(), icon: "Users", color: "text-blue-500", bg: "bg-blue-500/10" },
      { label: "Active Users", value: activeUsers.toString(), icon: "UserCheck", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "Blocked Users", value: blockedUsers.toString(), icon: "UserMinus", color: "text-red-500", bg: "bg-red-500/10" },
      { label: "Investment Plans", value: investmentPlansCount.toString(), icon: "Layers", color: "text-purple-500", bg: "bg-purple-500/10" },
      
      // Deposit stats (Amount type)
      { label: "Total Amt Deposit", value: `$${stats.totalDeposit.toFixed(2)}`, icon: "TrendingUp", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "Pending Amt Deposit", value: `$${pendingDepositsTotal.toFixed(2)}`, icon: "Clock", color: "text-orange-500", bg: "bg-orange-500/10" },
      { label: "Total Amt Withdrawal", value: `$${stats.totalWithdrawal.toFixed(2)}`, icon: "ArrowDownLeft", color: "text-primary", bg: "bg-primary/10" },
      { label: "Pending Amt Withdrawal", value: `$${pendingWithdrawalsTotal.toFixed(2)}`, icon: "ArrowUpRight", color: "text-red-500", bg: "bg-red-500/10" },
      { label: "Total Amt Payout", value: `$${totalPayout.toFixed(2)}`, icon: "ArrowDownLeft", color: "text-green-500", bg: "bg-green-500/10" },
      
      // Deposit stats (Count type)
      { label: "Total Deposit", value: totalDepositsCount.toString(), icon: "TrendingUp", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "Pending Deposit", value: pendingDepositsCount.toString(), icon: "Clock", color: "text-orange-500", bg: "bg-orange-500/10" },
      { label: "Total Withdrawal", value: totalWithdrawalsCount.toString(), icon: "ArrowDownLeft", color: "text-primary", bg: "bg-primary/10" },
      { label: "Pending Withdrawal", value: pendingWithdrawalsCount.toString(), icon: "ArrowUpRight", color: "text-red-500", bg: "bg-red-500/10" },
      { label: "Total Payout", value: totalPayoutCount.toString(), icon: "ArrowDownLeft", color: "text-green-500", bg: "bg-green-500/10" },
      
      // Gift card stats (Amount type)
      { label: "Pending Amt Gift Cards", value: `$${pendingGiftCardsTotal.toFixed(2)}`, icon: "Gift", color: "text-orange-500", bg: "bg-orange-500/10" },
      { label: "Approved Amt Gift Cards", value: `$${approvedGiftCardsTotal.toFixed(2)}`, icon: "Gift", color: "text-green-500", bg: "bg-green-500/10" },
      
      // Gift card stats (Count type)
      { label: "Pending Gift Cards", value: pendingGiftCards.toString(), icon: "Gift", color: "text-orange-500", bg: "bg-orange-500/10" },
      { label: "Approved Gift Cards", value: approvedGiftCards.toString(), icon: "Gift", color: "text-green-500", bg: "bg-green-500/10" },
      { label: "Rejected Gift Cards", value: rejectedGiftCards.toString(), icon: "Gift", color: "text-red-500", bg: "bg-red-500/10" },
      { label: "Total Gift Cards", value: totalGiftCardsCount.toString(), icon: "Gift", color: "text-pink-500", bg: "bg-pink-500/10" },
      
      // Other stats
      { label: "Total KYC Submitted", value: totalKycSubmissions.toString(), icon: "Shield", color: "text-indigo-500", bg: "bg-indigo-500/10" },
      { label: "Total Gifts", value: totalGifts.toString(), icon: "Gift", color: "text-pink-500", bg: "bg-pink-500/10" },
      { label: "User Achievements", value: totalUserAchievements.toString(), icon: "Trophy", color: "text-yellow-500", bg: "bg-yellow-500/10" },
      { label: "Total User XP", value: totalUserXP.toString(), icon: "Star", color: "text-purple-500", bg: "bg-purple-500/10" },
      
      // XP redemption stats (Amount type)
      { label: "USDT Amt Redeemed", value: `$${totalUSDTRedeemed.toFixed(2)}`, icon: "DollarSign", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "XP Amt Redeemed", value: totalXPRedeemed.toString(), icon: "Star", color: "text-purple-500", bg: "bg-purple-500/10" },
      { label: "Daily Amt XP", value: totalDailyXP.toString(), icon: "Star", color: "text-blue-500", bg: "bg-blue-500/10" },
      { label: "Achievements Amt XP", value: totalAchievementXP.toString(), icon: "Trophy", color: "text-yellow-500", bg: "bg-yellow-500/10" },
      
      // XP redemption stats (Count type)
      { label: "Total Redeemed", value: totalRedeemed.toString(), icon: "Star", color: "text-green-500", bg: "bg-green-500/10" },
      { label: "USDT Redeemed", value: totalRedeemed.toString(), icon: "DollarSign", color: "text-teal-500", bg: "bg-teal-500/10" },
      { label: "XP Redeemed", value: totalRedeemed.toString(), icon: "Star", color: "text-purple-500", bg: "bg-purple-500/10" },
      { label: "Total Daily XP", value: totalDailyXPCount.toString(), icon: "Star", color: "text-blue-500", bg: "bg-blue-500/10" },
      { label: "Total Achievements XP", value: totalAchievementXPCount.toString(), icon: "Trophy", color: "text-yellow-500", bg: "bg-yellow-500/10" },
      

      // Other withdrawals stats
      { label: "Total Other Withdrawals", value: totalOtherWithdrawals.toString(), icon: "Wallet", color: "text-blue-500", bg: "bg-blue-500/10" },
      { label: "Pending Other Withdrawals", value: pendingOtherWithdrawals.toString(), icon: "Clock", color: "text-orange-500", bg: "bg-orange-500/10" },
      { label: "Approved Other Withdrawals", value: approvedOtherWithdrawals.toString(), icon: "ArrowDownLeft", color: "text-green-500", bg: "bg-green-500/10" },
      { label: "Rejected Other Withdrawals", value: rejectedOtherWithdrawals.toString(), icon: "ArrowUpRight", color: "text-red-500", bg: "bg-red-500/10" },
    ];

    // Combine and sort all transactions by date
    const allTransactions = [...depositTransactions, ...withdrawalTransactions, ...giftCardTransactions, ...otherWithdrawalTransactions]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 50); // Keep only 50 most recent
    console.log('Total transactions combined:', allTransactions.length);
    console.log('Transaction types:', allTransactions.map(t => t.type));

    return NextResponse.json({
      success: true,
      stats: formattedStats,
      recentTransactions: allTransactions
    });

  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
