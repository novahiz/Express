import React, { useState, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions,
  Alert,
  ActivityIndicator,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Receipt, 
  CreditCard, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Gift, 
  ChevronRight,
  Wallet as WalletIcon,
  Circle
} from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp, FadeInLeft } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { supabase } from '../../../core/lib/supabase';
import i18n from '../../../core/i18n';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const WalletScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const { user, syncUserWithSupabase } = useAuthStore();
  
  const [topUpAmount, setTopUpAmount] = useState('');
  const [transactions, setTransactions] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'MTN' | 'MOOV'>('MTN');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      
      if (!error && data) {
        setTransactions(data);
      }
    } catch (e) {
      console.warn('[Wallet] Error fetching transactions:', e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTopUp = async () => {
    const amount = parseInt(topUpAmount);
    if (!amount || amount <= 0) {
      Alert.alert(i18n.t('common.error_title'), i18n.t('profile.wallet.invalid_amount'));
      return;
    }

    if (!user) return;
    setIsSubmitting(true);

    try {
      // 1. In a real app, you would integrate a payment gateway here (FedaPay, Kkiapay, etc.)
      // For this demo, we simulate a successful transaction
      
      const { error: txError } = await supabase
        .from('wallet_transactions')
        .insert({
          user_id: user.id,
          amount: amount,
          type: 'deposit',
          status: 'completed',
          description: `Rechargement ${selectedMethod}`
        });

      if (txError) throw txError;

      // 2. The profile balance will be updated automatically by the DB trigger
      // when the transaction is inserted with status 'completed'

      await syncUserWithSupabase();
      setTopUpAmount('');
      fetchTransactions();
      
      Alert.alert(
        i18n.t('profile.wallet.top_up_success_title'),
        i18n.t('profile.wallet.top_up_success_message', { amount: amount.toLocaleString('fr-FR'), method: selectedMethod })
      );
    } catch (e) {
      console.error('[Wallet] Top-up error:', e);
      Alert.alert(i18n.t('common.error_title'), i18n.t('profile.wallet.top_up_error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>{i18n.t('profile.wallet.title')}</Text>
          <TouchableOpacity style={[styles.iconButton, { backgroundColor: isDark ? colors.card : '#F9FAFB' }]}>
            <Receipt size={24} color={colors.text} />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          
          {/* Balance Card */}
          <Animated.View 
            entering={FadeInUp.duration(600).springify()}
            style={styles.cardContainer}
          >
            <View style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardLabel}>{i18n.t('profile.wallet.balance')}</Text>
                <WalletIcon size={24} color="rgba(255,255,255,0.4)" />
              </View>
              <Text style={styles.balanceValue}>{(user?.balance || 0).toLocaleString()} FCFA</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.cardNumber}>**** **** **** {user?.displayId?.split('-')[1] || '4492'}</Text>
                <View style={styles.cardType}>
                  <Circle size={20} color="#FBBF24" fill="#FBBF24" />
                  <Circle size={20} color="#F87171" fill="#F87171" style={{ marginLeft: -10 }} />
                </View>
              </View>
            </View>
          </Animated.View>

          {/* Quick Top-up */}
          <Animated.View 
            entering={FadeInDown.delay(200).duration(600).springify()}
            style={styles.section}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{i18n.t('profile.wallet.top_up')}</Text>
            <View style={[styles.rechargeInputContainer, { backgroundColor: isDark ? colors.card : '#F9FAFB', borderColor: colors.border }]}>
              <AppTextInput 
                style={[styles.rechargeInput, { color: colors.text }]}
                placeholder={i18n.t('profile.wallet.amount_placeholder')}
                placeholderTextColor={colors.muted}
                keyboardType="numeric"
                value={topUpAmount}
                onChangeText={setTopUpAmount}
              />
              <TouchableOpacity 
                style={[styles.topUpBtn, { backgroundColor: colors.primary, opacity: topUpAmount && !isSubmitting ? 1 : 0.5 }]}
                onPress={handleTopUp}
                disabled={!topUpAmount || isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={styles.topUpBtnText}>{i18n.t('profile.wallet.continue')}</Text>
                )}
              </TouchableOpacity>
            </View>

            <View style={styles.paymentMethods}>
              <TouchableOpacity 
                style={[
                  styles.paymentMethod, 
                  {
                    backgroundColor: selectedMethod === 'MTN' ? (isDark ? 'rgba(234,179,8,0.16)' : '#FEF9C3') : isDark ? colors.card : '#F9FAFB',
                    borderColor: selectedMethod === 'MTN' ? '#EAB308' : colors.border,
                  }
                ]}
                onPress={() => setSelectedMethod('MTN')}
              >
                <Text style={{ color: selectedMethod === 'MTN' ? (isDark ? '#FDE68A' : '#854D0E') : colors.muted, fontWeight: '700' }}>MTN MoMo</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[
                  styles.paymentMethod, 
                  {
                    backgroundColor: selectedMethod === 'MOOV' ? (isDark ? 'rgba(37,99,235,0.18)' : '#DBEAFE') : isDark ? colors.card : '#F9FAFB',
                    borderColor: selectedMethod === 'MOOV' ? colors.primary : colors.border,
                  }
                ]}
                onPress={() => setSelectedMethod('MOOV')}
              >
                <Text style={{ color: selectedMethod === 'MOOV' ? (isDark ? '#93C5FD' : '#1E40AF') : colors.muted, fontWeight: '700' }}>MOOV Money</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>

          {/* Transactions List */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>{i18n.t('profile.wallet.recent_transactions')}</Text>
              <TouchableOpacity><Text style={{ color: colors.primary, fontWeight: '700' }}>{i18n.t('profile.wallet.see_all')}</Text></TouchableOpacity>
            </View>

            <View style={[styles.transactionsCard, { backgroundColor: isDark ? colors.card : '#F9FAFB' }]}>
              {isLoading ? (
                <ActivityIndicator style={{ padding: 20 }} color={colors.primary} />
              ) : transactions.length === 0 ? (
                <View style={styles.emptyTransactions}>
                  <Receipt size={40} color={colors.border} />
                  <Text style={{ marginTop: 12, color: colors.muted, fontWeight: '500' }}>{i18n.t('profile.wallet.empty_transactions')}</Text>
                </View>
              ) : (
                transactions.slice(0, 5).map((tx, idx) => (
                  <Animated.View 
                    key={tx.id}
                    entering={FadeInLeft.delay(300 + idx * 50).duration(400)}
                    style={[styles.txItem, idx !== transactions.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 }]}
                  >
                    <View style={[styles.txIcon, { backgroundColor: tx.type === 'deposit' ? '#ECFDF5' : '#FEE2E2' }]}>
                      {tx.type === 'deposit' ? (
                        <ArrowDownLeft size={20} color="#10B981" />
                      ) : (
                        <ArrowUpRight size={20} color="#EF4444" />
                      )}
                    </View>
                    <View style={styles.txInfo}>
                      <Text style={[styles.txTitle, { color: colors.text }]}>{tx.description || (tx.type === 'deposit' ? i18n.t('profile.wallet.deposit') : i18n.t('profile.wallet.ride'))}</Text>
                      <Text style={[styles.txDate, { color: colors.muted }]}>{new Date(tx.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</Text>
                    </View>
                    <Text style={[
                      styles.txAmount, 
                      { color: tx.type === 'deposit' ? '#10B981' : colors.text }
                    ]}>
                      {tx.type === 'deposit' ? '+' : '-'}{tx.amount.toLocaleString()} FCFA
                    </Text>
                  </Animated.View>
                ))
              )}
            </View>
          </View>

          {/* Benefits Section */}
          <Animated.View 
            entering={FadeInUp.delay(600).duration(600).springify()}
            style={[styles.benefitsCard, { backgroundColor: '#1E1B4B' }]}
          >
            <View style={[styles.benefitIconBox, { backgroundColor: 'rgba(255,255,255,0.1)' }]}>
              <Gift size={24} color="#FFF" />
            </View>
            <View style={styles.benefitsContent}>
              <Text style={styles.benefitsTitle}>{i18n.t('profile.wallet.referral_title')}</Text>
              <Text style={styles.benefitsDesc}>{i18n.t('profile.wallet.referral_desc')}</Text>
            </View>
            <ChevronRight size={24} color="#FFF" />
          </Animated.View>

        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800' as any,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  cardContainer: {
    marginBottom: 32,
  },
  balanceCard: {
    height: 190,
    borderRadius: 32,
    padding: 24,
    justifyContent: 'space-between',
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardLabel: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 14,
    fontWeight: '700' as any,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  balanceValue: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '800' as any,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardNumber: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 15,
    letterSpacing: 2,
    fontWeight: '600' as any,
  },
  cardType: {
    flexDirection: 'row',
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800' as any,
  },
  rechargeInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
  rechargeInput: {
    flex: 1,
    paddingHorizontal: 16,
    fontSize: 18,
    fontWeight: '700' as any,
  },
  topUpBtn: {
    paddingVertical: 14,
    paddingHorizontal: 24,
    borderRadius: 14,
  },
  topUpBtnText: {
    color: '#FFF',
    fontWeight: '700' as any,
    fontSize: 15,
  },
  paymentMethods: {
    flexDirection: 'row',
    gap: 12,
  },
  paymentMethod: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  transactionsCard: {
    borderRadius: 28,
    padding: 12,
  },
  emptyTransactions: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  txItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 8,
  },
  txIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  txInfo: {
    flex: 1,
    marginLeft: 16,
  },
  txTitle: {
    fontSize: 15,
    fontWeight: '700' as any,
  },
  txDate: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500' as any,
  },
  txAmount: {
    fontSize: 15,
    fontWeight: '800' as any,
  },
  benefitsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    borderRadius: 28,
    marginBottom: 20,
  },
  benefitIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  benefitsContent: {
    flex: 1,
    marginLeft: 16,
  },
  benefitsTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700' as any,
  },
  benefitsDesc: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 12,
    marginTop: 4,
    lineHeight: 18,
  },
});






