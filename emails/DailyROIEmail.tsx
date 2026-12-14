import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface DailyROIEmailProps {
  userEmail: string;
  username: string;
  investmentId: string;
  planName: string;
  dailyProfit: number;
  totalProfit: number;
  daysPassed: number;
  totalDays: number;
  accountBalance: number;
}

export const DailyROIEmail: React.FC<DailyROIEmailProps> = ({ 
  userEmail,
  username,
  investmentId,
  planName,
  dailyProfit,
  totalProfit,
  daysPassed,
  totalDays,
  accountBalance
}) => {
  const progressPercentage = Math.round((daysPassed / totalDays) * 100);

  return (
    <Html>
      <Head>
        <style>
          {`
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: #f3f6f4;
              color: #000000;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 40px 32px;
              background-color: #ffffff;
              border: 1px solid #e2e8e6;
              border-radius: 24px;
            }
            .logo {
              margin-bottom: 40px;
            }
            .title {
              font-size: 24px;
              font-weight: 600;
              color: #0d3b2e;
              margin-bottom: 16px;
            }
            .amount {
              font-size: 32px;
              font-weight: 700;
              margin: 24px 0;
              padding: 20px;
              background-color: #f0fdf4;
              border-radius: 8px;
              text-align: center;
              letter-spacing: 1px;
            }
            .footer {
              margin-top: 60px;
              padding-top: 20px;
              border-top: 1px solid #e2e8e6;
              font-size: 12px;
              color: #64748b;
            }
            .details {
              margin: 20px 0;
              font-size: 14px;
              line-height: 1.6;
            }
            .progress {
              background-color: #f0fdf4;
              padding: 24px;
              border-radius: 8px;
              margin: 24px 0;
            }
            .progress-title {
              font-size: 14px;
              font-weight: 600;
              margin-bottom: 16px;
            }
            .progress-bar {
              background-color: #e2e8e6;
              height: 8px;
              border-radius: 4px;
              margin: 16px 0;
              overflow: hidden;
            }
            .progress-fill {
              background-color: #059669;
              height: 100%;
              border-radius: 4px;
            }
            .progress-info {
              display: flex;
              justify-content: space-between;
              margin-top: 8px;
              font-size: 12px;
              color: #64748b;
            }
          `}
        </style>
      </Head>
      <Preview>Daily ROI Added</Preview>
      <Body style={{ backgroundColor: '#f3f6f4', margin: 0, padding: '40px 16px' }}>
        <Container className="container">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px' }}>
            <Img
              src={`${process.env.NEXT_PUBLIC_APP_URL || 'https://securerise.com'}/email-logo.png`}
              alt="Secure Rise"
              width="44"
              height="44"
            />
            <Text style={{ flex: 1, textAlign: 'center', fontSize: '18px', fontWeight: 800, letterSpacing: '0.12em', color: '#0d3b2e', margin: 0 }}>
              SECURE RISE BROKER
            </Text>
            <div style={{ width: '44px', flexShrink: 0 }} />
          </div>
          
          <Text className="title">Daily ROI Added</Text>
          
          <Text>
            Hi {username},
          </Text>
          
          <Text>
            Great news! Your daily ROI has been automatically credited to your account balance for your <strong>{planName}</strong> investment.
          </Text>
          
          <div className="amount">
            <strong>+${dailyProfit.toFixed(2)}</strong>
          </div>
          
          <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
            Credited to your account
          </Text>
          
          <div className="details">
            <Text>
              Investment Plan: <strong>{planName}</strong><br />
              Investment ID: {investmentId}<br />
              Days Progress: <strong>{daysPassed} / {totalDays}</strong><br />
              Account Balance: <strong>${accountBalance.toFixed(2)}</strong>
            </Text>
          </div>
          
          <div className="progress">
            <Text className="progress-title">Investment Progress</Text>
            
            <div className="progress-bar">
              <div 
                className="progress-fill" 
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            
            <div className="progress-info">
              <span>{progressPercentage}% Complete</span>
              <span>Total Profit: ${totalProfit.toFixed(2)}</span>
            </div>
          </div>
          
          <Text style={{ textAlign: 'center', margin: '24px 0' }}>
            Your daily ROI will continue to be automatically credited for {totalDays - daysPassed} more days.
          </Text>
          
          <Text>
            Best,<br />
            The Secure Rise team
          </Text>
          
          <Section className="footer">
            <Text>
              Secure Rise<br />
              <a href="#" style={{ color: '#64748b', textDecoration: 'underline' }}>Dashboard</a> • <a href="#" style={{ color: '#64748b', textDecoration: 'underline' }}>Help Center</a>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
