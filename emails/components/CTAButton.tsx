import { Button } from '@react-email/components';
import { BRAND_COLORS } from './brand';

interface CTAButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning';
  fullWidth?: boolean;
}

export const CTAButton: React.FC<CTAButtonProps> = ({ 
  href, 
  children, 
  variant = 'primary',
  fullWidth = false 
}) => {
  const getButtonStyle = () => {
    const baseStyle = {
      display: 'block',
      padding: '16px 32px',
      textDecoration: 'none',
      borderRadius: '12px',
      fontWeight: 600,
      fontSize: '15px',
      textAlign: 'center' as const,
      width: fullWidth ? '100%' : '50%',
      margin: fullWidth ? '32px 0' : '32px auto',
    };

    const variants = {
      primary: {
        backgroundColor: BRAND_COLORS.deepGreen,
        color: '#ffffff',
      },
      secondary: {
        backgroundColor: BRAND_COLORS.emeraldTint,
        color: BRAND_COLORS.deepGreen,
        border: `1px solid ${BRAND_COLORS.emerald}`,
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

  return (
    <Button href={href} style={getButtonStyle()}>
      {children}
    </Button>
  );
};
