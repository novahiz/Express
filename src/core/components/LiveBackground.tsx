import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  Easing,
  withDelay,
} from 'react-native-reanimated';

interface LiveBackgroundProps {
  color?: string;
}

const Blob = ({ color, size, initialX, initialY, duration, delay = 0 }: {
  color: string;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay?: number;
}) => {
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);

  useEffect(() => {
    translateX.value = withDelay(
      delay,
      withRepeat(
        withTiming(30, { 
          duration: duration, 
          easing: Easing.bezier(0.445, 0.05, 0.55, 0.95) 
        }),
        -1,
        true
      )
    );
    translateY.value = withDelay(
      delay,
      withRepeat(
        withTiming(30, { 
          duration: duration * 1.2, 
          easing: Easing.bezier(0.445, 0.05, 0.55, 0.95) 
        }),
        -1,
        true
      )
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: translateX.value },
      { translateY: translateY.value },
    ],
  }));

  return (
    <Animated.View 
      style={[
        styles.blob, 
        { 
          backgroundColor: color, 
          width: size, 
          height: size, 
          borderRadius: size / 2,
          left: initialX,
          top: initialY,
        },
        animatedStyle
      ]} 
    />
  );
};

export default function LiveBackground({ color = 'rgba(255,255,255,0.1)' }: LiveBackgroundProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Blob 
        color={color} 
        size={100} 
        initialX={-20} 
        initialY={-20} 
        duration={4000} 
      />
      <Blob 
        color={color} 
        size={120} 
        initialX={60} 
        initialY={40} 
        duration={5000} 
        delay={500}
      />
      <Blob 
        color={color} 
        size={80} 
        initialX={-10} 
        initialY={80} 
        duration={4500} 
        delay={1000}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  blob: {
    position: 'absolute',
    opacity: 0.6,
  },
});
