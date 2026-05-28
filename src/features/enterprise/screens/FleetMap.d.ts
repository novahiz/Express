import React from 'react';

export type FleetMapHandle = {
  animateToRegion?: (region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  }) => void;
};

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
  mapRef: React.RefObject<FleetMapHandle | null>;
  center: {
    latitude: number;
    longitude: number;
  };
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

export function FleetMap(props: FleetMapProps): React.ReactElement;
