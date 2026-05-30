import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

type Vehicle = {
  id: string;
  latitude: number;
  longitude: number;
  name: string;
  status: string;
  target: string;
  progress: number;
  type: string;
};

type FleetMapProps = {
  vehicles: Vehicle[];
  colors: {
    card: string;
    text: string;
    muted: string;
    tint: string;
  };
  mapStyle: object;
};

export type FleetMapHandle = {
  animateToRegion?: () => void;
};

export function FleetMap({ vehicles, colors, mapStyle }: FleetMapProps) {
  return (
    <View style={[mapStyle, styles.webMap, { backgroundColor: colors.card }]}>
      <View style={styles.grid} />
      {vehicles.map((vehicle, index) => (
        <View
          key={vehicle.id}
          style={[
            styles.webMarker,
            {
              left: `${18 + ((index * 23) % 62)}%`,
              top: `${22 + ((index * 17) % 52)}%`,
              borderColor: colors.tint,
              backgroundColor: colors.card,
            },
          ]}
        >
          <Ionicons name={vehicle.type === 'bicycle' ? 'bicycle' : 'bicycle'} size={16} color={colors.tint} />
        </View>
      ))}
      <View style={styles.webLegend}>
        <Text style={[styles.webTitle, { color: colors.text }]}>Parakou</Text>
        <Text style={[styles.webSubtitle, { color: colors.muted }]}>Suivi flotte web</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#94A3B8',
    opacity: 0.18,
  },
  webLegend: {
    left: 18,
    position: 'absolute',
    top: 18,
  },
  webMap: {
    overflow: 'hidden',
    position: 'relative',
  },
  webMarker: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 2.5,
    height: 36,
    justifyContent: 'center',
    position: 'absolute',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    width: 36,
  },
  webSubtitle: {
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
  webTitle: {
    fontSize: 22,
    fontWeight: '900',
  },
});
