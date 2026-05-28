import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Dimensions,
  Image,
  Platform,
  Linking,
  Alert
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ArrowLeft, 
  HelpCircle, 
  Map as MapIcon, 
  Bike, 
  Star, 
  Phone, 
  MessageSquare, 
  Check, 
  Receipt, 
  Box, 
  Navigation as NavigationIcon,
  MapPin,
  Circle
} from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useOrderStore } from '../../../core/store/use-order-store';
import { BlurView } from 'expo-blur';
import { RootStackParamList } from '../../../navigation/types';

const { width } = Dimensions.get('window');

type OrderDetailsRouteProp = RouteProp<RootStackParamList, 'OrderDetails'>;

const STATUS_STEPS = [
  { id: 'pending', label: 'Commande reçue', icon: Receipt },
  { id: 'assigned', label: 'Coursier en route', icon: Bike },
  { id: 'picked_up', label: 'Colis récupéré', icon: Box },
  { id: 'delivering', label: 'En cours de livraison', icon: NavigationIcon },
  { id: 'delivered', label: 'Livré avec succès', icon: Check },
];

export const OrderDetailsScreen: React.FC = () => {
  const navigation = useNavigation();
  const route = useRoute<OrderDetailsRouteProp>();
  const { id } = route.params;
  const { colors, isDark } = useTheme();
  
  const { orders, cancelOrder } = useOrderStore();
  const order = orders.find(o => o.id === id) || orders[0]; // Fallback
  const localAvatar = require('../../../../assets/images/logo.png');

  const currentStatusIndex = STATUS_STEPS.findIndex(s => s.id === order?.status) || 0;

  const handleCall = () => {
    if (order?.agent?.phone) {
      Linking.openURL(`tel:${order.agent.phone}`);
    } else {
      Linking.openURL('tel:+22900000000');
    }
  };

  if (!order) return null;

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      {/* Custom Header */}
      <SafeAreaView edges={['top']} style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Suivi du Colis</Text>
        <TouchableOpacity style={styles.headerIcon}>
          <HelpCircle size={24} color={colors.text} />
        </TouchableOpacity>
      </SafeAreaView>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Tracking Access Section */}
        {['assigned', 'in_progress', 'picked_up', 'delivering'].includes(order.status) && (
          <Animated.View 
            entering={FadeInUp.duration(600)}
            style={[styles.mapPlaceholder, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}
          >
            <TouchableOpacity 
              style={styles.mapInner}
              onPress={() => (navigation as any).navigate('FleetTracking')}
            >
              <MapIcon size={40} color={colors.primary} />
              <Text style={[styles.mapText, { color: colors.primary }]}>Voir le suivi en temps réel</Text>
              
              {/* Courier Pin Simulation */}
              <View style={[styles.courierPin, { left: '40%', top: '30%' }]}>
                <View style={[styles.ping, { backgroundColor: colors.primary }]} />
                <View style={[styles.pinCircle, { backgroundColor: colors.primary }]}>
                  <Bike size={16} color="#FFF" />
                </View>
              </View>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Courier Card */}
        {order.status !== 'pending' && (
          <Animated.View 
            entering={FadeInDown.delay(200).duration(600)}
            style={[styles.courierCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          >
            <Image 
              source={order.agent?.avatar ? { uri: order.agent.avatar } : localAvatar}
              style={styles.courierAvatar}
            />
            <View style={styles.courierInfo}>
              <Text style={[styles.courierName, { color: colors.text }]}>Moussa Traoré</Text>
              <View style={styles.ratingRow}>
                <Star size={14} color="#F59E0B" fill="#F59E0B" />
                <Text style={[styles.ratingText, { color: colors.muted }]}>4.9 (128 courses)</Text>
              </View>
            </View>
            <View style={styles.courierActions}>
              <TouchableOpacity
                onPress={handleCall}
                style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(16,185,129,0.14)' : '#ECFDF5' }]}
              >
                <Phone size={20} color="#10B981" />
              </TouchableOpacity>
              <TouchableOpacity 
                onPress={() => (navigation as any).navigate('Support')}
                style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}
              >
                <MessageSquare size={20} color={colors.primary} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        )}

        {/* Status Timeline */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Statut de la livraison</Text>
          <View style={styles.timeline}>
            {STATUS_STEPS.map((step, idx) => {
              const isActive = idx <= currentStatusIndex;
              const isLast = idx === STATUS_STEPS.length - 1;
              const Icon = step.icon;
              
              return (
                <View key={step.id} style={styles.timelineItem}>
                  <View style={styles.timelineLeft}>
                    <View style={[
                      styles.timelineDot, 
                      { backgroundColor: isActive ? colors.primary : '#F3F4F6' }
                    ]}>
                      {isActive && <Check size={12} color="#FFF" />}
                    </View>
                    {!isLast && <View style={[
                      styles.timelineLine, 
                      { backgroundColor: idx < currentStatusIndex ? colors.primary : '#F3F4F6' }
                    ]} />}
                  </View>
                  <View style={styles.timelineContent}>
                    <Text style={[
                      styles.stepLabel, 
                      { color: isActive ? colors.text : colors.muted, fontWeight: isActive ? '700' : '400' as any }
                    ]}>
                      {step.label}
                    </Text>
                    {isActive && idx === currentStatusIndex && (
                      <Text style={[styles.stepTime, { color: colors.muted }]}>À l'instant</Text>
                    )}
                  </View>
                  <Icon 
                    size={20} 
                    color={isActive ? colors.primary : '#D1D5DB'} 
                  />
                </View>
              );
            })}
          </View>
        </View>

        {/* Order Info */}
        <View style={[styles.infoCard, { backgroundColor: isDark ? colors.card : '#F9FAFB' }]}>
          <View style={styles.infoRow}>
            <Circle size={10} color={colors.primary} />
            <View style={styles.infoTextGroup}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Récuperation</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{order.pickup}</Text>
            </View>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.infoRow}>
            <MapPin size={20} color="#EF4444" />
            <View style={styles.infoTextGroup}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Destination</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{order.destination}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          style={[
            styles.cancelBtn,
            {
              borderColor: colors.border,
              backgroundColor: isDark ? colors.card : colors.background,
              opacity: order.status === 'delivered' || order.status === 'cancelled' ? 0.5 : 1,
            },
          ]}
          disabled={order.status === 'delivered' || order.status === 'cancelled'}
          onPress={() => {
            Alert.alert(
              "Annuler la commande",
              "Voulez-vous vraiment annuler cette livraison ?",
              [
                { text: "Non", style: "cancel" },
                { 
                  text: "Oui, annuler", 
                  style: "destructive",
                  onPress: async () => {
                    try {
                      await cancelOrder(order.id);
                      Alert.alert("Succès", "Votre commande a été annulée.");
                      navigation.goBack();
                    } catch (e) {
                      Alert.alert("Erreur", "Impossible d'annuler la commande.");
                    }
                  }
                }
              ]
            );
          }}
        >
          <Text style={[styles.cancelBtnText, { color: colors.muted }]}>Annuler la commande</Text>
        </TouchableOpacity>

      </ScrollView>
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
    paddingVertical: 10,
  },
  backButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700' as any,
  },
  headerIcon: {
    padding: 4,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  mapPlaceholder: {
    height: 200,
    borderRadius: 24,
    marginBottom: 20,
    overflow: 'hidden',
  },
  mapInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapText: {
    marginTop: 10,
    fontWeight: '600' as any,
    fontSize: 14,
  },
  courierPin: {
    position: 'absolute',
    width: 30,
    height: 30,
  },
  ping: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    top: -15,
    left: -15,
    opacity: 0.2,
  },
  pinCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFF',
  },
  courierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#F3F4F6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  courierAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
  },
  courierInfo: {
    flex: 1,
    marginLeft: 15,
  },
  courierName: {
    fontSize: 16,
    fontWeight: '700' as any,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 6,
  },
  courierActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800' as any,
    marginBottom: 20,
  },
  timeline: {
    paddingLeft: 5,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 30,
  },
  timelineDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  timelineLine: {
    width: 2,
    height: 40,
    marginTop: -5,
  },
  timelineContent: {
    flex: 1,
    marginLeft: 15,
  },
  stepLabel: {
    fontSize: 15,
  },
  stepTime: {
    fontSize: 12,
    marginTop: 4,
  },
  infoCard: {
    padding: 24,
    borderRadius: 24,
    marginBottom: 30,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  infoTextGroup: {
    marginLeft: 15,
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700' as any,
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600' as any,
  },
  divider: {
    height: 1,
    marginVertical: 15,
  },
  cancelBtn: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    marginBottom: 20,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '700' as any,
  },
});







