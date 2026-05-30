import React, { useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Dimensions, 
  Alert,
  Image,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { 
  FadeIn, 
  FadeInDown, 
  FadeInUp, 
  SlideInRight,
  useSharedValue,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  interpolate,
  Extrapolation
} from 'react-native-reanimated';
import { 
  BarChart3, 
  Wallet, 
  MapPin, 
  Settings, 
  Users, 
  Activity, 
  FileText, 
  ChevronRight,
  ShieldCheck,
  Zap,
  LayoutGrid
} from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useNavigation } from '@react-navigation/native';
import { useAdminStore } from '../../../core/store/use-admin-store';

const { width } = Dimensions.get('window');

export const AdminDashboard: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { user } = useAuthStore();
  const localAvatar = require('../../../../assets/images/logo.png');
  const { orders, hubs, fetchOrders, fetchHubs } = useOrderStore();
  const { disputeCount, hydrateAdminData, settings } = useAdminStore();
  const navigation = useNavigation();

  useEffect(() => {
    if (user?.id) {
      fetchOrders(user.id, { isAdmin: true });
      fetchHubs();
      hydrateAdminData(user.id);
    }
  }, [fetchHubs, fetchOrders, hydrateAdminData, user?.id]);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const stickyHeaderStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [40, 80], [0, 1], Extrapolation.CLAMP);
    return { opacity };
  });

  // Consolidations
  const totalVolume = orders.length;
  const totalRevenue = orders.reduce((acc, o) => acc + (o.priceValue || 0), 0);
  const totalCommission = Math.round(totalRevenue * ((settings.commissionRate || 0) / 100));
  const activeHubsCount = hubs.length;

  const kpis = [
    { label: 'Volume Réseau', value: totalVolume.toLocaleString(), icon: BarChart3, color: colors.primary },
    { label: 'Commissions', value: `${(totalCommission/1000).toFixed(1)}k F`, icon: Wallet, color: '#34C759' },
    { label: 'Hubs Actifs', value: activeHubsCount, icon: MapPin, color: '#EA580C' },
  ];

  const adminActions = [
    { label: 'Utilisateurs', icon: Users, route: 'AdminUsers', color: colors.primary },
    { label: 'Système', icon: Settings, route: 'AdminSystem', color: '#6366F1' },
    { label: 'Logs Live', icon: Activity, route: 'AdminLogs', color: '#EC4899' },
    { label: 'Rapports', icon: FileText, route: 'AdminReports', color: '#F59E0B' },
  ];

  return (
    <View style={styles.container}>
      <AppBackground />
      
      {/* Sticky Admin Header */}
      <Animated.View style={[styles.stickyHeader, stickyHeaderStyle]}>
        <BlurView intensity={isDark ? 20 : 60} tint={isDark ? 'dark' : 'light'} style={styles.stickyBlur}>
          <SafeAreaView edges={['top']} style={styles.stickyContent}>
            <View style={styles.stickyRow}>
              <ShieldCheck size={20} color={colors.primary} />
              <Text style={[styles.stickyTitle, { color: colors.text }]}>PANNEAU D'ADMINISTRATION</Text>
            </View>
            <TouchableOpacity onPress={() => (navigation as any).navigate('AdminSystem')}>
              <Settings size={20} color={colors.text} />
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
          {/* Header Section */}
          <Animated.View entering={FadeIn.duration(800)} style={styles.header}>
            <View>
              <Text style={[styles.greeting, { color: colors.text }]}>Dashboard National</Text>
              <View style={styles.adminBadge}>
                <ShieldCheck size={12} color="white" />
                <Text style={styles.adminBadgeText}>SUPER ADMIN</Text>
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

          {/* KPI Grid */}
          <View style={styles.kpiGrid}>
            {kpis.map((kpi, index) => {
              const Icon = kpi.icon;
              return (
                <Animated.View 
                  key={index} 
                  entering={FadeInDown.delay(index * 100).duration(600).springify()} 
                  style={styles.kpiWrapper}
                >
                  <BlurView 
                    intensity={isDark ? 20 : 40} 
                    tint={isDark ? 'dark' : 'light'}
                    style={[
                      styles.kpiCard, 
                      { 
                        borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                        backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)'
                      }
                    ]}
                  >
                    <View style={[styles.kpiIconBox, { backgroundColor: kpi.color + '15' }]}>
                      <Icon size={18} color={kpi.color} />
                    </View>
                    <Text style={[styles.kpiValue, { color: colors.text }]}>{kpi.value}</Text>
                    <Text style={[styles.kpiLabel, { color: colors.muted }]}>{kpi.label}</Text>
                  </BlurView>
                </Animated.View>
              );
            })}
          </View>

          {/* Quick Actions */}
          <View style={styles.sectionHeader}>
            <LayoutGrid size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>GESTION CENTRALISÉE</Text>
          </View>

          <View style={styles.actionGrid}>
            {adminActions.map((action, i) => {
              const Icon = action.icon;
              return (
                <TouchableOpacity 
                  key={i} 
                  style={[
                    styles.actionCard, 
                    { 
                      backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)',
                      borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
                    }
                  ]}
                  onPress={() => (navigation as any).navigate(action.route)}
                >
                  <View style={[styles.actionIconBox, { backgroundColor: action.color + '10' }]}>
                    <Icon size={24} color={action.color} />
                  </View>
                  <Text style={[styles.actionLabelText, { color: colors.text }]}>{action.label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Hub Status Section */}
          <View style={styles.sectionHeader}>
            <Zap size={16} color="#34C759" />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>SANTÉ DU RÉSEAU (HUBS)</Text>
          </View>

          {hubs.length === 0 ? (
            <BlurView intensity={20} style={styles.emptyHubs}>
              <Activity size={32} color={colors.muted} />
              <Text style={{ color: colors.muted, marginTop: 12, fontWeight: '600' }}>Aucune donnée de hub disponible</Text>
            </BlurView>
          ) : hubs.map((hub, index) => (
            <Animated.View 
              key={hub.id} 
              entering={SlideInRight.delay(index * 150)}
            >
              <BlurView 
                intensity={isDark ? 20 : 40} 
                tint={isDark ? 'dark' : 'light'}
                style={[
                  styles.hubCard, 
                  { 
                    borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                    backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)'
                  }
                ]}
              >
                <View style={styles.hubInfo}>
                  <Text style={[styles.hubName, { color: colors.text }]}>{hub.name}</Text>
                  <View style={styles.hubStatusRow}>
                    <View style={[styles.statusDot, { backgroundColor: hub.is_active ? '#34C759' : '#EF4444' }]} />
                    <Text style={[styles.hubStatusText, { color: colors.muted }]}>
              {hub.is_active ? 'Opérationnel' : 'Maintenance'} • {hub.address}
                    </Text>
                  </View>
                </View>
                
                <View style={styles.healthBox}>
                  <View style={styles.healthProgress}>
                    <View style={[styles.healthFill, { width: hub.is_active ? '100%' : '10%', backgroundColor: hub.is_active ? '#34C759' : '#EF4444' }]} />
                  </View>
                  <Text style={[styles.healthVal, { color: hub.is_active ? '#34C759' : '#EF4444' }]}>
                    {hub.is_active ? 'STABLE' : 'ALERTE'}
                  </Text>
                </View>
                <ChevronRight size={18} color={colors.muted} />
              </BlurView>
            </Animated.View>
          ))}

          {/* Consolidated Report Action */}
          <TouchableOpacity 
            style={[styles.reportBtn, { backgroundColor: colors.primary }]}
            onPress={() => (navigation as any).navigate('AdminReports')}
          >
            <FileText size={20} color="white" />
            <Text style={styles.reportBtnText}>Générer le Rapport Mensuel</Text>
          </TouchableOpacity>

          <View style={styles.disputePill}>
            <Text style={[styles.disputeText, { color: colors.muted }]}>Litiges ouverts: {disputeCount}</Text>
          </View>

        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  actionCard: {
    alignItems: 'center',
    borderRadius: 32,
    borderWidth: 1,
    gap: 12,
    padding: 24,
    width: (width - 52) / 2,
  },
  actionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 40,
  },
  actionIconBox: {
    alignItems: 'center',
    borderRadius: 20,
    height: 60,
    justifyContent: 'center',
    width: 60,
  },
  actionLabelText: {
    fontSize: 14,
    fontWeight: '800',
  },
  adminBadge: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#000',
    borderRadius: 8,
    flexDirection: 'row',
    gap: 6,
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  adminBadgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  avatar: {
    borderRadius: 14,
    height: '100%',
    width: '100%',
  },
  container: {
    flex: 1,
  },
  disputePill: {
    alignItems: 'center',
    marginTop: 16,
  },
  disputeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  emptyHubs: {
    alignItems: 'center',
    borderColor: 'rgba(0,0,0,0.05)',
    borderRadius: 32,
    borderStyle: 'dashed',
    borderWidth: 2,
    justifyContent: 'center',
    marginBottom: 30,
    padding: 40,
  },
  greeting: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
    marginTop: 10,
  },
  healthBox: {
    alignItems: 'flex-end',
    gap: 6,
    marginRight: 15,
  },
  healthFill: {
    height: '100%',
  },
  healthProgress: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    borderRadius: 2,
    height: 4,
    overflow: 'hidden',
    width: 60,
  },
  healthVal: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  hubCard: {
    alignItems: 'center',
    borderRadius: 32,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 20,
  },
  hubInfo: {
    flex: 1,
  },
  hubName: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  hubStatusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 6,
  },
  hubStatusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  kpiCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 16,
  },
  kpiGrid: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  kpiIconBox: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    marginBottom: 12,
    width: 32,
  },
  kpiLabel: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 2,
    opacity: 0.6,
  },
  kpiValue: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  kpiWrapper: {
    flex: 1,
  },
  profileBtn: {
    borderRadius: 18,
    borderWidth: 2,
    height: 54,
    overflow: 'hidden',
    padding: 2,
    width: 54,
  },
  reportBtn: {
    alignItems: 'center',
    borderRadius: 24,
    elevation: 8,
    flexDirection: 'row',
    gap: 12,
    height: 64,
    justifyContent: 'center',
    marginTop: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },
  reportBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '900',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
    opacity: 0.5,
  },
  statusDot: {
    borderRadius: 4,
    height: 8,
    marginRight: 8,
    width: 8,
  },
  stickyBlur: {
    paddingBottom: 10,
  },
  stickyContent: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  stickyHeader: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 100,
  },
  stickyRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  stickyTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
});




