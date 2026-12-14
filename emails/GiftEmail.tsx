import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface GiftEmailProps {
  userEmail: string;
  senderName: string;
  receiverName: string;
  amount: number;
  transactionId: string;
  type: 'sent' | 'received';
}

export const GiftEmail: React.FC<GiftEmailProps> = ({ 
  userEmail,
  senderName,
  receiverName,
  amount,
  transactionId,
  type
}) => {
  const isReceived = type === 'received';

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
            .amount.received {
              background-color: #ecfdf5;
              color: #047857;
            }
            .amount.sent {
              background-color: #fef2f2;
              color: #dc2626;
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
          `}
        </style>
      </Head>
      <Preview>Gift {isReceived ? 'Received' : 'Sent'}</Preview>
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
          
          <Text className="title">Gift {isReceived ? 'Received' : 'Sent'}</Text>
          
          <Text>
            Hi {isReceived ? receiverName : senderName},
          </Text>
          
          <Text>
            {isReceived 
              ? `You have received a gift from ${senderName}. The amount has been credited to your account balance and is available for use.`
              : `You have successfully sent a gift to ${receiverName}. The amount has been debited from your account balance.`
            }
          </Text>
          
          <div className={`amount ${isReceived ? 'received' : 'sent'}`}>
            <strong>{isReceived ? '+' : '-'}${amount.toLocaleString()}</strong>
          </div>
          
          <Text style={{ textAlign: 'center', margin: '8px 0 0 0', fontSize: '14px', opacity: 0.9 }}>
            {isReceived ? 'Credited to your account' : 'Debited from your account'}
          </Text>
          
          <div className="details">
            <Text>
              {isReceived ? 'From' : 'Recipient'}: <strong>{isReceived ? senderName : receiverName}</strong><br />
              Transaction ID: {transactionId}
            </Text>
          </div>
          
          {isReceived && (
            <Text style={{ textAlign: 'center', margin: '24px 0' }}>
              You can now use this amount for investments or withdraw it to your preferred wallet.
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
