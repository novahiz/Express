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
  agentInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  agentText: {
    fontSize: 11,
    fontWeight: '600',
  },
  backBtn: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  cardBody: {
    gap: 10,
  },
  cardFooter: {
    alignItems: 'center',
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 12,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  clientAvatar: {
    alignItems: 'center',
    backgroundColor: '#34C75920',
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  clientInitial: {
    color: '#34C759',
    fontSize: 12,
    fontWeight: '900',
  },
  clientName: {
    fontSize: 13,
    fontWeight: '700',
  },
  clientRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    marginTop: 5,
  },
  container: {
    flex: 1,
  },
  emptyContainer: {
    alignItems: 'center',
    gap: 15,
    padding: 60,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
  },
  filterChip: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  filterContainer: {
    marginBottom: 20,
  },
  filterScroll: {
    gap: 10,
    paddingHorizontal: 20,
  },
  flex: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
  listContent: {
    padding: 20,
    paddingBottom: 100,
  },
  orderCard: {
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
    padding: 16,
  },
  orderId: {
    fontSize: 13,
    fontWeight: '900',
  },
  orderIdGroup: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  placeholder: {
    width: 40,
  },
  price: {
    fontSize: 15,
    fontWeight: '900',
  },
  searchBar: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    height: 50,
    overflow: 'hidden',
    paddingHorizontal: 15,
  },
  searchContainer: {
    marginBottom: 15,
    paddingHorizontal: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 10,
  },
  statusBadge: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
});




