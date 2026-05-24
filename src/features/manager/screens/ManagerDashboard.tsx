import React, { useEffect, useMemo } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Dimensions, Image, Platform, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp, useSharedValue, useAnimatedScrollHandler, useAnimatedStyle, interpolate, Extrapolation } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { Users, TrendingUp, Package, AlertTriangle, Settings, UserPlus, Map as MapIcon, LogOut, CreditCard, Plus } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useManagerStore } from '../../../core/store/use-manager-store';

const { width } = Dimensions.get('window');

export const ManagerDashboard: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();
  const localAvatar = require('../../../../assets/images/logo.png');
  const { orders, fetchOrders, paymentSettings, setMobileMoneyEnabled } = useOrderStore();
  const { agents, disputes, settings, hydrateManagerData } = useManagerStore();

  useEffect(() => {
    if (!user?.id) return;
    fetchOrders(user.id, { isAdmin: true });
    hydrateManagerData(user.id);
  }, [user?.id, fetchOrders, hydrateManagerData]);

  const managerStats = useMemo(() => {
    const deliveredOrders = orders.filter((order) => order.status === 'delivered');
    const activeAgents = agents.filter((agent) => ['active', 'busy'].includes(agent.account_status)).length;
    const inProgressOrders = orders.filter((order) => ['assigned', 'picked_up', 'in_progress'].includes(order.status)).length;
    const totalRevenue = deliveredOrders.reduce((sum, order) => sum + (order.priceValue || 0), 0);
    const commission = Math.floor(totalRevenue * ((settings.commissionRate || 0) / 100));

    return [
      { label: 'Livreurs Actifs', val: String(activeAgents), icon: Users, color: '#34C759', route: 'Livreurs' },
      { label: 'Commissions', val: commission.toLocaleString('fr-FR'), icon: TrendingUp, color: '#EA580C', route: 'Revenue' },
      { label: 'En Livraison', val: String(inProgressOrders), icon: Package, color: '#1D3557', route: 'ManagerOrders' },
      { label: 'Litiges', val: String(disputes.filter((item) => item.status === 'pending').length), icon: AlertTriangle, color: '#EF4444', route: 'Disputes' },
    ] as const;
  }, [agents, disputes, orders, settings.commissionRate]);

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const stickyHeaderStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [40, 80], [0, 1], Extrapolation.CLAMP),
  }));

  return (
    <View style={styles.container}>
      <AppBackground />

      <Animated.View style={[styles.stickyHeader, stickyHeaderStyle]}>
        <BlurView intensity={isDark ? 20 : 60} tint={isDark ? 'dark' : 'light'} style={styles.stickyBlur}>
          <SafeAreaView edges={['top']} style={styles.stickyContent}>
            <Text style={[styles.stickyTitle, { color: colors.text }]}>Console Manager</Text>
            <TouchableOpacity onPress={() => (navigation as any).navigate('ManagerSettings')}>
              <Settings size={20} color={colors.text} />
            </TouchableOpacity>
          </SafeAreaView>
        </BlurView>
      </Animated.View>

      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Animated.View entering={FadeInUp.duration(800).springify()}>
              <Text style={[styles.greeting, { color: colors.text }]}>Console Manager</Text>
              <View style={styles.hubBadge}>
                <View style={[styles.onlineDot, { backgroundColor: settings.isServiceOpen ? '#34C759' : '#EF4444' }]} />
                <Text style={[styles.hubText, { color: colors.primary }]}>
                  {settings.isServiceOpen ? 'SERVICE OUVERT' : 'SERVICE PAUSÉ'}
                </Text>
              </View>
            </Animated.View>
            <TouchableOpacity style={[styles.profileBtn, { borderColor: colors.primary + '30', backgroundColor: colors.card }]} onPress={() => (navigation as any).navigate('Profile')}>
              <Image source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar} style={styles.avatar} />
            </TouchableOpacity>
          </View>

          <Animated.View entering={FadeInUp.duration(800).springify()} style={styles.mapContainer}>
            <BlurView intensity={isDark ? 30 : 50} tint={isDark ? 'dark' : 'light'} style={styles.mapBlur}>
              <View style={styles.mapOverlay}>
                <MapIcon size={32} color={colors.primary} />
                <Text style={[styles.mapTitle, { color: colors.text }]}>Supervision flotte</Text>
                <Text style={[styles.mapSubtitle, { color: colors.muted }]}>
                  {agents.filter((agent) => agent.is_online).length} livreurs géolocalisés
                </Text>
                <TouchableOpacity style={[styles.viewMapBtn, { backgroundColor: colors.primary }]} onPress={() => (navigation as any).navigate('FleetTracking')}>
                  <Text style={styles.viewMapText}>Ouvrir carte</Text>
                </TouchableOpacity>
              </View>
            </BlurView>
          </Animated.View>

          <View style={styles.statsGrid}>
            {managerStats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Animated.View key={stat.label} entering={FadeInDown.delay(100 * index).duration(800).springify()}>
                  <TouchableOpacity activeOpacity={0.7} onPress={() => (navigation as any).navigate(stat.route)}>
                    <BlurView
                      intensity={isDark ? 20 : 40}
                      tint={isDark ? 'dark' : 'light'}
                      style={[
                        styles.statCard,
                        {
                          borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                          backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.4)',
                        },
                      ]}
                    >
                      <View style={[styles.statIconContainer, { backgroundColor: stat.color + '20' }]}>
                        <Icon size={22} color={stat.color} />
                      </View>
                      <Text style={[styles.statValue, { color: colors.text }]}>{stat.val}</Text>
                      <Text style={[styles.statLabel, { color: colors.muted }]}>{stat.label}</Text>
                    </BlurView>
                  </TouchableOpacity>
                </Animated.View>
              );
            })}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>ACTIONS DE GESTION</Text>
          </View>

          <View style={styles.actionRow}>
            <TouchableOpacity activeOpacity={0.7} onPress={() => (navigation as any).navigate('CreateUser')} style={{ flex: 1 }}>
              <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.actionCard, themedCard(isDark)]}>
                <View style={[styles.actionIcon, { backgroundColor: colors.primary + '20' }]}>
                  <UserPlus size={26} color={colors.primary} />
                </View>
                <Text style={[styles.actionLabel, { color: colors.text }]}>Nouveau Compte</Text>
              </BlurView>
            </TouchableOpacity>

            <TouchableOpacity activeOpacity={0.7} onPress={() => (navigation as any).navigate('NewOrder')} style={{ flex: 1 }}>
              <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.actionCard, themedCard(isDark)]}>
                <View style={[styles.actionIcon, { backgroundColor: '#34C75920' }]}>
                  <Plus size={26} color="#34C759" />
                </View>
                <Text style={[styles.actionLabel, { color: colors.text }]}>Commande Tiers</Text>
              </BlurView>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>SÉCURITÉ & SYSTÈME</Text>
          </View>

          <Animated.View entering={FadeInDown.delay(500).duration(800).springify()}>
            <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.configCard, themedCard(isDark)]}>
              <View style={styles.configItem}>
                <View style={styles.configInfo}>
                  <View style={[styles.configIconBox, { backgroundColor: colors.primary + '20' }]}>
                    <CreditCard size={20} color={colors.primary} />
                  </View>
                  <View>
                    <Text style={[styles.configLabel, { color: colors.text }]}>Paiements Mobile Money</Text>
                    <Text style={[styles.configDesc, { color: colors.muted }]}>Activation passerelles terrain</Text>
                  </View>
                </View>
                <Switch
                  value={paymentSettings.isMobileMoneyEnabled}
                  onValueChange={setMobileMoneyEnabled}
                  trackColor={{ false: '#767577', true: colors.primary }}
                  thumbColor={Platform.OS === 'android' ? colors.primary : '#FFF'}
                />
              </View>
            </BlurView>
          </Animated.View>

          <TouchableOpacity activeOpacity={0.7} style={styles.logoutBtn} onPress={() => logout()}>
            <View style={[styles.logoutIconBox, { backgroundColor: '#EF444415' }]}>
              <LogOut size={20} color="#EF4444" />
            </View>
            <Text style={styles.logoutText}>Déconnexion session manager</Text>
          </TouchableOpacity>
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
};

const themedCard = (isDark: boolean) => ({
  borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
  backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.4)',
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  stickyHeader: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100 },
  stickyBlur: { paddingBottom: 10 },
  stickyContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10 },
  stickyTitle: { fontSize: 16, fontWeight: '900', letterSpacing: -0.5 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, marginTop: 10 },
  greeting: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  hubBadge: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  onlineDot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
  hubText: { fontSize: 12, fontWeight: '800', letterSpacing: 0.5 },
  profileBtn: { width: 50, height: 50, borderRadius: 16, borderWidth: 1.5, overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  mapContainer: { height: 200, borderRadius: 32, overflow: 'hidden', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  mapBlur: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  mapOverlay: { alignItems: 'center', gap: 8 },
  mapTitle: { fontSize: 20, fontWeight: '900', marginTop: 8 },
  mapSubtitle: { fontSize: 13, fontWeight: '600' },
  viewMapBtn: { marginTop: 12, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 14 },
  viewMapText: { color: 'white', fontSize: 14, fontWeight: '800' },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  statCard: { width: (width - 52) / 2, borderRadius: 28, borderWidth: 1, overflow: 'hidden' },
  statIconContainer: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12, marginTop: 20, marginLeft: 20 },
  statValue: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5, marginLeft: 20 },
  statLabel: { fontSize: 12, fontWeight: '700', marginTop: 4, marginLeft: 20, marginBottom: 20 },
  sectionHeader: { marginBottom: 16, marginTop: 10 },
  sectionTitle: { fontSize: 12, fontWeight: '900', letterSpacing: 1.5, opacity: 0.5 },
  actionRow: { flexDirection: 'row', gap: 12, marginBottom: 32 },
  actionCard: { padding: 24, borderRadius: 28, alignItems: 'center', borderWidth: 1, overflow: 'hidden' },
  actionIcon: { width: 56, height: 56, borderRadius: 18, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  actionLabel: { fontSize: 14, fontWeight: '800' },
  configCard: { padding: 20, borderRadius: 28, borderWidth: 1, marginBottom: 32, overflow: 'hidden' },
  configItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  configInfo: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  configIconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  configLabel: { fontSize: 15, fontWeight: '800' },
  configDesc: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 20, gap: 12, marginBottom: 40 },
  logoutIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  logoutText: { color: '#EF4444', fontSize: 14, fontWeight: '800' },
});
