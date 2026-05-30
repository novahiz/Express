import React from 'react';
import { 
  TouchableOpacity, 
  Text, 
  StyleSheet, 
  ActivityIndicator,
  ViewStyle,
  TextStyle
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { Spacing, Typography } from '../constants/Layout';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  style,
  textStyle,
  icon,
}) => {
  const { colors } = useTheme();

  const getBackgroundColor = () => {
    if (disabled) return colors.backgroundSecondary;
    switch (variant) {
      case 'primary': return colors.tint;
      case 'secondary': return colors.backgroundSecondary;
      case 'outline':
      case 'ghost': return 'transparent';
      default: return colors.tint;
    }
  };

  const getTextColor = () => {
    if (disabled) return colors.muted;
    switch (variant) {
      case 'primary': return '#FFFFFF';
      case 'secondary': return colors.text;
      case 'outline':
      case 'ghost': return colors.tint;
      default: return '#FFFFFF';
    }
  };

  const getBorderColor = () => {
    if (variant === 'outline') return colors.tint;
    return 'transparent';
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.button,
        styles[size],
        { 
          backgroundColor: getBackgroundColor(),
          borderColor: getBorderColor(),
          borderWidth: variant === 'outline' ? 1 : 0,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} />
      ) : (
        <>
          {icon}
          <Text style={[
            styles.text,
            { color: getTextColor(), marginLeft: icon ? Spacing.sm : 0 },
            textStyle
          ]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: Spacing.borderRadius.md,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  lg: {
    paddingHorizontal: 32,
    paddingVertical: 18,
  },
  md: {
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  sm: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  text: {
    fontSize: Typography.sizes.md,
    fontWeight: Typography.weights.semibold as any,
  },
});
