import { NextRequest, NextResponse } from 'next/server';
import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import { Investment, createInvestment } from '@/lib/models/Investment';
import { User } from '@/lib/models/User';
import { sendInvestmentConfirmationEmail } from '@/lib/email';
import { notifyUser } from '@/lib/notifications';

// Investment plans data — keep min/max/roiPerDay in sync with
// app/user-dashboard/invest/page.tsx and app/landing-page/investment-plan/page.tsx
const investmentPlans = [
  {
    id: 1,
    name: "Starter Rise",
    min: 300,
    max: 499,
    roiPerDay: 40,
    duration: 14,
    icon: "Zap",
    color: "from-yellow-500/20 to-yellow-500/5",
    accent: "text-yellow-500",
    border: "border-yellow-500/30",
    badge: null,
    perks: ["Daily ROI payouts", "Email support", "Basic analytics"],
  },
  {
    id: 2,
    name: "Basic Growth",
    min: 500,
    max: 799,
    roiPerDay: 50,
    duration: 14,
    icon: "TrendingUp",
    color: "from-green-500/20 to-green-500/5",
    accent: "text-green-500",
    border: "border-green-500/30",
    badge: null,
    perks: ["Daily ROI payouts", "Priority support", "Growth dashboard"],
  },
  {
    id: 3,
    name: "Pro Trader",
    min: 800,
    max: 999,
    roiPerDay: 60,
    duration: 14,
    icon: "ShieldCheck",
    color: "from-blue-500/20 to-blue-500/5",
    accent: "text-blue-500",
    border: "border-blue-500/30",
    badge: "Popular",
    perks: ["Daily ROI payouts", "24/7 support", "Advanced analytics", "Fast withdrawals"],
  },
  {
    id: 4,
    name: "Advanced Wealth",
    min: 1000,
    max: 1999,
    roiPerDay: 70,
    duration: 14,
    icon: "Bot",
    color: "from-purple-500/20 to-purple-500/5",
    accent: "text-purple-500",
    border: "border-purple-500/30",
    badge: null,
    perks: ["Daily ROI payouts", "AI trading bot", "Dedicated manager", "Instant withdrawals"],
  },
  {
    id: 5,
    name: "Master Trader",
    min: 2000,
    max: 4999,
    roiPerDay: 80,
    duration: 14,
    icon: "Crown",
    color: "from-rose-500/20 to-rose-500/5",
    accent: "text-rose-500",
    border: "border-rose-500/30",
    badge: null,
    perks: ["Daily ROI payouts", "Custom risk configurations", "Priority support", "Fast withdrawals"],
  },
  {
    id: 6,
    name: "Elite Investor",
    min: 5000,
    max: 9999,
    roiPerDay: 90,
    duration: 14,
    icon: "Users",
    color: "from-orange-500/20 to-orange-500/5",
    accent: "text-orange-500",
    border: "border-orange-500/30",
    badge: "Top Tier",
    perks: ["Daily ROI payouts", "Copy trading", "VIP support", "Bonus rewards", "Instant withdrawals"],
  },
  {
    id: 7,
    name: "Secure Partner",
    min: 10000,
    max: null,
    roiPerDay: 100,
    duration: 14,
    icon: "Building",
    color: "from-cyan-500/20 to-cyan-500/5",
    accent: "text-cyan-500",
    border: "border-cyan-500/30",
    badge: "Exclusive",
    perks: ["Daily ROI payouts", "Funded account access", "Personal broker", "Corporate benefits", "Priority everything"],
  },
];

export async function POST(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    if (!authUser?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { planId, amount } = await request.json();

    if (!planId || !amount || amount <= 0) {
      return NextResponse.json({ error: 'Invalid investment data' }, { status: 400 });
    }

    const plan = investmentPlans.find(p => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: 'Invalid investment plan' }, { status: 400 });
    }

    if (amount < plan.min || (plan.max && amount > plan.max)) {
      return NextResponse.json({ 
        error: `Investment amount must be between $${plan.min} and $${plan.max || 'unlimited'}` 
      }, { status: 400 });
    }

    const { client } = await connectToDatabase();
    const db = client.db();

    // Get user
    const user = await db.collection<User>('users').findOne({ email: authUser.email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.accountBalance < amount) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
    }

    // Create investment
    const investmentData = createInvestment(user._id, plan, amount);
    const result = await db.collection<Investment>('investments').insertOne(investmentData as Investment);

    // Update user balance
    await db.collection<User>('users').updateOne(
      { _id: user._id },
      { 
        $inc: { accountBalance: -amount },
        $set: { updatedAt: new Date() }
      }
    );

    // Process first ROI immediately
    await processDailyROI(result.insertedId.toString(), true);

    await notifyUser(
      user._id,
      'investment',
      'Investment Started',
      `Your investment of $${amount.toFixed(2)} in the ${plan.name} plan is now active. Funds are actively generating returns per the plan terms.`,
      { investmentId: result.insertedId.toString(), planId: plan.id, planName: plan.name, amount, status: 'active' }
    );

    // Send investment confirmation email
    try {
      const dailyEarnings = amount * (plan.roiPerDay / 100);
      const totalProfit = dailyEarnings * plan.duration;
      const totalReturn = amount + totalProfit;
      
      await sendInvestmentConfirmationEmail(user.email, {
        username: user.username,
        planName: plan.name,
        amount: amount,
        roiPerDay: plan.roiPerDay,
        duration: plan.duration,
        dailyEarnings: dailyEarnings,
        totalProfit: totalProfit,
        totalReturn: totalReturn,
        investmentId: result.insertedId.toString()
      });
    } catch (emailError) {
      console.error('Failed to send investment confirmation email:', emailError);
      // Don't fail the investment creation if email fails
    }

    return NextResponse.json({ 
      success: true,
      investmentId: result.insertedId.toString(),
      message: 'Investment created successfully'
    });

  } catch (error) {
    console.error('Investment creation error:', error);
    return NextResponse.json({ 
      error: 'Failed to create investment' 
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const authUser = await getAuthUser(request);
    console.log('Auth user:', authUser);
    
    if (!authUser?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { client } = await connectToDatabase();
    const db = client.db();

    // Get user
    const user = await db.collection<User>('users').findOne({ email: authUser.email });
    console.log('Found user:', user?._id);
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get user's investments
    const investments = await db.collection<Investment>('investments')
      .find({ userId: user._id })
      .sort({ createdAt: -1 })
      .toArray();
    
    console.log('Found investments:', investments.length);
    console.log('Investment sample:', investments[0]);

    // Convert ObjectId to string for frontend
    const formattedInvestments = investments.map(inv => ({
      ...inv,
      id: inv._id?.toString() || '',
      userId: inv.userId?.toString() || '',
      // Recompute progress at read time so the bar never shows stale/NaN values
      completionPercentage: Math.min(100, ((inv.daysPassed || 0) / (inv.durationDays || 1)) * 100)
    }));

    return NextResponse.json({ investments: formattedInvestments });

  } catch (error) {
    console.error('Get investments error:', error);
    return NextResponse.json({ 
      error: 'Failed to fetch investments' 
    }, { status: 500 });
  }
}

// Helper function to process daily ROI
async function processDailyROI(investmentId: string, force = false) {
  try {
    const { client } = await connectToDatabase();
    const db = client.db();
    
    const investment = await db.collection<Investment>('investments').findOne({
      _id: new ObjectId(investmentId)
    });

    if (!investment || investment.status !== 'active') {
      return;
    }

    const now = new Date();
    const lastProfitDate = investment.lastProfitDate || investment.startDate;
    const daysSinceLastProfit = Math.floor((now.getTime() - lastProfitDate.getTime()) / (1000 * 60 * 60 * 24));

    if (!force && daysSinceLastProfit < 1) {
      return; // Already processed today
    }

    const daysPassed = investment.daysPassed || 0;
    const dailyProfit = (investment.investmentAmount * investment.roiRate) / 100;
    const profitHistoryEntry = {
      date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      rate: investment.roiRate,
      amount: dailyProfit,
      timestamp: now
    };

    // Update investment with profit
    await db.collection<Investment>('investments').updateOne(
      { _id: new ObjectId(investmentId) },
      {
        $inc: { 
          profitEarned: dailyProfit,
          daysPassed: 1
        },
        $push: { profitHistory: profitHistoryEntry },
        $set: { 
          lastProfitDate: now,
          updatedAt: now,
          completionPercentage: Math.min(100, ((daysPassed + 1) / investment.durationDays) * 100)
        }
      }
    );

    // Update user's total profits and account balance
    await db.collection<User>('users').updateOne(
      { _id: investment.userId },
      {
        $inc: {
          totalProfits: dailyProfit,
          accountBalance: dailyProfit
        },
        $set: { updatedAt: now }
      }
    );

    await notifyUser(
      investment.userId,
      'roi',
      'ROI Credited',
      `Daily ROI of $${dailyProfit.toFixed(2)} from the ${investment.planName} plan at ${investment.roiRate}% has been credited to your balance.`,
      { investmentId: investmentId, planName: investment.planName, amount: dailyProfit, rate: investment.roiRate, timestamp: now }
    );

    // Check if investment should be marked as completed
    const updatedInvestment = await db.collection<Investment>('investments').findOne({
      _id: new ObjectId(investmentId)
    });

    if (updatedInvestment && (updatedInvestment.daysPassed || 0) >= updatedInvestment.durationDays) {
      await db.collection<Investment>('investments').updateOne(
        { _id: new ObjectId(investmentId) },
        { 
          $set: { 
            status: 'completed',
            updatedAt: now
          }
        }
      );
    }

  } catch (error) {
    console.error('Error processing daily ROI:', error);
  }
}
