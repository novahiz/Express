import { useEffect } from 'react';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useOrderStore } from '../../../core/store/use-order-store';
import { useConfigStore } from '../../../core/store/use-config-store';
import { useLocationStore } from '../../../core/store/use-location-store';

/**
 * Custom hook to centralize home screen data logic.
 * Handles configuration fetching, order loading, and real-time subscriptions.
 */
export function useHomeData() {
  const { user } = useAuthStore();
  const { 
    activeOrder, 
    orders, 
    fetchOrders, 
    subscribeToOrders, 
    isLoading 
  } = useOrderStore();
  const { features, fetchRemoteConfig } = useConfigStore();
  const { destinationAddress } = useLocationStore();

  useEffect(() => {
    // Fetch global config (service status, etc.)
    fetchRemoteConfig();

    if (!user?.id) return;

    // Initial orders load
    fetchOrders(user.id);

    // Subscribe to Supabase real-time updates
    const unsubscribe = subscribeToOrders(user.id);

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [fetchOrders, fetchRemoteConfig, subscribeToOrders, user?.id]);

  return {
    user,
    activeOrder,
    orders,
    features,
    services: features.services || [],
    promos: features.promos || [],
    destinationAddress,
    isLoading
  };
}

