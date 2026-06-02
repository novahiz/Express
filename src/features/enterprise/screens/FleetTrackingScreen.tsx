import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import Animated, { FadeInRight, SlideInDown } from 'react-native-reanimated';
import { MapPin, Phone, Navigation, Maximize2, Minimize2, Activity } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import { a11y } from '../../../core/utils/a11y';
import { useRealtimeTracking } from '../../../core/hooks/use-realtime-tracking';
import AppBackground from '../../../core/components/AppBackground';
import { FleetMap, FleetMapHandle } from './FleetMap';

const { width, height } = Dimensions.get('window');
const MAP_SIZE = 320;

export const FleetTrackingScreen: React.FC = () => {
  const [isImmersive, setIsImmersive] = useState(false);
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const mapRef = useRef<FleetMapHandle>(null);

  const { agents, isRealtime, isLoading } = useRealtimeTracking({ fallbackToSimulation: true });
  const center = { latitude: 9.337, longitude: 2.630 }; // Parakou center

  // Build vehicle-compatible array for FleetMap (backward compat)
  const vehicles = agents.map((a) => ({
    id: a.id,
    name: a.name,
    status: a.isOnline ? 'En route' as const : 'Libre' as const,
    target: `${a.latitude.toFixed(3)}, ${a.longitude.toFixed(3)}`,
    progress: 0.5,
    latitude: a.latitude,
    longitude: a.longitude,
    type: (a.vehicleType === 'bicycle' ? 'bicycle' : 'motorcycle') as 'bicycle' | 'motorcycle',
  }));

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') return;
    })();
  }, []);

  const centerOnParakou = () => {
    mapRef.current?.animateToRegion?.({
      ...center,
      latitudeDelta: 0.05,
      longitudeDelta: 0.05,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppBackground />
      
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} {...a11y.button('Retour')}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitle}>
            <Text style={[styles.title, { color: colors.text }]}>Suivi Live</Text>
            <View style={[styles.liveBadge, { backgroundColor: isRealtime ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)' }]}>
              <View style={[styles.liveDot, { backgroundColor: isRealtime ? '#22C55E' : '#EF4444' }]} />
              <Text style={[styles.liveText, { color: isRealtime ? '#22C55E' : '#EF4444' }]}>
                {isRealtime ? 'EN DIRECT' : 'MODE POLLING'}
                {isLoading ? ' (chargement...)' : ` (${agents.length} actifs)`}
              </Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={centerOnParakou}
            style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}
            {...a11y.button('Centrer la carte', 'Recentrer la carte sur Parakou')}
          >
            <Navigation size={22} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={[styles.mapContainer, isImmersive && styles.mapContainerImmersive]}>
          <FleetMap
            mapRef={mapRef}
            center={center}
            vehicles={vehicles}
            isDark={isDark}
            colors={colors}
            mapStyle={isImmersive ? styles.mapFull : styles.mapCard}
          />
          
          <View style={styles.mapOverlay}>
            <Animated.View entering={SlideInDown.duration(800)} style={[styles.statsCard, { backgroundColor: colors.card, borderColor: 'rgba(255,255,255,0.05)' }]}>
              <View style={styles.statItem}>
                <Text style={[styles.statVal, { color: colors.text }]}>{vehicles.length}</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>Actifs</Text>
              </View>
              <View style={[styles.statDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]} />
              <View style={styles.statItem}>
                <Text style={[styles.statVal, { color: colors.text }]}>98%</Text>
                <Text style={[styles.statLabel, { color: colors.muted }]}>On-Time</Text>
              </View>
            </Animated.View>
          </View>

          <TouchableOpacity
            style={[styles.expandBtn, { backgroundColor: colors.card }]}
            onPress={() => setIsImmersive(!isImmersive)}
            {...a11y.button(isImmersive ? 'Réduire la carte' : 'Agrandir la carte')}
          >
            {isImmersive ? <Minimize2 size={20} color={colors.text} /> : <Maximize2 size={20} color={colors.text} />}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.courierList} showsVerticalScrollIndicator={false}>
          <View style={styles.sectionHeader}>
            <Activity size={16} color={colors.tint} />
            <Text style={[styles.sectionTitle, { color: colors.muted }]}>COURIERS EN MISSION</Text>
          </View>
          
          {vehicles.map((c, i) => (
            <Animated.View 
              key={c.id} 
              entering={FadeInRight.delay(i * 100)}
              style={[styles.courierCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.05)' }]}
            >
              <View style={[styles.avatarBox, { backgroundColor: `${colors.tint}15` }]}>
                <Ionicons name={c.type === 'bicycle' ? 'bicycle' : 'bicycle'} size={24} color={colors.tint} />
              </View>
              <View style={styles.courierInfo}>
                <Text style={[styles.courierName, { color: colors.text }]}>{c.name}</Text>
                <View style={styles.targetRow}>
                  <MapPin size={10} color={colors.muted} />
                  <Text style={[styles.courierTarget, { color: colors.muted }]}>Vers: {c.target}</Text>
                </View>
                <View style={[styles.progressContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
                  <View style={[styles.progressBar, { width: `${c.progress * 100}%`, backgroundColor: colors.tint }]} />
                </View>
              </View>
              <View style={styles.statusBox}>
                <Text style={[styles.statusTag, { color: colors.tint }]}>{c.status.toUpperCase()}</Text>
                <TouchableOpacity
                  style={[styles.callSmall, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}
                  onPress={() => Linking.openURL('tel:+229****0000')}
                  {...a11y.button('Appeler le coursier', `Appeler ${c.name}`)}
                >
                  <Phone size={14} color={colors.text} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  actionBtn: {
    alignItems: 'center',
    borderRadius: 12,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  avatarBox: {
    alignItems: 'center',
    borderRadius: 16,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  backButton: {
    borderRadius: 12,
    padding: 8,
  },
  callSmall: {
    alignItems: 'center',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  container: {
    flex: 1,
  },
  courierCard: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 16,
  },
  courierInfo: {
    flex: 1,
    marginLeft: 16,
  },
  courierList: {
    flex: 1,
    padding: 24,
  },
  courierName: {
    fontSize: 16,
    fontWeight: '800',
  },
  courierTarget: {
    fontSize: 12,
    fontWeight: '600',
  },
  expandBtn: {
    alignItems: 'center',
    borderColor: 'rgba(255,255,255,0.1)',
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    position: 'absolute',
    right: 20,
    top: 20,
    width: 44,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    alignItems: 'center',
  },
  liveBadge: {
    alignItems: 'center',
    borderRadius: 12,
    flexDirection: 'row',
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  liveDot: {
    backgroundColor: '#EF4444',
    borderRadius: 3,
    height: 6,
    marginRight: 6,
    width: 6,
  },
  liveText: {
    color: '#EF4444',
    fontSize: 9,
    fontWeight: '900',
  },
  mapCard: {
    height: '100%',
    width: '100%',
  },
  mapContainer: {
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 32,
    borderWidth: 1,
    height: MAP_SIZE,
    marginHorizontal: 20,
    marginTop: 10,
    overflow: 'hidden',
    position: 'relative',
  },
  mapContainerImmersive: {
    borderRadius: 0,
    height: height * 0.6,
    marginHorizontal: 0,
    marginTop: 0,
  },
  mapFull: {
    height: '100%',
    width: '100%',
  },
  mapOverlay: {
    alignItems: 'center',
    bottom: 20,
    position: 'absolute',
    width: '100%',
  },
  progressBar: {
    borderRadius: 3,
    height: '100%',
  },
  progressContainer: {
    borderRadius: 3,
    height: 5,
    marginTop: 10,
    overflow: 'hidden',
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  statDivider: {
    height: '100%',
    width: 1,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  statVal: {
    fontSize: 20,
    fontWeight: '900',
  },
  statsCard: {
    borderRadius: 24,
    borderWidth: 1,
    elevation: 10,
    flexDirection: 'row',
    padding: 18,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  statusBox: {
    alignItems: 'flex-end',
    gap: 10,
  },
  statusTag: {
    fontSize: 10,
    fontWeight: '900',
  },
  targetRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
});


