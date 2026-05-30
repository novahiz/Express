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
  activeOrderCard: { borderRadius: 28, elevation: 12, marginBottom: 30, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 15 },
  activeOrderHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  activeOrderProgress: { width: '100%' },
  activeOrderSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 },
  activeOrderTitle: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  avatar: { height: '100%', width: '100%' },
  courierPing: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 25, height: 50, justifyContent: 'center', width: 50 },
  displayId: { fontSize: 14, fontWeight: '800', marginTop: 2 },
  greeting: { fontSize: 30, fontWeight: '900', letterSpacing: -0.8 },
  greetingEyebrow: { fontSize: 10, fontWeight: '900', letterSpacing: 1.4, marginBottom: 8 },
  headerCard: { borderRadius: 30, borderWidth: 1.5, marginBottom: 24, marginTop: 8, overflow: 'hidden', padding: 20 },
  headerIdentity: { flex: 1, paddingRight: 10 },
  headerMetrics: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  headerTop: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  metricDivider: { backgroundColor: 'rgba(155,161,166,0.2)', height: 24, width: 1 },
  metricItem: { alignItems: 'center', flex: 1 },
  metricLabel: { fontSize: 11, fontWeight: '700', marginTop: 2 },
  metricValue: { fontSize: 14, fontWeight: '900' },
  profileButton: { borderColor: 'rgba(155,161,166,0.2)', borderRadius: 22, borderWidth: 1.5, height: 44, overflow: 'hidden', width: 44 },
  progressBar: { backgroundColor: 'rgba(0,0,0,0.15)', borderRadius: 4, height: 8, marginBottom: 12 },
  progressFill: { backgroundColor: '#FFF', borderRadius: 4, height: '100%' },
  progressLabelRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  progressText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  promoBadge: { alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 35, height: 70, justifyContent: 'center', width: 70 },
  promoBadgeText: { color: '#FFF', fontSize: 20, fontWeight: 'bold' },
  promoBtn: { alignSelf: 'flex-start', backgroundColor: '#FFF', borderRadius: 10, paddingHorizontal: 16, paddingVertical: 8 },
  promoCard: { alignItems: 'center', borderRadius: 30, flexDirection: 'row', height: 152, overflow: 'hidden', padding: 24, width: width - 40 },
  promoCode: { color: 'rgba(255,255,255,0.7)', fontSize: 14, fontWeight: '600', marginBottom: 15 },
  promoContent: { gap: 15, paddingBottom: 20 },
  promoInfo: { flex: 1 },
  promoTag: { color: 'rgba(255,255,255,0.75)', fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 6 },
  promoTitle: { color: '#FFF', fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  searchContainer: { alignItems: 'center', borderRadius: 24, borderWidth: 1.5, elevation: 6, flexDirection: 'row', height: 66, paddingHorizontal: 15, shadowColor: '#0F172A', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.08, shadowRadius: 14 },
  searchIconBox: { alignItems: 'center', borderRadius: 12, height: 40, justifyContent: 'center', marginRight: 12, width: 40 },
  searchInput: { flex: 1, fontSize: 16, fontWeight: '700' },
  searchWrapper: { marginBottom: 26 },
  serviceCard: { alignItems: 'flex-start', borderRadius: 26, borderWidth: 1.2, marginBottom: 15, overflow: 'hidden', padding: 20, width: (width - 55) / 2 },
  serviceDesc: { color: '#888', fontSize: 12, lineHeight: 16 },
  serviceIconContainer: { alignItems: 'center', borderRadius: 15, height: 50, justifyContent: 'center', marginBottom: 15, width: 50 },
  serviceOverlay: { ...StyleSheet.absoluteFillObject, opacity: 0.5 },
  serviceTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  servicesGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 25 },
});


