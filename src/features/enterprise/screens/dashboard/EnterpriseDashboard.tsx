import React, { useMemo, useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions,
  Image,
  Platform,
  Pressable,
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { 
  FadeInDown, 
  FadeInUp,
  useSharedValue, 
  useAnimatedScrollHandler, 
  useAnimatedStyle, 
  interpolate, 
  Extrapolate,
  withRepeat,
  withTiming,
  Easing
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { CreditCard, Activity, ArrowUpRight, QrCode, Package, Plus, MapPin, BarChart3, Users, Clock, FileText } from 'lucide-react-native';

import { useTheme } from '../../../../core/theme/ThemeContext';
import { useAuthStore } from '../../../../core/store/use-auth-store';
import { useOrderStore } from '../../../../core/store/use-order-store';
import { useConfigStore } from '../../../../core/store/use-config-store';
import AppBackground from '../../../../core/components/AppBackground';
import Logo from '../../../../core/components/Logo';
import ScannerModal from '../../../../core/components/ScannerModal';
import { RootStackParamList } from '../../../../navigation/types';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Animated Gradient Card Component
const AnimatedActionCard = ({ children, onPress, colors, style }: any) => {
  const rotation = useSharedValue(0);

  React.useEffect(() => {
    rotation.value = withRepeat(
      withTiming(360, { duration: 15000, easing: Easing.linear }),
      -1,
      false
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={onPress} style={[styles.animatedCardContainer, style]}>
      <View style={styles.animatedCardOverflow}>
        <Animated.View style={[styles.gradientBg, animatedStyle]}>
          <LinearGradient
            colors={colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={StyleSheet.absoluteFill}
          />
        </Animated.View>
        <BlurView intensity={30} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.cardInnerContent}>
          {children}
        </View>
      </View>
    </TouchableOpacity>
  );
};

export const EnterpriseDashboard: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  
  const { user } = useAuthStore();
  const localAvatar = require('../../../../../assets/images/logo.png');
  const { orders } = useOrderStore();
  const { features } = useConfigStore();
  
  const [isScannerVisible, setIsScannerVisible] = useState(false);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const stickyHeaderStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [40, 80], [0, 1], Extrapolate.CLAMP);
    const translateY = interpolate(scrollY.value, [0, 80], [-20, 0], Extrapolate.CLAMP);
    return { opacity, transform: [{ translateY }] };
  });

  const shortcuts = [
    { label: 'Suivi Live', icon: 'map-outline', color: '#EF4444', route: 'FleetTracking' },
    { label: 'Analytiques', icon: 'bar-chart-outline', color: '#3B82F6', route: 'Analytics' },
    { label: 'Documents', icon: 'folder-open-outline', color: '#8B5CF6', route: 'Documents' },
    { label: 'Groupage', icon: 'layers-outline', color: '#F59E0B', route: 'BulkOrders' },
    { label: 'Équipe', icon: 'people-outline', color: '#10B981', route: 'Team' },
    { label: 'Modèles', icon: 'bookmarks-outline', color: '#64748B', route: 'OrderTemplates' },
  ];

  return (
    <View style={styles.container}>
      <AppBackground />
      
      {/* Sticky Header */}
      <Animated.View style={[styles.stickyHeader, stickyHeaderStyle, { backgroundColor: isDark ? 'rgba(11, 14, 20, 0.8)' : 'rgba(255, 255, 255, 0.8)' }]}>
        <BlurView intensity={isDark ? 40 : 80} tint={isDark ? 'dark' : 'light'} style={styles.blurContainer}>
          <SafeAreaView edges={['top']} style={styles.stickyContent}>
            <Logo size={40} />
            <Text style={[styles.stickyTitle, { color: colors.text }]}>Dashboard Pro</Text>
            <TouchableOpacity onPress={() => (navigation as any).navigate('Notifications')}>
              <Ionicons name="notifications-outline" size={24} color={colors.text} />
              <View style={[styles.dot, { backgroundColor: colors.tint }]} />
            </TouchableOpacity>
          </SafeAreaView>
        </BlurView>
      </Animated.View>

      <Animated.ScrollView 
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={styles.scrollContent}
      >
        <SafeAreaView edges={['top']}>
          {/* Maintenance Banner */}
          {features && !features.isServiceOpen && (
            <Animated.View 
              entering={FadeInDown.springify()}
              style={[styles.closedBanner, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)' }]}
            >
              <Clock size={20} color="#EF4444" />
              <Text style={[styles.closedBannerText, { color: colors.text }]}>
                Service temporairement suspendu pour maintenance.
              </Text>
            </Animated.View>
          )}

          {/* Header */}
          <View style={styles.header}>
            <Animated.View entering={FadeInUp.duration(600).springify()}>
              <View style={[styles.badge, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.2)' : 'rgba(234, 88, 12, 0.1)' }]}>
                <Activity size={12} color="#EA580C" />
                <Text style={styles.badgeText}>ESPACE ENTREPRISE</Text>
              </View>
              <Text style={[styles.greeting, { color: colors.text }]}>
                {user?.name || 'Entreprise'}
              </Text>
              <Text style={[styles.displayId, { color: '#EA580C' }]}>
                {user?.displayId || 'ID-PRO-001'}
              </Text>
            </Animated.View>
            
            <Animated.View entering={FadeInUp.delay(100).duration(600).springify()}>
              <TouchableOpacity 
                style={[styles.profileButton, { borderColor: isDark ? 'rgba(234, 88, 12, 0.4)' : 'rgba(234, 88, 12, 0.2)' }]}
                onPress={() => (navigation as any).navigate('Profile')}
              >
                <Image
                  source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar}
                  style={styles.avatar}
                />
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* Main Action Card */}
          <View style={styles.mainActionWrapper}>
            <AnimatedActionCard 
              colors={['#EA580C', '#FDBA74', '#C2410C']}
              onPress={() => (navigation as any).navigate('NewOrder')}
            >
              <View style={styles.mainActionContent}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.mainActionTitle}>Nouvelle Expédition</Text>
                  <Text style={styles.mainActionSubtitle}>Gérez vos envois en un clic</Text>
                </View>
                <View style={styles.plusIcon}>
                  <Plus size={32} color="#EA580C" />
                </View>
              </View>
            </AnimatedActionCard>

            <TouchableOpacity 
              style={[styles.quickScanBtn, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)' }]}
              onPress={() => setIsScannerVisible(true)}
            >
              <QrCode size={24} color="#EA580C" />
              <Text style={[styles.quickScanText, { color: colors.text }]}>Scan Rapide QR</Text>
            </TouchableOpacity>
          </View>

          {/* Stats Section */}
          <View style={styles.statsGrid}>
            <Animated.View 
              entering={FadeInDown.delay(200).duration(800).springify()}
              style={[styles.statCard, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.7)' }]}
            >
              <View style={styles.statHeader}>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Solde dû</Text>
                <CreditCard size={18} color="#EA580C" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>
                {(user?.balance || 0).toLocaleString()} FCFA
              </Text>
              <TouchableOpacity style={styles.statAction} onPress={() => (navigation as any).navigate('Wallet')}>
                <Text style={styles.statActionText}>Régler</Text>
                <ArrowUpRight size={14} color="#EA580C" />
              </TouchableOpacity>
            </Animated.View>

            <Animated.View 
              entering={FadeInDown.delay(300).duration(800).springify()}
              style={[styles.statCard, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.7)' }]}
            >
              <View style={styles.statHeader}>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Expéditions</Text>
                <Package size={18} color="#EA580C" />
              </View>
              <Text style={[styles.statValue, { color: colors.text }]}>{orders?.length || 0}</Text>
              <View style={styles.statFooter}>
                <Text style={styles.growthText}>+8.4% ce mois</Text>
              </View>
            </Animated.View>
          </View>

          {/* Tools Grid */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Outils de Gestion</Text>
          <View style={styles.shortcutsGrid}>
            {shortcuts.map((item, idx) => (
              <Animated.View 
                key={idx}
                entering={FadeInDown.delay(400 + idx * 50).duration(600).springify()}
              >
                <Pressable 
                  style={({ pressed }) => [
                    styles.shortcutCard, 
                    { 
                      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.6)',
                      borderColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                      transform: [{ scale: pressed ? 0.96 : 1 }]
                    }
                  ]}
                  onPress={() => (navigation as any).navigate(item.route)}
                >
                  <View style={[styles.shortcutIconContainer, { backgroundColor: `${item.color}15` }]}>
                    <Ionicons name={item.icon as any} size={22} color={item.color} />
                  </View>
                  <Text style={[styles.shortcutLabel, { color: colors.text }]}>{item.label}</Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>

          {/* Recent Activity */}
          <View style={styles.recentHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0 }]}>Flux Récent</Text>
            <TouchableOpacity onPress={() => (navigation as any).navigate('Orders')}>
              <Text style={{ color: '#EA580C', fontWeight: '700' }}>Voir tout</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.recentTable, { backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.5)' }]}>
            {orders && orders.length > 0 ? (
              orders.slice(0, 3).map((order: any, i: any) => (
                <View key={order.id} style={[styles.recentRow, i > 0 && { borderTopWidth: 1, borderTopColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
                  <View style={[styles.rowIcon, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.15)' : 'rgba(234, 88, 12, 0.1)' }]}>
                    <Package size={18} color="#EA580C" />
                  </View>
                  <View style={styles.rowInfo}>
                    <Text style={[styles.rowTitle, { color: colors.text }]} numberOfLines={1}>{order.destination}</Text>
                    <Text style={[styles.rowSubtitle, { color: colors.muted }]}>{new Date(order.date).toLocaleDateString()} • {order.service || 'Standard'}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: order.status === 'delivered' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(234, 88, 12, 0.15)' }]}>
                    <Text style={[styles.statusText, { color: order.status === 'delivered' ? '#10B981' : '#EA580C' }]}>
                      {order.status === 'delivered' ? 'Livré' : 'En cours'}
                    </Text>
                  </View>
                </View>
              ))
            ) : (
              <View style={styles.emptyState}>
                <FileText size={40} color={colors.muted} opacity={0.5} />
                <Text style={[styles.emptyText, { color: colors.muted }]}>Aucune expédition récente</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Animated.ScrollView>

      <ScannerModal 
        visible={isScannerVisible}
        onClose={() => setIsScannerVisible(false)}
        onScan={(data: any) => {
          (navigation as any).navigate('OrderDetails', { id: data });
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  animatedCardContainer: {
    borderRadius: 32,
    elevation: 10,
    height: 140,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
  },
  animatedCardOverflow: {
    borderRadius: 32,
    flex: 1,
    overflow: 'hidden',
  },
  avatar: {
    borderRadius: 18,
    height: '100%',
    width: '100%',
  },
  badge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: 10,
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#EA580C',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  blurContainer: {
    width: '100%',
  },
  cardInnerContent: {
    flex: 1,
    padding: 28,
    zIndex: 1,
  },
  closedBanner: {
    alignItems: 'center',
    borderColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    padding: 16,
  },
  closedBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
  },
  container: {
    flex: 1,
  },
  displayId: {
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  dot: {
    borderColor: '#FFF',
    borderRadius: 4,
    borderWidth: 1.5,
    height: 8,
    position: 'absolute',
    right: -2,
    top: -2,
    width: 8,
  },
  emptyState: {
    alignItems: 'center',
    gap: 12,
    padding: 40,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
  },
  fallbackLogo: {
    alignItems: 'center',
    borderRadius: 18,
    flex: 1,
    justifyContent: 'center',
  },
  gradientBg: {
    height: width * 1.6,
    left: -width * 0.3,
    position: 'absolute',
    top: -width * 0.3,
    width: width * 1.6,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
  growthText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '800',
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    marginTop: 8,
  },
  mainActionContent: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  mainActionSubtitle: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 6,
  },
  mainActionTitle: {
    color: '#FFF',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  mainActionWrapper: {
    marginBottom: 32,
  },
  plusIcon: {
    alignItems: 'center',
    backgroundColor: '#FFF',
    borderRadius: 30,
    height: 60,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    width: 60,
  },
  profileButton: {
    borderRadius: 22,
    borderWidth: 2,
    height: 64,
    overflow: 'hidden',
    padding: 3,
    width: 64,
  },
  quickScanBtn: {
    alignItems: 'center',
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'center',
    marginTop: 16,
    padding: 18,
  },
  quickScanText: {
    fontSize: 16,
    fontWeight: '800',
  },
  recentHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  recentRow: {
    alignItems: 'center',
    flexDirection: 'row',
    padding: 18,
  },
  recentTable: {
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 30,
    borderWidth: 1,
    overflow: 'hidden',
  },
  rowIcon: {
    alignItems: 'center',
    borderRadius: 14,
    height: 42,
    justifyContent: 'center',
    width: 42,
  },
  rowInfo: {
    flex: 1,
    marginLeft: 16,
  },
  rowSubtitle: {
    fontSize: 12,
    marginTop: 3,
  },
  rowTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 120,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.6,
    marginBottom: 18,
  },
  shortcutCard: {
    alignItems: 'center',
    borderRadius: 26,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 14,
    padding: 20,
    width: (width - 54) / 2,
  },
  shortcutIconContainer: {
    alignItems: 'center',
    borderRadius: 14,
    height: 46,
    justifyContent: 'center',
    width: 46,
  },
  shortcutLabel: {
    fontSize: 14,
    fontWeight: '900',
  },
  shortcutsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    marginBottom: 32,
  },
  statAction: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  statActionText: {
    color: '#EA580C',
    fontSize: 13,
    fontWeight: '800',
  },
  statCard: {
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 28,
    borderWidth: 1,
    flex: 1,
    padding: 20,
  },
  statFooter: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  statHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  statValue: {
    fontSize: 24,
    fontWeight: '900',
    marginBottom: 14,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 32,
  },
  statusBadge: {
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '900',
  },
  stickyContent: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 0 : 20,
    paddingVertical: 12,
  },
  stickyHeader: {
    borderBottomColor: 'rgba(255,255,255,0.05)',
    borderBottomWidth: 1,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1000,
  },
  stickyTitle: {
    fontSize: 17,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
});









