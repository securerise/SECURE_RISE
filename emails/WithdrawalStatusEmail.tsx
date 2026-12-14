import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface WithdrawalStatusEmailProps {
  userEmail: string;
  username: string;
  amount: number;
  crypto: {
    name: string;
    symbol: string;
  };
  destinationAddress: string;
  transactionId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
}

export const WithdrawalStatusEmail: React.FC<WithdrawalStatusEmailProps> = ({ 
  userEmail,
  username,
  amount,
  crypto,
  destinationAddress,
  transactionId,
  status,
  rejectionReason
}) => {
  const isApproved = status === 'approved';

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
            .code {
              font-size: 32px;
              font-weight: 700;
              margin: 24px 0;
              padding: 20px;
              background-color: #f0fdf4;
              border-radius: 8px;
              text-align: center;
              letter-spacing: 2px;
            }
            .footer {
              margin-top: 60px;
              padding-top: 20px;
              border-top: 1px solid #e2e8e6;
              font-size: 12px;
              color: #64748b;
            }
          `}
        </style>
      </Head>
      <Preview>Withdrawal {isApproved ? 'Approved' : 'Rejected'}</Preview>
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
          
          <Text className="title">Withdrawal {isApproved ? 'Approved' : 'Rejected'}</Text>
          
          <Text>
            Hi {username},
          </Text>
          
          <Text>
            Your withdrawal request has been reviewed and {isApproved ? 'approved' : 'rejected'}.
          </Text>
          
          <div className="code">
            <strong>{isApproved ? 'APPROVED' : 'REJECTED'}</strong>
          </div>
          
          <Text>
            Amount: <strong>${amount.toLocaleString()}</strong><br />
            Currency: <strong>{crypto.name}</strong><br />
            Transaction ID: {transactionId}
          </Text>
          
          {isApproved && (
            <Text>
              Destination Address: {destinationAddress}<br /><br />
              The funds have been sent to your designated wallet address.
            </Text>
          )}
          
          {!isApproved && rejectionReason && (
            <Text>
              Rejection Reason: {rejectionReason}<br /><br />
              Please review the feedback above and submit a new withdrawal request if needed.
            </Text>
          )}
          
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
