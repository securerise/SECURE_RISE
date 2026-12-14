import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface DepositStatusEmailProps {
  userEmail: string;
  username: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
  status: 'approved' | 'rejected';
  rejectionReason?: string;
  usdAmount?: number;
  currency?: string;
}

export const DepositStatusEmail: React.FC<DepositStatusEmailProps> = ({ 
  userEmail,
  username,
  amount,
  paymentMethod,
  transactionId,
  status,
  rejectionReason,
  usdAmount,
  currency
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
            .status {
              font-size: 32px;
              font-weight: 700;
              margin: 24px 0;
              padding: 20px;
              border-radius: 8px;
              text-align: center;
              letter-spacing: 1px;
            }
            .status.approved {
              background-color: #ecfdf5;
              color: #047857;
            }
            .status.rejected {
              background-color: #fef2f2;
              color: #dc2626;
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
            .rejection-reason {
              background-color: #fef2f2;
              padding: 16px;
              border-radius: 8px;
              margin: 20px 0;
              font-size: 14px;
            }
          `}
        </style>
      </Head>
      <Preview>Deposit {isApproved ? 'Approved' : 'Rejected'}</Preview>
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
          
          <Text className="title">Deposit {isApproved ? 'Approved' : 'Rejected'}</Text>
          
          <Text>
            Hi {username},
          </Text>
          
          <Text>
            Your deposit has been reviewed.
          </Text>
          
          <div className={`status ${isApproved ? 'approved' : 'rejected'}`}>
            <strong>{isApproved ? 'APPROVED' : 'REJECTED'}</strong>
          </div>
          
          <div className="amount">
            {usdAmount && currency && currency !== 'USD' ? (
              <>
                <strong style={{ fontSize: '36px', color: '#047857' }}>${usdAmount.toLocaleString()}</strong>
                <Text style={{ fontSize: '14px', opacity: 0.7, marginTop: '8px' }}>
                  {currency} {amount.toLocaleString()}
                </Text>
              </>
            ) : (
              <strong>${amount.toLocaleString()}</strong>
            )}
          </div>
          
          <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
            {paymentMethod}
          </Text>
          
          {!isApproved && rejectionReason && (
            <div className="rejection-reason">
              <Text>
                <strong>Rejection Reason:</strong><br />
                {rejectionReason}
              </Text>
            </div>
          )}
          
          <div className="details">
            <Text>
              Transaction ID: {transactionId}<br />
              Payment Method: <strong>{paymentMethod}</strong>
            </Text>
          </div>
          
          {isApproved && (
            <Text style={{ textAlign: 'center', margin: '24px 0' }}>
              The funds have been added to your account balance. You can now use them for investments.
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
