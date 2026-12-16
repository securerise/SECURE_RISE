import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Investment } from '@/lib/models/Investment';
import { User } from '@/lib/models/User';
import { ObjectId } from 'mongodb';
import { sendDailyROIEmail } from '@/lib/email';
import { notifyUser } from '@/lib/notifications';

// This endpoint should be called by Vercel Cron Jobs every 24 hours
export async function GET(request: NextRequest) {
  console.log("🔥 CRON HIT:", new Date().toISOString());
  try {
    // Verify this is a cron job call with secret
    const authHeader = request.headers.get('authorization');
    
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = await connectToDatabase();
    const now = new Date();

    // Get all active investments
    const activeInvestments = await db.collection<Investment>('investments')
      .find({ 
        status: 'active',
        endDate: { $gt: now } // Only investments that haven't ended
      })
      .toArray();

    let totalDistributed = 0;
    let investmentsProcessed = 0;

    for (const investment of activeInvestments) {
      try {
        // Check if profit was already distributed today (check by calendar date, not 24 hours)
        const lastProfitDate = investment.lastProfitDate || investment.startDate;
        const lastProfitDateStr = lastProfitDate.toISOString().split('T')[0]; // YYYY-MM-DD
        const currentDateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD

        if (lastProfitDateStr === currentDateStr) {
          continue; // Skip if already processed today
        }

        const dailyProfit = (investment.investmentAmount * investment.roiRate) / 100;
        
        // Create profit history entry
        const profitHistoryEntry = {
          date: now.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
          rate: investment.roiRate,
          amount: dailyProfit,
          timestamp: now
        };

        // Update investment
        await db.collection<Investment>('investments').updateOne(
          { _id: investment._id },
          {
            $inc: { 
              profitEarned: dailyProfit,
              daysPassed: 1
            },
            $push: { profitHistory: profitHistoryEntry },
            $set: { 
              lastProfitDate: now,
              updatedAt: now,
              completionPercentage: Math.min(100, (((investment.daysPassed || 0) + 1) / investment.durationDays) * 100)
            }
          }
        );

        // Update user's total profits and account balance
        const userUpdateResult = await db.collection<User>('users').updateOne(
          { _id: investment.userId },
          { 
            $inc: { 
              totalProfits: dailyProfit,
              accountBalance: dailyProfit
            },
            $set: { updatedAt: now }
          }
        );

        // Get updated user data for email
        const updatedUser = await db.collection<User>('users').findOne({ _id: investment.userId });
        
        // Send daily ROI email
        if (updatedUser && updatedUser.email) {
          try {
            await sendDailyROIEmail(updatedUser.email, {
              username: updatedUser.username,
              investmentId: investment._id.toString(),
              planName: investment.planName,
              dailyProfit: dailyProfit,
              totalProfit: investment.profitEarned + dailyProfit,
              daysPassed: (investment.daysPassed || 0) + 1,
              totalDays: investment.durationDays,
              accountBalance: updatedUser.accountBalance
            });
          } catch (emailError) {
            console.error(`Failed to send daily ROI email to ${updatedUser.email}:`, emailError);
            // Don't fail the ROI distribution if email fails
          }
        }

        await notifyUser(
          investment.userId,
          'roi',
          'ROI Credited',
          `Daily ROI of $${dailyProfit.toFixed(2)} from the ${investment.planName} plan at ${investment.roiRate}% has been credited to your balance.`,
          { investmentId: investment._id.toString(), planName: investment.planName, amount: dailyProfit, rate: investment.roiRate, timestamp: now }
        );

        totalDistributed += dailyProfit;
        investmentsProcessed++;

        // Check if investment should be marked as completed or expired
        const updatedDaysPassed = (investment.daysPassed || 0) + 1;
        if (updatedDaysPassed >= investment.durationDays) {
          await db.collection<Investment>('investments').updateOne(
            { _id: investment._id },
            {
              $set: {
                status: 'completed',
                updatedAt: now
              }
            }
          );

          await notifyUser(
            investment.userId,
            'investment',
            'Investment Completed',
            `Your ${investment.planName} plan investment of $${investment.investmentAmount.toFixed(2)} has completed its ${investment.durationDays}-day term. Total profit earned: $${(investment.profitEarned + dailyProfit).toFixed(2)}.`,
            { investmentId: investment._id.toString(), planName: investment.planName, amount: investment.investmentAmount, status: 'completed' }
          );
        }

      } catch (error) {
        console.error(`Error processing investment ${investment._id}:`, error);
      }
    }

    
    return NextResponse.json({
      success: true,
      message: 'Profit distribution completed',
      data: {
        investmentsProcessed,
        totalDistributed,
        timestamp: now
      }
    });

  } catch (error) {
    console.error('Cron job error:', error);
    return NextResponse.json({ 
      error: 'Failed to distribute profits' 
    }, { status: 500 });
  }
}

// Also support POST method for testing
export async function POST(request: NextRequest) {
  return GET(request);
}
