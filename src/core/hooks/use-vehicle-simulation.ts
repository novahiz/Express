import { useState, useEffect, useCallback } from 'react';

export interface Vehicle {
  id: string;
  name: string;
  status: 'En route' | 'Pick-up' | 'Delivery' | 'Libre';
  target: string;
  progress: number;
  latitude: number;
  longitude: number;
  type: 'bicycle' | 'motorcycle';
}

// Parakou coordinates
const PARAKOU_CENTER = {
  latitude: 9.337,
  longitude: 2.630,
};

const INITIAL_VEHICLES: Vehicle[] = [
  { id: 'C1', name: 'Moussa K.', status: 'En route', target: 'Titirou', progress: 0.7, latitude: 9.345, longitude: 2.625, type: 'bicycle' },
  { id: 'C2', name: 'Jean D.', status: 'Pick-up', target: 'Banikanni', progress: 0.3, latitude: 9.330, longitude: 2.640, type: 'motorcycle' },
  { id: 'C3', name: 'Saliou S.', status: 'Delivery', target: 'Albarika', progress: 0.9, latitude: 9.325, longitude: 2.620, type: 'bicycle' },
];

export function useVehicleSimulation() {
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);

  const moveVehicles = useCallback(() => {
    setVehicles(current => current.map(v => {
      // Random micro-movement (~5-10 meters)
      const latDelta = (Math.random() - 0.5) * 0.001;
      const lngDelta = (Math.random() - 0.5) * 0.001;
      
      // Update progress slightly
      const newProgress = Math.min(1, v.progress + 0.01);
      
      return {
        ...v,
        latitude: v.latitude + latDelta,
        longitude: v.longitude + lngDelta,
        progress: newProgress === 1 ? 0 : newProgress, // Loop for demo
      };
    }));
  }, []);

  useEffect(() => {
    const interval = setInterval(moveVehicles, 30000); // 30s
    return () => clearInterval(interval);
  }, [moveVehicles]);

  return { vehicles, center: PARAKOU_CENTER };
}
