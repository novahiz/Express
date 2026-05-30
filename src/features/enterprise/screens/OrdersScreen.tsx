import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  Dimensions,
  Platform,
  Pressable
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { 
  FadeInDown, 
  Layout,
  FadeIn,
  FadeInUp
} from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Package, MapPin, Calendar, Clock, ChevronRight, MessageSquare, QrCode, Filter, Search } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import { useOrderStore } from '../../../core/store/use-order-store';
import AppBackground from '../../../core/components/AppBackground';
import ScannerModal from '../../../core/components/ScannerModal';
import { RootStackParamList } from '../../../navigation/types';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const EnterpriseOrdersScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const { orders } = useOrderStore();
  const [isScannerVisible, setIsScannerVisible] = React.useState(false);
  const [showActiveOnly, setShowActiveOnly] = React.useState(false);
  const visibleOrders = showActiveOnly
    ? orders.filter((order: any) => !['delivered', 'completed', 'cancelled'].includes(order.status))
    : orders;

  const renderItem = ({ item, index }: { item: any, index: number }) => {
    const isCompleted = item.status === 'completed' || item.status === 'delivered';
    const isInProgress = item.status === 'in_progress' || item.status === 'picked_up';
    
    return (
      <Animated.View 
        entering={FadeInDown.delay(100 + index * 50).duration(500)}
        layout={Layout.springify()}
      >
        <Pressable 
          style={({ pressed }) => [
            styles.orderCard, 
            { 
              backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)',
              borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
              transform: [{ scale: pressed ? 0.98 : 1 }]
            }
          ]}
          onPress={() => navigation.navigate('OrderDetails', { id: item.id })}
        >
          <View style={[styles.statusIndicator, { backgroundColor: isCompleted ? '#10B981' : isInProgress ? colors.tint : colors.muted }]} />
          
          <View style={styles.cardContent}>
            <View style={styles.cardHeader}>
              <View style={styles.idContainer}>
                <Package size={14} color={colors.tint} />
                <Text style={[styles.orderId, { color: colors.text }]}>#{item.id.substring(0, 8).toUpperCase()}</Text>
              </View>
              <View style={[styles.statusTextContainer, { backgroundColor: isCompleted ? 'rgba(16, 185, 129, 0.1)' : isInProgress ? `${colors.tint}15` : 'rgba(107, 114, 128, 0.1)' }]}>
                <Text style={[styles.statusText, { color: isCompleted ? '#10B981' : isInProgress ? colors.tint : colors.muted }]}>
                  {isCompleted ? 'LIVRÉ' : isInProgress ? 'EN COURS' : 'EN ATTENTE'}
                </Text>
              </View>
            </View>

            <View style={styles.locationRow}>
              <MapPin size={14} color={colors.muted} />
              <Text style={[styles.orderDest, { color: colors.text }]} numberOfLines={1}>{item.destination}</Text>
            </View>

            <View style={styles.footerRow}>
              <View style={styles.metaInfo}>
                <Calendar size={12} color={colors.muted} />
                <Text style={[styles.metaText, { color: colors.muted }]}>{new Date(item.created_at || Date.now()).toLocaleDateString()}</Text>
              </View>
              <View style={styles.metaDivider} />
              <View style={styles.metaInfo}>
                <Clock size={12} color={colors.muted} />
                <Text style={[styles.metaText, { color: colors.muted }]}>{item.service || 'Standard'}</Text>
              </View>
              
              <Text style={[styles.orderPrice, { color: colors.text }]}>{(item.price || item.priceValue || 0).toLocaleString()} F</Text>
            </View>
          </View>

          {isInProgress && (
            <View style={[styles.chatNotification, { backgroundColor: colors.tint, borderColor: isDark ? '#0B0E14' : '#FFF' }]}>
              <MessageSquare size={12} color="#FFF" />
            </View>
          )}
          <ChevronRight size={18} color={colors.muted} opacity={0.3} />
        </Pressable>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <Animated.View entering={FadeInUp.duration(600).springify()}>
            <Text style={[styles.title, { color: colors.text }]}>Expéditions</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>Gestion logistique en temps réel</Text>
          </Animated.View>
          
          <View style={styles.headerActions}>
            <TouchableOpacity 
              style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}
              onPress={() => setIsScannerVisible(true)}
            >
              <QrCode size={20} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, { backgroundColor: showActiveOnly ? colors.tint : isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}
              onPress={() => setShowActiveOnly((value) => !value)}
            >
              <Filter size={20} color={showActiveOnly ? '#FFF' : colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.searchContainer}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }]}>
            <Search size={18} color={colors.muted} />
            <Text style={[styles.searchPlaceholder, { color: colors.muted }]}>Rechercher un colis ou ID...</Text>
          </View>
        </View>

        <ScannerModal 
          visible={isScannerVisible}
          onClose={() => setIsScannerVisible(false)}
          onScan={(data) => {
            navigation.navigate('OrderDetails', { id: data });
          }}
        />
        
        <FlatList
          data={visibleOrders}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <Animated.View entering={FadeIn.delay(300)} style={styles.emptyContainer}>
              <View style={[styles.emptyIconCircle, { backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.02)' }]}>
                <Package size={60} color={colors.muted} opacity={0.2} />
              </View>
              <Text style={[styles.emptyText, { color: colors.muted }]}>Aucune expédition enregistrée</Text>
              <TouchableOpacity 
                style={[styles.emptyActionBtn, { backgroundColor: colors.tint }]}
                onPress={() => navigation.navigate('NewOrder')}
              >
                <Text style={styles.emptyActionText}>Créer une livraison</Text>
              </TouchableOpacity>
            </Animated.View>
          }
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  actionBtn: {
    alignItems: 'center',
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    borderWidth: 1,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  cardContent: {
    flex: 1,
  },
  cardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  chatNotification: {
    alignItems: 'center',
    borderRadius: 11,
    borderWidth: 2,
    elevation: 4,
    height: 22,
    justifyContent: 'center',
    position: 'absolute',
    right: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    top: 10,
    width: 22,
  },
  container: {
    flex: 1,
  },
  emptyActionBtn: {
    borderRadius: 20,
    elevation: 6,
    paddingHorizontal: 30,
    paddingVertical: 16,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
  },
  emptyActionText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '800',
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    gap: 24,
    justifyContent: 'center',
    marginTop: 60,
  },
  emptyIconCircle: {
    alignItems: 'center',
    borderRadius: 60,
    height: 120,
    justifyContent: 'center',
    width: 120,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
  },
  footerRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 12,
  },
  idContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  listContent: {
    padding: 24,
    paddingBottom: 100,
  },
  locationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  metaDivider: {
    backgroundColor: 'rgba(0,0,0,0.1)',
    height: 12,
    marginHorizontal: 10,
    width: 1,
  },
  metaInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderCard: {
    alignItems: 'center',
    borderRadius: 28,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 18,
  },
  orderDest: {
    fontSize: 16,
    fontWeight: '700',
  },
  orderId: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  orderPrice: {
    fontSize: 15,
    fontWeight: '900',
    marginLeft: 'auto',
  },
  searchBar: {
    alignItems: 'center',
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 14,
  },
  searchContainer: {
    marginBottom: 10,
    paddingHorizontal: 24,
  },
  searchPlaceholder: {
    fontSize: 15,
    fontWeight: '500',
  },
  statusIndicator: {
    borderRadius: 3,
    height: 40,
    marginRight: 16,
    width: 5,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
  },
  statusTextContainer: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    letterSpacing: -1,
  },
});







