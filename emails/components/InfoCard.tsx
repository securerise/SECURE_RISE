import { Section, Text } from '@react-email/components';
import { BRAND_COLORS } from './brand';

interface InfoCardProps {
  label: string;
  value: string | number;
  variant?: 'default' | 'success' | 'danger' | 'warning';
  fullWidth?: boolean;
}

export const InfoCard: React.FC<InfoCardProps> = ({ 
  label, 
  value, 
  variant = 'default',
  fullWidth = false 
}) => {
  const getCardStyle = () => {
    const baseStyle = {
      padding: '16px',
      borderRadius: '12px',
      marginBottom: '16px',
      width: fullWidth ? '100%' : 'auto',
    };

    const variants = {
      default: {
        backgroundColor: BRAND_COLORS.emeraldTint,
        border: `1px solid ${BRAND_COLORS.border}`,
      },
      success: {
        backgroundColor: BRAND_COLORS.emerald,
        color: '#ffffff',
      },
      danger: {
        backgroundColor: '#ef4444',
        color: '#ffffff',
      },
      warning: {
        backgroundColor: '#f59e0b',
        color: BRAND_COLORS.deepGreen,
      },
    };

    return { ...baseStyle, ...variants[variant] };
  };

  const getLabelStyle = () => {
    const baseStyle = {
      textTransform: 'uppercase' as const,
      fontSize: '11px',
      fontWeight: 600,
      letterSpacing: '0.1em',
      opacity: 0.7,
      marginBottom: '4px',
    };

    if (variant === 'success' || variant === 'danger') {
      return { ...baseStyle, opacity: 0.8 };
    }

    return baseStyle;
  };

  const getValueStyle = () => {
    const baseStyle = {
      fontSize: '14px',
      fontWeight: 600,
      margin: 0,
    };

    if (variant === 'success' || variant === 'danger') {
      return { ...baseStyle, color: '#ffffff' };
    }

    return { ...baseStyle, color: BRAND_COLORS.deepGreen };
  };

  return (
    <Section style={getCardStyle()}>
      <Text style={getLabelStyle()}>{label}</Text>
      <Text style={getValueStyle()}>{value}</Text>
    </Section>
  );
};
