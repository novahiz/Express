import React, { useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  Dimensions,
  TouchableOpacity,
  Share
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { 
  TrendingUp, 
  PieChart, 
  Users, 
  Download, 
  ArrowDownLeft, 
  ChevronLeft,
  Calendar,
  Wallet
} from 'lucide-react-native';

import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useManagerStore } from '../../../core/store/use-manager-store';

const { width } = Dimensions.get('window');

export const RevenueScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const managerId = useAuthStore((state) => state.user?.id);
  const { orders, fetchOrders } = useOrderStore();
  const commissionRateValue = useManagerStore((state) => state.settings.commissionRate);

  useEffect(() => {
    if (managerId) {
      fetchOrders(managerId, { isAdmin: true });
    }
  }, [fetchOrders, managerId]);

  const commissionRate = (commissionRateValue || 0) / 100;

  const deliveredOrders = orders.filter(o => o.status === 'delivered');
  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + (o.priceValue || 2500), 0);
  const totalCommission = Math.floor(totalRevenue * commissionRate);
  const exportRevenue = () => {
    Share.share({
      title: 'Rapport finances OM Express',
      message: `Commissions: ${totalCommission.toLocaleString()} FCFA. Courses livrees: ${deliveredOrders.length}.`,
    });
  };

  const revenueStats = [
    { label: 'Chiffre d\'Affaires', value: totalRevenue.toLocaleString(), sub: `+${deliveredOrders.length} courses`, icon: TrendingUp, color: '#34C759' },
    { label: 'Commissions OM', value: totalCommission.toLocaleString(), sub: `${commissionRateValue}% de commission`, icon: PieChart, color: colors.primary },
    { label: 'Parrainages', value: '45.200', sub: 'Paiements sortants', icon: Users, color: '#EA580C' },
  ];

  const renderTxItem = (order: any, index: number) => (
    <Animated.View 
      key={order.id} 
      entering={FadeInDown.delay(400 + index * 50).duration(500).springify()}
    >
      <BlurView 
        intensity={isDark ? 20 : 40} 
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.txCard, 
          { 
            borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
            backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)'
          }
        ]}
      >
        <View style={[styles.txIconBox, { backgroundColor: '#34C75915' }]}>
          <ArrowDownLeft size={20} color="#34C759" />
        </View>
        <View style={styles.txMainInfo}>
          <Text style={[styles.txTitle, { color: colors.text }]}>Course #{order.id.substring(0, 8).toUpperCase()}</Text>
          <Text style={[styles.txSubtitle, { color: colors.muted }]}>{new Date(order.created_at).toLocaleDateString()}</Text>
        </View>
        <View style={styles.txAmountContainer}>
          <Text style={[styles.txAmount, { color: '#34C759' }]}>
            +{Math.floor((order.priceValue || 2500) * commissionRate).toLocaleString()} F
          </Text>
          <Text style={[styles.txFeeLabel, { color: colors.muted }]}>Com. {commissionRateValue}%</Text>
        </View>
      </BlurView>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity 
            style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Finances</Text>
          <TouchableOpacity 
            style={[styles.calendarBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
            onPress={exportRevenue}
          >
            <Calendar size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          
          {/* Summary Chart Area (Visual mockup) */}
          <Animated.View entering={FadeInUp.duration(800).springify()} style={styles.chartArea}>
            <LinearGradient
              colors={[colors.primary, isDark ? '#C2410C' : '#EA580C']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mainBalanceCard}
            >
              <View style={styles.balanceHeader}>
                <Wallet size={20} color="rgba(255,255,255,0.7)" />
                <Text style={styles.balanceLabel}>TOTAL COMMISSIONS</Text>
              </View>
              <Text style={styles.balanceValue}>{totalCommission.toLocaleString()} FCFA</Text>
              <View style={styles.chartMock}>
                {[0.4, 0.6, 0.8, 0.5, 0.9, 0.7, 1.0].map((h, i) => (
                  <View 
                    key={i} 
                    style={[styles.chartBar, { height: h * 60, opacity: 0.3 + (h * 0.7) }]} 
                  />
                ))}
              </View>
            </LinearGradient>
          </Animated.View>

          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            {revenueStats.map((stat, i) => {
              const Icon = stat.icon;
              return (
                <Animated.View 
                  key={stat.label} 
                  entering={FadeInDown.delay(200 + i * 100).duration(600).springify()}
                  style={styles.statCardWrapper}
                >
                  <BlurView 
                    intensity={isDark ? 20 : 40} 
                    tint={isDark ? 'dark' : 'light'}
                    style={[
                      styles.statCard, 
                      { 
                        borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                        backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)'
                      }
                    ]}
                  >
                    <View style={[styles.statIconBox, { backgroundColor: stat.color + '15' }]}>
                      <Icon size={20} color={stat.color} />
                    </View>
                    <Text style={[styles.statVal, { color: colors.text }]}>{stat.value} F</Text>
                    <Text style={[styles.statLabelText, { color: colors.muted }]}>{stat.label}</Text>
                    <Text style={[styles.statSubText, { color: stat.color }]}>{stat.sub}</Text>
                  </BlurView>
                </Animated.View>
              );
            })}
          </View>

          {/* Transactions */}
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>FLUX RÉCENTS</Text>
          </View>

          {deliveredOrders.length > 0 ? (
            deliveredOrders.map((o, i) => renderTxItem(o, i))
          ) : (
            <View style={styles.emptyState}>
              <Text style={{ color: colors.muted }}>Aucun flux financier enregistré</Text>
            </View>
          )}

          <TouchableOpacity style={[styles.exportBtn, { backgroundColor: colors.primary }]} onPress={exportRevenue}>
            <Download size={20} color="white" />
            <Text style={styles.exportText}>Exporter le rapport mensuel</Text>
          </TouchableOpacity>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

// Import LinearGradient from expo-linear-gradient
import { LinearGradient } from 'expo-linear-gradient';

const styles = StyleSheet.create({
  backBtn: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  balanceHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  balanceValue: {
    color: 'white',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
  calendarBtn: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  chartArea: {
    marginBottom: 24,
  },
  chartBar: {
    backgroundColor: 'white',
    borderRadius: 4,
    flex: 1,
  },
  chartMock: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 8,
    height: 60,
  },
  container: {
    flex: 1,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  exportBtn: {
    alignItems: 'center',
    borderRadius: 20,
    elevation: 4,
    flexDirection: 'row',
    gap: 12,
    height: 60,
    justifyContent: 'center',
    marginTop: 20,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  exportText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '900',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  mainBalanceCard: {
    borderRadius: 32,
    elevation: 8,
    height: 180,
    justifyContent: 'space-between',
    padding: 24,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.5,
    opacity: 0.5,
  },
  statCard: {
    borderRadius: 28,
    borderWidth: 1,
    gap: 4,
    padding: 20,
  },
  statCardWrapper: {
    width: (width - 52) / 2,
  },
  statIconBox: {
    alignItems: 'center',
    borderRadius: 10,
    height: 36,
    justifyContent: 'center',
    marginBottom: 8,
    width: 36,
  },
  statLabelText: {
    fontSize: 12,
    fontWeight: '700',
  },
  statSubText: {
    fontSize: 10,
    fontWeight: '800',
    marginTop: 4,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '900',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  txAmount: {
    fontSize: 16,
    fontWeight: '900',
  },
  txAmountContainer: {
    alignItems: 'flex-end',
    gap: 2,
  },
  txCard: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 16,
  },
  txFeeLabel: {
    fontSize: 10,
    fontWeight: '700',
  },
  txIconBox: {
    alignItems: 'center',
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  txMainInfo: {
    flex: 1,
    gap: 2,
    marginLeft: 16,
  },
  txSubtitle: {
    fontSize: 12,
    fontWeight: '600',
  },
  txTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
});




