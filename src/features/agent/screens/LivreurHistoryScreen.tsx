import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInRight, Layout } from 'react-native-reanimated';
import { ArrowLeft, Search, CheckCircle2, XCircle, Clock, Filter, Package } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';
import AppBackground from '../../../core/components/AppBackground';
import { useNavigation } from '@react-navigation/native';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useAuthStore } from '../../../core/store/use-auth-store';

export const LivreurHistoryScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const { orders, fetchOrders } = useOrderStore();
  const [searchQuery, setSearchQuery] = React.useState('');

  React.useEffect(() => {
    if (user?.id) {
      fetchOrders(user.id, { isAgent: true });
    }
  }, [fetchOrders, user?.id]);

  const history = orders.filter((order) => order.agentId === user?.id && ['delivered', 'cancelled'].includes(order.status));
  const filtered = history.filter((item) => `${item.destination} ${item.id}`.toLowerCase().includes(searchQuery.toLowerCase()));
  const total = filtered.reduce((sum, item) => sum + (item.priceValue || 0), 0);
  const completed = filtered.filter((item) => item.status === 'delivered').length;
  const cancelled = filtered.filter((item) => item.status === 'cancelled').length;

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const isCompleted = item.status === 'delivered';
    return (
      <Animated.View entering={FadeInRight.delay(index * 100).springify()} layout={Layout.springify()}>
        <TouchableOpacity style={[styles.historyCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)' }]}>
          <View style={[styles.iconBox, { backgroundColor: colors.primary + '15' }]}>
            <Package size={22} color={colors.primary} />
          </View>
          <View style={styles.infoBox}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>Livraison #{item.id.slice(-6)}</Text>
            <View style={styles.dateRow}>
              <Clock size={10} color={colors.muted} />
              <Text style={[styles.date, { color: colors.muted }]}>{new Date(item.date).toLocaleString()}</Text>
            </View>
          </View>
          <View style={styles.statusBox}>
            <Text style={[styles.price, { color: colors.text }]}>{item.price}</Text>
            <View style={[styles.statusBadge, { backgroundColor: isCompleted ? '#34C75915' : '#EF444415' }]}>
              <Text style={[styles.statusText, { color: isCompleted ? '#34C759' : '#EF4444' }]}>{isCompleted ? 'Terminé' : 'Annulé'}</Text>
            </View>
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}>
            <ArrowLeft size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Historique</Text>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}>
            <Filter size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.searchContainer}>
          <BlurView intensity={isDark ? 20 : 40} style={styles.searchBar}>
            <Search size={18} color={colors.muted} />
            <AppTextInput placeholder="Rechercher une mission..." placeholderTextColor={colors.muted} style={[styles.searchInput, { color: colors.text }]} value={searchQuery} onChangeText={setSearchQuery} />
          </BlurView>
        </View>

        <View style={styles.summaryContainer}>
          <BlurView intensity={isDark ? 10 : 20} style={styles.summaryCard}>
            <View>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>TOTAL PÉRIODE</Text>
              <Text style={[styles.summaryVal, { color: colors.text }]}>{total.toLocaleString('fr-FR')} F</Text>
            </View>
            <View style={styles.summaryStats}>
              <View style={styles.statMini}>
                <CheckCircle2 size={12} color="#34C759" />
                <Text style={[styles.statMiniText, { color: colors.text }]}>{completed} Terminé</Text>
              </View>
              <View style={styles.statMini}>
                <XCircle size={12} color="#EF4444" />
                <Text style={[styles.statMiniText, { color: colors.text }]}>{cancelled} Annulé</Text>
              </View>
            </View>
          </BlurView>
        </View>

        <FlatList data={filtered} renderItem={renderItem} keyExtractor={(item) => item.id} contentContainerStyle={styles.listContainer} showsVerticalScrollIndicator={false} ListHeaderComponent={<View style={{ height: 10 }} />} />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 15 },
  backBtn: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(155,161,166,0.1)' },
  headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  searchContainer: { paddingHorizontal: 24, marginBottom: 20 },
  searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 52, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(155,161,166,0.1)' },
  searchInput: { flex: 1, marginLeft: 12, fontSize: 15, fontWeight: '600' },
  summaryContainer: { paddingHorizontal: 24, marginBottom: 10 },
  summaryCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(155,161,166,0.05)' },
  summaryLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  summaryVal: { fontSize: 24, fontWeight: '900', marginTop: 4 },
  summaryStats: { gap: 8 },
  statMini: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statMiniText: { fontSize: 12, fontWeight: '700' },
  listContainer: { paddingHorizontal: 24, paddingBottom: 40 },
  historyCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 24, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(155,161,166,0.05)' },
  iconBox: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  infoBox: { flex: 1, marginLeft: 15 },
  title: { fontSize: 15, fontWeight: '800' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  date: { fontSize: 11, fontWeight: '600' },
  statusBox: { alignItems: 'flex-end', gap: 6 },
  price: { fontSize: 15, fontWeight: '900' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  statusText: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
});
