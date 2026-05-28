import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  Dimensions,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { MoveRight, Package, Zap, Shield } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { SignUpRoleModal } from '../components/SignUpRoleModal';
import { useTheme } from '../../../core/theme/ThemeContext';
import Animated, { 
  FadeInUp, 
  FadeOut,
  useAnimatedStyle, 
  useSharedValue, 
  withRepeat,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { width, height } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Welcome'>;

const FEATURES = [
  { icon: Zap, title: 'Ultra Rapide', desc: 'Faites livrer vos colis en un temps record' },
  { icon: Shield, title: 'Sûr & Sécurisé', desc: 'Vos livraisons sont protégées à chaque étape' },
  { icon: Package, title: 'Suivi Complet', desc: 'Mises à jour en temps réel sur vos commandes' },
];

export const WelcomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const [currentFeature, setCurrentFeature] = useState(0);
  const [showSignUpRoleModal, setShowSignUpRoleModal] = useState(false);
  
  // Rotation for orbiting icons
  const rotation = useSharedValue(0);
  // Float animation for background elements
  const floatY = useSharedValue(0);

  useEffect(() => {
    // Continuous rotation
    rotation.value = withRepeat(
      withTiming(360, { duration: 15000, easing: Easing.linear }),
      -1,
      false
    );

    // Floating background
    floatY.value = withRepeat(
      withTiming(20, { duration: 3000, easing: Easing.inOut(Easing.quad) }),
      -1,
      true
    );

    // Feature carousel
    const interval = setInterval(() => {
      setCurrentFeature((prev) => (prev + 1) % FEATURES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Background with floating elements */}
      <LinearGradient
        colors={isDark ? ['#0B0E14', '#161B22', '#0B0E14'] : ['#FFF7ED', '#FFFFFF', '#FFF7ED']}
        style={StyleSheet.absoluteFill}
      />
      
      <Animated.View style={[styles.bgBlob, { top: 100, left: -50, backgroundColor: isDark ? 'rgba(255,140,51,0.10)' : '#FFEDD5' }, floatStyle]} />
      <Animated.View style={[styles.bgBlob, { bottom: 150, right: -80, backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FED7AA', width: 300, height: 300 }]} />

      <SafeAreaView style={styles.safeArea}>
        <ScrollView 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Logo Section removed for space */}

          {/* Hero Illustration Card */}
          <View style={styles.heroCardContainer}>
            <LinearGradient
              colors={isDark ? ['#2B1608', '#1B130D'] : ['#FFEDD5', '#FFF7ED']}
              style={styles.heroCard}
            >
              <View style={styles.orbitArea}>
                <View style={styles.centralIconBox}>
                  <Package color="#FFFFFF" size={50} />
                </View>
                {FEATURES.map((feat, i) => (
                  <OrbitIcon key={i} index={i} icon={feat.icon} rotation={rotation} />
                ))}
              </View>
            </LinearGradient>
          </View>

          {/* Feature Carousel Section */}
          <View style={styles.carouselContainer}>
            <Animated.View 
              key={currentFeature}
              entering={FadeInUp.duration(500)}
              exiting={FadeOut.duration(300)}
              style={styles.carouselItem}
            >
              <View style={[styles.featureIconCircle, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}>
                {currentFeature >= 0 && currentFeature < FEATURES.length && React.createElement(FEATURES[currentFeature]?.icon || View, {
                  color: '#EA580C',
                  size: 24,
                })}
              </View>
              <Text style={[styles.featureTitle, { color: colors.text }]}>{FEATURES[currentFeature].title}</Text>
              <Text style={[styles.featureDesc, { color: colors.muted }]}>{FEATURES[currentFeature].desc}</Text>
            </Animated.View>

            {/* Dots */}
            <View style={styles.dotsRow}>
              {FEATURES.map((_, i) => (
                <View 
                  key={i} 
                  style={[
                    styles.dot, 
                    { 
                      backgroundColor: i === currentFeature ? '#EA580C' : '#FFEDD5',
                      width: i === currentFeature ? 24 : 8 
                    }
                  ]} 
                />
              ))}
            </View>
          </View>

          {/* Action Footer */}
          <View style={styles.footer}>
            <Animated.View entering={FadeInUp.delay(1000).springify()}>
              <TouchableOpacity 
                activeOpacity={0.9}
                onPress={() => setShowSignUpRoleModal(true)}
                style={styles.btnPrimary}
              >
                <LinearGradient
                  colors={['#EA580C', '#C2410C']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  <Text style={styles.btnPrimaryText}>S'inscrire</Text>
                  <MoveRight color="#FFFFFF" size={20} />
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            <Animated.View entering={FadeInUp.delay(1200).springify()}>
              <TouchableOpacity 
                onPress={() => navigation.navigate('Login', { role: 'client' })}
                style={[
                  styles.btnSecondary,
                  {
                    backgroundColor: isDark ? colors.card : '#FFFFFF',
                    borderColor: isDark ? 'rgba(255,140,51,0.24)' : '#FFEDD5',
                  },
                ]}
              >
                <Text style={styles.btnSecondaryText}>Se connecter</Text>
              </TouchableOpacity>
            </Animated.View>

            <Text style={[styles.footerLegal, { color: colors.muted }]}>
              En continuant, vous acceptez nos{' '}
              <Text style={{ color: '#EA580C', fontWeight: 'bold' }}>Conditions</Text> et notre{' '}
              <Text style={{ color: '#EA580C', fontWeight: 'bold' }}>Politique de confidentialité</Text>
            </Text>
          </View>

        </ScrollView>
      </SafeAreaView>
      <SignUpRoleModal
        visible={showSignUpRoleModal}
        onClose={() => setShowSignUpRoleModal(false)}
        onSelectRole={(role) => {
          setShowSignUpRoleModal(false);
          navigation.navigate('SignUp', { role });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingTop: height * 0.04,
    paddingBottom: 40,
    alignItems: 'center',
  },
  bgBlob: {
    position: 'absolute',
    width: 250,
    height: 250,
    borderRadius: 125,
    opacity: 0.25,
  },
  logoWrapper: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoBox: {
    width: 68,
    height: 68,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
    marginBottom: 20,
  },
  brandText: {
    fontSize: 38,
    fontWeight: '800' as any,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
    fontWeight: '500' as any,
  },
  heroCardContainer: {
    width: '100%',
    marginBottom: 40,
  },
  heroCard: {
    width: '100%',
    height: 280,
    borderRadius: 40,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.08,
    shadowRadius: 25,
    elevation: 10,
  },
  orbitArea: {
    width: 200,
    height: 200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  centralIconBox: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#EA580C',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 12,
  },
  orbitingIcon: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  carouselContainer: {
    width: '100%',
    height: 140,
    alignItems: 'center',
    marginBottom: 40,
  },
  carouselItem: {
    alignItems: 'center',
    gap: 8,
  },
  featureIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  featureTitle: {
    fontSize: 22,
    fontWeight: '700' as any,
  },
  featureDesc: {
    fontSize: 14,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  dotsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  footer: {
    width: '100%',
    gap: 16,
  },
  btnPrimary: {
    width: '100%',
    height: 64,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  btnGradient: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  btnPrimaryText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700' as any,
  },
  btnSecondary: {
    width: '100%',
    height: 64,
    borderRadius: 20,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSecondaryText: {
    fontSize: 16,
    color: '#EA580C',
    fontWeight: '600' as any,
  },
  footerLegal: {
    textAlign: 'center',
    fontSize: 12,
    marginTop: 10,
  },
});

// Orbiting Icon Component to fix animation and follow Hook rules
const OrbitIcon = ({ index, icon: Icon, rotation }: { index: number, icon: any, rotation: any }) => {
  const { isDark } = useTheme();
  const animatedStyle = useAnimatedStyle(() => {
    const angle = (rotation.value + index * 120) * (Math.PI / 180);
    const radius = 90;
    return {
      transform: [
        { translateX: Math.cos(angle) * radius },
        { translateY: Math.sin(angle) * radius },
      ],
    };
  });

  return (
    <Animated.View
      style={[
        styles.orbitingIcon,
        { backgroundColor: isDark ? 'rgba(255,255,255,0.10)' : '#FFFFFF' },
        animatedStyle,
      ]}
    >
      <Icon color="#EA580C" size={18} />
    </Animated.View>
  );
};




