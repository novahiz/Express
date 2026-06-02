import React from 'react';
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
import { 
  Settings2, 
  FileText, 
  Clock, 
  Bike, 
  ChevronRight, 
  Map as MapIcon,
  Circle,
  PackageSearch
} from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import AppBackground from '../../../core/components/AppBackground';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useTheme } from '../../../core/theme/ThemeContext';
import { a11y } from '../../../core/utils/a11y';
import { useOrderStore } from '../../../core/store/use-order-store';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const OrdersScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { colors, isDark } = useTheme();
  const { orders } = useOrderStore();

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Mes Commandes</Text>
          <TouchableOpacity style={[styles.filterBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
            <Settings2 size={20} color={colors.text} />
          </TouchableOpacity>
        </View>
        
        <ScrollView 
          showsVerticalScrollIndicator={false} 
          contentContainerStyle={styles.scrollContent}
        >
          {orders.length === 0 ? (
            <Animated.View entering={FadeInUp.duration(800)} style={styles.emptyState}>
              <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.emptyBlur}>
                <View style={[styles.emptyIconBox, { backgroundColor: colors.primary + '10' }]}>
                  <PackageSearch size={60} color={colors.primary} />
                </View>
                <Text style={[styles.emptyTitle, { color: colors.text }]}>Aucun colis ici</Text>
                <Text style={[styles.emptySubtitle, { color: colors.muted }]}>Vos commandes passées et en cours apparaîtront ici.</Text>
                <TouchableOpacity 
                  style={[styles.startBtn, { backgroundColor: colors.primary }]}
                  onPress={() => navigation.navigate('NewOrder')}
                >
                  <Text style={styles.startBtnText}>Démarrer une course</Text>
                </TouchableOpacity>
              </BlurView>
            </Animated.View>
          ) : (
            orders.map((order, index) => (
              <Animated.View 
                key={order.id}
                entering={FadeInDown.delay(index * 100).duration(600).springify()}
              >
                <TouchableOpacity 
                  activeOpacity={0.8}
                  onPress={() => navigation.navigate('OrderDetails', { id: order.id })}
                >
                  <BlurView 
                    intensity={isDark ? 20 : 40} 
                    tint={isDark ? 'dark' : 'light'} 
                    style={[styles.orderCard, { borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
                  >
                  <View style={styles.orderHeader}>
                    <View style={[
                      styles.statusBadge, 
                      { backgroundColor: order.status === 'delivered' ? '#ECFDF5' : (order.status === 'cancelled' ? '#FEF2F2' : '#FFF7ED') }
                    ]}>
                      <View style={[
                        styles.statusDot, 
                        { backgroundColor: order.status === 'delivered' ? '#10B981' : (order.status === 'cancelled' ? '#EF4444' : '#F59E0B') }
                      ]} />
                      <Text style={[
                        styles.statusText, 
                        { color: order.status === 'delivered' ? '#10B981' : (order.status === 'cancelled' ? '#EF4444' : '#F59E0B') }
                      ]}>
                        {order.status === 'delivered' ? 'Livré' : (order.status === 'cancelled' ? 'Annulé' : 'En cours')}
                      </Text>
                    </View>
                    <Text style={[styles.orderPrice, { color: colors.text }]}>{order.price}</Text>
                  </View>
                  
                  <View style={styles.addressList}>
                    <View style={styles.addressLine}>
                      <Circle size={8} color={colors.primary} fill={colors.primary} />
                      <Text style={[styles.addressText, { color: colors.text }]} numberOfLines={1}>{order.pickup}</Text>
                    </View>
                    <View style={[styles.verticalLine, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F3F4F6' }]} />
                    <View style={styles.addressLine}>
                      <Circle size={8} color="#EF4444" fill="#EF4444" />
                      <Text style={[styles.addressText, { color: colors.text }]} numberOfLines={1}>{order.destination}</Text>
                    </View>
                  </View>

                  <View style={[styles.divider, { backgroundColor: colors.border }]} />

                  <View style={styles.orderFooter}>
                    <View style={styles.footerInfo}>
                      <Clock size={14} color={colors.muted} />
                      <Text style={[styles.footerText, { color: colors.muted }]}>{new Date(order.date || Date.now()).toLocaleDateString()}</Text>
                    </View>
                    <View style={styles.footerInfo}>
                      <Bike size={14} color={colors.muted} />
                      <Text style={[styles.footerText, { color: colors.muted }]}>{order.service}</Text>
                    </View>
                  </View>

                  {['assigned', 'picked_up', 'delivering'].includes(order.status) && (
                    <>
                      <View style={[styles.divider, { backgroundColor: colors.border, marginTop: 15 }]} />
                      <TouchableOpacity
                        style={[styles.trackBtn, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}
                        onPress={() => navigation.navigate('OrderDetails', { id: order.id })}
                        {...a11y.button('Suivre mon colis', 'Voir les détails et le suivi de cette commande')}
                      >
                        <MapIcon size={18} color={colors.primary} />
                        <Text style={[styles.trackBtnText, { color: colors.primary }]}>Suivre mon colis</Text>
                        <ChevronRight size={16} color={colors.primary} />
                      </TouchableOpacity>
                    </>
                  )}
                  </BlurView>
                </TouchableOpacity>
              </Animated.View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  addressLine: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  addressList: {
    marginBottom: 20,
  },
  addressText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600' as any,
  },
  container: {
    flex: 1,
  },
  divider: {
    height: 1,
    marginBottom: 15,
  },
  emptyBlur: {
    alignItems: 'center',
    borderColor: 'rgba(155,161,166,0.1)',
    borderRadius: 32,
    borderWidth: 1,
    padding: 40,
    width: '100%',
  },
  emptyIconBox: {
    alignItems: 'center',
    borderRadius: 60,
    height: 120,
    justifyContent: 'center',
    marginBottom: 24,
    width: 120,
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingTop: 80,
  },
  emptySubtitle: {
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: 40,
    textAlign: 'center',
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700' as any,
    marginBottom: 8,
  },
  filterBtn: {
    alignItems: 'center',
    borderColor: '#F3F4F6',
    borderRadius: 12,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  footerInfo: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  footerText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '500' as any,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800' as any,
  },
  orderCard: {
    borderRadius: 28,
    borderWidth: 1,
    marginBottom: 16,
    overflow: 'hidden',
    padding: 20,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  orderHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  orderPrice: {
    fontSize: 16,
    fontWeight: '700' as any,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
    paddingHorizontal: 24,
  },
  startBtn: {
    borderRadius: 20,
    elevation: 4,
    marginTop: 32,
    paddingHorizontal: 32,
    paddingVertical: 16,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  startBtnText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700' as any,
  },
  statusBadge: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusDot: {
    borderRadius: 3,
    height: 6,
    width: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '700' as any,
  },
  trackBtn: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    paddingVertical: 14,
  },
  trackBtnText: {
    fontSize: 14,
    fontWeight: '700' as any,
  },
  verticalLine: {
    height: 15,
    marginLeft: 3.5,
    marginVertical: 4,
    width: 1,
  },
});







