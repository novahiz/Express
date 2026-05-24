import React from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, StyleSheet, Dimensions, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Animated, { FadeInDown, FadeInUp, FadeInRight } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import LiveBackground from '../../../core/components/LiveBackground';
import Skeleton from '../../../core/components/ui/skeleton';
const localAvatar = require('../../../../assets/images/logo.png');

const { width } = Dimensions.get('window');

// 1. Home Header
export const HomeHeader = ({ user, navigation, colors }: any) => (
  <Animated.View entering={FadeInUp.duration(600).springify()} style={styles.header}>
    <View>
      <Text style={[styles.greeting, { color: colors.text }]}>Bonjour, {user?.name?.split(' ')[0] || 'Ami'} !</Text>
      <Text style={[styles.displayId, { color: colors.primary }]}>{user?.displayId || 'C-0000000'}</Text>
    </View>
    <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
      <Image 
        source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar}
        style={styles.avatar} 
      />
    </TouchableOpacity>
  </Animated.View>
);

// 2. Search Action
export const SearchAction = ({ colors, destinationAddress, onPress }: any) => (
  <Animated.View entering={FadeInDown.delay(200).duration(800).springify()} style={styles.searchWrapper}>
    <TouchableOpacity 
      style={[styles.searchContainer, { backgroundColor: colors.card, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 }]}
      onPress={onPress}
    >
      <View style={[styles.searchIconBox, { backgroundColor: colors.primary + '15' }]}>
        <Ionicons name="search" size={20} color={colors.primary} />
      </View>
      <Text style={[styles.searchInput, { color: destinationAddress ? colors.text : colors.icon }]} numberOfLines={1}>
        {destinationAddress || "Entrez l'adresse de livraison"}
      </Text>
    </TouchableOpacity>
  </Animated.View>
);

// 3. Promo Slider
export const PromoSlider = ({ promos, colors }: any) => {
  const copyPromoCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Alert.alert('Code copié', `Code ${code} prêt à utiliser.`);
  };

  return (
  <ScrollView 
    horizontal 
    showsHorizontalScrollIndicator={false}
    contentContainerStyle={styles.promoContent}
    snapToInterval={width - 40}
    decelerationRate="fast"
  >
    {promos.map((promo: any, idx: number) => (
      <Animated.View key={promo.id} entering={FadeInRight.delay(400 + idx * 200)} style={[styles.promoCard, { backgroundColor: promo.color }]}>
        <LiveBackground color="rgba(255,255,255,0.15)" />
        <View style={styles.promoInfo}>
          <Text style={styles.promoTitle}>{promo.title}</Text>
          <Text style={styles.promoCode}>Code : {promo.code}</Text>
          <TouchableOpacity style={styles.promoBtn} onPress={() => copyPromoCode(promo.code)}>
            <Text style={{ color: promo.color, fontWeight: 'bold' }}>Profiter</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.promoBadge}>
          <Text style={styles.promoBadgeText}>{promo.discount}</Text>
        </View>
      </Animated.View>
    ))}
  </ScrollView>
  );
};

// 4. Services Grid
export const ServicesGrid = ({ services, navigation, colors }: any) => (
  <View style={styles.servicesGrid}>
    {services.map((service: any, index: number) => (
      <Animated.View key={service.id} entering={FadeInDown.delay(300 + index * 100).duration(600).springify()}>
        <TouchableOpacity style={[styles.serviceCard, { backgroundColor: colors.card }]} onPress={() => navigation.navigate(service.route)}>
          <View style={styles.serviceOverlay}><LiveBackground color={service.color + '10'} /></View>
          <View style={[styles.serviceIconContainer, { backgroundColor: service.color + '15' }]}>
            <Ionicons name={service.icon as any} size={28} color={service.color} />
          </View>
          <Text style={[styles.serviceTitle, { color: colors.text }]}>{service.title}</Text>
          <Text style={styles.serviceDesc}>{service.desc}</Text>
        </TouchableOpacity>
      </Animated.View>
    ))}
  </View>
);

// 5. Active Order Card
export const ActiveOrderCard = ({ activeOrder, navigation, colors }: any) => (
  <Animated.View entering={FadeInUp.delay(800).duration(800).springify()}>
    <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('OrderDetails', { id: activeOrder.id })} style={[styles.activeOrderCard, { backgroundColor: colors.primary }]}>
      <View style={styles.activeOrderHeader}>
        <View>
          <Text style={styles.activeOrderTitle}>Livraison en cours</Text>
          <Text style={styles.activeOrderSubtitle}>Le coursier est en route vers vous</Text>
        </View>
        <View style={styles.courierPing}><Ionicons name="navigate" size={28} color="#FFF" /></View>
      </View>
      <View style={styles.activeOrderProgress}>
        <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${activeOrder.progress * 100}%` }]} /></View>
        <View style={styles.progressLabelRow}>
          <Text style={styles.progressText}>Suivi en temps réel</Text>
          <Ionicons name="chevron-forward" size={16} color="#FFF" />
        </View>
      </View>
    </TouchableOpacity>
  </Animated.View>
);

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 25 },
  greeting: { fontSize: 26, fontWeight: 'bold', letterSpacing: -0.5 },
  displayId: { fontSize: 14, fontWeight: '700', marginTop: 2 },
  profileButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(155,161,166,0.2)', overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  searchWrapper: { marginBottom: 30 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', height: 64, borderRadius: 20, paddingHorizontal: 15 },
  searchIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  searchInput: { flex: 1, fontSize: 16, fontWeight: '500' },
  promoContent: { paddingBottom: 20, gap: 15 },
  promoCard: { width: width - 40, height: 140, borderRadius: 28, flexDirection: 'row', alignItems: 'center', padding: 24, overflow: 'hidden' },
  promoInfo: { flex: 1 },
  promoTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  promoCode: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 15, fontWeight: '600' },
  promoBtn: { backgroundColor: '#FFF', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10, alignSelf: 'flex-start' },
  promoBadge: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  promoBadgeText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 25 },
  serviceCard: { width: (width - 55) / 2, padding: 20, borderRadius: 24, marginBottom: 15, alignItems: 'flex-start', overflow: 'hidden' },
  serviceOverlay: { ...StyleSheet.absoluteFillObject, opacity: 0.5 },
  serviceIconContainer: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
  serviceTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  serviceDesc: { fontSize: 12, color: '#888', lineHeight: 16 },
  activeOrderCard: { padding: 20, borderRadius: 28, marginBottom: 30, elevation: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 15 },
  activeOrderHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  activeOrderTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  activeOrderSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  courierPing: { width: 50, height: 50, borderRadius: 25, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  activeOrderProgress: { width: '100%' },
  progressBar: { height: 8, backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: 4, marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: '#FFF', borderRadius: 4 },
  progressLabelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  progressText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
});


