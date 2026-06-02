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
import { a11y } from '../../../core/utils/a11y';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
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
                {...a11y.button('Appeler le coursier', 'Appeler le coursier par téléphone')}
              >
                <Phone size={20} color="#10B981" />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => (navigation as any).navigate('Support')}
                style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}
                {...a11y.button('Contacter le support', 'Ouvrir le chat de support')}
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
          {...a11y.button('Annuler la commande', 'Annuler cette livraison')}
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
  actionBtn: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  backButton: {
    padding: 4,
  },
  cancelBtn: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 20,
    padding: 18,
  },
  cancelBtnText: {
    fontSize: 14,
    fontWeight: '700' as any,
  },
  container: {
    flex: 1,
  },
  courierActions: {
    flexDirection: 'row',
    gap: 10,
  },
  courierAvatar: {
    borderRadius: 26,
    height: 52,
    width: 52,
  },
  courierCard: {
    alignItems: 'center',
    borderColor: '#F3F4F6',
    borderRadius: 24,
    borderWidth: 1,
    elevation: 3,
    flexDirection: 'row',
    marginBottom: 30,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  courierInfo: {
    flex: 1,
    marginLeft: 15,
  },
  courierName: {
    fontSize: 16,
    fontWeight: '700' as any,
  },
  courierPin: {
    height: 30,
    position: 'absolute',
    width: 30,
  },
  divider: {
    height: 1,
    marginVertical: 15,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  headerIcon: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700' as any,
  },
  infoCard: {
    borderRadius: 24,
    marginBottom: 30,
    padding: 24,
  },
  infoLabel: {
    fontSize: 11,
    fontWeight: '700' as any,
    marginBottom: 2,
  },
  infoRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  infoTextGroup: {
    flex: 1,
    marginLeft: 15,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600' as any,
  },
  mapInner: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  mapPlaceholder: {
    borderRadius: 24,
    height: 200,
    marginBottom: 20,
    overflow: 'hidden',
  },
  mapText: {
    fontSize: 14,
    fontWeight: '600' as any,
    marginTop: 10,
  },
  pinCircle: {
    alignItems: 'center',
    borderColor: '#FFF',
    borderRadius: 15,
    borderWidth: 2,
    height: 30,
    justifyContent: 'center',
    width: 30,
  },
  ping: {
    borderRadius: 30,
    height: 60,
    left: -15,
    opacity: 0.2,
    position: 'absolute',
    top: -15,
    width: 60,
  },
  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginTop: 4,
  },
  ratingText: {
    fontSize: 12,
    marginLeft: 6,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800' as any,
    marginBottom: 20,
  },
  stepLabel: {
    fontSize: 15,
  },
  stepTime: {
    fontSize: 12,
    marginTop: 4,
  },
  timeline: {
    paddingLeft: 5,
  },
  timelineContent: {
    flex: 1,
    marginLeft: 15,
  },
  timelineDot: {
    alignItems: 'center',
    borderRadius: 10,
    height: 20,
    justifyContent: 'center',
    width: 20,
    zIndex: 1,
  },
  timelineItem: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    marginBottom: 10,
  },
  timelineLeft: {
    alignItems: 'center',
    width: 30,
  },
  timelineLine: {
    height: 40,
    marginTop: -5,
    width: 2,
  },
});







