import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface DepositNotificationEmailProps {
  depositId: string;
  username: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  proofImage: string;
  transactionId: string;
}

export const DepositNotificationEmail: React.FC<DepositNotificationEmailProps> = ({ 
  depositId,
  username,
  userEmail,
  amount,
  paymentMethod,
  proofImage,
  transactionId
}) => {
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
            .proof-image {
              width: 100%;
              max-width: 560px;
              height: auto;
              margin: 30px 0;
              border-radius: 8px;
            }
          `}
        </style>
      </Head>
      <Preview>New Deposit Received</Preview>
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
          
          <Text className="title">New Deposit Received</Text>
          
          <Text>
            A new deposit has been submitted for review:
          </Text>
          
          <div className="amount">
            <strong>${amount.toLocaleString()}</strong>
          </div>
          
          <div className="details">
            <Text>
              User: <strong>{username}</strong><br />
              Email: {userEmail}<br />
              Payment Method: <strong>{paymentMethod}</strong><br />
              Transaction ID: {transactionId}
            </Text>
          </div>
          
          <Text style={{ textAlign: 'center', margin: '24px 0', fontSize: '14px', fontWeight: 600 }}>
            Proof of Transfer
          </Text>
          
          <Img
            src={proofImage}
            alt="Proof of Transfer"
            className="proof-image"
          />
          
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
