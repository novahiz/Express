import React from 'react';
import { View, Text, TouchableOpacity, Image, ScrollView, StyleSheet, Dimensions, Linking, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import Animated, { FadeInDown, FadeInUp, FadeInRight } from 'react-native-reanimated';
import LiveBackground from '../../../core/components/LiveBackground';
const localAvatar = require('../../../../assets/images/logo.png');

const { width } = Dimensions.get('window');

// 1. Home Header
export const HomeHeader = ({ user, navigation, colors }: any) => (
  <Animated.View entering={FadeInUp.duration(650).springify()} style={[styles.headerCard, { borderColor: `${colors.primary}30` }]}>
    <LiveBackground color={`${colors.primary}12`} />
    <View style={styles.headerTop}>
      <View style={styles.headerIdentity}>
        <Text style={[styles.greetingEyebrow, { color: colors.muted }]}>TABLEAU DE BORD</Text>
        <Text style={[styles.greeting, { color: colors.text }]}>Bonjour, {user?.name?.split(' ')[0] || 'Ami'} !</Text>
        <Text style={[styles.displayId, { color: colors.primary }]}>{user?.displayId || 'C-0000000'}</Text>
      </View>
      <TouchableOpacity style={styles.profileButton} onPress={() => navigation.navigate('Profile')}>
        <Image
          source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar}
          style={styles.avatar}
        />
      </TouchableOpacity>
    </View>
    <View style={styles.headerMetrics}>
      <View style={styles.metricItem}>
        <Text style={[styles.metricValue, { color: colors.text }]}>24/7</Text>
        <Text style={[styles.metricLabel, { color: colors.muted }]}>Support</Text>
      </View>
      <View style={styles.metricDivider} />
      <View style={styles.metricItem}>
        <Text style={[styles.metricValue, { color: colors.text }]}>Rapide</Text>
        <Text style={[styles.metricLabel, { color: colors.muted }]}>Livraison</Text>
      </View>
      <View style={styles.metricDivider} />
      <View style={styles.metricItem}>
        <Text style={[styles.metricValue, { color: colors.text }]}>Sécurisé</Text>
        <Text style={[styles.metricLabel, { color: colors.muted }]}>Transactions</Text>
      </View>
    </View>
  </Animated.View>
);

// 2. Search Action
export const SearchAction = ({ colors, destinationAddress, onPress }: any) => (
  <Animated.View entering={FadeInDown.delay(220).duration(800).springify()} style={styles.searchWrapper}>
    <TouchableOpacity 
      style={[styles.searchContainer, { backgroundColor: colors.card, borderColor: `${colors.primary}22` }]}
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
      <Animated.View key={promo.id} entering={FadeInRight.delay(380 + idx * 160)} style={[styles.promoCard, { backgroundColor: promo.color }]}>
        <LiveBackground color="rgba(255,255,255,0.15)" />
        <View style={styles.promoInfo}>
          <Text style={styles.promoTag}>OFFRE LIMITEE</Text>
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
      <Animated.View key={service.id} entering={FadeInDown.delay(260 + index * 90).duration(620).springify()}>
        <TouchableOpacity style={[styles.serviceCard, { backgroundColor: colors.card, borderColor: `${service.color}30` }]} onPress={() => navigation.navigate(service.route)}>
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
    <TouchableOpacity activeOpacity={0.92} onPress={() => navigation.navigate('OrderDetails', { id: activeOrder.id })} style={[styles.activeOrderCard, { backgroundColor: colors.primary }]}>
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
  headerCard: { borderWidth: 1.5, borderRadius: 30, padding: 20, overflow: 'hidden', marginTop: 8, marginBottom: 24 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerIdentity: { flex: 1, paddingRight: 10 },
  greetingEyebrow: { fontSize: 10, letterSpacing: 1.4, fontWeight: '900', marginBottom: 8 },
  greeting: { fontSize: 30, fontWeight: '900', letterSpacing: -0.8 },
  displayId: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  profileButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: 'rgba(155,161,166,0.2)', overflow: 'hidden' },
  avatar: { width: '100%', height: '100%' },
  headerMetrics: { marginTop: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  metricItem: { alignItems: 'center', flex: 1 },
  metricValue: { fontSize: 14, fontWeight: '900' },
  metricLabel: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  metricDivider: { width: 1, height: 24, backgroundColor: 'rgba(155,161,166,0.2)' },
  searchWrapper: { marginBottom: 26 },
  searchContainer: { flexDirection: 'row', alignItems: 'center', height: 66, borderRadius: 24, paddingHorizontal: 15, borderWidth: 1.5, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 14, elevation: 6 },
  searchIconBox: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  searchInput: { flex: 1, fontSize: 16, fontWeight: '700' },
  promoContent: { paddingBottom: 20, gap: 15 },
  promoCard: { width: width - 40, height: 152, borderRadius: 30, flexDirection: 'row', alignItems: 'center', padding: 24, overflow: 'hidden' },
  promoInfo: { flex: 1 },
  promoTag: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 6 },
  promoTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  promoCode: { color: 'rgba(255,255,255,0.7)', fontSize: 14, marginBottom: 15, fontWeight: '600' },
  promoBtn: { backgroundColor: '#FFF', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10, alignSelf: 'flex-start' },
  promoBadge: { width: 70, height: 70, borderRadius: 35, backgroundColor: 'rgba(255,255,255,0.2)', justifyContent: 'center', alignItems: 'center' },
  promoBadgeText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 25 },
  serviceCard: { width: (width - 55) / 2, padding: 20, borderRadius: 26, marginBottom: 15, alignItems: 'flex-start', overflow: 'hidden', borderWidth: 1.2 },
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


