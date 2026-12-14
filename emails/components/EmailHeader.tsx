import { Section, Img, Heading, Text } from '@react-email/components';
import { LOGO_URL, BRAND_COLORS } from './brand';

interface EmailHeaderProps {
  title: string;
  subtitle?: string;
  showLogo?: boolean;
}

export const EmailHeader: React.FC<EmailHeaderProps> = ({ 
  title, 
  subtitle, 
  showLogo = true 
}) => {
  return (
    <Section style={{ textAlign: 'center', marginBottom: '32px' }}>
      {showLogo && (
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
          <Img
            src={LOGO_URL}
            alt="Secure Rise Logo"
            width={44}
            height={44}
            style={{ display: 'block' }}
          />
          <Text
            style={{
              flex: 1,
              textAlign: 'center',
              fontSize: '18px',
              fontWeight: 800,
              letterSpacing: '0.12em',
              color: BRAND_COLORS.deepGreen,
              margin: 0,
            }}
          >
            SECURE RISE BROKER
          </Text>
          <div style={{ width: '44px', flexShrink: 0 }} />
        </div>
      )}
      <Heading
        style={{
          color: BRAND_COLORS.deepGreen,
          fontSize: '26px',
          fontWeight: 700,
          letterSpacing: '-0.025em',
          marginBottom: '8px',
          marginTop: 0,
        }}
        className="mobile-title"
      >
        {title}
      </Heading>
      {subtitle && (
        <Text
          style={{
            color: BRAND_COLORS.muted,
            fontSize: '15px',
            margin: 0,
            marginBottom: '24px',
          }}
        >
          {subtitle}
        </Text>
      )}
    </Section>
  );
};
