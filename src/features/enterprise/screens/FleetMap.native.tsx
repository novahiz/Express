import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Callout, PROVIDER_DEFAULT, Region } from 'react-native-maps';

type Vehicle = {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  status: string;
  target: string;
  type: string;
};

type FleetMapProps = {
  mapRef: React.RefObject<MapView | null>;
  center: Pick<Region, 'latitude' | 'longitude'>;
  vehicles: Vehicle[];
  isDark: boolean;
  colors: {
    card: string;
    text: string;
    muted: string;
    tint: string;
  };
  mapStyle: object;
};

export type FleetMapHandle = MapView;

export function FleetMap({ mapRef, center, vehicles, isDark, colors, mapStyle }: FleetMapProps) {
  return (
    <MapView
      ref={mapRef}
      provider={PROVIDER_DEFAULT}
      style={mapStyle}
      initialRegion={{
        ...center,
        latitudeDelta: 0.0922,
        longitudeDelta: 0.0421,
      }}
      userInterfaceStyle={isDark ? 'dark' : 'light'}
      showsUserLocation
      showsMyLocationButton={false}
    >
      {vehicles.map((vehicle) => (
        <Marker
          key={vehicle.id}
          coordinate={{ latitude: vehicle.latitude, longitude: vehicle.longitude }}
        >
          <View style={[styles.markerContainer, { backgroundColor: colors.card, borderColor: colors.tint }]}>
            <Ionicons name={vehicle.type === 'bicycle' ? 'bicycle' : 'bicycle'} size={16} color={colors.tint} />
            <View style={styles.markerStatusDot} />
          </View>
          <Callout tooltip>
            <View style={[styles.callout, { backgroundColor: colors.card, borderColor: 'rgba(255,255,255,0.1)' }]}>
              <Text style={[styles.calloutTitle, { color: colors.text }]}>{vehicle.name}</Text>
              <Text style={[styles.calloutSub, { color: colors.muted }]}>{vehicle.status} - {vehicle.target}</Text>
            </View>
          </Callout>
        </Marker>
      ))}
    </MapView>
  );
}

const styles = StyleSheet.create({
  callout: {
    borderRadius: 16,
    borderWidth: 1,
    minWidth: 160,
    padding: 12,
  },
  calloutSub: {
    fontSize: 11,
    fontWeight: '600',
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 2,
  },
  markerContainer: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 2.5,
    elevation: 8,
    height: 36,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    width: 36,
  },
  markerStatusDot: {
    backgroundColor: '#10B981',
    borderColor: '#FFF',
    borderRadius: 6,
    borderWidth: 2,
    height: 12,
    position: 'absolute',
    right: -2,
    top: -2,
    width: 12,
  },
});
