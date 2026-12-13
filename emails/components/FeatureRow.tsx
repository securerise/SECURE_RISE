import { Section, Text } from '@react-email/components';
import { BRAND_COLORS } from './brand';

interface FeatureRowProps {
  icon?: string;
  title: string;
  description: string;
}

export const FeatureRow: React.FC<FeatureRowProps> = ({ 
  icon = '✓', 
  title, 
  description 
}) => {
  return (
    <Section
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        margin: '16px 0',
        padding: '16px',
        border: `1px solid ${BRAND_COLORS.border}`,
        borderRadius: '12px',
      }}
    >
      <div
        style={{
          backgroundColor: BRAND_COLORS.deepGreen,
          color: 'white',
          width: '20px',
          height: '20px',
          borderRadius: '50%',
          textAlign: 'center',
          lineHeight: '20px',
          fontSize: '12px',
          marginRight: '12px',
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <Text
          style={{
            fontWeight: 600,
            margin: '0 0 4px 0',
            color: BRAND_COLORS.deepGreen,
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            fontSize: '14px',
            color: BRAND_COLORS.muted,
            margin: 0,
          }}
        >
          {description}
        </Text>
      </div>
    </Section>
  );
};
