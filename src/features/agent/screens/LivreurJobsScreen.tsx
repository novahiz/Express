import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, RefreshControl, Platform, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInRight, Layout } from 'react-native-reanimated';
import { MapPin, Navigation, Filter, Circle, Activity } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useAuthStore } from '../../../core/store/use-auth-store';

export const LivreurJobsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const { user } = useAuthStore();
  const { orders, fetchOrders, acceptOrder } = useOrderStore();
  const [refreshing, setRefreshing] = React.useState(false);
  const [expressOnly, setExpressOnly] = React.useState(false);

  React.useEffect(() => {
    if (user?.id) {
      fetchOrders(user.id, { isAgent: true });
    }
  }, [fetchOrders, user?.id]);

  const jobs = orders.filter((order) => order.status === 'pending');
  const visibleJobs = expressOnly ? jobs.filter((job) => job.service === 'Express') : jobs;

  const onRefresh = async () => {
    if (!user?.id) return;
    setRefreshing(true);
    await fetchOrders(user.id, { isAgent: true });
    setRefreshing(false);
  };

  const acceptJob = async (jobId: string) => {
    if (!user?.id) return;
    await acceptOrder(jobId, user.id);
    Alert.alert('Mission acceptée', 'Mission ajoutée à votre tournée.');
  };

  const renderJobItem = ({ item, index }: { item: any; index: number }) => (
    <Animated.View entering={FadeInRight.delay(index * 100).springify()} layout={Layout.springify()}>
      <TouchableOpacity activeOpacity={0.7} style={[styles.jobCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)' }]}>
        <View style={styles.jobHeader}>
          <View style={[styles.typeBadge, { backgroundColor: colors.primary + '15' }]}>
            <Text style={[styles.typeText, { color: colors.primary }]}>{item.service || 'Standard'}</Text>
          </View>
          <Text style={[styles.jobPrice, { color: colors.primary }]}>{item.price}</Text>
        </View>

        <Text style={[styles.jobTitle, { color: colors.text }]}>Livraison #{item.id.slice(-6)}</Text>

        <View style={styles.routeContainer}>
          <View style={styles.timeline}>
            <Circle size={8} fill={colors.primary} color={colors.primary} />
            <View style={[styles.timelineLine, { backgroundColor: colors.muted + '20' }]} />
            <MapPin size={10} color="#10B981" />
          </View>
          <View style={styles.routeDetails}>
            <Text style={[styles.locText, { color: colors.text }]} numberOfLines={1}>{item.pickup || 'Point collecte'}</Text>
            <View style={{ height: 12 }} />
            <Text style={[styles.locText, { color: colors.text }]} numberOfLines={1}>{item.destination}</Text>
          </View>
        </View>

        <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.cardFooter}>
          <View style={styles.infoRow}>
            <Navigation size={14} color={colors.muted} />
            <Text style={[styles.infoText, { color: colors.muted }]}>Mission disponible</Text>
          </View>
          <TouchableOpacity style={[styles.acceptBtn, { backgroundColor: colors.primary }]} onPress={() => acceptJob(item.id)}>
            <Text style={styles.acceptBtnText}>ACCEPTER MISSION</Text>
          </TouchableOpacity>
        </BlurView>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Missions</Text>
            <Text style={[styles.headerSub, { color: colors.muted }]}>Flux en temps réel</Text>
          </View>
          <TouchableOpacity
            style={[styles.filterBtn, { backgroundColor: expressOnly ? colors.primary : isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}
            onPress={() => setExpressOnly((value) => !value)}
          >
            <Filter size={20} color={expressOnly ? '#FFF' : colors.text} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={visibleJobs}
          renderItem={renderJobItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Activity size={48} color={colors.muted} style={{ opacity: 0.5 }} />
              <Text style={[styles.emptyText, { color: colors.text }]}>Silence radio...</Text>
              <Text style={[styles.emptySub, { color: colors.muted }]}>Aucune mission disponible pour le moment.</Text>
            </View>
          }
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  acceptBtn: { borderRadius: 14, paddingHorizontal: 20, paddingVertical: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },
  acceptBtnText: { color: '#FFF', fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  cardFooter: { alignItems: 'center', borderColor: 'rgba(255,255,255,0.05)', borderRadius: 20, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', overflow: 'hidden', padding: 12, paddingRight: 8 },
  container: { flex: 1 },
  emptyState: { alignItems: 'center', flex: 1, gap: 16, justifyContent: 'center', marginTop: 100 },
  emptySub: { fontSize: 14, fontWeight: '600', opacity: 0.6, paddingHorizontal: 40, textAlign: 'center' },
  emptyText: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  filterBtn: { alignItems: 'center', borderColor: 'rgba(155,161,166,0.1)', borderRadius: 16, borderWidth: 1, height: 48, justifyContent: 'center', width: 48 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 20 },
  headerSub: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  headerTitle: { fontSize: 28, fontWeight: '900', letterSpacing: -0.5 },
  infoRow: { alignItems: 'center', flexDirection: 'row', gap: 8, paddingLeft: 8 },
  infoText: { fontSize: 13, fontWeight: '800' },
  jobCard: {
    borderColor: 'rgba(155,161,166,0.05)',
    borderRadius: 32,
    borderWidth: 1,
    marginBottom: 20,
    padding: 24,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.05, shadowRadius: 12 }, android: { elevation: 2 } }),
  },
  jobHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  jobPrice: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  jobTitle: { fontSize: 18, fontWeight: '800', marginBottom: 20 },
  listContent: { padding: 20, paddingBottom: 100 },
  locText: { fontSize: 14, fontWeight: '700', opacity: 0.8 },
  routeContainer: { flexDirection: 'row', marginBottom: 24, paddingLeft: 4 },
  routeDetails: { flex: 1 },
  timeline: { alignItems: 'center', marginRight: 16, paddingVertical: 4, width: 20 },
  timelineLine: { borderRadius: 1, borderStyle: 'dashed', flex: 1, marginVertical: 4, width: 1.5 },
  typeBadge: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  typeText: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5, textTransform: 'uppercase' },
});
