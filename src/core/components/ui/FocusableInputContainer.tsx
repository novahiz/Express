import React, { ReactElement, ReactNode, useMemo, useState } from 'react';
import { Platform, StyleProp, StyleSheet, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { useTheme } from '../../theme/ThemeContext';

type Props = {
  left?: ReactNode;
  right?: ReactNode;
  input: ReactElement<TextInputProps>;
  style?: StyleProp<ViewStyle>;
  baseStyle?: StyleProp<ViewStyle>;
  focusedStyle?: StyleProp<ViewStyle>;
  height?: number;
  borderRadius?: number;
};

export function FocusableInputContainer({
  left,
  right,
  input,
  style,
  baseStyle,
  focusedStyle,
  height = 56,
  borderRadius = 18,
}: Props) {
  const { colors, isDark } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  const computedBaseStyle = useMemo(
    () => [
      styles.container,
      {
        height,
        borderRadius,
        backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#F9FAFB',
        borderColor: isDark ? 'rgba(255,255,255,0.10)' : '#E5E7EB',
      },
      baseStyle,
    ],
    [baseStyle, borderRadius, height, isDark]
  );

  const computedFocusedStyle = useMemo(
    () => [
      styles.focused,
      {
        borderColor: colors.primary,
        backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : `${colors.primary}14`,
        shadowColor: colors.primary,
      },
      focusedStyle,
    ],
    [colors.primary, focusedStyle, isDark]
  );

  const clonedInput = useMemo(() => {
    const originalOnFocus = input.props.onFocus;
    const originalOnBlur = input.props.onBlur;
    const mergedStyle = [
      input.props.style,
      Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null,
    ];

    return React.cloneElement(input, {
      style: mergedStyle,
      underlineColorAndroid:
        Platform.OS === 'android'
          ? (input.props as any).underlineColorAndroid ?? 'transparent'
          : (input.props as any).underlineColorAndroid,
      selectionColor:
        Platform.OS === 'android'
          ? (input.props as any).selectionColor ?? colors.primary
          : (input.props as any).selectionColor,
      cursorColor: (input.props as any).cursorColor ?? colors.primary,
      onFocus: (e) => {
        setIsFocused(true);
        originalOnFocus?.(e);
      },
      onBlur: (e) => {
        setIsFocused(false);
        originalOnBlur?.(e);
      },
    });
  }, [colors.primary, input]);

  return (
    <Animated.View
      layout={LinearTransition.duration(160)}
      style={[computedBaseStyle, isFocused && computedFocusedStyle, style]}
    >
      {left ? <View style={styles.left}>{left}</View> : null}
      <View style={styles.input}>{clonedInput}</View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    flexDirection: 'row',
    height: 56,
    paddingHorizontal: 16,
  },
  focused: {
    elevation: 2,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  input: {
    flex: 1,
  },
  left: {
    marginRight: 12,
  },
  right: {
    marginLeft: 8,
  },
});
