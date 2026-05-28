import React, { useEffect } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  withSequence,
  interpolate,
} from 'react-native-reanimated';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  variant?: 'circle' | 'rounded' | 'text';
  style?: ViewStyle;
}

export default function Skeleton({ width = '100%', height = 20, variant = 'text', style }: SkeletonProps) {
  const opacity = useSharedValue(0.3);

  useEffect(() => {
    opacity.value = withRepeat(
      withTiming(0.7, { duration: 1000 }),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const getVariantStyle = () => {
    switch (variant) {
      case 'circle':
        return { borderRadius: height / 2 };
      case 'rounded':
        return { borderRadius: 12 };
      default:
        return { borderRadius: 4 };
    }
  };

  return (
    <Animated.View 
      style={[
        styles.skeleton, 
        { width: width as any, height }, 
        getVariantStyle(), 
        style,
        animatedStyle
      ]} 
    />
  );
}

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: 'rgba(0,0,0,0.1)',
  },
});
