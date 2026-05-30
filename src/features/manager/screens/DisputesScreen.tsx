import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { AlertCircle, CheckCircle2, ChevronLeft, MessageSquare, ShieldAlert, User, Hash, ArrowRight } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useManagerStore } from '../../../core/store/use-manager-store';

export const DisputesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const managerId = useAuthStore((state) => state.user?.id);
  const { disputes, hydrateManagerData, resolveDispute } = useManagerStore();
  const [pendingOnly, setPendingOnly] = useState(false);

  useEffect(() => {
    if (managerId) {
      hydrateManagerData(managerId);
    }
  }, [managerId, hydrateManagerData]);

  const visibleDisputes = useMemo(
    () => (pendingOnly ? disputes.filter((dispute) => dispute.status === 'pending') : disputes),
    [disputes, pendingOnly]
  );

  const handleResolve = async (disputeId: string) => {
    if (!managerId) return;
    await resolveDispute(managerId, disputeId);
    Alert.alert('Succès', 'Litige résolu.');
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Litiges</Text>
          <TouchableOpacity style={[styles.filterBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => setPendingOnly((value) => !value)}>
            <MessageSquare size={20} color={pendingOnly ? colors.primary : colors.text} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={visibleDisputes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Animated.View entering={FadeInUp.duration(600).springify()}>
              <Text style={[styles.listHeaderTitle, { color: colors.text }]}>
                {disputes.filter((item) => item.status === 'pending').length} litiges à traiter
              </Text>
            </Animated.View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <AlertCircle size={40} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>Aucun litige enregistré</Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const isResolved = item.status === 'resolved';
            const isHighPriority = item.priority === 'high';

            return (
              <Animated.View entering={FadeInDown.delay(index * 100).duration(600).springify()}>
                <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.disputeCard, themedCard(isDark)]}>
                  <View style={styles.cardHeader}>
                    <View style={[styles.priorityBadge, { backgroundColor: isHighPriority ? 'rgba(239, 68, 68, 0.1)' : 'rgba(234, 88, 12, 0.1)' }]}>
                      <ShieldAlert size={12} color={isHighPriority ? '#EF4444' : '#EA580C'} />
                      <Text style={[styles.priorityText, { color: isHighPriority ? '#EF4444' : '#EA580C' }]}>{item.priority.toUpperCase()}</Text>
                    </View>
                    <View style={styles.orderIdBox}>
                      <Hash size={12} color={colors.muted} />
                      <Text style={[styles.orderId, { color: colors.muted }]}>{item.order_id ? item.order_id.slice(0, 8).toUpperCase() : 'MANUEL'}</Text>
                    </View>
                  </View>

                  <Text style={[styles.disputeTitle, { color: colors.text }]}>{item.title}</Text>
                  {item.description ? <Text style={[styles.description, { color: colors.muted }]}>{item.description}</Text> : null}

                  <View style={styles.reporterInfo}>
                    <User size={14} color={colors.muted} />
                    <Text style={[styles.reporterText, { color: colors.muted }]}>
                      {item.reporter_name} • {item.reporter_role}
                    </Text>
                  </View>

                  <View style={[styles.cardFooter, { borderTopColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
                    <View style={[styles.statusBadge, { backgroundColor: isResolved ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)' }]}>
                      {isResolved ? <CheckCircle2 size={14} color="#10B981" /> : <AlertCircle size={14} color="#6B7280" />}
                      <Text style={[styles.statusText, { color: isResolved ? '#10B981' : '#6B7280' }]}>{isResolved ? 'RÉSOLU' : 'EN ATTENTE'}</Text>
                    </View>

                    {!isResolved && (
                      <TouchableOpacity style={[styles.resolveBtn, { backgroundColor: colors.primary }]} onPress={() => handleResolve(item.id)}>
                        <Text style={styles.resolveBtnText}>Résoudre</Text>
                        <ArrowRight size={14} color="white" />
                      </TouchableOpacity>
                    )}
                  </View>
                </BlurView>
              </Animated.View>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
};

const themedCard = (isDark: boolean) => ({
  borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
  backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
});

const styles = StyleSheet.create({
  backBtn: { alignItems: 'center', borderRadius: 12, height: 40, justifyContent: 'center', width: 40 },
  cardFooter: { alignItems: 'center', borderTopWidth: 1, flexDirection: 'row', justifyContent: 'space-between', paddingTop: 16 },
  cardHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  container: { flex: 1 },
  description: { fontSize: 13, fontWeight: '600', marginBottom: 10 },
  disputeCard: { borderRadius: 32, borderWidth: 1, marginBottom: 16, overflow: 'hidden', padding: 20 },
  disputeTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3, marginBottom: 8 },
  emptyState: { alignItems: 'center', gap: 12, padding: 40 },
  emptyText: { fontSize: 15, fontWeight: '600' },
  filterBtn: { alignItems: 'center', borderRadius: 12, height: 40, justifyContent: 'center', width: 40 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  listContent: { padding: 20, paddingBottom: 100 },
  listHeaderTitle: { fontSize: 14, fontWeight: '800', letterSpacing: 1, marginBottom: 20, opacity: 0.5, textTransform: 'uppercase' },
  orderId: { fontSize: 12, fontWeight: '700' },
  orderIdBox: { alignItems: 'center', flexDirection: 'row', gap: 4 },
  priorityBadge: { alignItems: 'center', borderRadius: 10, flexDirection: 'row', gap: 6, paddingHorizontal: 10, paddingVertical: 6 },
  priorityText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
  reporterInfo: { alignItems: 'center', flexDirection: 'row', gap: 8, marginBottom: 20 },
  reporterText: { fontSize: 13, fontWeight: '600' },
  resolveBtn: { alignItems: 'center', borderRadius: 14, flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  resolveBtnText: { color: 'white', fontSize: 13, fontWeight: '800' },
  statusBadge: { alignItems: 'center', borderRadius: 10, flexDirection: 'row', gap: 6, paddingHorizontal: 12, paddingVertical: 6 },
  statusText: { fontSize: 11, fontWeight: '900' },
  title: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
});
