import React, { useEffect } from 'react';
import { StyleSheet, View, Dimensions, Platform, ImageBackground } from 'react-native';

const appBgStyles = StyleSheet.create({
  container: { ...StyleSheet.absoluteFillObject, overflow: 'hidden' },
  blob: { position: 'absolute' },
  floatingIcon: { position: 'absolute' },
});
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  withDelay,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { Package, Truck, Bike, Navigation as NavIcon } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';

const { width, height } = Dimensions.get('window');

interface FloatingIconProps {
  Icon: any;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay?: number;
  color: string;
}

const FloatingIcon = ({ Icon, size, initialX, initialY, duration, delay = 0, color }: FloatingIconProps) => {
  const moveX = useSharedValue(0);
  const moveY = useSharedValue(0);
  const rotation = useSharedValue(0);

  useEffect(() => {
    moveX.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }), -1, true));
    moveY.value = withDelay(delay, withRepeat(withTiming(1, { duration: duration * 1.5, easing: Easing.inOut(Easing.sin) }), -1, true));
    rotation.value = withRepeat(withTiming(360, { duration: duration * 2, easing: Easing.linear }), -1, false);
  }, [delay, duration, moveX, moveY, rotation]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(moveX.value, [0, 1], [-30, 30]) },
      { translateY: interpolate(moveY.value, [0, 1], [-50, 50]) },
      { rotate: `${rotation.value}deg` }
    ],
    opacity: 0.15,
  }));

  return (
    <Animated.View style={[appBgStyles.floatingIcon, { left: initialX, top: initialY }, animatedStyle]}>
      <Icon size={size} color={color} />
    </Animated.View>
  );
};

interface BlobProps {
  color: string;
  size: number;
  initialX: number;
  initialY: number;
  duration: number;
  delay?: number;
  amplitude?: number;
}

const Blob = ({ color, size, initialX, initialY, duration, delay = 0, amplitude = 50 }: BlobProps) => {
  const moveX = useSharedValue(0);
  const moveY = useSharedValue(0);
  const scale = useSharedValue(1);
  const rotation = useSharedValue(0);

  useEffect(() => {
    moveX.value = withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.bezier(0.445, 0.05, 0.55, 0.95) }), -1, true));
    moveY.value = withDelay(delay, withRepeat(withTiming(1, { duration: duration * 1.2, easing: Easing.bezier(0.445, 0.05, 0.55, 0.95) }), -1, true));
    scale.value = withDelay(delay, withRepeat(withTiming(1.2, { duration: duration * 0.8, easing: Easing.inOut(Easing.ease) }), -1, true));
    rotation.value = withRepeat(withTiming(360, { duration: duration * 2, easing: Easing.linear }), -1, false);
  }, [delay, duration, moveX, moveY, rotation, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: interpolate(moveX.value, [0, 1], [-amplitude, amplitude]) },
      { translateY: interpolate(moveY.value, [0, 1], [-amplitude, amplitude]) },
      { scale: scale.value },
      { rotate: `${rotation.value}deg` }
    ],
    opacity: 0.4,
  }));

  return (
    <Animated.View 
      style={[
        appBgStyles.blob,
        { backgroundColor: color, width: size, height: size, borderRadius: size * 0.5, left: initialX, top: initialY },
        animatedStyle
      ]} 
    />
  );
};

interface AppBackgroundProps {
  source?: any;
  forceDark?: boolean;
  scrimOpacity?: number;
  variant?: 'default' | 'delivery' | 'welcome';
}

export default function AppBackground({ source, forceDark = false, scrimOpacity = 0.45, variant = 'default' }: AppBackgroundProps) {
  const { isDark: themeIsDark } = useTheme();
  const isDark = forceDark || themeIsDark;

  if (source) {
    return (
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <ImageBackground source={source} style={StyleSheet.absoluteFill} resizeMode="cover">
          <View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: `rgba(0, 0, 0, ${scrimOpacity})` }]}
          />
        </ImageBackground>
      </View>
    );
  }

  const gradientColors = isDark 
    ? ['#0F172A', '#1E293B', '#0F172A'] 
    : ['#FFF7ED', '#FFFFFF', '#FFF7ED'];

  return (
    <View style={appBgStyles.container} pointerEvents="none">
      <LinearGradient
        colors={gradientColors as any}
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />
      
      {variant === 'welcome' ? (
        <View style={StyleSheet.absoluteFill}>
          <Blob color={isDark ? '#7C2D12' : '#FFEDD5'} size={300} initialX={-50} initialY={100} duration={8000} amplitude={20} />
          <Blob color={isDark ? '#431407' : '#FED7AA'} size={300} initialX={width - 220} initialY={height - 450} duration={10000} delay={1000} amplitude={25} />
        </View>
      ) : (
        <>
          {variant === 'delivery' && (
            <View style={StyleSheet.absoluteFill}>
              <FloatingIcon Icon={Truck} size={100} initialX={width * -0.1} initialY={height * 0.1} duration={25000} color={isDark ? '#FF8C33' : '#FF6B00'} />
              <FloatingIcon Icon={Bike} size={60} initialX={width * 0.8} initialY={height * 0.3} duration={20000} delay={2000} color={isDark ? '#FF8C33' : '#FF6B00'} />
              <FloatingIcon Icon={Package} size={80} initialX={width * 0.2} initialY={height * 0.75} duration={22000} delay={4000} color={isDark ? '#FF8C33' : '#FF6B00'} />
              <FloatingIcon Icon={NavIcon} size={50} initialX={width * 0.1} initialY={height * 0.8} duration={18000} delay={6000} color={isDark ? '#FF8C33' : '#FF6B00'} />
              <FloatingIcon Icon={Package} size={50} initialX={width * 0.85} initialY={height * 0.05} duration={28000} delay={1000} color={isDark ? '#FF8C33' : '#FF6B00'} />
            </View>
          )}

          <Blob color={isDark ? '#7C2D12' : '#FFEDD5'} size={width * 1.6} initialX={-width * 0.6} initialY={-height * 0.4} duration={35000} amplitude={150} />
          <Blob color={isDark ? '#431407' : '#FED7AA'} size={width * 1.3} initialX={width * 0.3} initialY={height * 0.1} duration={30000} delay={2000} amplitude={120} />
          <Blob color={isDark ? '#9A3412' : '#FFEDD5'} size={width * 0.9} initialX={width * 0.5} initialY={height * 0.5} duration={25000} delay={4000} amplitude={100} />
          
          <BlurView 
            intensity={variant === 'delivery' ? (Platform.OS === 'ios' ? 90 : 100) : (Platform.OS === 'ios' ? 75 : 100)} 
            tint={isDark ? 'dark' : 'light'} 
            style={StyleSheet.absoluteFill} 
          />
        </>
      )}

      {(variant === 'delivery' || variant === 'welcome') && (
        <View 
          style={[
            StyleSheet.absoluteFill, 
            { backgroundColor: isDark ? 'rgba(15, 23, 42, 0.45)' : 'rgba(255, 255, 255, 0.1)' }
          ]} 
        />
      )}
      
      {Platform.OS === 'android' && (
        <View 
          style={[
            StyleSheet.absoluteFill, 
            { backgroundColor: isDark ? 'rgba(5, 10, 48, 0.6)' : 'rgba(255, 255, 255, 0.3)' }
          ]} 
        />
      )}
    </View>
  );
}
