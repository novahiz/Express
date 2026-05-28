import React, { useEffect, useState, useMemo } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Dimensions,
  ScrollView
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { 
  Search, 
  Filter, 
  Package, 
  ChevronLeft, 
  Clock, 
  MapPin, 
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  Truck
} from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useOrderStore } from '../../../core/store/use-order-store';
import { Order } from '../../../core/types/order';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

export const ManagerOrdersScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const managerId = useAuthStore((state) => state.user?.id);
  const { orders, fetchOrders } = useOrderStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'in_progress' | 'delivered'>('all');

  useEffect(() => {
    if (managerId) {
      fetchOrders(managerId, { isAdmin: true });
    }
  }, [fetchOrders, managerId]);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           (order.clientName || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesFilter = filter === 'all' || 
                           (filter === 'pending' && order.status === 'pending') ||
                           (filter === 'in_progress' && ['assigned', 'picked_up', 'in_progress'].includes(order.status)) ||
                           (filter === 'delivered' && order.status === 'delivered');
      return matchesSearch && matchesFilter;
    });
  }, [orders, searchQuery, filter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return colors.muted;
      case 'assigned':
      case 'picked_up':
      case 'in_progress': return colors.primary;
      case 'delivered': return '#34C759'; // Success green is fine but should ideally be in colors.success
      case 'cancelled': return '#EF4444'; // Error red is fine but should ideally be in colors.error
      default: return colors.muted;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending': return 'En attente';
      case 'assigned': return 'Assigné';
      case 'picked_up': return 'Récupéré';
      case 'in_progress': return 'En cours';
      case 'delivered': return 'Livré';
      case 'cancelled': return 'Annulé';
      default: return status;
    }
  };

  const renderOrderItem = ({ item, index }: { item: Order, index: number }) => {
    const statusColor = getStatusColor(item.status);
    
    return (
      <Animated.View entering={FadeInDown.delay(index * 50).duration(600).springify()}>
        <TouchableOpacity 
          activeOpacity={0.7}
          onPress={() => (navigation as any).navigate('OrderDetails', { id: item.id })}
        >
          <BlurView 
            intensity={isDark ? 20 : 40} 
            tint={isDark ? 'dark' : 'light'}
            style={[
              styles.orderCard, 
              { 
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
                backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.4)'
              }
            ]}
          >
            <View style={styles.cardHeader}>
              <View style={styles.orderIdGroup}>
                <Package size={14} color={colors.primary} />
                <Text style={[styles.orderId, { color: colors.text }]}>#{item.id.slice(-8).toUpperCase()}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusColor + '20' }]}>
                <Text style={[styles.statusText, { color: statusColor }]}>{getStatusLabel(item.status).toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.cardBody}>
              <View style={styles.infoRow}>
                <Clock size={14} color={colors.muted} />
                <Text style={[styles.infoText, { color: colors.muted }]}>
                  {new Date(item.date).toLocaleDateString()} • {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
              
              <View style={styles.infoRow}>
                <MapPin size={14} color={colors.muted} />
                <Text style={[styles.infoText, { color: colors.text }]} numberOfLines={1}>
                  {item.pickup} → {item.destination}
                </Text>
              </View>
 
              <View style={styles.clientRow}>
                <View style={styles.clientAvatar}>
                  <Text style={styles.clientInitial}>{(item.clientName || 'C')[0]}</Text>
                </View>
                <Text style={[styles.clientName, { color: colors.text }]}>{item.clientName || 'Client OM Express'}</Text>
                <View style={styles.flex} />
                <Text style={[styles.price, { color: colors.primary }]}>{item.price || '2.500 F'}</Text>
              </View>
            </View>
 
            <View style={[styles.cardFooter, { borderTopColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' } ]}>
               <View style={styles.agentInfo}>
                  <Truck size={14} color={colors.muted} />
                  <Text style={[styles.agentText, { color: colors.muted }]}>
                    {item.agent?.name ? `Livreur: ${item.agent.name}` : 'Recherche de livreur...'}
                  </Text>
               </View>
               <ChevronRight size={18} color={colors.muted} />
            </View>
          </BlurView>
        </TouchableOpacity>
      </Animated.View>
    );
  };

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
          <Text style={[styles.title, { color: colors.text }]}>Supervision Commandes</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.searchContainer}>
          <BlurView 
            intensity={isDark ? 20 : 40} 
            tint={isDark ? 'dark' : 'light'}
            style={[styles.searchBar, { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}
          >
            <Search size={20} color={colors.muted} />
            <AppTextInput
              placeholder="Rechercher une commande..."
              placeholderTextColor={colors.muted}
              style={[styles.searchInput, { color: colors.text }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </BlurView>
        </View>

        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {(['all', 'pending', 'in_progress', 'delivered'] as const).map((f) => (
              <TouchableOpacity 
                key={f}
                onPress={() => setFilter(f)}
                style={[
                  styles.filterChip, 
                  filter === f && { backgroundColor: colors.primary, borderColor: colors.primary },
                  { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)' }
                ]}
              >
                <Text style={[
                  styles.filterChipText, 
                  { color: filter === f ? 'white' : colors.muted }
                ]}>
                  {f === 'all' ? 'Toutes' : f === 'pending' ? 'En attente' : f === 'in_progress' ? 'En cours' : 'Livrées'}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <FlatList
          data={filteredOrders}
          renderItem={renderOrderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <AlertCircle size={48} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>Aucune commande trouvée</Text>
            </View>
          }
        />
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
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  placeholder: {
    width: 40,
  },
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 15,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    height: 50,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 15,
    fontWeight: '600',
  },
  filterContainer: {
    marginBottom: 20,
  },
  filterScroll: {
    paddingHorizontal: 20,
    gap: 10,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  orderCard: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  orderIdGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  orderId: {
    fontSize: 13,
    fontWeight: '900',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
  },
  cardBody: {
    gap: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  clientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 10,
  },
  clientAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#34C75920',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clientInitial: {
    fontSize: 12,
    fontWeight: '900',
    color: '#34C759',
  },
  clientName: {
    fontSize: 13,
    fontWeight: '700',
  },
  price: {
    fontSize: 15,
    fontWeight: '900',
  },
  flex: {
    flex: 1,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  agentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  agentText: {
    fontSize: 11,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    gap: 15,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
  },
});




