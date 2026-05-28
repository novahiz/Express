import React from 'react';
import { Platform, TextInput, TextInputProps } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export const AppTextInput = React.forwardRef<TextInput, TextInputProps>(function AppTextInput(
  props,
  ref
) {
  const { colors } = useTheme();

  const androidProps: Partial<TextInputProps> =
    Platform.OS === 'android'
      ? {
          underlineColorAndroid: props.underlineColorAndroid ?? 'transparent',
          selectionColor: props.selectionColor ?? colors.primary,
        }
      : {};

  // `cursorColor` exists on RN but may not be present in all type defs.
  const mergedProps = {
    ...props,
    ...androidProps,
    cursorColor: (props as any).cursorColor ?? colors.primary,
  } as TextInputProps & { cursorColor?: string };

  return <TextInput ref={ref} {...mergedProps} />;
});

