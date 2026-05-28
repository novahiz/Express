import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp, Layout } from 'react-native-reanimated';
import { Wallet, ArrowUpRight, ArrowDownLeft, Receipt, TrendingUp, CreditCard, History, Info } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useAgentStore } from '../../../core/store/use-agent-store';

export const LivreurWalletScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { user } = useAuthStore();
  const transactions = useAgentStore((state) => state.walletTransactions);
  const hydrateAgentData = useAgentStore((state) => state.hydrateAgentData);
  const requestWithdrawal = useAgentStore((state) => state.requestWithdrawal);

  React.useEffect(() => {
    if (user?.id) {
      hydrateAgentData(user.id);
    }
  }, [hydrateAgentData, user?.id]);

  const getTxIcon = (type: string) => {
    if (type === 'payment') return ArrowDownLeft;
    if (type === 'withdrawal') return ArrowUpRight;
    if (type === 'bonus') return TrendingUp;
    return Receipt;
  };

  const getTxColor = (type: string) => {
    if (type === 'payment') return '#34C759';
    if (type === 'withdrawal') return '#EF4444';
    if (type === 'bonus') return '#6366F1';
    return colors.primary;
  };

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <View>
              <Text style={[styles.headerTitle, { color: colors.text }]}>Mon Portefeuille</Text>
              <Text style={[styles.headerSub, { color: colors.muted }]}>Gérez vos revenus</Text>
            </View>
            <TouchableOpacity style={[styles.historyBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}>
              <History size={22} color={colors.text} />
            </TouchableOpacity>
          </View>

          <Animated.View entering={FadeInUp.duration(800).springify()}>
            <BlurView intensity={isDark ? 30 : 60} tint={isDark ? 'dark' : 'light'} style={styles.balanceCard}>
              <View style={[styles.cardBg, { backgroundColor: colors.primary + (isDark ? '20' : '10') }]} />
              <View style={styles.balanceHeader}>
                <View style={styles.walletIcon}>
                  <Wallet size={24} color={colors.primary} />
                </View>
                <Text style={[styles.balanceLabel, { color: colors.muted }]}>SOLDE DISPONIBLE</Text>
              </View>
              <Text style={[styles.balanceAmount, { color: colors.text }]}>{user?.balance?.toLocaleString() || '0'} F</Text>
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: colors.primary }]}
                  onPress={async () => {
                    if (!user?.id) return;
                    await requestWithdrawal(user.id, 5000);
                    Alert.alert('Retrait demandé', 'Traitement sous 24h ouvrables.');
                  }}
                >
                  <ArrowUpRight size={18} color="white" />
                  <Text style={styles.actionBtnText}>RETIRER</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionBtnSecondary, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
                  onPress={() => Alert.alert('Détails solde', 'Solde disponible et mouvements affichés.')}
                >
                  <CreditCard size={18} color={colors.text} />
                  <Text style={[styles.actionBtnTextSecondary, { color: colors.text }]}>DÉTAILS</Text>
                </TouchableOpacity>
              </View>
            </BlurView>
          </Animated.View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>ACTIVITÉ RÉCENTE</Text>
          </View>

          {transactions.map((tx, i) => {
            const Icon = getTxIcon(tx.type);
            const color = getTxColor(tx.type);
            const signedAmount = `${tx.type === 'withdrawal' ? '-' : '+'}${Number(tx.amount).toLocaleString('fr-FR')} F`;
            return (
              <Animated.View key={tx.id} entering={FadeInDown.delay(200 + i * 80).springify()} layout={Layout.springify()}>
                <TouchableOpacity style={[styles.txItem, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)' }]}>
                  <View style={[styles.txIcon, { backgroundColor: color + '15' }]}>
                    <Icon size={20} color={color} />
                  </View>
                  <View style={styles.txInfo}>
                    <Text style={[styles.txTitle, { color: colors.text }]}>{tx.description || tx.type}</Text>
                    <Text style={[styles.txDate, { color: colors.muted }]}>{new Date(tx.created_at || Date.now()).toLocaleString()}</Text>
                  </View>
                  <View style={styles.txAmountContainer}>
                    <Text style={[styles.txAmount, { color }]}>{signedAmount}</Text>
                    {tx.status === 'pending' && (
                      <View style={[styles.pendingBadge, { backgroundColor: colors.muted + '20' }]}>
                        <Text style={[styles.pendingText, { color: colors.muted }]}>En cours</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          })}

          <View style={styles.infoBox}>
            <Info size={16} color={colors.muted} />
            <Text style={[styles.infoBoxText, { color: colors.muted }]}>Les retraits vers Orange Money ou Moov Money sont traités dans un délai de 24h ouvrables.</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  headerSub: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  historyBtn: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(155,161,166,0.1)' },
  balanceCard: { borderRadius: 32, padding: 28, marginBottom: 40, overflow: 'hidden', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.05)', ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.1, shadowRadius: 20 }, android: { elevation: 8 } }) },
  cardBg: { position: 'absolute', top: -50, right: -50, width: 150, height: 150, borderRadius: 75, opacity: 0.5 },
  balanceHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  walletIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center' },
  balanceLabel: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2 },
  balanceAmount: { fontSize: 42, fontWeight: '900', letterSpacing: -1, marginBottom: 32 },
  cardActions: { flexDirection: 'row', gap: 12 },
  actionBtn: { flex: 1.5, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 16, gap: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 10 },
  actionBtnText: { color: 'white', fontSize: 13, fontWeight: '900', letterSpacing: 0.5 },
  actionBtnSecondary: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 14, borderRadius: 16, gap: 8 },
  actionBtnTextSecondary: { fontSize: 13, fontWeight: '900' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2, opacity: 0.5 },
  txItem: { flexDirection: 'row', alignItems: 'center', padding: 18, borderRadius: 24, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(155,161,166,0.05)' },
  txIcon: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  txInfo: { flex: 1, marginLeft: 16 },
  txTitle: { fontSize: 15, fontWeight: '800' },
  txDate: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  txAmountContainer: { alignItems: 'flex-end', gap: 4 },
  txAmount: { fontSize: 15, fontWeight: '900' },
  pendingBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  pendingText: { fontSize: 9, fontWeight: '800', textTransform: 'uppercase' },
  infoBox: { flexDirection: 'row', backgroundColor: 'rgba(155,161,166,0.05)', padding: 20, borderRadius: 24, marginTop: 20, gap: 12, alignItems: 'center' },
  infoBoxText: { flex: 1, fontSize: 12, fontWeight: '600', lineHeight: 18 },
});
