import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';

export interface TrackedAgent {
  id: string;
  name: string;
  phone: string;
  avatarUrl?: string;
  vehicleType?: string;
  latitude: number;
  longitude: number;
  heading?: number;
  isOnline: boolean;
  lastUpdated?: string;
  /** ETA in minutes to destination (if destination known) */
  etaMinutes?: number;
  /** Distance to destination in meters */
  distanceMeters?: number;
}

export interface LocationHistoryPoint {
  id: string;
  agentId: string;
  latitude: number;
  longitude: number;
  recordedAt: string;
}

export interface UseRealtimeTrackingOptions {
  /** If true, falls back to simulated data when no real agents are found */
  fallbackToSimulation?: boolean;
  /** Polling interval in ms when realtime fails (default 30000) */
  pollInterval?: number;
  /** Destination coordinates for ETA calculation */
  destinationLat?: number;
  /** Destination coordinates for ETA calculation */
  destinationLng?: number;
  /** Agent ID to track (if undefined, tracks all agents) */
  agentId?: string;
}

/**
 * Hook for real-time agent tracking via Supabase.
 *
 * 1. Fetches initial agent positions from `agent_locations` + `profiles`
 * 2. Subscribes to `postgres_changes` for live updates
 * 3. Falls back to polling if realtime connection fails
 * 4. Optionally falls back to simulation if no agents exist
 *
 * Uses the existing `useVehicleSimulation` as fallback to ensure
 * the UI always has data to display.
 */
export function useRealtimeTracking(options: UseRealtimeTrackingOptions = {}) {
  const { fallbackToSimulation = true, pollInterval = 30000 } = options;

  const [agents, setAgents] = useState<TrackedAgent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRealtime, setIsRealtime] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);

  // Fetch initial agent locations
  const fetchAgents = useCallback(async () => {
    try {
      // Get active agent locations with profile info
      const { data: locations, error: locError } = await supabase
        .from('agent_locations')
        .select(`
          agent_id,
          latitude,
          longitude,
          heading,
          updated_at,
          profiles:agent_id (
            full_name,
            phone,
            avatar_url,
            vehicle_type,
            is_online
          )
        `)
        .order('updated_at', { ascending: false });

      if (locError) {
        throw locError;
      }

      if (!locations || locations.length === 0) {
        setIsLoading(false);
        return;
      }

      const mapped: TrackedAgent[] = locations.map((loc: any) => ({
        id: loc.agent_id,
        name: loc.profiles?.full_name || 'Coursier',
        phone: loc.profiles?.phone || '',
        avatarUrl: loc.profiles?.avatar_url,
        vehicleType: loc.profiles?.vehicle_type || 'motorcycle',
        latitude: loc.latitude,
        longitude: loc.longitude,
        heading: loc.heading,
        isOnline: loc.profiles?.is_online ?? true,
        lastUpdated: loc.updated_at,
      }));

      setAgents(mapped);
      setError(null);
    } catch (e: any) {
      console.error('[useRealtimeTracking] Fetch error:', e.message);
      setError(e.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Subscribe to realtime changes on agent_locations
  const subscribeToUpdates = useCallback(() => {
    // Clean up existing subscription
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
    }

    const channel = supabase
      .channel('realtime-agent-tracking')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'agent_locations',
        },
        async (payload) => {
          const { eventType, new: newRow, old: oldRow } = payload;

          if (eventType === 'INSERT' || eventType === 'UPDATE') {
            // Fetch profile info for the updated agent
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name, phone, avatar_url, vehicle_type, is_online')
              .eq('id', newRow.agent_id)
              .single();

            const updated: TrackedAgent = {
              id: newRow.agent_id,
              name: profile?.full_name || 'Coursier',
              phone: profile?.phone || '',
              avatarUrl: profile?.avatar_url,
              vehicleType: profile?.vehicle_type || 'motorcycle',
              latitude: newRow.latitude,
              longitude: newRow.longitude,
              heading: newRow.heading,
              isOnline: profile?.is_online ?? true,
              lastUpdated: newRow.updated_at,
            };

            setAgents((prev) => {
              const exists = prev.find((a) => a.id === updated.id);
              if (exists) {
                return prev.map((a) => (a.id === updated.id ? updated : a));
              }
              return [...prev, updated];
            });

            setIsRealtime(true);
          }

          if (eventType === 'DELETE') {
            setAgents((prev) => prev.filter((a) => a.id !== oldRow.agent_id));
          }
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setIsRealtime(true);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          setIsRealtime(false);
          // Fall back to polling
          startPolling();
        }
      });

    channelRef.current = channel;
  }, []);

  // Polling fallback when realtime is unavailable
  const startPolling = useCallback(() => {
    if (pollTimerRef.current) return;

    pollTimerRef.current = setInterval(() => {
      fetchAgents();
    }, pollInterval);
  }, [fetchAgents, pollInterval]);

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
  }, []);

  // Initial fetch + subscription
  useEffect(() => {
    fetchAgents();
    subscribeToUpdates();

    return () => {
      stopPolling();
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [fetchAgents, subscribeToUpdates, stopPolling]);

  // --- ETA Calculation ---
  const calculateDistance = useCallback((lat1: number, lon1: number, lat2: number, lon2: number): number => {
    // Haversine formula — returns meters
    const R = 6371000;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }, []);

  const calculateETA = useCallback((distanceMeters: number, isMotorcycle: boolean): number => {
    // Average urban speed: motorcycle ~30 km/h, bicycle ~15 km/h
    const speedKmh = isMotorcycle ? 30 : 15;
    const speedMs = speedKmh * 1000 / 3600;
    const seconds = distanceMeters / speedMs;
    return Math.max(1, Math.round(seconds / 60)); // minimum 1 minute
  }, []);

  // Compute ETA for agents when destination is provided
  const agentsWithETA = React.useMemo(() => {
    if (options.destinationLat == null || options.destinationLng == null) return agents;
    return agents.map((agent) => {
      const dist = calculateDistance(agent.latitude, agent.longitude, options.destinationLat!, options.destinationLng!);
      const isMoto = agent.vehicleType === 'motorcycle';
      return {
        ...agent,
        distanceMeters: Math.round(dist),
        etaMinutes: calculateETA(dist, isMoto),
      };
    });
  }, [agents, options.destinationLat, options.destinationLng, calculateDistance, calculateETA]);

  // If no real agents found and fallback is enabled, return simulated data
  const displayAgents = agentsWithETA.length === 0 && fallbackToSimulation
    ? getSimulatedAgents(options.destinationLat, options.destinationLng)
    : agentsWithETA;

  return {
    agents: displayAgents,
    realAgents: agents,
    isLoading,
    isRealtime,
    error,
    refresh: fetchAgents,
  };
}

/** Fallback simulated data matching TrackedAgent shape */
function getSimulatedAgents(destLat?: number, destLng?: number): TrackedAgent[] {
  const agents: TrackedAgent[] = [
    {
      id: 'sim-1',
      name: 'Moussa K.',
      phone: '+229 97 00 00 01',
      vehicleType: 'bicycle',
      latitude: 9.345,
      longitude: 2.625,
      heading: 45,
      isOnline: true,
      lastUpdated: new Date().toISOString(),
    },
    {
      id: 'sim-2',
      name: 'Jean D.',
      phone: '+229 97 00 00 02',
      vehicleType: 'motorcycle',
      latitude: 9.330,
      longitude: 2.640,
      heading: 120,
      isOnline: true,
      lastUpdated: new Date().toISOString(),
    },
    {
      id: 'sim-3',
      name: 'Saliou S.',
      phone: '+229 97 00 00 03',
      vehicleType: 'bicycle',
      latitude: 9.325,
      longitude: 2.620,
      heading: 270,
      isOnline: true,
      lastUpdated: new Date().toISOString(),
    },
  ];

  // Add ETA if destination provided
  if (destLat != null && destLng != null) {
    const R = 6371000;
    return agents.map((agent) => {
      const dLat = (destLat - agent.latitude) * Math.PI / 180;
      const dLon = (destLng - agent.longitude) * Math.PI / 180;
      const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(agent.latitude * Math.PI / 180) * Math.cos(destLat * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const speedKmh = agent.vehicleType === 'motorcycle' ? 30 : 15;
      const eta = Math.max(1, Math.round((dist / (speedKmh * 1000 / 3600)) / 60));
      return { ...agent, distanceMeters: Math.round(dist), etaMinutes: eta };
    });
  }

  return agents;
}

/**
 * Fetch location history for a specific agent.
 * Returns the last N positions recorded in `agent_location_history`.
 */
export async function fetchLocationHistory(
  agentId: string,
  limit: number = 20
): Promise<LocationHistoryPoint[]> {
  const { data, error } = await supabase
    .from('agent_location_history')
    .select('id, agent_id, latitude, longitude, recorded_at')
    .eq('agent_id', agentId)
    .order('recorded_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('[fetchLocationHistory] Error:', error.message);
    return [];
  }

  return (data || []).map((row: any) => ({
    id: row.id,
    agentId: row.agent_id,
    latitude: row.latitude,
    longitude: row.longitude,
    recordedAt: row.recorded_at,
  }));
}
