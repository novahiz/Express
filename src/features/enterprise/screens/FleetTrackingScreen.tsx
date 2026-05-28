import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Dimensions, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import Animated, { FadeInRight, SlideInDown } from 'react-native-reanimated';
import { MapPin, Phone, Navigation, Maximize2, Minimize2, Activity } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import { useVehicleSimulation } from '../../../core/hooks/use-vehicle-simulation';
import AppBackground from '../../../core/components/AppBackground';
import { FleetMap, FleetMapHandle } from './FleetMap';

const { width, height } = Dimensions.get('window');
const MAP_SIZE = 320;

export const FleetTrackingScreen: React.FC = () => {
  const [isImmersive, setIsImmersive] = useState(false);
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const mapRef = useRef<FleetMapHandle>(null);

  const { vehicles, center } = useVehicleSimulation();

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
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Ionicons name="chevron-back" size={28} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTitle}>
            <Text style={[styles.title, { color: colors.text }]}>Suivi Live</Text>
            <View style={[styles.liveBadge, { backgroundColor: 'rgba(239, 68, 68, 0.1)' }]}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>EN DIRECT (30s)</Text>
            </View>
          </View>
          <TouchableOpacity 
            onPress={centerOnParakou}
            style={[styles.actionBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}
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
                  onPress={() => Linking.openURL('tel:+22900000000')}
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
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerTitle: {
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    marginTop: 4,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginRight: 6,
  },
  liveText: {
    fontSize: 9,
    color: '#EF4444',
    fontWeight: '900',
  },
  backButton: {
    padding: 8,
    borderRadius: 12,
  },
  actionBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapContainer: {
    marginHorizontal: 20,
    marginTop: 10,
    borderRadius: 32,
    overflow: 'hidden',
    height: MAP_SIZE,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    position: 'relative',
  },
  mapContainerImmersive: {
    marginHorizontal: 0,
    borderRadius: 0,
    height: height * 0.6,
    marginTop: 0,
  },
  mapCard: {
    width: '100%',
    height: '100%',
  },
  mapFull: {
    width: '100%',
    height: '100%',
  },
  mapOverlay: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    alignItems: 'center',
  },
  statsCard: {
    flexDirection: 'row',
    padding: 18,
    borderRadius: 24,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 10,
  },
  statItem: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  statVal: {
    fontSize: 20,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  statDivider: {
    width: 1,
    height: '100%',
  },
  expandBtn: {
    position: 'absolute',
    top: 20,
    right: 20,
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  courierList: {
    flex: 1,
    padding: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },
  courierCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
    marginBottom: 12,
    borderWidth: 1,
  },
  avatarBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  courierInfo: {
    flex: 1,
    marginLeft: 16,
  },
  courierName: {
    fontSize: 16,
    fontWeight: '800',
  },
  targetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  courierTarget: {
    fontSize: 12,
    fontWeight: '600',
  },
  progressContainer: {
    height: 5,
    borderRadius: 3,
    marginTop: 10,
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    borderRadius: 3,
  },
  statusBox: {
    alignItems: 'flex-end',
    gap: 10,
  },
  statusTag: {
    fontSize: 10,
    fontWeight: '900',
  },
  callSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});


