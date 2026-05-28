import React, { useMemo } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { 
  FadeInDown, 
  FadeInUp,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { CreditCard, Wallet, AlertCircle, CheckCircle2, ChevronRight, Info, ArrowRight } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useEnterpriseDebt } from '../../../core/hooks/use-enterprise-debt';
import BiometricGuard from '../../../core/components/BiometricGuard';

const { width } = Dimensions.get('window');

export const EnterpriseWalletScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const { orders } = useOrderStore();
  const debt = useEnterpriseDebt();

  const unpaidOrders = useMemo(() => {
    return orders.filter(o => o.status === 'delivered' && o.paymentStatus === 'pending');
  }, [orders]);

  const paidOrders = useMemo(() => {
    return orders.filter(o => o.status === 'delivered' && o.paymentStatus === 'paid');
  }, [orders]);

  const renderInvoice = (item: any, index: number) => {
    const isPaid = item.paymentStatus === 'paid';
    const deliveredAt = new Date(item.deliveredAt || item.created_at);
    const diffHours = (new Date().getTime() - deliveredAt.getTime()) / (1000 * 60 * 60);
    
    const isSanctioned = !isPaid && diffHours > 72;
    const isOverdue = !isPaid && diffHours > 48;
    
    const penalty = isSanctioned ? (item.priceValue || 2500) * 0.1 : 0;
    const totalItemAmount = (item.priceValue || 2500) + penalty;

    return (
      <Animated.View 
        key={item.id} 
        entering={FadeInDown.delay(100 * index).duration(500).springify()}
      >
        <TouchableOpacity 
          style={[
            styles.invoiceItem, 
            { 
              backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)',
              borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'
            }
          ]}
          onPress={() => (navigation as any).navigate('OrderDetails', { id: item.id })}
        >
          <View style={[
            styles.statusDot, 
            { backgroundColor: isPaid ? '#10B981' : isSanctioned ? '#EF4444' : isOverdue ? '#EA580C' : '#6B7280' }
          ]} />
          
          <View style={styles.invoiceMain}>
            <Text style={[styles.invoiceNumber, { color: colors.text }]}>#{item.id.substring(0, 8).toUpperCase()}</Text>
            <Text style={[styles.invoiceDate, { color: colors.muted }]}>{new Date(item.created_at).toLocaleDateString()}</Text>
          </View>

          <View style={styles.invoiceAmountContainer}>
            <Text style={[styles.invoiceAmountValue, { color: colors.text }]}>
              {totalItemAmount.toLocaleString()} <Text style={styles.currency}>FCFA</Text>
            </Text>
            {isPaid ? (
              <View style={styles.paidBadge}>
                <CheckCircle2 size={10} color="#10B981" />
                <Text style={styles.paidText}>Payée</Text>
              </View>
            ) : (
              <Text style={[styles.invoiceStatusLabel, { color: isSanctioned ? '#EF4444' : '#EA580C' }]}>
                {isSanctioned ? '+10% Sanction' : isOverdue ? 'Retard' : 'À régler'}
              </Text>
            )}
          </View>
          <ChevronRight size={18} color={colors.muted} opacity={0.4} />
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <BiometricGuard>
      <View style={styles.container}>
        <AppBackground />
        
        <SafeAreaView edges={['top']} style={styles.safeArea}>
          <View style={styles.header}>
            <Animated.View entering={FadeInDown.duration(600).springify()}>
              <Text style={[styles.title, { color: colors.text }]}>Finance Hub</Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>Facturation & Flux de Trésorerie</Text>
            </Animated.View>
            <TouchableOpacity 
              style={[styles.paymentMethodBtn, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.15)' : 'rgba(234, 88, 12, 0.1)' }]}
              onPress={() => (navigation as any).navigate('PaymentMethods')}
            >
              <CreditCard size={20} color="#EA580C" />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            
            {/* Enhanced Balance Card */}
            <Animated.View entering={FadeInUp.delay(200).duration(800).springify()}>
              <LinearGradient
                colors={['#EA580C', '#C2410C']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.balanceCard}
              >
                <View style={styles.balanceHeader}>
                  <View style={styles.balanceLabelRow}>
                    <Wallet size={16} color="rgba(255,255,255,0.7)" />
                    <Text style={styles.balanceLabel}>Solde Dû Total</Text>
                  </View>
                  {debt.totalPenalty > 0 && (
                    <View style={styles.penaltyChip}>
                      <AlertCircle size={12} color="#FFF" />
                      <Text style={styles.penaltyChipText}>Pénalités actives</Text>
                    </View>
                  )}
                </View>
                
                <Text style={styles.balanceValue}>{debt.totalDebt.toLocaleString()} FCFA</Text>
                
                <View style={styles.balanceStats}>
                  <View style={styles.balanceStatItem}>
                    <Text style={styles.statLabelText}>En attente</Text>
                    <Text style={styles.statValueText}>{debt.pendingAmount.toLocaleString()} F</Text>
                  </View>
                  <View style={styles.statVerticalLine} />
                  <View style={styles.balanceStatItem}>
                    <Text style={styles.statLabelText}>Retard/Sanction</Text>
                    <Text style={[styles.statValueText, { color: '#FDE047' }]}>
                      {(debt.overdueAmount + debt.sanctionedAmount).toLocaleString()} F
                    </Text>
                  </View>
                </View>

                <TouchableOpacity 
                  style={styles.payNowBtn}
                  onPress={() => (navigation as any).navigate('PaymentMethods')}
                >
                  <Text style={styles.payNowText}>Régler la facture globale</Text>
                  <ArrowRight size={18} color="#EA580C" />
                </TouchableOpacity>
              </LinearGradient>
            </Animated.View>

            {/* Rules / Info Banner */}
            <Animated.View 
              entering={FadeInDown.delay(300).duration(800).springify()}
              style={[styles.infoBanner, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.1)' : 'rgba(234, 88, 12, 0.05)' }]}
            >
              <Info size={20} color="#EA580C" />
              <Text style={[styles.infoDescription, { color: colors.text }]}>
                Les règlements sont attendus sous <Text style={styles.bold}>48h</Text> après livraison. Au-delà de <Text style={styles.bold}>72h</Text>, une pénalité de 10% s'applique.
              </Text>
            </Animated.View>

            {/* Unpaid Section */}
            <View style={styles.listHeader}>
              <Text style={[styles.listTitle, { color: colors.text }]}>Factures impayées ({unpaidOrders.length})</Text>
            </View>
            
            {unpaidOrders.length > 0 ? (
              unpaidOrders.map((item: any, idx: number) => renderInvoice(item, idx))
            ) : (
              <View style={styles.emptyState}>
                <CheckCircle2 size={40} color="#10B981" />
                <Text style={[styles.emptyText, { color: colors.muted }]}>Toutes vos factures sont réglées</Text>
              </View>
            )}

            {/* Paid Section */}
            {paidOrders.length > 0 && (
              <>
                <View style={[styles.listHeader, { marginTop: 32 }]}>
                  <Text style={[styles.listTitle, { color: colors.text }]}>Historique de paiement</Text>
                </View>
                {paidOrders.map((item: any, idx: number) => renderInvoice(item, idx))}
              </>
            )}

          </ScrollView>
        </SafeAreaView>
      </View>
    </BiometricGuard>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 2,
  },
  paymentMethodBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  balanceCard: {
    borderRadius: 32,
    padding: 24,
    marginBottom: 24,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  balanceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  balanceLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  balanceValue: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -0.5,
    marginBottom: 20,
  },
  penaltyChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  penaltyChipText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '900',
  },
  balanceStats: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.15)',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    alignItems: 'center',
  },
  balanceStatItem: {
    flex: 1,
  },
  statLabelText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 11,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  statValueText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
    marginTop: 4,
  },
  statVerticalLine: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginHorizontal: 16,
  },
  payNowBtn: {
    backgroundColor: '#FFF',
    height: 56,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  payNowText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#EA580C',
  },
  infoBanner: {
    flexDirection: 'row',
    padding: 18,
    borderRadius: 24,
    marginBottom: 32,
    alignItems: 'flex-start',
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(234, 88, 12, 0.1)',
  },
  infoDescription: {
    flex: 1,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '600',
  },
  bold: {
    fontWeight: '900',
  },
  listHeader: {
    marginBottom: 16,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '900',
  },
  invoiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 28,
    marginBottom: 12,
    borderWidth: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 16,
  },
  invoiceMain: {
    flex: 1,
  },
  invoiceNumber: {
    fontSize: 15,
    fontWeight: '800',
  },
  invoiceDate: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '600',
  },
  invoiceAmountContainer: {
    alignItems: 'flex-end',
    marginRight: 12,
  },
  invoiceAmountValue: {
    fontSize: 16,
    fontWeight: '900',
  },
  currency: {
    fontSize: 10,
    fontWeight: '700',
    opacity: 0.6,
  },
  invoiceStatusLabel: {
    fontSize: 11,
    fontWeight: '800',
    marginTop: 4,
  },
  paidBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    marginTop: 6,
    gap: 4,
  },
  paidText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '900',
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    gap: 16,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '700',
  },
});




