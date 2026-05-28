import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Dimensions, 
  Image,
  Switch,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { 
  FadeInDown, 
  FadeInUp,
  FadeInRight,
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
  withSpring,
  useAnimatedScrollHandler,
  Extrapolation,
  withSequence,
  withDelay,
  ZoomIn,
  Easing
} from 'react-native-reanimated';
import { 
  Zap, 
  Activity, 
  Package, 
  Star, 
  Bell, 
  Wallet, 
  ChevronRight,
  Power,
  MapPin,
  Clock,
  History,
  LifeBuoy
} from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useConfigStore } from '../../../core/store/use-config-store';
import { useNavigation } from '@react-navigation/native';
import { useAgentStore } from '../../../core/store/use-agent-store';

const { width } = Dimensions.get('window');

export const LivreurDashboard: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const localAvatar = require('../../../../assets/images/logo.png');
  const { orders, fetchOrders, acceptOrder } = useOrderStore();
  const { features, fetchRemoteConfig } = useConfigStore();
  
  const isOnline = useAgentStore((state) => state.isOnline);
  const hydrateAgentData = useAgentStore((state) => state.hydrateAgentData);
  const setOnlineStatus = useAgentStore((state) => state.setOnlineStatus);
  const scrollY = useSharedValue(0);
  const pulseAnim = useSharedValue(1);

  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const stickyHeaderStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [40, 80], [0, 1], Extrapolation.CLAMP);
    return { opacity };
  });

  const dotAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: isOnline ? pulseAnim.value : 1 }],
      opacity: isOnline ? interpolate(pulseAnim.value, [1, 1.3], [1, 0.6]) : 1,
    };
  });

  const toggleStatus = (value: boolean) => {
    if (user?.id) {
      setOnlineStatus(user.id, value);
    }
    if (value) {
      Alert.alert("En Ligne", "Vous êtes maintenant prêt à recevoir des missions.");
    }
  };

  useEffect(() => {
    pulseAnim.value = withRepeat(
      withTiming(1.3, { duration: 1000, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
    
    fetchRemoteConfig();
    if (user?.id) {
      hydrateAgentData(user.id);
      fetchOrders(user.id, { isAgent: true });
    }
  }, [user]);

  const pendingMissions = orders.filter(o => o.status === 'pending') || [];
  const currentMissions = orders.filter(o => ['assigned', 'picked_up', 'in_progress'].includes(o.status)) || [];

  const handleAcceptMission = async (orderId: string) => {
    if (!user?.id) {
      return;
    }

    try {
      await acceptOrder(orderId, user.id);
      Alert.alert('Mission acceptée', 'Mission ajoutée à votre tournée.');
    } catch (error) {
      Alert.alert('Échec acceptation', 'Réessayez dans quelques instants.');
    }
  };

  // Stats
  const stats = [
    { label: 'Gains Jour', value: '4,500 F', icon: Wallet, color: '#34C759' },
    { label: 'Missions', value: currentMissions.length.toString(), icon: Package, color: colors.primary },
    { label: 'Score', value: '4.9', icon: Star, color: '#FFD60A' },
  ];

  return (
    <View style={styles.container}>
      <AppBackground />
      
      {/* Sticky Header */}
      <Animated.View style={[styles.stickyHeader, stickyHeaderStyle]}>
        <BlurView intensity={isDark ? 20 : 60} tint={isDark ? 'dark' : 'light'} style={styles.stickyBlur}>
          <SafeAreaView edges={['top']} style={styles.stickyContent}>
            <View style={styles.stickyRow}>
              <View style={[styles.statusDot, { backgroundColor: isOnline ? '#34C759' : '#888' }]} />
              <Text style={[styles.stickyTitle, { color: colors.text }]}>LIVREUR CONNECTÉ</Text>
            </View>
            <TouchableOpacity onPress={() => (navigation as any).navigate('LivreurNotifications')}>
              <Bell size={20} color={colors.text} />
            </TouchableOpacity>
          </SafeAreaView>
        </BlurView>
      </Animated.View>

      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <Animated.ScrollView 
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Header */}
          <Animated.View entering={FadeInUp.duration(800)} style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: colors.text }]}>Salut, {user?.name.split(' ')[0] || 'Livreur'}</Text>
              <View style={styles.statusBadge}>
                <Animated.View style={[styles.statusDot, dotAnimatedStyle, { backgroundColor: isOnline ? '#34C759' : '#888' }]} />
                <Text style={[styles.statusText, { color: colors.muted }]}>
                  {isOnline ? 'En service actif' : 'Hors-ligne'}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.profileBtn, { borderColor: colors.primary + '40' }]}
              onPress={() => (navigation as any).navigate('Profile')}
            >
              <Image 
                source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar}
                style={styles.avatar} 
              />
            </TouchableOpacity>
          </Animated.View>

          {/* Status Toggle Card */}
          <Animated.View entering={FadeInDown.delay(200).springify()}>
            <BlurView 
              intensity={isDark ? 30 : 60} 
              tint={isDark ? 'dark' : 'light'} 
              style={[
                styles.statusCard,
                { borderColor: isOnline ? '#34C75960' : 'rgba(155,161,166,0.1)' }
              ]}
            >
              <View style={styles.statusHeader}>
                <View>
                  <Text style={[styles.statusTitle, { color: colors.text }]}>
                    {isOnline ? 'PRÊT À LIVRER' : 'REPOS'}
                  </Text>
                  <Text style={[styles.statusSubtitle, { color: colors.muted }]}>
                    {isOnline ? 'Recherche de missions...' : 'Activez pour recevoir des flux'}
                  </Text>
                </View>
                <Switch 
                  value={isOnline} 
                  onValueChange={toggleStatus}
                  trackColor={{ false: '#767577', true: '#34C759' }}
                />
              </View>
              
              {isOnline && (
                <Animated.View entering={FadeInDown} style={styles.searchingBox}>
                  <Activity size={16} color="#34C759" />
                  <Text style={[styles.searchingText, { color: colors.text }]}>
                    {pendingMissions.length > 0 
                      ? `${pendingMissions.length} mission(s) disponible(s)` 
                      : 'Scan de la zone en cours...'}
                  </Text>
                </Animated.View>
              )}
            </BlurView>
          </Animated.View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            {stats.map((s, i) => {
              const Icon = s.icon;
              return (
                <Animated.View 
                  key={i} 
                  entering={FadeInDown.delay(400 + i * 100).springify()}
                  style={styles.statWrapper}
                >
                  <BlurView 
                    intensity={isDark ? 20 : 40} 
                    tint={isDark ? 'dark' : 'light'}
                    style={styles.statCard}
                  >
                    <View style={[styles.statIcon, { backgroundColor: s.color + '15' }]}>
                      <Icon size={20} color={s.color} />
                    </View>
                    <Text style={[styles.statVal, { color: colors.text }]}>{s.value}</Text>
                    <Text style={[styles.statLabel, { color: colors.muted }]}>{s.label}</Text>
                  </BlurView>
                </Animated.View>
              );
            })}
          </View>

          {/* Missions List */}
          <View style={styles.sectionHeader}>
            <Zap size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>MISSIONS DISPONIBLES</Text>
          </View>

          {!isOnline ? (
            <BlurView intensity={20} style={styles.offlineBox}>
              <Power size={32} color={colors.muted} />
              <Text style={{ color: colors.muted, marginTop: 12, fontWeight: '700' }}>
                Passez en ligne pour voir les missions
              </Text>
            </BlurView>
          ) : pendingMissions.length === 0 ? (
            <View style={styles.emptyMissions}>
              <Activity size={32} color={colors.muted} />
              <Text style={{ color: colors.muted, marginTop: 12 }}>Aucune mission pour le moment</Text>
            </View>
          ) : pendingMissions.map((mission, i) => (
            <Animated.View key={mission.id} entering={FadeInRight.delay(i * 100)}>
              <TouchableOpacity 
                style={[styles.missionCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)' }]}
              >
                <View style={[styles.missionIcon, { backgroundColor: colors.primary + '15' }]}>
                  <Package size={24} color={colors.primary} />
                </View>
                <View style={styles.missionInfo}>
                  <Text style={[styles.missionTitle, { color: colors.text }]}>Livraison #{mission.id.slice(-6)}</Text>
                  <View style={styles.missionLoc}>
                    <MapPin size={10} color={colors.muted} />
                    <Text style={[styles.missionSub, { color: colors.muted }]}>2.4 km • {mission.destination || 'Zone Urbaine'}</Text>
                  </View>
                </View>
                <View style={styles.missionAction}>
                  <Text style={[styles.missionPrice, { color: colors.primary }]}>{mission.price || '1,200 F'}</Text>
                  <TouchableOpacity
                    style={[styles.acceptBtn, { backgroundColor: colors.primary }]}
                    onPress={() => handleAcceptMission(mission.id)}
                  >
                    <Text style={styles.acceptBtnText}>ACCEPTER</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <Clock size={16} color="#6366F1" />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>RACCOURCIS TERRAIN</Text>
          </View>

          <View style={styles.shortcutsRow}>
            <TouchableOpacity 
              style={[styles.shortcutBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}
              onPress={() => (navigation as any).navigate('LivreurHistory')}
            >
              <History size={22} color={colors.primary} />
              <Text style={[styles.shortcutLabel, { color: colors.text }]}>Historique</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.shortcutBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}
              onPress={() => (navigation as any).navigate('LivreurSupport')}
            >
              <LifeBuoy size={22} color="#EF4444" />
              <Text style={[styles.shortcutLabel, { color: colors.text }]}>SOS Support</Text>
            </TouchableOpacity>
          </View>

        </Animated.ScrollView>
      </SafeAreaView>

      {/* Floating Go Online Button when offline */}
      {!isOnline && (
        <Animated.View entering={ZoomIn} style={styles.fabContainer}>
          <TouchableOpacity 
            style={[styles.fab, { backgroundColor: colors.primary }]}
            onPress={() => toggleStatus(true)}
          >
            <Power size={28} color="white" />
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  stickyHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
  },
  stickyBlur: {
    paddingBottom: 10,
  },
  stickyContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  stickyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stickyTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 10,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '700',
  },
  profileBtn: {
    width: 54,
    height: 54,
    borderRadius: 20,
    borderWidth: 2,
    padding: 2,
    overflow: 'hidden',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  statusCard: {
    padding: 24,
    borderRadius: 32,
    borderWidth: 1.5,
    marginBottom: 32,
    overflow: 'hidden',
  },
  statusHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusTitle: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  statusSubtitle: {
    fontSize: 13,
    marginTop: 4,
  },
  searchingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 12,
    backgroundColor: 'rgba(52, 199, 89, 0.1)',
    padding: 12,
    borderRadius: 16,
  },
  searchingText: {
    fontSize: 13,
    fontWeight: '700',
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    gap: 12,
  },
  statWrapper: {
    flex: 1,
  },
  statCard: {
    padding: 16,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(155,161,166,0.05)',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  statVal: {
    fontSize: 16,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '800',
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
    opacity: 0.5,
  },
  offlineBox: {
    padding: 40,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: 'rgba(0,0,0,0.05)',
    marginBottom: 32,
  },
  emptyMissions: {
    padding: 30,
    alignItems: 'center',
  },
  missionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 28,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(155,161,166,0.05)',
  },
  missionIcon: {
    width: 50,
    height: 50,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  missionInfo: {
    flex: 1,
    marginLeft: 15,
  },
  missionTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  missionLoc: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  missionSub: {
    fontSize: 12,
    fontWeight: '600',
  },
  missionAction: {
    alignItems: 'flex-end',
    gap: 8,
  },
  missionPrice: {
    fontSize: 15,
    fontWeight: '900',
  },
  acceptBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  acceptBtnText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '900',
  },
  shortcutsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  shortcutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 24,
    gap: 12,
  },
  shortcutLabel: {
    fontSize: 14,
    fontWeight: '800',
  },
  fabContainer: {
    position: 'absolute',
    bottom: 30,
    right: 25,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
});




