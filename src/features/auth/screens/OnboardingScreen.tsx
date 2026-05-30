import React, { useEffect, useRef, useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  Dimensions, 
  TouchableOpacity,
  Platform,
  FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  useAnimatedScrollHandler,
  interpolate,
  Extrapolation,
  FadeInDown,
  FadeInUp,
  FadeIn,
  FadeOut,
  withSpring,
  withRepeat,
  withTiming,
  Easing
} from 'react-native-reanimated';
import { 
  ArrowRight, 
  Zap, 
  Shield, 
  Package, 
  Clock, 
  MapPin, 
  CheckCircle2,
  ChevronRight
} from 'lucide-react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { StatusBar } from 'expo-status-bar';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useTheme } from '../../../core/theme/ThemeContext';

const { width, height } = Dimensions.get('window');

const ONBOARDING_DATA = [
  {
    id: '1',
    title: 'Livraison Éclair',
    subtitle: 'Vitesse & Efficacité',
    description: 'Bénéficiez d\'une rapidité inégalée pour tous vos colis à Parakou. Nous livrons là où les autres hésitent.',
    icon: Zap,
    color: '#FF8C00',
    orbitIcons: [Clock, MapPin, Package]
  },
  {
    id: '2',
    title: 'Sécurité Maximale',
    subtitle: 'Confiance & Protection',
    description: 'Chaque commande est traitée avec le plus grand soin. Suivez votre colis en temps réel jusqu\'à destination.',
    icon: Shield,
    color: '#34C759',
    orbitIcons: [CheckCircle2, Zap, Package]
  },
  {
    id: '3',
    title: 'Solutions Business',
    subtitle: 'Paiement à 72h',
    description: 'Entreprises ? Profitez de notre flexibilité de paiement et de nos outils dédiés pour booster votre logistique.',
    icon: Package,
    color: '#5856D6',
    orbitIcons: [Zap, Shield, MapPin]
  }
];

const OrbitElement = ({ Icon, index, rotation, radius = 60 }: any) => {
  const { isDark } = useTheme();
  const animatedStyle = useAnimatedStyle(() => {
    const angle = (rotation.value + index * 120) * (Math.PI / 180);
    return {
      transform: [
        { translateX: Math.cos(angle) * radius },
        { translateY: Math.sin(angle) * radius },
        { scale: 0.8 + Math.sin(angle) * 0.2 }
      ],
      opacity: 0.4 + Math.sin(angle) * 0.3
    };
  });

  return (
    <Animated.View
      style={[
        styles.orbitIcon,
        {
          backgroundColor: isDark ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.2)',
          borderColor: isDark ? 'rgba(255, 255, 255, 0.18)' : 'rgba(255, 255, 255, 0.3)',
        },
        animatedStyle,
      ]}
    >
      <Icon size={16} color="white" />
    </Animated.View>
  );
};

const Slide = ({ item, index, scrollX }: any) => {
  const { colors, isDark } = useTheme();
  const rotation = useSharedValue(0);

  React.useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 10000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const visualStyle = useAnimatedStyle(() => {
    const scale = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0.6, 1, 0.6],
      Extrapolation.CLAMP
    );
    const opacity = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [0, 1, 0],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ scale }],
      opacity
    };
  });

  const cardStyle = useAnimatedStyle(() => {
    const translateY = interpolate(
      scrollX.value,
      [(index - 1) * width, index * width, (index + 1) * width],
      [100, 0, 100],
      Extrapolation.CLAMP
    );

    return {
      transform: [{ translateY }]
    };
  });

  return (
    <View style={styles.slide}>
      <Animated.View style={[styles.visualContainer, visualStyle]}>
        <View style={[styles.mainIconCircle, { backgroundColor: item.color }]}>
          <item.icon size={64} color="white" strokeWidth={2.5} />
          {item.orbitIcons.map((Icon: any, idx: number) => (
            <OrbitElement key={idx} Icon={Icon} index={idx} rotation={rotation} />
          ))}
        </View>
      </Animated.View>

      <Animated.View style={[styles.cardWrapper, cardStyle]}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={isDark ? 50 : 80} tint={isDark ? 'dark' : 'light'} style={[styles.card, { borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.5)' }]}>
            <View style={styles.cardContent}>
              <Text style={[styles.subtitle, { color: item.color }]}>{item.subtitle.toUpperCase()}</Text>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.description, { color: colors.muted }]}>{item.description}</Text>
            </View>
          </BlurView>
        ) : (
          <View
            style={[
              styles.cardAndroid,
              {
                borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(255, 255, 255, 0.6)',
                backgroundColor: isDark ? 'rgba(22, 27, 34, 0.92)' : 'rgba(255, 255, 255, 0.92)',
              },
            ]}
          >
            <View style={styles.cardContent}>
              <Text style={[styles.subtitle, { color: item.color }]}>{item.subtitle.toUpperCase()}</Text>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.description, { color: colors.muted }]}>{item.description}</Text>
            </View>
          </View>
        )}
      </Animated.View>
    </View>
  );
};

export const OnboardingScreen: React.FC = () => {
  const navigation = useNavigation();
  const { setHasSeenOnboarding } = useAuthStore();
  const { colors, isDark } = useTheme();
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useSharedValue(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const isWeb = Platform.OS === 'web';
  const autoPlayTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Auto-play onboarding
  useEffect(() => {
    if (autoPlayTimerRef.current) {
      clearInterval(autoPlayTimerRef.current);
    }

    autoPlayTimerRef.current = setInterval(() => {
      setActiveIndex((prev) => {
        const nextIndex = prev + 1;
        if (nextIndex < ONBOARDING_DATA.length) {
          if (!isWeb) {
            flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
          }
          return nextIndex;
        }

        // End of onboarding
        clearInterval(autoPlayTimerRef.current as any);
        autoPlayTimerRef.current = null;
        finishOnboarding();
        return prev;
      });
    }, 6000);

    return () => {
      if (autoPlayTimerRef.current) {
        clearInterval(autoPlayTimerRef.current);
        autoPlayTimerRef.current = null;
      }
    };
  }, [isWeb]);

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollX.value = event.contentOffset.x;
    },
  });

  const handleNext = () => {
    if (activeIndex < ONBOARDING_DATA.length - 1) {
      const nextIndex = activeIndex + 1;
      setActiveIndex(nextIndex);
      if (!isWeb) {
        flatListRef.current?.scrollToIndex({ index: nextIndex, animated: true });
      }
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = () => {
    setHasSeenOnboarding(true);
    navigation.dispatch(
      CommonActions.reset({
        index: 0,
        routes: [{ name: 'Welcome' }],
      })
    );
  };

  const onMomentumScrollEnd = (event: any) => {
    const index = Math.round(event.nativeEvent.contentOffset.x / width);
    setActiveIndex(index);
  };

  const currentItem = ONBOARDING_DATA[activeIndex];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <LinearGradient
        colors={isDark ? ['#0B0E14', '#161B22', '#0B0E14'] : ['#FFF7ED', '#FFFFFF', '#FFF7ED']}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={finishOnboarding}
            style={[
              styles.skipButton,
              { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.72)' },
            ]}
          >
            <Text style={[styles.skipText, { color: colors.muted }]}>Passer</Text>
          </TouchableOpacity>
        </View>

        {isWeb ? (
          <View style={styles.slidesList}>
            <Animated.View
              key={currentItem?.id}
              entering={FadeInUp.duration(420)}
              exiting={FadeOut.duration(220)}
              style={styles.slide}
            >
              <View style={styles.visualContainer}>
                <Animated.View
                  entering={FadeInDown.duration(420)}
                  exiting={FadeOut.duration(220)}
                  style={[styles.mainIconCircle, { backgroundColor: currentItem?.color || '#FF6B00' }]}
                >
                  {currentItem?.icon ? <currentItem.icon size={64} color="white" strokeWidth={2.5} /> : null}
                </Animated.View>
              </View>
              <View style={styles.cardWrapper}>
                <View
                  style={[
                    styles.cardAndroid,
                    {
                      backgroundColor: isDark ? 'rgba(17, 24, 39, 0.42)' : 'rgba(255,255,255,0.88)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.10)' : 'rgba(0,0,0,0.06)',
                    },
                  ]}
                >
                  <View style={styles.cardContent}>
                    <Text style={[styles.subtitle, { color: currentItem?.color || '#FF6B00' }]}>
                      {(currentItem?.subtitle || '').toUpperCase()}
                    </Text>
                    <Text style={[styles.title, { color: colors.text }]}>{currentItem?.title}</Text>
                    <Text style={[styles.description, { color: colors.muted }]}>{currentItem?.description}</Text>
                  </View>
                </View>
              </View>
            </Animated.View>
          </View>
        ) : (
          <Animated.FlatList
            ref={flatListRef}
            data={ONBOARDING_DATA}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
            onMomentumScrollEnd={onMomentumScrollEnd}
            renderItem={({ item, index }) => (
              <Slide item={item} index={index} scrollX={scrollX} />
            )}
            keyExtractor={(item) => item.id}
            style={styles.slidesList}
          />
        )}

        <View style={styles.footer}>
          <View style={styles.pagination}>
            {ONBOARDING_DATA.map((_, i) => (
              <PaginationDot 
                key={i} 
                index={i} 
                activeIndex={activeIndex} 
                color={currentItem?.color || '#FF6B00'} 
              />
            ))}
          </View>

          <TouchableOpacity 
            onPress={handleNext}
            style={[styles.nextButton, { backgroundColor: currentItem?.color || '#FF6B00' }]}
          >
            <Animated.View style={styles.nextButtonContent}>
              <Text style={styles.nextText}>
                {activeIndex === ONBOARDING_DATA.length - 1 ? 'C\'est parti' : 'Suivant'}
              </Text>
              <ChevronRight size={20} color="white" />
            </Animated.View>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    borderRadius: 40,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardAndroid: {
    borderRadius: 40,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardContent: {
    alignItems: 'center',
    padding: 32,
  },
  cardWrapper: {
    marginBottom: 20,
    paddingHorizontal: 24,
    width: '100%',
  },
  container: {
    flex: 1,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    lineHeight: 24,
    textAlign: 'center',
  },
  dot: {
    borderRadius: 4,
    height: 8,
  },
  footer: {
    alignItems: 'center',
    elevation: 20,
    flexDirection: 'row',
    height: 120,
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    zIndex: 20,
  },
  header: {
    alignItems: 'flex-end',
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  mainIconCircle: {
    alignItems: 'center',
    borderRadius: 80,
    elevation: 15,
    height: 160,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    width: 160,
  },
  nextButton: {
    borderRadius: 30,
    elevation: 8,
    height: 60,
    justifyContent: 'center',
    paddingHorizontal: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },
  nextButtonContent: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  nextText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '900',
  },
  orbitIcon: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    height: 32,
    justifyContent: 'center',
    position: 'absolute',
    width: 32,
  },
  pagination: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  safeArea: {
    flex: 1,
  },
  skipButton: {
    alignItems: 'center',
    borderRadius: 999,
    minWidth: 76,
    padding: 8,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  slide: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: 40,
    width,
  },
  slidesList: {
    zIndex: 1,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    marginBottom: 12,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
    marginBottom: 16,
    textAlign: 'center',
  },
  visualContainer: {
    alignItems: 'center',
    height: height * 0.45,
    justifyContent: 'center',
  },
});

// Pagination Dot Component to follow Hook rules
const PaginationDot = ({ index, activeIndex, color }: { index: number, activeIndex: number, color: string }) => {
  const dotStyle = useAnimatedStyle(() => {
    const isActive = activeIndex === index;
    const dotWidth = withSpring(isActive ? 24 : 8);
    const opacity = withSpring(isActive ? 1 : 0.3);
    return {
      width: dotWidth,
      opacity,
      backgroundColor: color,
    };
  });

  return <Animated.View style={[styles.dot, dotStyle]} />;
};
