import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Platform } from 'react-native';
import { Image } from 'expo-image';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { 
  interpolate, 
  useAnimatedScrollHandler, 
  useAnimatedStyle, 
  useSharedValue, 
  Extrapolation,
  FadeInDown 
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { useTheme } from '../../../core/theme/ThemeContext';
import { useHomeData } from '../hooks/use-home-data';
import { useTranslation } from 'react-i18next';
import AppBackground from '../../../core/components/AppBackground';
import Skeleton from '../../../core/components/ui/skeleton';
import { 
  HomeHeader, 
  SearchAction, 
  PromoSlider, 
  ServicesGrid, 
  ActiveOrderCard 
} from '../components/HomeSections';

export function HomeScreen() {
  const { t } = useTranslation();
  const navigation = useNavigation<any>();
  const { colors, isDark } = useTheme();
  const { 
    user, 
    activeOrder, 
    orders, 
    features, 
    services,
    promos,
    destinationAddress, 
    isLoading 
  } = useHomeData();
  const localAvatar = require('../../../../assets/images/logo.png');

  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const stickyHeaderStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [40, 80], [0, 1], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY: interpolate(scrollY.value, [0, 80], [-20, 0], Extrapolation.CLAMP) }] };
  });

  const displayServices = services.length > 0 ? services : [
    { id: '1', title: 'Coursier', icon: 'bicycle', color: '#FF9500', desc: 'Envoyer ou recevoir', route: 'NewOrder' },
    { id: '2', title: 'Pharmacie', icon: 'medkit', color: '#FF3B30', desc: 'Urgence santé', route: 'NewOrder' },
    { id: '3', title: 'Shopping', icon: 'cart', color: '#34C759', desc: 'Achats personnalisés', route: 'NewOrder' },
    { id: '4', title: 'Gros Colis', icon: 'cube', color: '#5856D6', desc: 'Déménagement & Plus', route: 'NewOrder' },
  ];

  return (
    <View style={styles.container}>
      <AppBackground />
      
      {/* Pinned Sticky Header */}
      <Animated.View style={[styles.stickyHeader, stickyHeaderStyle]}>
        <BlurView intensity={isDark ? 30 : 60} tint={isDark ? 'dark' : 'light'} style={styles.blurContainer}>
          <SafeAreaView edges={['top']} style={styles.stickyContent}>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Profile')}
              accessibilityLabel="Voir mon profil"
              accessibilityRole="button"
            >
              <Image 
                source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar}
                style={styles.stickyAvatar}
                contentFit="cover"
                cachePolicy="memory-disk"
                placeholder={{ blurhash: 'LEHV6nWB2yk8pyo0adR*.7kCMdnj' }}
                priority="high"
                transition={200}
                accessibilityLabel="Avatar utilisateur"
              />
            </TouchableOpacity>
            <Text style={[styles.stickyTitle, { color: colors.text }]}>OM Express</Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Notifications')}
              accessibilityLabel="Notifications"
              accessibilityRole="button"
              accessibilityHint="Affiche la liste de vos notifications"
              style={{ padding: 8 }}
            >
              <Ionicons name="notifications-outline" size={24} color={colors.text} />
              <View style={[styles.notifDot, { backgroundColor: colors.primary }]} />
            </TouchableOpacity>
          </SafeAreaView>
        </BlurView>
      </Animated.View>

      <Animated.ScrollView onScroll={onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <SafeAreaView edges={['top']}>
          {!features.isServiceOpen && (
            <Animated.View entering={FadeInDown.springify()} style={[styles.closedBanner, { backgroundColor: colors.primary + '20' }]}>
              <Ionicons name="time" size={20} color={colors.primary} />
              <Text style={[styles.closedBannerText, { color: colors.text }]}>Service temporairement fermé.</Text>
            </Animated.View>
          )}

          <HomeHeader user={user} navigation={navigation} colors={colors} />
          
          <SearchAction 
              colors={colors} 
              destinationAddress={destinationAddress} 
              onPress={() => navigation.navigate('SearchModal')} 
              accessibilityLabel="Rechercher une destination"
              accessibilityRole="button"
              accessibilityHint="Ouvre le modal de recherche de destination"
          />

          <PromoSlider promos={promos.length > 0 ? promos : [{ id: '1', title: 'Première course?', code: 'HELLO20', discount: '-20%', color: '#1D3557' }]} colors={colors} />

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('home.services_title')}</Text>
          </View>
          <ServicesGrid 
              services={displayServices} 
              navigation={navigation} 
              colors={colors} 
              accessibilityLabel="Grille de services"
              accessibilityRole="list"
          />

          {activeOrder && <ActiveOrderCard activeOrder={activeOrder} navigation={navigation} colors={colors} />}

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('home.recent_history')}</Text>
            <TouchableOpacity 
              onPress={() => navigation.navigate('Orders')} 
              accessibilityLabel="Voir toutes les commandes" 
              accessibilityRole="button"
              style={{ padding: 8 }}
            >
              <Text style={{ color: colors.primary, fontWeight: '600' }}>{t('home.view_all')}</Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.recentCard, { backgroundColor: colors.card }]}>
            {isLoading ? (
              <View style={{ padding: 10, gap: 15 }}><Skeleton height={60} variant="rounded" /><Skeleton height={60} variant="rounded" /></View>
            ) : orders.length === 0 ? (
              <Text style={styles.emptyText}>{t('home.empty_history')}</Text>
            ) : (
              orders.slice(0, 3).map((order: any) => (
                <TouchableOpacity key={order.id} style={styles.recentItem} onPress={() => navigation.navigate('OrderDetails', { id: order.id })}>
                  <View style={[styles.recentIcon, { backgroundColor: colors.primary + '10' }]}><Ionicons name="cube-outline" size={20} color={colors.primary} /></View>
                  <View style={styles.recentItemContent}>
                    <Text style={[styles.recentLocation, { color: colors.text }]} numberOfLines={1}>{order.destination}</Text>
                    <Text style={styles.recentDate}>{order.service} • {new Date(order.date).toLocaleDateString()}</Text>
                  </View>
                  <Text style={[styles.recentPrice, { color: colors.text }]}>{order.price}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        </SafeAreaView>
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  blurContainer: { borderBottomColor: 'rgba(0,0,0,0.05)', borderBottomWidth: 1, width: '100%' },
  closedBanner: { alignItems: 'center', borderRadius: 18, flexDirection: 'row', gap: 12, marginBottom: 20, padding: 15 },
  closedBannerText: { fontSize: 13, fontWeight: '800' },
  container: { flex: 1 },
  emptyText: { color: '#888', fontStyle: 'italic', padding: 20, textAlign: 'center' },
  notifDot: { borderColor: '#FFF', borderRadius: 4, borderWidth: 1.5, height: 8, position: 'absolute', right: 5, top: 5, width: 8 },
  recentCard: { borderRadius: 24, marginBottom: 30, padding: 10 },
  recentDate: { color: '#888', fontSize: 12, marginTop: 4 },
  recentIcon: { alignItems: 'center', borderRadius: 12, height: 44, justifyContent: 'center', width: 44 },
  recentItem: { alignItems: 'center', flexDirection: 'row', paddingHorizontal: 10, paddingVertical: 15 },
  recentItemContent: { flex: 1, marginLeft: 15 },
  recentLocation: { fontSize: 15, fontWeight: 'bold' },
  recentPrice: { fontSize: 15, fontWeight: 'bold' },
  scrollContent: { paddingBottom: 100, paddingHorizontal: 20, paddingTop: 70 },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15, marginTop: 10 },
  sectionTitle: { fontSize: 22, fontWeight: '900', letterSpacing: -0.4 },
  stickyAvatar: { borderColor: 'rgba(0,0,0,0.1)', borderRadius: 16, borderWidth: 1, height: 32, width: 32 },
  stickyContent: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 0 : 15, paddingVertical: 10 },
  stickyHeader: { left: 0, position: 'absolute', right: 0, top: 0, zIndex: 1000 },
  stickyTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3 }
});

